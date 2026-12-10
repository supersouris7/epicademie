import type { FastifyBaseLogger } from 'fastify';
import { z } from 'zod';
import {
  ArenaAnswerSchema,
  ArenaCreateSchema,
  ArenaRespondSchema,
  chatText,
  ChatSendSchema,
  DuelAnswerSchema,
  DuelChatSchema,
  DuelCreateSchema,
  DuelJoinSchema,
  DuelReadySchema,
  QuizAnswerSchema,
  QuizConfigurePatchSchema,
  QuizKickSchema,
  QuizMoveSchema,
  QuizOpenSchema,
  QuizPauseSchema,
  QuizSetupSchema,
  TvPairSchema,
  REALTIME_REFUSALS,
  RealtimeAuthSchema,
  type ArenaReward,
  type ChatMessage,
  type ClientToServerEvents,
  type GuestAuth,
  type Profile,
  type QuizClosedReason,
} from '@epicademie/shared';
import type { Clock } from '../../core/clock.ts';
import type { Random } from '../../core/random.ts';
import type { ErrorReporter } from '../../core/observability/error-reporter.ts';
import type { Metrics } from '../../core/observability/metrics.ts';
import { createArenas } from './arena.ts';
import { clientIp } from './client-ip.ts';
import type { DuelAccessDeps } from './duel-access.ts';
import { createDuels, type Duels } from './duel.ts';
import type { PlayerSocket, Presence } from './presence.ts';
import { tokenBucket } from './rate-limiter.ts';
import { createQuiz, type Quiz } from './quiz.ts';
import { remoteView } from './quiz-views.ts';
import { createGatewayTv, fullRoom, screenRoom, tvRoom, type RealtimeServer } from './gateway-tv.ts';
import { createPairing, type Pairing } from './tv-pairing.ts';
import { createRooms, type Rooms, type Seat } from './rooms.ts';

/**
 * Passerelle temps réel (socket.io) : authentifie la connexion, valide chaque message avec les
 * schémas de @epicademie/shared, limite le débit, puis délègue à la présence et à l'arène.
 *
 * - Présence : un profil n'est ouvert que sur un seul appareil (2e connexion refusée).
 * - Messages : prédéfinis ou emoji seulement (pas de texte libre : sûr pour des enfants).
 * - Arène : invitation, puis tour par tour.
 * - Duel à distance : parties ouvertes, salon, même question pour les deux (docs/adr/0060-duel-salon.md). Un joueur n'est occupé que par
 *   un mode à la fois.
 * - Invités sans compte : un code de salle ouverte (ou un jeton de place) suffit ; aucun
 *   gestionnaire des joueurs inscrits ne leur est branché (docs/adr/0067-quiz-tv.md).
 */
export interface RealtimeDeps {
  readonly presence: Presence;
  /**
   * Profil demandé, s'il appartient à la famille de la session portée par les cookies de la
   * connexion (module comptes + profils) ; `null` sinon.
   */
  readonly authorize: (
    cookieHeader: string | undefined,
    profileId: string,
  ) => Promise<{ readonly profile: Profile; readonly familyId: string } | null>;
  /** Famille de la session portée par les cookies (écran TV), ou null. */
  readonly authorizeFamily: (cookieHeader: string | undefined) => Promise<string | null>;
  readonly clock: Clock;
  readonly random: Random;
  /** Amis actifs d'un profil (amitié acceptée et validée par les parents). */
  readonly friendsOf: (profileId: string) => Promise<string[]>;
  /** La famille peut-elle jouer ce chapitre (gratuit, ou abonnement) ? */
  readonly canPlayChapter: (familyId: string, chapterId: string) => Promise<boolean>;
  /**
   * Médailles d'un joueur (verrou et questions du Duel). Non fourni : aucune matière n'est
   * débloquée, tout duel est refusé.
   */
  readonly medalsOf?: DuelAccessDeps['medalsOf'];
  /** Crédite la récompense de participation à un duel et compte le duel (null : profil disparu). */
  readonly rewardDuel: (profileId: string, won: boolean) => Promise<Omit<ArenaReward, 'arenaId'> | null>;
  readonly logger: FastifyBaseLogger;
  readonly reporter: ErrorReporter;
  readonly metrics?: Metrics;
  /** Proxys de confiance devant le serveur (`TRUST_PROXY`) : adresse du client des invités. */
  readonly trustProxy: number;
}

export type { RealtimeServer } from './gateway-tv.ts';

