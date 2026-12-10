import { randomBytes, randomUUID } from 'node:crypto';
import {
  GUEST_AVATARS,
  MATCH_GRACE_MS,
  QUIZ_TEAMS,
  ROOM_HOST_GRACE_MS,
  ROOM_IDLE_TTL_MS,
  ROOM_LOBBY_TTL_MS,
  ROOM_MAX_TTL_MS,
  RoomCodeSchema,
  ROOM_MAX_SEATS,
  SEAT_CREATE_WINDOW_MS,
  SEAT_SETUP_MS,
  type QuizSetup,
} from '@epicademie/shared';
import type { Clock } from '../../core/clock.ts';
import type { Random } from '../../core/random.ts';
import { createAttemptLimiter } from './attempt-limiter.ts';
import { rateKey } from './client-ip.ts';
import {
  copy,
  drawCode,
  entryRefusal,
  isJoined,
  ownSeat,
  rebalance,
  snapshot,
  type EnterResult,
  type LiveRoom,
  type MutableSeat,
  type Room,
  type RoomClosure,
  type Seat,
  type SeatRemoval,
  type SetupResult,
  type TeamRule,
} from './rooms-model.ts';
import { applySetup } from './rooms-setup.ts';

export { isJoined } from './rooms-model.ts';
export type { EnterResult, Room, Seat, TeamRule } from './rooms-model.ts';

/**
 * Salles à code (docs/adr/0067-quiz-tv.md) : ouverture par l'écran d'une famille, places d'invités, reconnexion,
 * verrouillage, expirations, limitation des codes faux et des créations de places par adresse, équipes. Tout vit
 * en mémoire et disparaît à la fermeture : rien n'est écrit en base, rien n'est journalisé (ni code, ni pseudo,
 * ni jeton, ni adresse). Les règles du jeu et les vues sont ailleurs (orchestrateur) ; le modèle est dans
 * `rooms-model.ts`.
 */

export interface RoomsDeps {
  readonly clock: Pick<Clock, 'now'>;
  /** Tirages du code et des avatars (`crypto.randomInt` en production). */
  readonly random: Pick<Random, 'int'>;
  /** Jeton de place ; par défaut, 32 octets aléatoires. */
  readonly token?: () => string;
  /** Une salle ferme : prévenir l'hôte et ses places (déjà effacées du registre). */
  readonly onClosed?: (room: Room, reason: RoomClosure) => void;
  /** Une place est libérée, salle toujours ouverte. */
  readonly onSeatRemoved?: (room: Room, seat: Seat, reason: SeatRemoval) => void;
  /** L'écran de commande de l'hôte s'est déconnecté (salle toujours ouverte, fermée dans `ROOM_HOST_GRACE_MS`). */
  readonly onHostAway?: (room: Room) => void;
  /** La salle a changé (arrivée, pseudo, équipe, connexion) : mettre les écrans à jour. */
  readonly onChange?: (room: Room) => void;
  readonly onCountChange?: (open: number) => void;
  /** Code faux, salle refusée ou jeton périmé (métrique : ni code ni adresse). */
  readonly onCodeFailure?: () => void;
}

const SEAT_TOKEN_BYTES = 32;

