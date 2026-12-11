import { canJoinTeam, presentLevels } from '@epicademie/engine';
import {
  QUIZ_TEAMS,
  type QuizHostView,
  type QuizPlayer,
  type QuizSeatView,
  type QuizTeamChoice,
} from '@epicademie/shared';
import {
  blankPlayer,
  clockOf,
  current,
  highlights,
  inQuestion,
  joined,
  ranking,
  stateOf,
  teamOrder,
  teamScores,
  type Game,
  type PlayerState,
} from './quiz-game.ts';
import { isJoined, type Room, type Seat } from './rooms.ts';

/**
 * Ce que voit chacun (docs/adr/0067-quiz-tv.md) : l'écran de la famille voit tout (pseudos, scores, la question) ;
 * un téléphone ne voit que sa place, son niveau, son équipe et son résultat. La bonne réponse n'est jamais envoyée à
 * un téléphone avant la révélation, l'énoncé jamais.
 */

const playerOf = (g: Game, s: Seat, before: readonly string[]): QuizPlayer => {
  const p = stateOf(g, s.seatId) ?? blankPlayer();
  return {
    seatId: s.seatId,
    name: s.name,
    avatar: s.avatar,
    grade: s.grade,
    team: s.team,
    away: s.connectionId === null,
    score: p.score,
    gain: p.gain,
    previousRank: before.indexOf(s.seatId) + 1,
    answered: p.answer !== null,
    bestStreak: p.bestStreak,
  };
};

/** Vue complète, envoyée à l'écran de la famille. */
export function hostView(g: Game, room: Room, now: number): QuizHostView {
  const order = ranking(g, room, (p) => p.score);
  const before = ranking(g, room, (p) => p.previousScore);
  const q = current(g);
  const players = joined(room).map((s) => playerOf(g, s, before));
  const sorted = [...players].sort((a, b) => order.indexOf(a.seatId) - order.indexOf(b.seatId));
  const lobby = g.phase === 'lobby';
  const asking = inQuestion(g);
  return {
    code: g.code,
    phase: g.phase,
    paused: g.paused,
    config: g.config,
    players: lobby ? players : sorted,
    seats: room.seats.length,
    levels: lobby ? presentLevels(joined(room).flatMap((s) => (s.grade ? [s.grade] : []))) : g.levels,
    total: g.schedule?.total ?? 0,
    clock: clockOf(g, now),
    target: asking ? (q?.target ?? null) : null,
    subject: asking ? (q?.subject ?? null) : null,
    question: (g.phase === 'question' || g.phase === 'reveal') && q ? q.ref : null,
    expected: [...g.players.values()].filter((p) => p.responder).length,
    reveal: g.phase === 'reveal' || g.phase === 'ranking' ? g.reveal : null,
    teams: lobby ? [] : teamScores(g, room),
    highlights: g.phase === 'over' ? highlights(g, room) : [],
  };
}

/** Équipes proposées à un téléphone qui choisit la sienne (« chacun choisit », au salon). */
function teamChoices(g: Game, room: Room, me: Seat): QuizTeamChoice[] | null {
  if (g.phase !== 'lobby' || g.config.mode !== 'teams' || g.config.split !== 'choice') return null;
  const teams = QUIZ_TEAMS.slice(0, g.config.teams);
  const others = joined(room).filter((s) => s.seatId !== me.seatId);
  const sizes = teams.map((t) => others.filter((s) => s.team === t).length);
  return teams.map((team, i) => ({
    team,
    members: sizes[i] ?? 0,
    full: me.team !== team && !canJoinTeam(sizes, i),
  }));
}

/** Sa place, celle de son équipe, ses mentions de fin. */
function standings(g: Game, room: Room, seat: Seat, playing: boolean) {
  const order = ranking(g, room, (x) => x.score);
  const position = order.indexOf(seat.seatId) + 1;
  const scores = teamOrder(teamScores(g, room));
  const teamPosition = seat.team ? scores.findIndex((t) => t.team === seat.team) + 1 : 0;
  return {
    rank: playing && g.phase !== 'lobby' && position > 0 ? { position, of: order.length } : null,
    teamRank: playing && teamPosition > 0 ? { position: teamPosition, of: scores.length } : null,
    awards:
      g.phase === 'over'
        ? highlights(g, room)
            .filter((h) => h.seatId === seat.seatId)
            .map((h) => h.award)
        : [],
  };
}

/** Ce que le téléphone peut faire de la question en cours : manette, réponse envoyée, résultat. */
function playOf(g: Game, seat: Seat, p: PlayerState | undefined) {
  const q = current(g);
  const active = inQuestion(g) && q !== null && seat.grade === q.target;
  const questioning = g.phase === 'question' && active;
  const showResult = (g.phase === 'reveal' || g.phase === 'ranking') && p?.responder === true;
  return {
    active,
    choices: questioning ? q.options.length : 0,
    // Les libellés ne partent que pour la question en cours et à la demande du joueur (accessibilité).
    options: questioning && seat.labels ? q.options : null,
    answered: p?.answer != null,
    answer: p?.answer ?? null,
    result: showResult && q ? { correct: p.correct, points: p.gain, right: q.correct } : null,
  };
}

/**
 * Vue de la télécommande de l'hôte : sans la référence de la question (compétence, niveau, graine), qui permettrait de
 * régénérer l'énoncé et la bonne réponse. La question est sur l'écran de la partie ; la bonne réponse et l'explication
 * ne viennent qu'avec `reveal`.
 */
export const remoteView = (view: QuizHostView): QuizHostView => ({ ...view, question: null });

/** Vue personnelle d'un téléphone : rien sur les autres joueurs. */
export function seatView(g: Game, room: Room, seat: Seat, now: number): QuizSeatView {
  const p = stateOf(g, seat.seatId);
  return {
    code: g.code,
    phase: g.phase,
    paused: g.paused,
    mode: g.config.mode,
    me: { seatId: seat.seatId, name: seat.name, avatar: seat.avatar, grade: seat.grade, team: seat.team },
    joined: isJoined(seat),
    teamChoices: teamChoices(g, room, seat),
    clock: clockOf(g, now),
    target: inQuestion(g) ? (current(g)?.target ?? null) : null,
    score: p?.score ?? 0,
    streak: p?.streak ?? 0,
    labels: seat.labels,
    ...playOf(g, seat, p),
    ...standings(g, room, seat, p !== undefined),
  };
}
