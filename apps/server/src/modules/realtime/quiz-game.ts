import { teamScore, type LevelSchedule } from '@epicademie/engine';
import {
  QUIZ_TEAMS,
  type Grade,
  type QuizClock,
  type QuizConfig,
  type QuizHighlight,
  type QuizPhase,
  type QuizReveal,
  type QuizTeamScore,
} from '@epicademie/shared';
import type { PlannedQuestion } from './quiz-questions.ts';
import { isJoined, type Room } from './rooms.ts';

/**
 * État d'une partie de Quiz TV en mémoire (docs/adr/0066-quiz-tv.md) et calculs qui en découlent (classement, scores
 * d'équipe, mentions). Rien ici n'envoie ni ne programme quoi que ce soit : voir `quiz.ts` (déroulé) et
 * `quiz-views.ts` (ce que voit chacun).
 */

export interface PlayerState {
  score: number;
  gain: number;
  previousScore: number;
  /** Questions auxquelles le joueur pouvait répondre (son niveau visé, connecté). */
  eligible: number;
  previousEligible: number;
  streak: number;
  bestStreak: number;
  /** Rang avant la dernière question. */
  previousRank: number;
  /** Choix et temps de la question en cours. */
  answer: number | null;
  elapsed: number;
  /** Réponse correcte la plus rapide de la partie (ms), ou null. */
  fastest: number | null;
  /** Au début de la question : le joueur était connecté et son niveau visé. */
  responder: boolean;
  /** Résultat de la dernière question. */
  correct: boolean;
}

export interface Game {
  readonly code: string;
  readonly familyId: string;
  config: QuizConfig;
  phase: QuizPhase;
  paused: boolean;
  starting: boolean;
  planned: PlannedQuestion[];
  schedule: LevelSchedule | null;
  levels: Grade[];
  /** Question en cours (0 à total - 1). */
  index: number;
  players: Map<string, PlayerState>;
  /** Questions déjà corrigées, par niveau visé : la référence du score d'équipe est le plus grand nombre. */
  asked: Map<Grade, number>;
  /** Même référence avant la dernière question (pour montrer ce que l'équipe a gagné). */
  previousReference: number;
  reveal: QuizReveal | null;
  /** Début de la question (ms), pour le temps de réponse. */
  questionStart: number;
  /** Fin de la phase (ms), ou reste à courir pendant une pause. */
  deadline: number;
  duration: number;
  /** Temps accordé à la question en cours (ms) : sert aux points, même si la révélation est avancée. */
  limit: number;
  pausedAt: number | null;
  timer?: NodeJS.Timeout;
}

export const blankPlayer = (): PlayerState => ({
  score: 0,
  gain: 0,
  previousScore: 0,
  eligible: 0,
  previousEligible: 0,
  streak: 0,
  bestStreak: 0,
  previousRank: 0,
  answer: null,
  elapsed: 0,
  fastest: null,
  responder: false,
  correct: false,
});

export const newGame = (code: string, familyId: string, config: QuizConfig): Game => ({
  code,
  familyId,
  config,
  phase: 'lobby',
  paused: false,
  starting: false,
  planned: [],
  schedule: null,
  levels: [],
  index: 0,
  players: new Map(),
  asked: new Map(),
  previousReference: 0,
  reveal: null,
  questionStart: 0,
  deadline: 0,
  duration: 0,
  limit: 0,
  pausedAt: null,
});

export const current = (g: Game) => g.planned[g.index] ?? null;
export const joined = (room: Room) => room.seats.filter(isJoined);
export const stateOf = (g: Game, seatId: string) => g.players.get(seatId);
export const inQuestion = (g: Game) => g.phase === 'announce' || g.phase === 'question' || g.phase === 'reveal';

/** Classement : score décroissant, puis ordre d'arrivée. */
export const ranking = (g: Game, room: Room, by: (p: PlayerState) => number): string[] =>
  joined(room)
    .map((s, order) => ({ id: s.seatId, order, score: by(stateOf(g, s.seatId) ?? blankPlayer()) }))
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map((x) => x.id);

/** Scores d'équipe (voir `teamScore`) ; vide en « chacun pour soi ». */
export const teamScores = (g: Game, room: Room): QuizTeamScore[] => {
  if (g.config.mode !== 'teams') return [];
  const reference = Math.max(0, ...g.asked.values());
  return QUIZ_TEAMS.slice(0, g.config.teams).map((team) => {
    const members = joined(room).filter((s) => s.team === team);
    const of = (pick: (p: PlayerState) => { points: number; eligible: number }, ref: number) =>
      teamScore(
        members.map((m) => pick(stateOf(g, m.seatId) ?? blankPlayer())),
        ref,
      );
    return {
      team,
      score: of((p) => ({ points: p.score, eligible: p.eligible }), reference),
      previousScore: of((p) => ({ points: p.previousScore, eligible: p.previousEligible }), g.previousReference),
      members: members.map((m) => m.seatId),
    };
  });
};

export const teamOrder = (scores: readonly QuizTeamScore[]) => [...scores].sort((a, b) => b.score - a.score);

/** Mentions de fin de partie : réponse juste la plus rapide, plus longue série (2 au moins). */
export const highlights = (g: Game, room: Room): QuizHighlight[] => {
  const players = joined(room).flatMap((s) => {
    const state = stateOf(g, s.seatId);
    return state ? [{ seatId: s.seatId, state }] : [];
  });
  const out: QuizHighlight[] = [];
  const quick = players
    .flatMap((x) => (x.state.fastest === null ? [] : [{ seatId: x.seatId, ms: x.state.fastest }]))
    .sort((a, b) => a.ms - b.ms)[0];
  if (quick) out.push({ award: 'fastest', seatId: quick.seatId, value: quick.ms });
  const best = [...players].sort((a, b) => b.state.bestStreak - a.state.bestStreak)[0];
  if (best && best.state.bestStreak > 1)
    out.push({ award: 'streak', seatId: best.seatId, value: best.state.bestStreak });
  return out;
};

export const clockOf = (g: Game, now: number): QuizClock | null => {
  if (g.phase === 'lobby' || g.phase === 'over') return null;
  const remaining = g.pausedAt !== null ? g.deadline - g.pausedAt : g.deadline - now;
  return {
    index: g.index + 1,
    total: g.schedule?.total ?? 0,
    remaining: Math.max(0, remaining),
    duration: g.duration,
  };
};
