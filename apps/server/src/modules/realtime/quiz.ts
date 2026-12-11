import { levelSchedule, presentLevels } from '@epicademie/engine';
import {
  DEFAULT_QUIZ_CONFIG,
  QuizConfigSchema,
  type QuizAnswer,
  type QuizConfigurePatch,
  type QuizHostView,
  type QuizSeatView,
  type QuizSetup,
} from '@epicademie/shared';
import type { Clock } from '../../core/clock.ts';
import type { Random } from '../../core/random.ts';
import { createFlow, launchProblem } from './quiz-flow.ts';
import { blankPlayer, current, inQuestion, joined, newGame, stateOf, type Game } from './quiz-game.ts';
import { planQuestions } from './quiz-questions.ts';
import { hostView, seatView } from './quiz-views.ts';
import type { Room, Rooms, Seat } from './rooms.ts';

/**
 * Orchestrateur du Quiz TV (docs/adr/0067-quiz-tv.md) : commandes de l'écran de la famille, réponses des téléphones,
 * lancement d'une partie dans une salle. Tout est calculé ici : le téléphone n'envoie que sa réponse, le temps est
 * mesuré à la réception, la bonne réponse ne part qu'à la révélation. Déroulé : `quiz-flow.ts` ; vues : `quiz-views.ts`.
 */

export interface QuizDeps {
  readonly rooms: Rooms;
  readonly clock: Pick<Clock, 'now'>;
  readonly random: Pick<Random, 'seed'>;
  /** La famille hôte peut-elle jouer ce chapitre (chapitres gratuits, ou abonnement) ? */
  readonly canPlayChapter: (familyId: string, chapterId: string) => Promise<boolean>;
  readonly emitHost: (familyId: string, view: QuizHostView) => void;
  readonly emitSeat: (connectionId: string, view: QuizSeatView) => void;
  /** Refus à montrer à l'hôte (lancement impossible…). */
  readonly refuseHost: (familyId: string, message: string) => void;
  readonly refuseSeat: (connectionId: string, message: string) => void;
}

