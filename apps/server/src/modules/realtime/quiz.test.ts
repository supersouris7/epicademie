import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { generate, getChapterOfSkill } from '@epicademie/content';
import {
  QUIZ_ANNOUNCE_SECONDS,
  QUIZ_PACES,
  QUIZ_RANKING_SECONDS,
  QUIZ_REVEAL_SECONDS,
  type Grade,
  type QuizConfigurePatch,
  type QuizHostView,
  type QuizPhase,
  type QuizSeatView,
} from '@epicademie/shared';
import { systemRandom } from '../../core/random.ts';
import { createQuiz, type Quiz } from './quiz.ts';
import { createRooms, type Rooms } from './rooms.ts';

const FAMILY = 'famille-a';
const IP = '203.0.113.9';
const clock = { now: () => new Date() };

interface Phone {
  readonly seatId: string;
  readonly token: string;
  readonly connection: string;
  /** Dernières vues et tout ce que le téléphone a reçu (pour vérifier ce qui ne doit pas fuir). */
  view: () => QuizSeatView;
  received: QuizSeatView[];
}

let rooms: Rooms;
let quiz: Quiz;
let host: QuizHostView[];
let refusals: string[];
let seats: Map<string, QuizSeatView[]>;
let code: string;
let canPlay: (chapterId: string) => Promise<boolean>;

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-12-08T20:00:00Z') });
  host = [];
  refusals = [];
  seats = new Map();
  canPlay = () => Promise.resolve(true);
  let seed = 100;

  let q: Quiz | undefined;
  rooms = createRooms({
    clock,
    random: systemRandom,
    onChange: (room) => q?.roomChanged(room),
    onSeatRemoved: (room, seat) => q?.seatRemoved(room, seat),
    onClosed: (room) => q?.closed(room.code),
  });
  quiz = q = createQuiz({
    rooms,
    clock,
    random: { seed: () => (seed += 7) },
    canPlayChapter: (_family, chapterId) => canPlay(chapterId),
    emitHost: (_family, view) => host.push(view),
    emitSeat: (connection, view) => seats.set(connection, [...(seats.get(connection) ?? []), view]),
    refuseHost: (_family, message) => refusals.push(message),
    refuseSeat: (_connection, message) => refusals.push(message),
  });
  quiz.open(FAMILY, 'tv');
  code = rooms.ofFamily(FAMILY)?.code ?? '';
});
afterEach(() => {
  quiz.dispose();
  rooms.dispose();
  vi.useRealTimers();
});

const view = () => host.at(-1)!;
const configure = (patch: QuizConfigurePatch) => quiz.configure(FAMILY, patch);

/** Un téléphone qui arrive : code, pseudo, niveau, connexion. */
function arrive(pseudo: string, grade: Grade, team?: 'dragons' | 'requins'): Phone {
  const entered = rooms.joinGuest(IP, code);
  if (!entered.ok) throw new Error(entered.reason);
  const { seat } = entered;
  const connection = `c-${seat.seatId}`;
  rooms.attach(code, seat.seatId, connection);
  quiz.setup(code, seat.seatId, connection, { pseudo, grade });
  if (team) quiz.setup(code, seat.seatId, connection, { team });
  return {
    seatId: seat.seatId,
    token: seat.token,
    connection,
    view: () => {
      const last = seats.get(connection)?.at(-1);
      if (!last) throw new Error('aucune vue reçue');
      return last;
    },
    get received() {
      return seats.get(connection) ?? [];
    },
  };
}

