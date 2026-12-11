import { timingSafeEqual } from 'node:crypto';
import { balanceTeams } from '@epicademie/engine';
import {
  QUIZ_TEAMS,
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
  ROOM_MAX_SEATS,
  type QuizClosedReason,
  type QuizIdentity,
  type QuizSplit,
} from '@epicademie/shared';

/**
 * Modèle des salles du Quiz TV (docs/adr/0067-quiz-tv.md) : places, salles, copies sans minuteurs, jetons, équipes.
 * Rien ici n'agit sur un registre : voir `rooms.ts`.
 */

/** Place d'une salle. Pseudo et niveau restent vides tant que le joueur n'a pas fini son arrivée. */
export interface Seat extends QuizIdentity {
  /** Jeton de reprise. */
  readonly token: string;
  /** Connexion qui tient la place ; null : déconnecté. */
  readonly connectionId: string | null;
  /** Voir les réponses sur le téléphone (accessibilité). */
  readonly labels: boolean;
}

/** Pseudo et niveau choisis : le joueur est dans la partie. */
export const isJoined = (seat: Pick<Seat, 'name' | 'grade'>) => seat.name !== '' && seat.grade !== null;

export interface TeamRule {
  /** Nombre d'équipes ; 0 : chacun pour soi. */
  readonly count: number;
  readonly split: QuizSplit;
}

export interface Room {
  readonly code: string;
  /** Famille hôte : seul son écran commande la salle ; ses chapitres servent aux questions. */
  readonly familyId: string;
  /** Partie lancée : plus personne n'entre (les places existantes se reprennent). */
  readonly locked: boolean;
  readonly seats: readonly Seat[];
  readonly teams: TeamRule;
}

export type SeatRemoval = Extract<QuizClosedReason, 'kicked' | 'left' | 'disconnected'>;
export type RoomClosure = Extract<QuizClosedReason, 'host' | 'expired' | 'host-left'>;

export type EnterRefusal =
  'unknownCode' | 'roomFull' | 'inProgress' | 'roomUnavailable' | 'tooManyAttempts' | 'tooManySeats';
export type EnterResult =
  | { readonly ok: true; readonly room: Room; readonly seat: Seat }
  | { readonly ok: false; readonly reason: EnterRefusal };

export type SetupResult = { readonly ok: true } | { readonly ok: false; readonly message: string };

export type MutableSeat = { -readonly [K in keyof Seat]: Seat[K] } & {
  grace?: NodeJS.Timeout;
  setup?: NodeJS.Timeout;
  renames: number;
};

export interface LiveRoom {
  readonly code: string;
  readonly familyId: string;
  locked: boolean;
  teams: TeamRule;
  readonly seats: MutableSeat[];
  host: string | null;
  lobby?: NodeJS.Timeout;
  idle?: NodeJS.Timeout;
  max?: NodeJS.Timeout;
  hostGrace?: NodeJS.Timeout;
}

/** Copie d'une place, sans ses minuteurs ni son compteur de pseudos. */
export const copy = (seat: MutableSeat): Seat => ({
  seatId: seat.seatId,
  name: seat.name,
  avatar: seat.avatar,
  grade: seat.grade,
  team: seat.team,
  token: seat.token,
  connectionId: seat.connectionId,
  labels: seat.labels,
});

export const snapshot = (room: LiveRoom): Room => ({
  code: room.code,
  familyId: room.familyId,
  locked: room.locked,
  seats: room.seats.map(copy),
  teams: room.teams,
});

/** Comparaison des jetons de place en temps constant. */
const sameToken = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Place tenue avec ce jeton, s'il y en a une. */
export const ownSeat = (room: LiveRoom, token: string | undefined) =>
  token === undefined ? undefined : room.seats.find((s) => sameToken(s.token, token));

/** Équipes : répartition automatique équilibrée, ou équipes gardées (« chacun choisit »). */
export function rebalance(room: LiveRoom): void {
  const players = room.seats.filter(isJoined);
  const { count, split } = room.teams;
  if (count === 0) {
    for (const s of room.seats) s.team = null;
    return;
  }
  const current = players.map((p) => (p.team ? QUIZ_TEAMS.indexOf(p.team) : null));
  if (split === 'auto') {
    balanceTeams(current, count).forEach((t, i) => {
      const seat = players[i];
      if (seat) seat.team = QUIZ_TEAMS[t] ?? null;
    });
    return;
  }
  players.forEach((p, i) => {
    const t = current[i] ?? null;
    p.team = t !== null && t < count ? (QUIZ_TEAMS[t] ?? null) : null;
  });
}

/**
 * Pourquoi une arrivée est refusée, s'il y a lieu. Un jeton présenté mais inconnu (salle fermée, place retirée) est
 * refusé : jamais une nouvelle place.
 */
export function entryRefusal(room: LiveRoom | undefined, mine: boolean, hasToken: boolean): EnterRefusal | null {
  if (!room) return hasToken ? 'roomUnavailable' : 'unknownCode';
  if (mine) return null;
  if (hasToken) return 'roomUnavailable';
  if (room.locked) return 'inProgress';
  return room.seats.length >= ROOM_MAX_SEATS ? 'roomFull' : null;
}

/** Tirages d'un code libre avant d'abandonner (2,4 millions de combinaisons). */
const CODE_DRAWS = 100;

/** Code de salle de 5 consonnes, libre parmi les salles ouvertes (null : aucun trouvé). */
export function drawCode(taken: (code: string) => boolean, random: { int: (max: number) => number }): string | null {
  for (let draw = 0; draw < CODE_DRAWS; draw++) {
    const code = Array.from({ length: ROOM_CODE_LENGTH }, () =>
      ROOM_CODE_ALPHABET.charAt(random.int(ROOM_CODE_ALPHABET.length)),
    ).join('');
    if (!taken(code)) return code;
  }
  return null;
}