export function createQuiz(deps: QuizDeps) {
  const { rooms, clock } = deps;
  const games = new Map<string, Game>();
  const now = () => clock.now().getTime();

  /**
   * Dernière vue envoyée, par partie et par destinataire (écran de la famille, ou connexion d'une place) :
   * on ne renvoie une vue que si elle a changé (un réglage qui ne change rien pour un téléphone ne lui
   * envoie rien). Le temps restant n'en fait pas partie : le client compte à rebours avec sa propre horloge.
   */
  const sent = new Map<string, Map<string, string>>();
  const fingerprint = (view: QuizHostView | QuizSeatView): string =>
    JSON.stringify({
      ...view,
      clock: view.clock ? { index: view.clock.index, total: view.clock.total, duration: view.clock.duration } : null,
    });

  /** Met à jour l'écran de la famille et les téléphones dont la vue a changé. */
  const push = (g: Game) => {
    const room = rooms.get(g.code);
    if (!room) return;
    let cache = sent.get(g.code);
    if (!cache) {
      cache = new Map();
      sent.set(g.code, cache);
    }
    const at = now();
    const live = new Set<string>();
    const hostKey = 'host';
    live.add(hostKey);
    const host = hostView(g, room, at);
    const hostMark = fingerprint(host);
    if (cache.get(hostKey) !== hostMark) {
      cache.set(hostKey, hostMark);
      deps.emitHost(g.familyId, host);
    }
    for (const seat of room.seats) {
      if (!seat.connectionId) continue;
      live.add(seat.connectionId);
      const view = seatView(g, room, seat, at);
      const mark = fingerprint(view);
      if (cache.get(seat.connectionId) !== mark) {
        cache.set(seat.connectionId, mark);
        deps.emitSeat(seat.connectionId, view);
      }
    }
    for (const key of [...cache.keys()]) if (!live.has(key)) cache.delete(key);
  };
  const flow = createFlow({ rooms, now, push });

  const gameOf = (familyId: string): { g: Game; room: Room } | null => {
    const room = rooms.ofFamily(familyId);
    const g = room ? games.get(room.code) : undefined;
    return g && room ? { g, room } : null;
  };

  /** Tirage des questions des niveaux présents ; refus motivé si le contenu manque. */
  const launch = async (g: Game, room: Room): Promise<void> => {
    const levels = presentLevels(joined(room).flatMap((s) => (s.grade ? [s.grade] : [])));
    const plan = levelSchedule(levels, g.config.questions);
    const planned = await planQuestions({
      subjects: g.config.subjects,
      schedule: plan,
      canPlay: (chapterId) => deps.canPlayChapter(g.familyId, chapterId),
      random: deps.random,
    });
    if (!planned || !rooms.get(g.code)) {
      rooms.reopen(g.code);
      deps.refuseHost(g.familyId, 'Pas assez de questions dans ces matières : choisis-en d’autres.');
      return;
    }
    g.planned = planned;
    g.schedule = plan;
    g.levels = levels;
    g.index = 0;
    g.players = new Map(joined(room).map((s) => [s.seatId, blankPlayer()]));
    flow.announce(g);
  };

  return {
    /** L'écran de la famille ouvre sa salle (ou retrouve celle qui est ouverte) et reçoit son état. */
    open(familyId: string, connectionId: string): void {
      const room = rooms.open(familyId, connectionId);
      if (!room) {
        deps.refuseHost(familyId, 'Impossible d’ouvrir une salle pour le moment.');
        return;
      }
      let g = games.get(room.code);
      if (!g) {
        g = newGame(room.code, familyId, DEFAULT_QUIZ_CONFIG);
        games.set(room.code, g);
      }
      push(g);
    },

    /** Réglages de l'hôte, au salon seulement. */
    configure(familyId: string, patch: QuizConfigurePatch): void {
      const found = gameOf(familyId);
      if (found?.g.phase !== 'lobby' || found.g.starting) return;
      const { g } = found;
      const merged = QuizConfigSchema.safeParse({ ...g.config, ...patch });
      if (!merged.success) return;
      g.config = { ...merged.data, subjects: [...new Set(merged.data.subjects)] };
      rooms.configureTeams(g.code, {
        count: g.config.mode === 'teams' ? g.config.teams : 0,
        split: g.config.split,
      });
      rooms.touch(g.code);
      push(g);
    },

    kick(familyId: string, seatId: string): void {
      const found = gameOf(familyId);
      if (found) rooms.kick(found.g.code, seatId);
    },

    move(familyId: string, seatId: string): void {
      const found = gameOf(familyId);
      if (found?.g.phase === 'lobby') rooms.moveTeam(found.g.code, seatId);
    },

    /** Lancement : salle verrouillée, questions tirées pour les niveaux présents, première annonce. */
    async start(familyId: string): Promise<void> {
      const found = gameOf(familyId);
      if (found?.g.phase !== 'lobby' || found.g.starting) return;
      const { g } = found;
      const problem = launchProblem(g, found.room);
      if (problem) {
        deps.refuseHost(familyId, problem);
        return;
      }
      g.starting = true;
      // Verrou immédiat : personne ne peut plus entrer pendant le tirage des questions.
      rooms.start(g.code);
      try {
        const room = rooms.get(g.code);
        if (room) await launch(g, room);
      } finally {
        g.starting = false;
      }
    },

    /** Pause ou reprise (aucun avantage pour personne : le temps s'arrête). */
    pause(familyId: string, paused: boolean): void {
      const found = gameOf(familyId);
      if (!found || (!inQuestion(found.g) && found.g.phase !== 'ranking') || paused === found.g.paused) return;
      if (paused) flow.pause(found.g);
      else flow.resume(found.g);
      rooms.touch(found.g.code);
      push(found.g);
    },

    /** « Rejouer » : retour au salon avec les mêmes joueurs, salle rouverte. */
    replay(familyId: string): void {
      const found = gameOf(familyId);
      if (found?.g.phase !== 'over') return;
      flow.reset(found.g);
      rooms.reopen(found.g.code);
      push(found.g);
    },

    /** Vue de l'écran pour une salle (télé qui se (re)connecte), ou null. */
    viewOf(code: string): QuizHostView | null {
      const g = games.get(code);
      const room = rooms.get(code);
      return g && room ? hostView(g, room, now()) : null;
    },

    /** L'écran de commande de l'hôte est parti : la partie se met en pause (le temps s'arrête). */
    hostAway(familyId: string): void {
      this.pause(familyId, true);
    },

    close(familyId: string): void {
      const room = rooms.ofFamily(familyId);
      if (room) rooms.close(room.code);
    },

    /** Pseudo, niveau, portrait, équipe, libellés d'un téléphone. */
    setup(code: string, seatId: string, connectionId: string, msg: QuizSetup): void {
      const result = rooms.setup(code, seatId, msg);
      if (!result.ok) deps.refuseSeat(connectionId, result.message);
    },

    /** Réponse d'un téléphone : seul le joueur du niveau visé, une fois, dans le temps. */
    answer(code: string, seatId: string, { index, choice }: QuizAnswer): void {
      const g = games.get(code);
      const p = g && stateOf(g, seatId);
      if (!g || !p || g.phase !== 'question' || g.pausedAt !== null) return;
      const at = now();
      const q = current(g);
      // Numéro de la question, niveau visé, une seule réponse, dans le temps, un choix parmi les réponses
      // proposées : le reste est ignoré.
      if (!q || index !== g.index + 1 || !p.responder || p.answer !== null || at > g.deadline) return;
      if (choice >= q.options.length) return;
      p.answer = choice;
      p.elapsed = at - g.questionStart;
      rooms.touch(code);
      flow.checkAllAnswered(g);
      push(g);
    },

    /** Une place a changé (arrivée, pseudo, connexion, équipe) : les écrans suivent. */
    roomChanged(room: Room): void {
      const g = games.get(room.code);
      if (!g) return;
      flow.checkAllAnswered(g);
      push(g);
    },

    /** Une place est libérée : son joueur sort de la partie. Plus personne : la partie s'arrête. */
    seatRemoved(room: Room, seat: Seat): void {
      const g = games.get(room.code);
      if (!g) return;
      g.players.delete(seat.seatId);
      if (g.phase !== 'lobby' && g.phase !== 'over' && g.players.size === 0) flow.finish(g);
    },

    /** La salle est fermée : la partie et ses minuteurs disparaissent. */
    closed(code: string): void {
      const g = games.get(code);
      if (g) clearTimeout(g.timer);
      games.delete(code);
      sent.delete(code);
    },

    dispose(): void {
      for (const g of games.values()) clearTimeout(g.timer);
      games.clear();
      sent.clear();
    },

    /** Parties en cours (tests d'effacement). */
    count: () => games.size,
  };
}

export type Quiz = ReturnType<typeof createQuiz>;