/** Lance et attend l'annonce de la première question. */
async function start() {
  const started = quiz.start(FAMILY);
  await vi.advanceTimersByTimeAsync(0);
  await started;
}
const elapse = (seconds: number) => vi.advanceTimersByTimeAsync(seconds * 1000);
/** Avance par pas de 100 ms jusqu'à la phase demandée. */
async function until(phase: QuizPhase) {
  for (let i = 0; i < 2000 && view().phase !== phase; i++) await vi.advanceTimersByTimeAsync(100);
  expect(view().phase).toBe(phase);
}
/** Passe l'annonce : la question est posée. */
const ask = () => until('question');
/** Passe la révélation et le classement : annonce de la question suivante, ou fin de partie. */
async function next() {
  const index = view().clock?.index;
  for (let i = 0; i < 2000 && view().clock?.index === index && view().phase !== 'over'; i++) {
    await vi.advanceTimersByTimeAsync(100);
  }
}
/** Choix juste de la question affichée (l'écran de l'hôte la régénère de la même façon). */
const rightChoice = () => {
  const ref = view().question;
  if (!ref) throw new Error('pas de question');
  const q = generate(ref.skillId, ref.level, ref.seed);
  if (q.answer.kind !== 'choice') throw new Error('pas un QCM');
  return q.answer.correct;
};
/** Nombre de réponses de la question affichée (2 à 4). */
const choicesOf = () => {
  const ref = view().question;
  if (!ref) throw new Error('pas de question');
  const q = generate(ref.skillId, ref.level, ref.seed);
  return q.answer.kind === 'choice' ? q.answer.options.length : 4;
};
const answer = (p: Phone, choice: number, index = view().clock?.index ?? 1) =>
  quiz.answer(code, p.seatId, { index, choice });
/** Toutes les valeurs primitives d'une structure JSON, pour traquer une fuite de valeur exacte. */
const leaves = (value: unknown): unknown[] => {
  if (Array.isArray(value)) return value.flatMap(leaves);
  if (value !== null && typeof value === 'object') return Object.values(value).flatMap(leaves);
  return [value];
};

describe('Quiz TV : lancement', () => {
  it('moins de 2 joueurs : refusé, et l’écran dit pourquoi', async () => {
    arrive('Zoé', '5e');
    await start();
    expect(refusals).toEqual(['Il faut au moins 2 joueurs pour lancer.']);
    expect(view().phase).toBe('lobby');
  });

  it('équipes : refusé tant qu’un joueur n’a pas d’équipe ou qu’une équipe est vide', async () => {
    configure({ mode: 'teams', teams: 3, split: 'choice' });
    const a = arrive('Zoé', '5e');
    arrive('Léo', '5e');
    await start();
    expect(refusals.at(-1)).toBe('Un joueur choisit encore son équipe.');
    quiz.setup(code, a.seatId, a.connection, { team: 'dragons' });
    configure({ split: 'auto', teams: 2 });
    await start();
    expect(view().phase).toBe('announce');
    configure({ split: 'choice' });
    expect(view().config.split).toBe('auto');
  });

  it('au lancement : salle verrouillée (« partie en cours »), arrivée inachevée libérée, réglages figés', async () => {
    arrive('Zoé', '5e');
    arrive('Léo', '5e');
    const slow = rooms.joinGuest(IP, code);
    expect(slow.ok).toBe(true);
    await start();
    expect(rooms.joinGuest(IP, code)).toEqual({ ok: false, reason: 'inProgress' });
    expect(rooms.get(code)?.seats).toHaveLength(2);
    configure({ questions: 15 });
    expect(view().config.questions).toBe(10);
  });

  it('matières sans contenu jouable : refus, salle rouverte', async () => {
    canPlay = () => Promise.resolve(false);
    arrive('Zoé', '5e');
    arrive('Léo', '5e');
    await start();
    expect(refusals.at(-1)).toMatch(/Pas assez de questions/);
    expect(view().phase).toBe('lobby');
    expect(rooms.get(code)?.locked).toBe(false);
  });
});