/** Messages de discussion : 5 d'affilée, puis 1 toutes les 2 s. Autres actions : 20, puis 1 / 250 ms. */
const CHAT_BURST = 5;
const CHAT_REFILL_MS = 2_000;
const ACTION_BURST = 20;
const ACTION_REFILL_MS = 250;

/** Salles à code : les téléphones d'invités sont prévenus puis déconnectés quand leur place disparaît. */
function createGatewayRooms(
  io: RealtimeServer,
  { clock, random, metrics }: RealtimeDeps,
  hooks: { quiz?: Quiz },
  pairing: Pairing,
) {
  const dismiss = (seat: Seat, reason: QuizClosedReason) => {
    const socket = seat.connectionId ? io.sockets.sockets.get(seat.connectionId) : undefined;
    socket?.emit('quiz:closed', reason);
    socket?.disconnect(true);
  };
  return createRooms({
    clock,
    random,
    onClosed: (room, reason) => {
      hooks.quiz?.closed(room.code);
      pairing.release(room.code);
      io.to(tvRoom(room.familyId)).to(screenRoom(room.code)).emit('quiz:closed', reason);
      // Les télés liées sont déconnectées : leur jeton ne vaut plus rien, elles repartent d'un nouveau code.
      io.in(screenRoom(room.code)).disconnectSockets(true);
      for (const seat of room.seats) dismiss(seat, reason);
    },
    onSeatRemoved: (room, seat, reason) => {
      hooks.quiz?.seatRemoved(room, seat);
      dismiss(seat, reason);
    },
    onChange: (room) => hooks.quiz?.roomChanged(room),
    onHostAway: (room) => hooks.quiz?.hostAway(room.familyId),
    onCountChange: (n) => metrics?.openRooms.set(n),
    onCodeFailure: () => metrics?.roomCodeFailures.inc(),
  });
}

/** Salles à code et Quiz TV : les salles préviennent le Quiz (changements, départs), le Quiz envoie les vues. */
function createGatewayQuiz(io: RealtimeServer, deps: RealtimeDeps, pairing: Pairing) {
  const hooks: { quiz?: Quiz } = {};
  const rooms = createGatewayRooms(io, deps, hooks, pairing);
  const quiz = createQuiz({
    rooms,
    clock: deps.clock,
    random: deps.random,
    canPlayChapter: deps.canPlayChapter,
    emitHost: (familyId, view) => {
      // Une télé est appairée, ou l'hôte joue aussi : seules les télés reçoivent la question, quoi que déclare le client.
      // Sinon (« Utiliser cet écran »), l'appareil qui s'annonce comme écran de partie la reçoit aussi.
      const guarded =
        (io.sockets.adapter.rooms.get(screenRoom(view.code))?.size ?? 0) > 0 || pairing.hostPlays(view.code);
      io.to(screenRoom(view.code)).emit('quiz:host', view);
      if (guarded) io.to(tvRoom(familyId)).emit('quiz:host', remoteView(view));
      else {
        io.to(fullRoom(familyId)).emit('quiz:host', view);
        io.to(tvRoom(familyId)).except(fullRoom(familyId)).emit('quiz:host', remoteView(view));
      }
    },
    emitSeat: (connectionId, view) => io.sockets.sockets.get(connectionId)?.emit('quiz:seat', view),
    refuseHost: (familyId, message) => io.to(tvRoom(familyId)).emit('quiz:refused', message),
    refuseSeat: (connectionId, message) => io.sockets.sockets.get(connectionId)?.emit('quiz:refused', message),
  });
  hooks.quiz = quiz;
  return { rooms, quiz };
}

/** Téléphone invité : il prend sa place et reçoit son jeton ; rien d'autre ne lui est ouvert. */
function welcomeGuest(io: RealtimeServer, socket: PlayerSocket, rooms: Rooms, metrics?: Metrics) {
  if (!socket.data.guest) return;
  const { code, seatId } = socket.data.guest;
  const previous = rooms.get(code)?.seats.find((s) => s.seatId === seatId)?.connectionId;
  const seat = rooms.attach(code, seatId, socket.id);
  if (!seat) {
    socket.disconnect(true);
    return;
  }
  // Reprise avant que l'ancienne connexion soit tombée : elle est fermée.
  const old = previous ? io.sockets.sockets.get(previous) : undefined;
  old?.emit('replaced');
  old?.disconnect(true);
  socket.emit('quiz:joined', { seatId, token: seat.token });
  socket.on('disconnect', () => {
    rooms.disconnect(code, seatId, socket.id);
    metrics?.realtimeDisconnects.inc();
  });
}

