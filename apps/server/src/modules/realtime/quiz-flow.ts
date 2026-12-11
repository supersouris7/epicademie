import { quizPoints } from '@epicademie/engine';
import {
  QUIZ_ANNOUNCE_SECONDS,
  QUIZ_PACES,
  QUIZ_RANKING_SECONDS,
  QUIZ_REVEAL_SECONDS,
  QUIZ_TEAMS,
} from '@epicademie/shared';
import { current, joined, ranking, stateOf, type Game } from './quiz-game.ts';
import type { Room, Rooms, Seat } from './rooms.ts';

/**
 * Déroulé d'une partie de Quiz TV (docs/adr/0067-quiz-tv.md) : annonce du niveau, question, révélation, classement,
 * fin. Chaque étape programme la suivante ; les points, séries et temps de réponse sont calculés ici, par le serveur.
 */

/** Délai entre la dernière réponse attendue et la révélation. */
const ALL_ANSWERED_MS = 700;

export interface FlowDeps {
  readonly rooms: Rooms;
  readonly now: () => number;
  /** Met à jour l'écran de la famille et les téléphones. */
  readonly push: (g: Game) => void;
}

/** Le lancement est-il possible ? Sinon, pourquoi (message pour l'hôte). */
export function launchProblem(g: Game, room: Room): string | null {
  const players = joined(room);
  if (players.length < 2) return 'Il faut au moins 2 joueurs pour lancer.';
  if (g.config.mode === 'teams') {
    if (players.some((p) => p.team === null)) return 'Un joueur choisit encore son équipe.';
    const empty = QUIZ_TEAMS.slice(0, g.config.teams).find((t) => !players.some((p) => p.team === t));
    if (empty) return 'Chaque équipe doit avoir au moins un joueur.';
  }
  return null;
}

export function createFlow({ rooms, now, push }: FlowDeps) {
  const schedule = (g: Game, ms: number, then: () => void) => {
    clearTimeout(g.timer);
    g.duration = ms;
    g.deadline = now() + ms;
    g.timer = setTimeout(then, ms);
  };

  /** Joueurs du niveau visé par la question en cours. */
  const responders = (g: Game, room: Room): Seat[] => {
    const target = current(g)?.target;
    return joined(room).filter((s) => s.grade === target && stateOf(g, s.seatId) !== undefined);
  };

  const finish = (g: Game) => {
    clearTimeout(g.timer);
    g.phase = 'over';
    g.reveal = null;
    push(g);
  };

  /** Points, séries et classement de la question, puis révélation. */
  const reveal = (g: Game): void => {
    const room = rooms.get(g.code);
    const q = current(g);
    if (!room || !q) return;
    const order = ranking(g, room, (p) => p.score);
    const counts = Array.from({ length: q.options.length }, () => 0);
    g.previousReference = Math.max(0, ...g.asked.values());
    g.asked.set(q.target, (g.asked.get(q.target) ?? 0) + 1);
    for (const s of joined(room)) {
      const p = stateOf(g, s.seatId);
      if (!p) continue;
      p.previousScore = p.score;
      p.previousEligible = p.eligible;
      p.previousRank = order.indexOf(s.seatId) + 1;
      p.gain = 0;
      p.correct = false;
      if (!p.responder) continue;
      // Un joueur déconnecté qui n'a pas répondu n'est pas pénalisé : la question ne compte pas pour lui.
      if (p.answer !== null || s.connectionId !== null) p.eligible += 1;
      if (p.answer !== null) counts[p.answer] = (counts[p.answer] ?? 0) + 1;
      p.correct = p.answer === q.correct;
      p.gain = quizPoints(p.correct, p.elapsed, g.limit);
      p.score += p.gain;
      p.streak = p.correct ? p.streak + 1 : 0;
      p.bestStreak = Math.max(p.bestStreak, p.streak);
      if (p.correct && (p.fastest === null || p.elapsed < p.fastest)) p.fastest = p.elapsed;
    }
    g.phase = 'reveal';
    g.reveal = { correct: q.correct, counts, explanation: q.explanation };
    schedule(g, QUIZ_REVEAL_SECONDS * 1000, () => afterReveal(g));
    push(g);
  };

  const nextQuestion = (g: Game) => {
    g.index += 1;
    announce(g);
  };

  const afterReveal = (g: Game): void => {
    if (g.index >= g.planned.length - 1) {
      finish(g);
      return;
    }
    g.phase = 'ranking';
    schedule(g, QUIZ_RANKING_SECONDS * 1000, () => nextQuestion(g));
    push(g);
  };

  const ask = (g: Game): void => {
    const room = rooms.get(g.code);
    if (!room) return;
    g.phase = 'question';
    for (const s of responders(g, room)) {
      const p = stateOf(g, s.seatId);
      if (p) p.responder = s.connectionId !== null;
    }
    g.questionStart = now();
    g.limit = QUIZ_PACES[g.config.pace] * 1000;
    schedule(g, g.limit, () => reveal(g));
    push(g);
  };

  /** Question suivante : les niveaux sans joueur connecté sont sautés. */
  const announce = (g: Game): void => {
    const room = rooms.get(g.code);
    if (!room) return;
    while (g.index < g.planned.length && responders(g, room).every((s) => s.connectionId === null)) g.index += 1;
    if (g.index >= g.planned.length) {
      finish(g);
      return;
    }
    g.phase = 'announce';
    g.reveal = null;
    for (const p of g.players.values())
      Object.assign(p, { answer: null, elapsed: 0, correct: false, responder: false });
    schedule(g, QUIZ_ANNOUNCE_SECONDS * 1000, () => ask(g));
    push(g);
  };

  return {
    announce,
    finish,

    /** Tous les joueurs du niveau visé (connectés) ont répondu : on n'attend pas la fin du temps. */
    checkAllAnswered(g: Game): void {
      const room = rooms.get(g.code);
      if (!room || g.phase !== 'question' || g.pausedAt !== null) return;
      const waiting = responders(g, room).filter(
        (s) => s.connectionId !== null && stateOf(g, s.seatId)?.answer === null,
      );
      if (waiting.length === 0) schedule(g, ALL_ANSWERED_MS, () => reveal(g));
    },

    /** Pause : le temps de la phase en cours s'arrête (aucun avantage pour personne). */
    pause(g: Game): void {
      clearTimeout(g.timer);
      g.paused = true;
      g.pausedAt = now();
    },

    /** Reprise : la phase repart là où elle en était, le temps de pause ne compte ni dans le délai ni dans les points. */
    resume(g: Game): void {
      g.paused = false;
      if (g.pausedAt === null) return;
      const lost = now() - g.pausedAt;
      g.pausedAt = null;
      g.deadline += lost;
      g.questionStart += lost;
      const steps = { announce: ask, question: reveal, reveal: afterReveal, ranking: nextQuestion } as const;
      const step = g.phase in steps ? steps[g.phase as keyof typeof steps] : undefined;
      if (step) g.timer = setTimeout(() => step(g), Math.max(0, g.deadline - now()));
    },

    /** Retour au salon avec les mêmes joueurs. */
    reset(g: Game): void {
      clearTimeout(g.timer);
      g.asked.clear();
      g.players.clear();
      g.previousReference = 0;
      Object.assign(g, {
        phase: 'lobby',
        paused: false,
        pausedAt: null,
        planned: [],
        schedule: null,
        levels: [],
        index: 0,
        reveal: null,
      });
    },
  };
}