describe('Quiz TV : niveaux à tour de rôle', () => {
  it('chaque niveau présent reçoit le même nombre de questions, annoncé avant chacune', async () => {
    configure({ subjects: ['maths', 'histoire'], questions: 10, pace: 'rapide' });
    const cm2 = arrive('Zoé', 'cm2');
    arrive('Léo', '3e');
    arrive('Sam', 'adulte');
    await start();
    // 10 questions et 3 niveaux : arrondi au multiple supérieur.
    expect(view()).toMatchObject({ total: 12, levels: ['cm2', '3e', 'adulte'], phase: 'announce', target: 'cm2' });
    const targets: (Grade | null)[] = [];
    for (let i = 0; i < 12; i++) {
      expect(view().phase).toBe('announce');
      targets.push(view().target);
      await ask();
      await until('reveal');
      await next();
    }
    expect(targets).toEqual(Array.from({ length: 12 }, (_, i) => ['cm2', '3e', 'adulte'][i % 3]));
    expect(view().phase).toBe('over');
    expect(cm2.view().phase).toBe('over');
  });

  it('seule la manette du niveau visé est active ; les autres attendent', async () => {
    const cm2 = arrive('Zoé', 'cm2');
    const adult = arrive('Sam', 'adulte');
    await start();
    expect([cm2.view().active, adult.view().active]).toEqual([true, false]);
    expect(adult.view().target).toBe('cm2');
    await ask();
    expect(cm2.view().choices).toBeGreaterThanOrEqual(2);
    expect(cm2.view().choices).toBeLessThanOrEqual(4);
    expect(adult.view().choices).toBe(0);
    // Un joueur d'un autre niveau ne peut pas répondre.
    answer(adult, 0);
    expect(view().players.find((p) => p.name === 'Sam')?.answered).toBe(false);
    answer(cm2, 1);
    expect(view().players.find((p) => p.name === 'Zoé')?.answered).toBe(true);
  });

  it('questions : QCM de 2 à 4 choix du niveau visé, dans les matières choisies, sans doublon', async () => {
    configure({ subjects: ['maths'], questions: 5 });
    arrive('Zoé', 'cm2');
    arrive('Léo', '4e');
    await start();
    const seen = new Set<string>();
    for (let i = 0; i < view().total; i++) {
      await ask();
      const ref = view().question;
      if (!ref) throw new Error('pas de question');
      const q = generate(ref.skillId, ref.level, ref.seed);
      const options = q.answer.kind === 'choice' ? q.answer.options.length : 0;
      expect(options).toBeGreaterThanOrEqual(2);
      expect(options).toBeLessThanOrEqual(4);
      expect(getChapterOfSkill(ref.skillId)?.subject).toBe('maths');
      expect(getChapterOfSkill(ref.skillId)?.grade).toBe(view().target);
      seen.add(`${ref.skillId}|${q.prompt}`);
      await next();
    }
    expect(seen.size).toBe(view().total);
  });

  it('questions : matières en rotation, aucune notion répétée tant qu’il en reste', async () => {
    configure({ subjects: ['maths', 'histoire'], questions: 10 });
    arrive('Zoé', 'cm2');
    arrive('Léo', 'cm2');
    await start();
    const skills = new Set<string>();
    for (let i = 0; i < view().total; i++) {
      await ask();
      const ref = view().question;
      if (!ref) throw new Error('pas de question');
      skills.add(ref.skillId);
      expect(['maths', 'histoire']).toContain(getChapterOfSkill(ref.skillId)?.subject);
      await next();
    }
    expect(skills.size).toBe(view().total);
  });
});