const NO_MEDALS: DuelAccessDeps['medalsOf'] = () => Promise.resolve({ progress: [], disabled: new Set() });

/** Valide le message et le débit, puis exécute ; toute erreur est journalisée, jamais fatale. */
function binder(socket: PlayerSocket, { logger, reporter }: RealtimeDeps) {
  const actionLimit = tokenBucket(ACTION_BURST, ACTION_REFILL_MS);
  return <S extends z.ZodType>(
    event: keyof ClientToServerEvents,
    schema: S | null,
    handler: (msg: z.output<S>) => void | Promise<void>,
    limit = actionLimit,
  ) => {
    const failed = (err: unknown) => reporter.capture(err, { source: 'realtime', event });
    socket.on(event, (raw?: unknown) => {
      if (!limit.take()) return;
      const parsed = schema ? schema.safeParse(raw) : { success: true as const, data: undefined };
      if (!parsed.success) {
        logger.debug({ event }, 'message temps réel invalide ignoré');
        return;
      }
      try {
        void handler(parsed.data as z.output<S>)?.catch(failed);
      } catch (err) {
        failed(err);
      }
    });
  };
}

/** Messages du Duel d'un joueur inscrit (aucun n'est ouvert aux invités ni à l'écran TV). */
function bindDuel(on: ReturnType<typeof binder>, duels: Duels, profile: Profile) {
  on('duel:create', DuelCreateSchema, (msg) => duels.create(profile, msg));
  on('duel:join', DuelJoinSchema, (msg) => duels.join(profile.id, msg));
  on('duel:ready', DuelReadySchema, (msg) => duels.ready(profile.id, msg));
  on('duel:chat', DuelChatSchema, (msg) => duels.chat(profile.id, msg));
  on('duel:answer', DuelAnswerSchema, (msg) => duels.answer(profile.id, msg));
  on('duel:rematch', null, () => duels.rematch(profile.id));
  on('duel:leave', null, () => duels.leave(profile.id));
}

/** Écran de la famille : commande de la salle (aucun message d'invité ni de joueur inscrit ne passe ici). */
function bindQuizHost(
  socket: PlayerSocket,
  on: ReturnType<typeof binder>,
  quiz: Quiz,
  familyId: string,
  tv: {
    readonly pair: (code: string, label: string) => void;
    readonly plays: (familyId: string) => void;
    readonly announce: (familyId: string) => void;
  },
) {
  on('quiz:open', QuizOpenSchema, (msg) => {
    if (msg?.screen) void socket.join(fullRoom(familyId));
    else void socket.leave(fullRoom(familyId));
    quiz.open(familyId, socket.id);
    tv.announce(familyId);
  });
  on('quiz:plays', null, () => tv.plays(familyId));
  on('tv:pair', TvPairSchema, ({ code, label }) => tv.pair(code, label ?? ''));
  on('quiz:configure', QuizConfigurePatchSchema, (msg) => quiz.configure(familyId, msg));
  on('quiz:kick', QuizKickSchema, ({ seatId }) => quiz.kick(familyId, seatId));
  on('quiz:move', QuizMoveSchema, ({ seatId }) => quiz.move(familyId, seatId));
  on('quiz:start', null, () => quiz.start(familyId));
  on('quiz:pause', QuizPauseSchema, ({ paused }) => quiz.pause(familyId, paused));
  on('quiz:replay', null, () => quiz.replay(familyId));
  on('quiz:close', null, () => quiz.close(familyId));
}

/** Téléphone invité : pseudo, niveau, équipe, réponse, départ. Aucune discussion, aucun texte libre autre que le pseudo. */
function bindQuizGuest(
  on: ReturnType<typeof binder>,
  quiz: Quiz,
  rooms: Rooms,
  { code, seatId }: { readonly code: string; readonly seatId: string },
  connectionId: string,
) {
  on('quiz:setup', QuizSetupSchema, (msg) => quiz.setup(code, seatId, connectionId, msg));
  on('quiz:answer', QuizAnswerSchema, (msg) => quiz.answer(code, seatId, msg));
  on('quiz:leave', null, () => rooms.leave(code, seatId));
}

/** Écran de commande de l'hôte : session de la famille (cookie), aucun profil. */
function admitHost(socket: PlayerSocket, deps: RealtimeDeps, next: (err?: Error) => void) {
  deps
    .authorizeFamily(socket.handshake.headers.cookie)
    .then((familyId) => {
      if (!familyId) {
        next(new Error(REALTIME_REFUSALS.unknownProfile));
        return;
      }
      socket.data.familyId = familyId;
      socket.data.tv = true;
      next();
    })
    .catch((err: unknown) => {
      deps.reporter.capture(err, { source: 'realtime' });
      next(new Error('Connexion impossible pour le moment'));
    });
}

