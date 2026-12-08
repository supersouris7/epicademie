import type { Server } from 'socket.io';
import {
  REALTIME_REFUSALS,
  TV_CODE_TTL_MS,
  type ClientToServerEvents,
  type ServerToClientEvents,
} from '@epicademie/shared';
import { clientIp, rateKey } from './client-ip.ts';
import type { PlayerSocket, SocketData } from './presence.ts';
import type { Quiz } from './quiz.ts';
import type { Rooms } from './rooms.ts';
import type { Pairing } from './tv-pairing.ts';

export type RealtimeServer = Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;

/** Diffusion de l'écran de commande d'une famille (hôte). */
export const tvRoom = (familyId: string) => `tv:${familyId}`;
/** Écrans de partie d'une famille (appareil « Utiliser cet écran ») : ils reçoivent la question. */
export const fullRoom = (familyId: string) => `full:${familyId}`;
/** Télés appairées à une salle : elles reçoivent la vue de l'écran, rien d'autre. */
export const screenRoom = (code: string) => `screen:${code}`;

/** Télés simultanées par adresse (plusieurs télés d'un même foyer, pas davantage). */
const MAX_DISPLAYS_PER_IP = 8;
/** Marge avant l'expiration d'un code : la télé en affiche un nouveau un peu avant. */
const RENEW_MARGIN_MS = 5_000;

export interface GatewayTvDeps {
  readonly io: RealtimeServer;
  readonly deps: { readonly trustProxy: number };
  readonly pairing: Pairing;
  readonly rooms: Rooms;
  readonly game: Quiz;
}

/**
 * Télés appairées (docs/adr/0067-quiz-tv.md) : code d'appairage, jeton d'affichage, abonnement à la vue d'une salle.
 * Une télé ne peut rien commander : aucune commande d'hôte ne lui est branchée, seul `tv:unlink` (elle-même) l'est.
 */