describe('Quiz TV : réponses et points', () => {
  it('points mesurés par le serveur : rapide = jusqu’à 1000, lent = 500, faux = 0', async () => {
    configure({ pace: 'normal' });
    const a = arrive('Zoé', '5e');
    const b = arrive('Léo', '5e');
    const c = arrive('Sam', '5e');
    await start();
    await ask();
    const right = rightChoice();
    answer(a, right);
    await elapse(10);
    answer(b, right);
    await elapse(8);
    answer(c, (right + 1) % choicesOf());
    await until('reveal');
    const gain = (name: string) => view().players.find((p) => p.name === name)?.gain;
    expect([gain('Zoé'), gain('Léo'), gain('Sam')]).toEqual([1000, 750, 0]);
    expect(view().reveal).toMatchObject({ correct: right, counts: expect.any(Array) as number[] });
    expect(view().reveal?.counts.reduce((x, y) => x + y)).toBe(3);
    expect(a.view().result).toEqual({ correct: true, points: 1000, right });
    expect(c.view().result).toEqual({ correct: false, points: 0, right });
  });

  it('une seule réponse, définitive ; réponse tardive, mauvais numéro ou en pause : ignorée', async () => {
    const a = arrive('Zoé', '5e');
    arrive('Léo', '5e');
    await start();
    await ask();
    const right = rightChoice();
    answer(a, (right + 1) % choicesOf(), 2);
    expect(a.view().answered).toBe(false);
    quiz.pause(FAMILY, true);
    answer(a, right);
    expect(a.view().answered).toBe(false);
    quiz.pause(FAMILY, false);
    answer(a, (right + 1) % choicesOf());
    answer(a, right);
    expect(a.view().answer).toBe((right + 1) % choicesOf());
    await until('reveal');
    expect(view().players.find((p) => p.name === 'Zoé')?.gain).toBe(0);
  });

  it('tous les joueurs du niveau visé ont répondu : la révélation n’attend pas la fin du temps', async () => {
    const a = arrive('Zoé', '5e');
    const b = arrive('Léo', '5e');
    await start();
    await ask();
    answer(a, 0);
    answer(b, 1);
    await elapse(1);
    expect(view().phase).toBe('reveal');
  });

  it('pause : le temps s’arrête et reprend où il en était', async () => {
    const a = arrive('Zoé', '5e');
    arrive('Léo', '5e');
    await start();
    await ask();
    await elapse(5);
    quiz.pause(FAMILY, true);
    expect(view().paused).toBe(true);
    const frozen = view().clock?.remaining;
    await elapse(60);
    expect(view().phase).toBe('question');
    quiz.pause(FAMILY, false);
    expect(view().clock?.remaining).toBe(frozen);
    answer(a, rightChoice());
    expect(a.view().result).toBeNull();
    await until('reveal');
    // 5 s écoulées avant la pause, la pause ne compte pas : 500 + 500 × (1 - 5 / 20) = 875.
    expect(view().players.find((p) => p.name === 'Zoé')?.gain).toBe(875);
  });

  it('série, mentions et podium en fin de partie, rejouer rouvre la salle avec les mêmes joueurs', async () => {
    configure({ questions: 5 });
    const a = arrive('Zoé', '5e');
    const b = arrive('Léo', '5e');
    await start();
    for (let i = 0; i < 5; i++) {
      await ask();
      answer(a, rightChoice());
      await elapse(1);
      answer(b, (rightChoice() + 1) % choicesOf());
      await next();
    }
    expect(view().phase).toBe('over');
    expect(view().players.map((p) => p.name)).toEqual(['Zoé', 'Léo']);
    expect(view().highlights).toEqual([
      { award: 'fastest', seatId: a.seatId, value: expect.any(Number) as number },
      { award: 'streak', seatId: a.seatId, value: 5 },
    ]);
    expect(a.view()).toMatchObject({ rank: { position: 1, of: 2 }, awards: ['fastest', 'streak'] });
    expect(b.view().awards).toEqual([]);
    quiz.replay(FAMILY);
    expect(view()).toMatchObject({ phase: 'lobby', players: [{ score: 0 }, { score: 0 }] });
    expect(rooms.joinGuest(IP, code).ok).toBe(true);
  });
});

describe('Quiz TV : équipes', () => {
  it('score d’équipe : moyenne des membres ramenée aux questions de leur niveau', async () => {
    configure({ mode: 'teams', teams: 2, split: 'choice', questions: 5 });
    const a = arrive('Zoé', 'cm2', 'dragons');
    const b = arrive('Léo', '3e', 'dragons');
    const c = arrive('Sam', 'cm2', 'requins');
    await start();
    // 5 questions, 2 niveaux : arrondi à 6, soit 3 questions chacun, à tour de rôle.
    expect(view().total).toBe(6);
    for (let i = 0; i < 6; i++) {
      await ask();
      const right = rightChoice();
      const target = view().target;
      if (target === 'cm2') {
        answer(a, right);
        answer(c, (right + 1) % choicesOf());
      } else answer(b, (right + 1) % choicesOf());
      await next();
    }
    const players = view().players;
    const points = (name: string) => players.find((p) => p.name === name)?.score ?? 0;
    // Zoé : 3 bonnes réponses sur ses 3 questions ; Léo : 0 sur 3 ; Sam : 0 sur 3. Total de la partie : 6.
    expect(points('Zoé')).toBe(3000);
    expect([points('Léo'), points('Sam')]).toEqual([0, 0]);
    const dragons = view().teams.find((t) => t.team === 'dragons');
    const requins = view().teams.find((t) => t.team === 'requins');
    // Dragons : moyenne des points de Zoé (3000) et de Léo (0, 3e) ; Requins : 0 (Sam n'a rien trouvé).
    expect(dragons?.score).toBe(1500);
    expect(requins?.score).toBe(0);
    expect(a.view().teamRank).toEqual({ position: 1, of: 2 });
    expect(c.view().teamRank).toEqual({ position: 2, of: 2 });
  });

  it('un membre déconnecté pendant une question n’est pas pénalisé : ses points sont ramenés à ses questions', async () => {
    configure({ mode: 'teams', teams: 2, split: 'choice', questions: 5 });
    const a = arrive('Zoé', '5e', 'dragons');
    const b = arrive('Léo', '5e', 'dragons');
    const c = arrive('Sam', '5e', 'requins');
    await start();
    for (let i = 0; i < 5; i++) {
      await ask();
      const right = rightChoice();
      // Léo perd sa connexion pendant la 1re question seulement.
      if (i === 0) rooms.disconnect(code, b.seatId, b.connection);
      else answer(b, right);
      answer(a, right);
      answer(c, (right + 1) % choicesOf());
      await next();
      if (i === 0) rooms.attach(code, b.seatId, b.connection);
    }
    const score = (name: string) => view().players.find((p) => p.name === name)?.score;
    expect([score('Zoé'), score('Léo'), score('Sam')]).toEqual([5000, 4000, 0]);
    // Léo : 4 000 points sur 4 questions jouées, soit 5 000 sur 5 ; l'équipe vaut 5 000, pas la moyenne brute de 4 500.
    expect(view().teams.find((t) => t.team === 'dragons')?.score).toBe(5000);
  });
});