export function attachRealtime(io: RealtimeServer, deps: RealtimeDeps) {
  const { presence, reporter, metrics } = deps;
  const arenas = createArenas({
    presence,
    clock: deps.clock,
    random: deps.random,
    onBusyChange: () => {
      // Une partie d'arène a pu prendre un joueur invité en duel.
      duels.prune();
      broadcastPresence();
    },
    onCountChange: (n) => metrics?.openArenas.set(n),
    onView: (view, playerIds) => {
      // Écran TV : la famille des joueurs (connus de la présence, ou dernière famille vue).
      const family = playerIds.map((id) => presence.familyOf(id)).find(Boolean) ?? arenaFamily.get(view.id);
      if (!family) return;
      arenaFamily.set(view.id, family);
      io.to(tvRoom(family)).emit('arena', view);
      if (view.phase === 'over') arenaFamily.delete(view.id);
    },
    onOver: (arenaId, participantIds, winnerId) => {
      for (const id of participantIds) {
        deps
          .rewardDuel(id, id === winnerId)
          .then((reward) => {
            if (reward) presence.emit(id, 'arena:reward', { arenaId, ...reward });
          })
          .catch((err: unknown) => reporter.capture(err, { source: 'realtime', event: 'arena:reward' }));
      }
    },
  });
  const arenaFamily = new Map<string, string>();
  const duels = createDuels({
    presence,
    clock: deps.clock,
    random: deps.random,
    canPlayChapter: deps.canPlayChapter,
    medalsOf: deps.medalsOf ?? NO_MEDALS,
    isBusyElsewhere: arenas.isBusy,
    onStart: (ids) => ids.forEach(arenas.withdraw),
    onBusyChange: () => broadcastPresence(),
    onCountChange: (n) => metrics?.openDuels.set(n),
  });
  const isBusy = (id: string) => arenas.isBusy(id) || duels.isBusy(id);
  const pairing = createPairing({ clock: deps.clock, random: deps.random });
  const { rooms, quiz: game } = createGatewayQuiz(io, deps, pairing);
  const tv = createGatewayTv({ io, deps, pairing, rooms, game });

  /** Chaque joueur reçoit la liste de ses connectés : sa famille et ses amis actifs (jamais les autres). */
  const broadcastPresence = () => {
    for (const id of presence.allIds()) presence.emit(id, 'presence', presence.visibleTo(id, isBusy));
    metrics?.onlinePlayers.set(presence.count());
  };
  presence.onChanged(() => {
    // Liaison retirée (amitié) : le duel concerné s'arrête.
    duels.prune();
    broadcastPresence();
  });

  /** Invité : pas de session ; code de salle ouverte ou jeton de place, tentatives limitées. */
  const admitGuest = (socket: PlayerSocket, { code, token }: GuestAuth, next: (err?: Error) => void) => {
    const { address, headers } = socket.handshake;
    const entry = rooms.joinGuest(clientIp(address, headers['x-forwarded-for'], deps.trustProxy), code, token);
    if (!entry.ok) {
      next(new Error(REALTIME_REFUSALS[entry.reason]));
      return;
    }
    socket.data.guest = { code: entry.room.code, seatId: entry.seat.seatId };
    next();
  };

  // Authentification de la connexion : session de la famille (cookie), profil de cette famille,
  // pas déjà ouvert ailleurs ; ou invité d'une salle.
  io.use((socket, next) => {
    const auth = RealtimeAuthSchema.safeParse(socket.handshake.auth);
    if (!auth.success) {
      next(new Error(REALTIME_REFUSALS.unknownProfile));
      return;
    }
    if ('guest' in auth.data) {
      admitGuest(socket, auth.data.guest, next);
      return;
    }
    if ('display' in auth.data) {
      tv.admit(socket, auth.data.display.token, next);
      return;
    }
    if ('tv' in auth.data) {
      admitHost(socket, deps, next);
      return;
    }
    deps
      .authorize(socket.handshake.headers.cookie, auth.data.profileId)
      .then((found) => {
        if (!found) next(new Error(REALTIME_REFUSALS.unknownProfile));
        else {
          socket.data.profile = found.profile;
          socket.data.familyId = found.familyId;
          return deps.friendsOf(found.profile.id).then((ids) => {
            socket.data.friendIds = ids;
            next();
          });
        }
      })
      .catch((err: unknown) => {
        reporter.capture(err, { source: 'realtime' });
        next(new Error('Connexion impossible pour le moment'));
      });
  });

  io.on('connection', (socket) => {
    if (socket.data.display) {
      tv.connect(socket, binder(socket, deps));
      return;
    }
    if (socket.data.guest) {
      welcomeGuest(io, socket, rooms, metrics);
      bindQuizGuest(binder(socket, deps), game, rooms, socket.data.guest, socket.id);
      return;
    }
    if (socket.data.tv) {
      // Écran TV : rejoint la diffusion de sa famille et reçoit la partie en cours, s'il y en a.
      const familyId = socket.data.familyId;
      void socket.join(tvRoom(familyId));
      const current = presence
        .onlineIds(familyId)
        .map((id) => arenas.viewOf(id))
        .find((v) => v !== null);
      if (current) socket.emit('arena', current);
      bindQuizHost(socket, binder(socket, deps), game, familyId, {
        pair: (code, label) => tv.pair(familyId, code, label, socket),
        plays: (id) => tv.plays(id),
        announce: tv.announce,
      });
      socket.on('disconnect', () => rooms.hostDisconnected(socket.id));
      return;
    }
    const profile = socket.data.profile;
    // Le dernier appareil prend la main (nouvel appareil, ou reconnexion après une coupure dont
    // l'ancienne connexion n'est pas encore tombée) : l'ancienne est prévenue puis fermée.
    const previous = presence.socketOf(profile.id);
    presence.join(socket, profile, socket.data.familyId, socket.data.friendIds);
    if (previous && previous !== socket) {
      previous.emit('replaced');
      previous.disconnect(true);
    }
    broadcastPresence();
    // Reconnexion pendant une arène : le joueur reprend sa place et reçoit l'état en cours.
    arenas.reconnected(profile.id);
    const current = arenas.viewOf(profile.id);
    if (current) socket.emit('arena', current);
    duels.reconnected(profile.id);

    const chatLimit = tokenBucket(CHAT_BURST, CHAT_REFILL_MS);
    const on = binder(socket, deps);

    on(
      'chat',
      ChatSendSchema,
      ({ to, payload }) => {
        const text = chatText(payload);
        if (!text || to === profile.id || !presence.linked(profile.id, to)) return;
        const out: ChatMessage = {
          from: { id: profile.id, name: profile.name, hero: profile.hero },
          text,
          at: Date.now(),
        };
        presence.emit(to, 'chat', out);
      },
      chatLimit,
    );
    // On n'invite que des joueurs de sa famille ou ses amis, sur un chapitre que la famille peut jouer.
    on('arena:create', ArenaCreateSchema, (msg) => {
      deps
        .canPlayChapter(socket.data.familyId, msg.chapterId)
        .then((ok) => {
          if (!ok || duels.isBusy(profile.id)) return;
          const invite = msg.invite.filter((id) => presence.linked(profile.id, id) && !duels.isBusy(id));
          arenas.create(profile, { ...msg, invite });
        })
        .catch((err: unknown) => reporter.capture(err, { source: 'realtime', event: 'arena:create' }));
    });
    on('arena:respond', ArenaRespondSchema, ({ arenaId, accept }) => {
      if (!accept || !duels.isBusy(profile.id)) arenas.respond(profile.id, arenaId, accept);
    });
    on('arena:start', null, () => arenas.start(profile.id));
    on('arena:answer', ArenaAnswerSchema, ({ response }) => arenas.answer(profile.id, response));
    on('arena:leave', null, () => arenas.leave(profile.id));
    bindDuel(on, duels, profile);

    socket.on('disconnect', () => {
      presence.leave(socket, profile.id);
      // Connexion remplacée par un autre appareil : le joueur est toujours là.
      // Sinon, pas d'élimination immédiate : le temps de revenir (voir ARENA_GRACE_MS).
      if (!presence.isOnline(profile.id)) {
        arenas.disconnected(profile.id);
        duels.disconnected(profile.id);
      }
      metrics?.realtimeDisconnects.inc();
      broadcastPresence();
    });
  });

  return {
    /** Registre des salles à code (Quiz TV). */
    rooms,
    /** Arrêt propre : minuteurs coupés, connexions fermées. */
    async close(): Promise<void> {
      arenas.dispose();
      duels.dispose();
      game.dispose();
      rooms.dispose();
      tv.dispose();
      pairing.dispose();
      await io.close();
    },
  };
}
