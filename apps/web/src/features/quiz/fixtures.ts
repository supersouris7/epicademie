import type { Grade, QuizConfig, QuizHostView, QuizPlayer, QuizSeatView } from '@epicademie/shared';

/** Vues d'exemple du Quiz TV pour les tests de l'écran et du téléphone. */

export const CONFIG: QuizConfig = {
  subjects: ['maths', 'histoire'],
  questions: 10,
  pace: 'normal',
  mode: 'solo',
  teams: 2,
  split: 'auto',
};

let seats = 0;
export const player = (name: string, grade: Grade, extra: Partial<QuizPlayer> = {}): QuizPlayer => ({
  seatId: `00000000-0000-4000-8000-${String(++seats).padStart(12, '0')}`,
  name,
  avatar: '03',
  grade,
  team: null,
  away: false,
  score: 0,
  gain: 0,
  previousRank: 0,
  answered: false,
  bestStreak: 0,
  ...extra,
});

export const hostView = (extra: Partial<QuizHostView> = {}): QuizHostView => ({
  code: 'BCDFG',
  phase: 'lobby',
  paused: false,
  config: CONFIG,
  players: [],
  seats: 0,
  levels: [],
  total: 0,
  clock: null,
  target: null,
  subject: null,
  question: null,
  expected: 0,
  reveal: null,
  teams: [],
  highlights: [],
  ...extra,
});

export const seatView = (extra: Partial<QuizSeatView> = {}): QuizSeatView => ({
  code: 'BCDFG',
  phase: 'lobby',
  paused: false,
  mode: 'solo',
  me: { seatId: 'seat-1', name: 'Zoé', avatar: '05', grade: 'cm2', team: null },
  joined: true,
  teamChoices: null,
  clock: null,
  target: null,
  active: false,
  choices: 0,
  options: null,
  answered: false,
  answer: null,
  result: null,
  score: 0,
  streak: 0,
  rank: null,
  teamRank: null,
  awards: [],
  labels: false,
  ...extra,
});