describe('Quiz TV : sécurité des vues', () => {
  it('le téléphone ne reçoit jamais l’énoncé, la bonne réponse ni la graine avant la révélation', async () => {
    const a = arrive('Zoé', '5e');
    const b = arrive('Léo', '4e');
    await start();
    await ask();
    const ref = view().question;
    if (!ref) throw new Error('pas de question');
    const q = generate(ref.skillId, ref.level, ref.seed);
    const right = rightChoice();
    for (const p of [a, b]) {
      const text = JSON.stringify(p.received, (key: string, value: unknown) => (key === 'seatId' ? '' : value));
      expect(text).not.toContain(q.prompt);
      expect(text).not.toContain(ref.skillId);
      const values = p.received.flatMap(leaves);
      expect(values).not.toContain(ref.seed);
      expect(values).not.toContain(String(ref.seed));
      expect(text).not.toContain('"right"');
      expect(text).not.toContain('"correct"');
      expect(text).not.toContain('explanation');
    }
    expect(a.view()).toMatchObject({ active: true, options: null, result: null });
    expect(a.view().choices).toBeGreaterThanOrEqual(2);
    expect(a.view().choices).toBeLessThanOrEqual(4);
    // L'écran de l'hôte voit la question, mais pas la réponse avant la révélation.
    expect(view().reveal).toBeNull();
    answer(a, right);
    await until('reveal');
    expect(a.view().result).toMatchObject({ correct: true, right });
    // Même à la révélation, ni l'énoncé ni l'explication ne partent vers les téléphones.
    expect(JSON.stringify(a.received)).not.toContain(q.prompt);
    expect(JSON.stringify(b.received)).not.toContain('explanation');
  });

  it('libellés des réponses : seulement à la demande du joueur, pour la question en cours', async () => {
    const a = arrive('Zoé', '5e');
    const b = arrive('Léo', '5e');
    await start();
    await ask();
    quiz.setup(code, a.seatId, a.connection, { labels: true });
    expect(a.view().options).toHaveLength(a.view().choices);
    expect(b.view().options).toBeNull();
    const q = generate(view().question?.skillId ?? '', view().question?.level ?? 1, view().question?.seed ?? 0);
    expect(q.answer.kind).toBe('choice');
    if (q.answer.kind === 'choice') {
      expect(q.answer.options.length).toBeGreaterThanOrEqual(2);
      expect(q.answer.options.length).toBeLessThanOrEqual(4);
    }
  });

  it('la fermeture efface salle, joueurs, jetons et minuteurs', async () => {
    const a = arrive('Zoé', '5e');
    arrive('Léo', '5e');
    await start();
    await ask();
    quiz.close(FAMILY);
    expect(rooms.stats()).toMatchObject({ rooms: 0, seats: 0, tokens: 0 });
    expect(quiz.count()).toBe(0);
    expect(rooms.joinGuest(IP, code, a.token).ok).toBe(false);
    // Deux minuteurs : créations de places de l'adresse, puis échec de code (jeton périmé).
    expect(vi.getTimerCount()).toBe(2);
  });
});