export function createRooms(deps: RoomsDeps) {
  const { clock, random } = deps;
  const newToken = deps.token ?? (() => randomBytes(SEAT_TOKEN_BYTES).toString('base64url'));
  const rooms = new Map<string, LiveRoom>();
  const attempts = createAttemptLimiter(clock);
  // Créations de places par adresse, plafonnées : un détenteur du code ne remplit pas la salle en boucle.
  const creations = createAttemptLimiter(clock, ROOM_MAX_SEATS, SEAT_CREATE_WINDOW_MS);
  const counted = () => deps.onCountChange?.(rooms.size);
  const pick = <T>(items: readonly T[]) => items[random.int(items.length)] as T;
  const changed = (room: LiveRoom) => deps.onChange?.(snapshot(room));

  /** Efface la salle, ses places, ses jetons et ses minuteurs. */
  const erase = (room: LiveRoom) => {
    for (const t of [room.lobby, room.idle, room.max, room.hostGrace]) clearTimeout(t);
    for (const s of room.seats) for (const t of [s.grace, s.setup]) clearTimeout(t);
    const last = snapshot(room);
    room.seats.length = 0;
    rooms.delete(room.code);
    counted();
    return last;
  };
  const close = (code: string, reason: RoomClosure) => {
    const room = rooms.get(code);
    if (room) deps.onClosed?.(erase(room), reason);
  };

  /** Activité dans la salle : repousse l'expiration pour inactivité. */
  const touch = (room: LiveRoom) => {
    clearTimeout(room.idle);
    room.idle = setTimeout(() => close(room.code, 'expired'), ROOM_IDLE_TTL_MS);
  };

  const removeSeat = (code: string, seatId: string, reason: SeatRemoval) => {
    const room = rooms.get(code);
    const index = room?.seats.findIndex((s) => s.seatId === seatId) ?? -1;
    if (!room || index < 0) return;
    const [removed] = room.seats.splice(index, 1) as [MutableSeat];
    clearTimeout(removed.grace);
    clearTimeout(removed.setup);
    rebalance(room);
    deps.onSeatRemoved?.(snapshot(room), copy(removed), reason);
    changed(room);
  };

  /** Place sans connexion : libérée si personne ne la reprend à temps. */
  const startGrace = (code: string, seat: MutableSeat) => {
    clearTimeout(seat.grace);
    seat.grace = setTimeout(() => removeSeat(code, seat.seatId, 'disconnected'), MATCH_GRACE_MS);
  };

  const freeCode = () => drawCode((code) => rooms.has(code), random);

  /** Nouvelle place : portrait au hasard, pseudo et niveau à choisir dans les `SEAT_SETUP_MS`. */
  const newSeat = (room: LiveRoom) => {
    const seat: MutableSeat = {
      seatId: randomUUID(),
      name: '',
      avatar: pick(GUEST_AVATARS),
      grade: null,
      team: null,
      token: newToken(),
      connectionId: null,
      labels: false,
      renames: 0,
    };
    room.seats.push(seat);
    // Place pas encore tenue par une connexion : le délai court dès maintenant.
    startGrace(room.code, seat);
    seat.setup = setTimeout(() => removeSeat(room.code, seat.seatId, 'left'), SEAT_SETUP_MS);
    return seat;
  };

  /** Contrôle d'entrée d'un invité : limitation, code, place existante ou nouvelle. */
  const enter = (ip: string, rawCode: string, token?: string): EnterResult => {
    const key = rateKey(ip);
    const code = RoomCodeSchema.safeParse(rawCode);
    const room = code.success ? rooms.get(code.data) : undefined;
    const mine = room && ownSeat(room, token);
    // Reprendre sa propre place reste possible depuis une adresse bloquée (partagée par toute la
    // famille) : le jeton (32 octets) ne se devine pas.
    if (!mine && attempts.blocked(key)) return { ok: false, reason: 'tooManyAttempts' };
    const refusal = entryRefusal(room, mine !== undefined, token !== undefined);
    if (!room || refusal) {
      attempts.fail(key);
      deps.onCodeFailure?.();
      return { ok: false, reason: refusal ?? 'unknownCode' };
    }
    if (!mine && creations.blocked(key)) return { ok: false, reason: 'tooManySeats' };
    const seat = mine ?? newSeat(room);
    if (!mine) creations.fail(key);
    touch(room);
    return { ok: true, room: snapshot(room), seat: copy(seat) };
  };

  return {
    /**
     * Ouvre la salle d'une famille, ou reprend celle qui est ouverte (rechargement de l'écran
     * hôte) : une seule par famille.
     */
    open(familyId: string, connectionId: string): Room | null {
      let room = [...rooms.values()].find((r) => r.familyId === familyId);
      if (!room) {
        const code = freeCode();
        if (!code) return null;
        room = { code, familyId, locked: false, teams: { count: 0, split: 'auto' }, seats: [], host: null };
        rooms.set(code, room);
        room.lobby = setTimeout(() => close(code, 'expired'), ROOM_LOBBY_TTL_MS);
        room.max = setTimeout(() => close(code, 'expired'), ROOM_MAX_TTL_MS);
        counted();
      }
      clearTimeout(room.hostGrace);
      room.host = connectionId;
      touch(room);
      return snapshot(room);
    },

    get(code: string): Room | null {
      const room = rooms.get(code);
      return room ? snapshot(room) : null;
    },

    /** Salle ouverte par cette famille. */
    ofFamily(familyId: string): Room | null {
      const room = [...rooms.values()].find((r) => r.familyId === familyId);
      return room ? snapshot(room) : null;
    },

    /** Écran hôte déconnecté : la salle ferme s'il ne revient pas (`open`). */
    hostDisconnected(connectionId: string): void {
      for (const room of rooms.values()) {
        if (room.host !== connectionId) continue;
        room.host = null;
        deps.onHostAway?.(snapshot(room));
        room.hostGrace = setTimeout(() => close(room.code, 'host-left'), ROOM_HOST_GRACE_MS);
      }
    },

    /** Invité : nouvelle place avec le code, ou reprise de la sienne avec son jeton. */
    joinGuest: enter,

    /** La connexion prend la place (la précédente, éventuelle, ne compte plus). */
    attach(code: string, seatId: string, connectionId: string): Seat | null {
      const room = rooms.get(code);
      const seat = room?.seats.find((s) => s.seatId === seatId);
      if (!room || !seat) return null;
      clearTimeout(seat.grace);
      seat.grace = undefined;
      seat.connectionId = connectionId;
      changed(room);
      return copy(seat);
    },

    /** Connexion perdue : place gardée `MATCH_GRACE_MS` (sauf si une autre l'a déjà reprise). */
    disconnect(code: string, seatId: string, connectionId: string): void {
      const room = rooms.get(code);
      const seat = room?.seats.find((s) => s.seatId === seatId);
      if (!room || seat?.connectionId !== connectionId) return;
      seat.connectionId = null;
      startGrace(code, seat);
      changed(room);
    },

    /** Réglages d'un téléphone (voir `applySetup`). */
    setup(code: string, seatId: string, msg: QuizSetup): SetupResult {
      const room = rooms.get(code);
      const seat = room?.seats.find((s) => s.seatId === seatId);
      if (!room || !seat) return { ok: false, message: 'Place introuvable.' };
      const result = applySetup(room, seat, msg);
      if (result.ok && !room.locked) touch(room);
      changed(room);
      return result;
    },

    /** Variante d'équipes (hôte) : les joueurs sont répartis de nouveau. */
    configureTeams(code: string, teams: TeamRule): void {
      const room = rooms.get(code);
      if (!room || room.locked) return;
      // « Chacun choisit » : on repart d'équipes vides, chacun choisit la sienne.
      if (teams.split === 'choice' && (room.teams.split !== 'choice' || room.teams.count === 0)) {
        for (const s of room.seats) s.team = null;
      }
      room.teams = teams;
      rebalance(room);
      touch(room);
      changed(room);
    },

    /** Hôte : un joueur passe à l'équipe suivante. */
    moveTeam(code: string, seatId: string): void {
      const room = rooms.get(code);
      const seat = room?.seats.find((s) => s.seatId === seatId);
      if (!room || !seat || room.locked || room.teams.count === 0 || !isJoined(seat)) return;
      const at = seat.team ? QUIZ_TEAMS.indexOf(seat.team) : -1;
      seat.team = QUIZ_TEAMS[(at + 1) % room.teams.count] ?? null;
      touch(room);
      changed(room);
    },

    /** Départ volontaire. */
    leave: (code: string, seatId: string) => removeSeat(code, seatId, 'left'),
    /** Retrait par l'hôte. */
    kick: (code: string, seatId: string) => removeSeat(code, seatId, 'kicked'),

    /** Lancement : salle verrouillée, arrivées inachevées libérées, plus de limite d'attente au salon. */
    start(code: string): void {
      const room = rooms.get(code);
      if (!room) return;
      for (const seat of room.seats.filter((s) => !isJoined(s))) removeSeat(code, seat.seatId, 'left');
      room.locked = true;
      clearTimeout(room.lobby);
      touch(room);
      changed(room);
    },

    /** « Rejouer » : la salle accepte de nouveau des joueurs, avec un nouveau délai d'attente. */
    reopen(code: string): void {
      const room = rooms.get(code);
      if (!room) return;
      room.locked = false;
      clearTimeout(room.lobby);
      room.lobby = setTimeout(() => close(code, 'expired'), ROOM_LOBBY_TTL_MS);
      touch(room);
      changed(room);
    },

    /** Activité de jeu (réponse, commande de l'hôte). */
    touch(code: string): void {
      const room = rooms.get(code);
      if (room) touch(room);
    },

    close: (code: string) => close(code, 'host'),

    /** Contenu du registre (métriques et tests d'effacement). */
    stats() {
      const seats = [...rooms.values()].flatMap((r) => r.seats);
      return {
        rooms: rooms.size,
        seats: seats.length,
        tokens: seats.filter((s) => s.token !== '').length,
        addresses: attempts.size(),
      };
    },

    /** Arrêt du serveur : tout est effacé, plus aucun minuteur. */
    dispose(): void {
      for (const room of [...rooms.values()]) erase(room);
      for (const limiter of [attempts, creations]) limiter.dispose();
    },
  };
}

export type Rooms = ReturnType<typeof createRooms>;