export function createGatewayTv({ io, deps, pairing, rooms, game }: GatewayTvDeps) {
  /** Télés connectées par adresse : plafond contre l'accumulation de connexions publiques. */
  const perIp = new Map<string, number>();
  const ipKey = (socket: PlayerSocket) =>
    rateKey(clientIp(socket.handshake.address, socket.handshake.headers['x-forwarded-for'], deps.trustProxy));
  /** Renouvellement du code affiché par chaque télé en attente. */
  const codeTimers = new Map<string, NodeJS.Timeout>();

  /** L'hôte sait combien de télés affichent sa salle. */
  const announce = (familyId: string) => {
    const room = rooms.ofFamily(familyId);
    const count = room ? (io.sockets.adapter.rooms.get(screenRoom(room.code))?.size ?? 0) : 0;
    io.to(tvRoom(familyId)).emit('tv:screens', count);
  };
  const familyOf = (socket: PlayerSocket) => {
    const room = socket.data.display?.room;
    return room ? rooms.get(room)?.familyId : undefined;
  };
  const stopCode = (socket: PlayerSocket) => {
    clearTimeout(codeTimers.get(socket.id));
    codeTimers.delete(socket.id);
    pairing.forget(socket.id);
  };

  /** Télé en attente : un code, renouvelé avant son expiration. */
  const showCode = (socket: PlayerSocket) => {
    const issued = pairing.issue(socket.id, ipKey(socket));
    if (issued) socket.emit('tv:code', issued);
    else socket.emit('quiz:refused', REALTIME_REFUSALS.displayBusy);
    codeTimers.set(
      socket.id,
      setTimeout(() => showCode(socket), TV_CODE_TTL_MS - RENEW_MARGIN_MS),
    );
  };

  /** Télé liée à une salle : elle reçoit la vue de l'écran et la suit. */
  const attach = (socket: PlayerSocket, room: string, token: string, label: string) => {
    if (!socket.data.display) return;
    socket.data.display = { room, token, label };
    stopCode(socket);
    void socket.join(screenRoom(room));
    socket.emit('tv:paired', { token, label });
    const view = game.viewOf(room);
    if (view) socket.emit('quiz:host', view);
    const family = rooms.get(room)?.familyId;
    if (family) announce(family);
  };

  return {
    announce,

    /** Hôte authentifié : lie la télé qui affiche ce code à sa salle. */
    pair(familyId: string, rawCode: string, label: string, host: PlayerSocket): void {
      const refuse = (message: string): void => {
        io.to(tvRoom(familyId)).emit('quiz:refused', message);
      };
      const room = rooms.ofFamily(familyId);
      if (!room) {
        refuse('Ouvre d’abord le Quiz TV, puis saisis le code de la télé.');
        return;
      }
      const claim = pairing.claim(familyId, rawCode, ipKey(host));
      if (!claim.ok) {
        refuse(
          claim.reason === 'tooManyAttempts'
            ? REALTIME_REFUSALS.tooManyAttempts
            : 'Ce code ne marche pas : regarde la télé, il change toutes les 2 minutes.',
        );
        return;
      }
      const display = io.sockets.sockets.get(claim.displayId);
      // Une télé déjà liée n'a plus de code : seule une télé en attente peut être appairée.
      if (!display?.connected || display.data.display?.room !== null) {
        refuse('Cette télé ne répond plus : un nouveau code va s’afficher.');
        return;
      }
      const { token, evicted } = pairing.bind(room.code, label);
      // Une télé déliée (au-delà de 5) ne reçoit plus la vue : sa socket est fermée, elle repart d'un nouveau code.
      for (const id of io.sockets.adapter.rooms.get(screenRoom(room.code)) ?? []) {
        const old = io.sockets.sockets.get(id);
        if (old?.data.display?.token && evicted.includes(old.data.display.token)) old.disconnect(true);
      }
      attach(display, room.code, token, label);
    },

    /** L'hôte joue aussi : possible seulement avec une télé appairée ; sa télécommande ne reçoit plus la question. */
    plays(familyId: string): void {
      const room = rooms.ofFamily(familyId);
      const screens = room ? (io.sockets.adapter.rooms.get(screenRoom(room.code))?.size ?? 0) : 0;
      if (!room || screens === 0) {
        io.to(tvRoom(familyId)).emit('quiz:refused', 'Pour jouer aussi, affiche d’abord la partie sur une télé.');
        return;
      }
      if (game.viewOf(room.code)?.phase === 'question') {
        io.to(tvRoom(familyId)).emit('quiz:refused', 'Tu pourras jouer aussi entre deux questions.');
        return;
      }
      pairing.markHostPlays(room.code);
    },

    /** Connexion d'une télé : sans jeton, en attente d'un code ; avec un jeton, liée à sa salle si elle existe encore. */
    admit(socket: PlayerSocket, token: string | undefined, next: (err?: Error) => void): void {
      const key = ipKey(socket);
      if ((perIp.get(key) ?? 0) >= MAX_DISPLAYS_PER_IP) {
        next(new Error(REALTIME_REFUSALS.displayBusy));
        return;
      }
      perIp.set(key, (perIp.get(key) ?? 0) + 1);
      socket.on('disconnect', () => {
        const left = (perIp.get(key) ?? 1) - 1;
        if (left <= 0) perIp.delete(key);
        else perIp.set(key, left);
      });
      if (token === undefined) {
        socket.data.display = { room: null, label: '', token: null };
        next();
        return;
      }
      const bound = pairing.resolve(token);
      if (!bound || !rooms.get(bound.room)) {
        next(new Error(REALTIME_REFUSALS.displayExpired));
        return;
      }
      socket.data.display = { room: bound.room, label: bound.label, token };
      next();
    },

    /** Télé admise : code ou salle. Lecture seule ; seul `tv:unlink` lui est ouvert, et il ne touche qu'elle-même. */
    connect(socket: PlayerSocket, on: (event: 'tv:unlink', schema: null, handler: () => void) => void): void {
      const { room, token, label } = socket.data.display ?? { room: null, token: null, label: '' };
      if (room !== null && token !== null) attach(socket, room, token, label);
      else showCode(socket);
      on('tv:unlink', null, () => {
        const current = socket.data.display;
        if (current?.token) pairing.unbind(current.token);
        socket.disconnect(true);
      });
      socket.on('disconnect', () => {
        stopCode(socket);
        const family = familyOf(socket);
        if (family) announce(family);
      });
    },

    dispose(): void {
      for (const t of codeTimers.values()) clearTimeout(t);
      codeTimers.clear();
    },
  };
}