describe('Quiz TV : départs et connexions', () => {
  it('joueur déconnecté pendant une question : ne compte pas pour lui, sa place est gardée', async () => {
    configure({ questions: 5 });
    const a = arrive('Zoé', '5e');
    const b = arrive('Léo', '5e');
    await start();
    await ask();
    rooms.disconnect(code, b.seatId, b.connection);
    expect(view().players.find((p) => p.name === 'Léo')?.away).toBe(true);
    // Zoé seule connectée : la question s'arrête dès qu'elle répond.
    answer(a, rightChoice());
    await elapse(1);
    expect(view().phase).toBe('reveal');
    // Reconnexion avec le jeton : même place.
    const back = rooms.joinGuest(IP, code, b.token);
    expect(back.ok && back.seat.seatId).toBe(b.seatId);
  });

  it('niveau sans joueur connecté : ses questions sont sautées ; plus personne : fin de partie', async () => {
    configure({ questions: 5 });
    const a = arrive('Zoé', 'cm2');
    const b = arrive('Léo', '3e');
    await start();
    expect(view().target).toBe('cm2');
    rooms.kick(code, b.seatId);
    await ask();
    await next();
    // La question suivante visait la 3e (plus personne) : on passe à la suivante.
    expect(view().target).toBe('cm2');
    rooms.kick(code, a.seatId);
    expect(view().phase).toBe('over');
  });

  it('hôte : retirer un joueur le prévient et libère sa place', () => {
    const a = arrive('Zoé', '5e');
    quiz.kick(FAMILY, a.seatId);
    expect(rooms.get(code)?.seats).toEqual([]);
    expect(view().players).toEqual([]);
  });
});

describe('Quiz TV : envois (une vue n’est renvoyée que si elle a changé)', () => {
  it('changement de réglage au salon : l’écran est mis à jour, pas les téléphones dont la vue ne change pas', () => {
    const a = arrive('Zoé', '5e');
    const b = arrive('Léo', '5e');
    const hostCount = host.length;
    const aCount = a.received.length;
    const bCount = b.received.length;
    // Le rythme n'apparaît pas dans la vue d'une place au salon : aucun envoi aux téléphones.
    configure({ pace: 'calme' });
    expect(view().config.pace).toBe('calme');
    expect(host.length).toBe(hostCount + 1);
    expect(a.received.length).toBe(aCount);
    expect(b.received.length).toBe(bCount);
    // Un réglage qui change la vue des places (le mode) leur est envoyé.
    configure({ mode: 'teams', teams: 2, split: 'auto' });
    expect(a.view().mode).toBe('teams');
    expect(a.received.length).toBe(aCount + 1);
    expect(b.received.length).toBe(bCount + 1);
  });

  it('pendant une question : la réponse d’un joueur n’est renvoyée qu’à lui et à l’écran', async () => {
    const a = arrive('Zoé', '5e');
    const b = arrive('Léo', '5e');
    await start();
    await ask();
    const hostCount = host.length;
    const aCount = a.received.length;
    const bCount = b.received.length;
    answer(a, rightChoice());
    expect(a.view().answered).toBe(true);
    expect(a.received.length).toBe(aCount + 1);
    expect(host.length).toBe(hostCount + 1);
    // L'autre téléphone : sa vue n'a pas changé (seul le temps restant a bougé).
    expect(b.received.length).toBe(bCount);
  });
});

describe('Quiz TV : durées', () => {
  it('annonce, question, révélation et classement suivent les durées prévues', async () => {
    configure({ questions: 5, pace: 'calme' });
    arrive('Zoé', '5e');
    arrive('Léo', '5e');
    await start();
    expect(view().clock).toMatchObject({ duration: QUIZ_ANNOUNCE_SECONDS * 1000, index: 1, total: 5 });
    await ask();
    expect(view().clock?.duration).toBe(QUIZ_PACES.calme * 1000);
    await until('reveal');
    expect(view().clock?.duration).toBe(QUIZ_REVEAL_SECONDS * 1000);
    await until('ranking');
    expect(view().clock?.duration).toBe(QUIZ_RANKING_SECONDS * 1000);
    await until('announce');
    expect(view().clock?.index).toBe(2);
  });
});
