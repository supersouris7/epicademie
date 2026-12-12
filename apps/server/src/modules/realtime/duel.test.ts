import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { chaptersOf, getChapterOfSkill, isFreeChapter, maxLevelOf } from '@epicademie/content';
import { DEFI_MIN_MEDALS, medal } from '@epicademie/engine';
import {
  DUEL_CHAT_GAP_MS,
  DUEL_CHAT_MAX,
  DUEL_CHAT_MESSAGES,
  DUEL_CHAT_WINDOW_MS,
  DUEL_LIVES,
  DUEL_LOCKED_MESSAGE,
  DUEL_MISS_PAUSE_MS,
  DUEL_OPEN_COOLDOWN_MS,
  DUEL_OPEN_TTL_MS,
  DUEL_QUESTION_SECONDS,
  DUEL_REMATCH_TTL_MS,
  DUEL_ROUND_BREAK_SECONDS,
  DUEL_ROUND_SECONDS,
  DUEL_SALON_TTL_MS,
  DuelChatSchema,
  DuelJoinSchema,
  MATCH_GRACE_MS,
  type DuelChat,
  type DuelLocked,
  type DuelOpenGame,
  type DuelView,
  type Grade,
  type Profile,
  type SubjectId,
} from '@epicademie/shared';
import { systemRandom } from '../../core/random.ts';
import { rightResponse } from '../../testing/answers.ts';
import { createDuels, type Duels } from './duel.ts';
import type { Presence } from './presence.ts';

/** Présence factice : Léa (CM1) et Tom (4e) liés, Zoé inconnue d'eux ; messages reçus par joueur. */
const person = (n: number, name: string, grade: Grade): Profile => ({
  id: `00000000-0000-4000-8000-00000000000${n}`,
  name,
  avatar: { style: 'portrait', seed: '07' },
  gender: 'fille',
  birthDate: '2014-03-09',
  hero: 'alex',
  heroChosen: true,
  grade,
  xp: 0,
  coins: 0,
  diamonds: 0,
  soundOn: true,
  musicOn: true,
  createdAt: '2026-11-19T00:00:00.000Z',
});
const lea = person(1, 'Léa', 'cm1');
const tom = person(2, 'Tom', '4e');
const zoe = person(3, 'Zoé', '5e');
const ines = person(4, 'Inès', '6e');
const people = [lea, tom, zoe, ines];

/** Matières enregistrées avec le profil de chaque joueur (celles que le serveur utilise pour rejoindre). */
const saved = new Map<string, readonly SubjectId[]>();
let inbox: Map<string, [string, unknown][]>;
let online: Set<string>;
let unlinked: Set<string>;
let elsewhere: Set<string>;
let duels: Duels;
/** Notions médaillées (bronze) de chaque joueur, et notions désactivées par le parent. */
let medals: Map<string, string[]>;
let disabled: Set<string>;
/** Meilleure série d'une notion de chaque joueur (clé `joueur/notion`), quand elle n'est pas bronze. */
let bests: Map<string, number>;
const BRONZE = 3;
const SILVER = BRONZE + 1;
const GOLD = BRONZE + 2;
/** Notions gratuites d'une matière (jouables aussi par la famille non abonnée de Tom). */
const freeOf = (subject: Parameters<typeof chaptersOf>[0]) =>
  chaptersOf(subject)
    .filter((c) => isFreeChapter(c.id))
    .flatMap((c) => c.skills.map((s) => s.id));
const freeMaths = chaptersOf('maths')
  .filter((c) => isFreeChapter(c.id))
  .flatMap((c) => c.skills.map((s) => s.id));
const premiumSkill =
  chaptersOf('maths')
    .filter((c) => !isFreeChapter(c.id))
    .flatMap((c) => c.skills.map((s) => s.id))[0] ?? '';
/** Chacun a les mêmes cinq notions gratuites, jouables par toutes les familles. */
const startingMedals = () => new Map(people.map((p) => [p.id, freeMaths.slice(0, DEFI_MIN_MEDALS)]));
const medalsOf = vi.fn((id: string) =>
  Promise.resolve({
    progress: (medals.get(id) ?? []).map((skillId) => ({ skillId, best: bests.get(`${id}/${skillId}`) ?? BRONZE })),
    disabled: new Set(disabled),
  }),
);
const onStart = vi.fn();
const canPlayChapter = vi.fn((family: string, chapterId: string) =>
  // La famille de Tom n'est pas abonnée : chapitres gratuits seulement.
  Promise.resolve(family !== `famille-${tom.id}` || isFreeChapter(chapterId)),
);

const presence = {
  isOnline: (id: string) => online.has(id),
  profile: (id: string) => {
    const p = online.has(id) ? people.find((x) => x.id === id) : undefined;
    return p && saved.has(id) ? { ...p, duelSubjects: saved.get(id) } : p;
  },
  familyOf: (id: string) => `famille-${id}`,
  allIds: () => [...online],
  linked: (a: string, b: string) =>
    online.has(a) && online.has(b) && ![a, b].includes(zoe.id) && !unlinked.has(a) && !unlinked.has(b),
  reaches: (me: string, other: string) => ![me, other].includes(zoe.id) && !unlinked.has(me) && !unlinked.has(other),
  emit: (id: string, event: string, data?: unknown) => {
    if (online.has(id)) inbox.get(id)?.push([event, structuredClone(data)]);
  },
} as unknown as Presence;

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  saved.clear();
  inbox = new Map(people.map((p) => [p.id, []]));
  online = new Set(people.map((p) => p.id));
  unlinked = new Set();
  elsewhere = new Set();
  medals = startingMedals();
  disabled = new Set();
  bests = new Map();
  duels = createDuels({
    presence,
    clock: { now: () => new Date() },
    random: systemRandom,
    canPlayChapter,
    medalsOf,
    isBusyElsewhere: (id) => elsewhere.has(id),
    onStart,
    onBusyChange: () => undefined,
  });
});
afterEach(() => {
  duels.dispose();
  vi.useRealTimers();
});

const all = <T>(p: Profile, event: string) =>
  (inbox.get(p.id) ?? []).filter(([e]) => e === event).map(([, d]) => d as T);
const view = (p: Profile) => {
  const v = all<DuelView>(p, 'duel').at(-1);
  if (!v) throw new Error('aucune vue');
  return v;
};
const games = (p: Profile) => all<DuelOpenGame[]>(p, 'duel:games').at(-1) ?? [];
const closed = (p: Profile) => all<string>(p, 'duel:closed');
const refusals = (p: Profile) => all<DuelLocked>(p, 'duel:locked');
const chats = (p: Profile) => all<DuelChat>(p, 'duel:chat');
const wait = (seconds: number) => vi.advanceTimersByTimeAsync(seconds * 1000);
const cooldown = () => vi.advanceTimersByTimeAsync(DUEL_OPEN_COOLDOWN_MS);

/** Rejoint avec les matières enregistrées au profil : le client n'envoie que l'identifiant de la partie. */
const joinAs = (p: Profile, duelId: string, subjects: readonly SubjectId[]) => {
  saved.set(p.id, subjects);
  return duels.join(p.id, { duelId });
};

/** Léa ouvre une partie ; Tom la rejoint (salon). */
async function openAndJoin(a = lea, b = tom, subjects: Parameters<Duels['create']>[1]['subjects'] = ['maths']) {
  await duels.create(a, { subjects });
  await joinAs(b, games(b)[0]?.id ?? '', subjects);
}
/** Les deux se déclarent prêts : la partie démarre. */
async function startDuel(a = lea, b = tom) {
  await openAndJoin(a, b);
  await duels.ready(a.id, { ready: true });
  await duels.ready(b.id, { ready: true });
}
const question = (p: Profile) => {
  const q = view(p).question;
  if (!q) throw new Error('pas de question');
  return q;
};
const good = (p: Profile) => duels.answer(p.id, { seq: question(p).seq, response: rightResponse(question(p)) });
const bad = (p: Profile) => duels.answer(p.id, { seq: question(p).seq, response: { kind: 'unknown' } });
/** Les deux ratent : tir dévié de chacun, puis la question suivante après la pause. */
const missBoth = async () => {
  bad(lea);
  bad(tom);
  await vi.advanceTimersByTimeAsync(DUEL_MISS_PAUSE_MS);
};
/** Le joueur gagne la manche en cours (un bouclier adverse peut coûter un tir de plus). */
const sweep = (p: Profile) => {
  while (view(p).phase === 'playing') good(p);
};

describe('duel : parties ouvertes', () => {
  it('visible des joueurs liés seulement, sans matière ; la sienne est marquée', async () => {
    await duels.create(lea, { subjects: ['maths'] });
    expect(games(tom)).toEqual([
      { id: games(lea)[0]?.id, host: { id: lea.id, name: 'Léa', hero: 'alex' }, mine: false },
    ]);
    expect(games(lea)[0]).toMatchObject({ mine: true });
    expect(games(ines)).toHaveLength(1);
    // Zoé n'est liée à personne : rien.
    expect(all(zoe, 'duel:games')).toEqual([]);
    expect(JSON.stringify(inbox.get(tom.id))).not.toContain('maths');
    expect(duels.count()).toBe(0);
    expect(duels.isBusy(lea.id)).toBe(false);
  });

  it('joueur hors ligne, pris ailleurs, ou aucune matière ouverte : rien n’est ouvert', async () => {
    elsewhere.add(lea.id);
    await duels.create(lea, { subjects: ['maths'] });
    elsewhere.clear();
    await cooldown();
    // Aucune matière demandée.
    await duels.create(lea, { subjects: [] });
    // Matière ouverte mais pas débloquée (aucune médaille) : refus explicite, pas de silence.
    await duels.create(lea, { subjects: ['francais'] });
    await cooldown();
    // Moins de 5 médailles : pas débloqué, mais refus explicite (pas de silence, #882).
    medals.set(lea.id, freeMaths.slice(0, DEFI_MIN_MEDALS - 1));
    await cooldown();
    await duels.create(lea, { subjects: ['maths'] });
    expect(games(tom)).toEqual([]);
    expect(refusals(lea)).toEqual([
      { to: lea.id, message: DUEL_LOCKED_MESSAGE },
      { to: lea.id, message: DUEL_LOCKED_MESSAGE },
    ]);
  });

  it('expire après le délai, ou annulée par son auteur ; coupure de l’auteur : retirée aussitôt', async () => {
    await duels.create(lea, { subjects: ['maths'] });
    await vi.advanceTimersByTimeAsync(DUEL_OPEN_TTL_MS);
    expect(games(tom)).toEqual([]);
    await duels.create(lea, { subjects: ['maths'] });
    expect(games(tom)).toHaveLength(1);
    duels.leave(lea.id);
    expect(games(tom)).toEqual([]);
    expect(games(lea)).toEqual([]);
    await cooldown();
    await duels.create(lea, { subjects: ['maths'] });
    online.delete(lea.id);
    duels.disconnected(lea.id);
    expect(games(tom)).toEqual([]);
  });

  it('une nouvelle partie remplace la précédente ; deux ouvertures rapprochées : la seconde est ignorée', async () => {
    await duels.create(lea, { subjects: ['maths'] });
    const first = games(tom)[0]?.id;
    await duels.create(lea, { subjects: ['maths', 'sciences'] });
    expect(games(tom)[0]?.id).toBe(first);
    await cooldown();
    // Mêmes matières (jouables) : rien ne change.
    await duels.create(lea, { subjects: ['maths'] });
    expect(games(tom)[0]?.id).toBe(first);
    medals.set(lea.id, [...freeMaths.slice(0, DEFI_MIN_MEDALS), ...freeOf('sciences').slice(0, DEFI_MIN_MEDALS)]);
    await cooldown();
    await duels.create(lea, { subjects: ['maths', 'sciences'] });
    expect(games(tom)).toHaveLength(1);
    expect(games(tom)[0]?.id).not.toBe(first);
  });

  it('départ ou coupure pendant la vérification : aucune partie ouverte', async () => {
    const left = duels.create(lea, { subjects: ['maths'] });
    duels.leave(lea.id);
    await left;
    await cooldown();
    const cut = duels.create(lea, { subjects: ['maths'] });
    duels.disconnected(lea.id);
    await cut;
    expect(games(tom)).toEqual([]);
  });

  it('liaison retirée ou joueur pris par un autre mode : la partie disparaît de la liste', async () => {
    await duels.create(lea, { subjects: ['maths'] });
    unlinked.add(lea.id);
    duels.prune();
    expect(games(tom)).toEqual([]);
    unlinked.clear();
    duels.prune();
    expect(games(tom)).toHaveLength(1);
    elsewhere.add(lea.id);
    duels.prune();
    expect(games(tom)).toEqual([]);
  });

  it('la liste est renvoyée en entier à la reconnexion', async () => {
    await duels.create(lea, { subjects: ['maths'] });
    inbox.set(tom.id, []);
    duels.reconnected(tom.id);
    expect(games(tom)).toHaveLength(1);
  });
});

describe('duel : rejoindre et salon', () => {
  it('rejoindre ouvre le salon aux deux : la liste se vide, les deux sont occupés', async () => {
    await openAndJoin();
    expect(view(lea)).toMatchObject({
      phase: 'lobby',
      subjects: [],
      question: null,
      deadline: null,
      ready: { you: false, opponent: false },
      opponent: { name: 'Tom' },
    });
    expect(view(tom)).toMatchObject({
      phase: 'lobby',
      opponent: { name: 'Léa' },
      ready: { you: false, opponent: false },
    });
    expect(games(ines)).toEqual([]);
    expect(games(lea)).toEqual([]);
    expect(onStart).toHaveBeenCalledWith([lea.id, tom.id]);
    expect([lea, tom, ines].map((p) => duels.isBusy(p.id))).toEqual([true, true, false]);
    expect(duels.count()).toBe(1);
  });

  it('sa propre partie, un joueur non lié, hors ligne ou occupé : rien', async () => {
    await duels.create(lea, { subjects: ['maths'] });
    const duelId = games(lea)[0]?.id ?? '';
    await joinAs(lea, duelId, ['maths']);
    await joinAs(zoe, duelId, ['maths']);
    await joinAs(tom, '00000000-0000-4000-8000-0000000000ff', ['maths']);
    elsewhere.add(tom.id);
    await joinAs(tom, duelId, ['maths']);
    elsewhere.clear();
    online.delete(tom.id);
    await joinAs(tom, duelId, ['maths']);
    expect(duels.count()).toBe(0);
    expect(games(ines)).toHaveLength(1);
  });

  it('deux joueurs qui rejoignent en même temps : un seul salon', async () => {
    await duels.create(lea, { subjects: ['maths'] });
    const duelId = games(lea)[0]?.id ?? '';
    await Promise.all([joinAs(tom, duelId, ['maths']), joinAs(ines, duelId, ['maths'])]);
    expect(duels.count()).toBe(1);
    expect(view(lea).opponent.name).toBe('Tom');
    expect(all(ines, 'duel')).toEqual([]);
  });

  it('aucune matière commune : refus neutre au seul joueur qui rejoint, la partie reste ouverte', async () => {
    medals.set(tom.id, []);
    await duels.create(lea, { subjects: ['maths'] });
    await joinAs(tom, games(tom)[0]?.id ?? '', ['maths']);
    expect(refusals(tom)).toEqual([{ to: lea.id, message: DUEL_LOCKED_MESSAGE }]);
    expect(refusals(lea)).toEqual([]);
    expect(DUEL_LOCKED_MESSAGE).not.toMatch(/Tom|Léa|médaille|maths/);
    expect(duels.count()).toBe(0);
    expect(games(lea)).toHaveLength(1);
    // Aucune case cochée : même refus (après le délai entre deux tentatives).
    await cooldown();
    medals.set(tom.id, freeMaths.slice(0, DEFI_MIN_MEDALS));
    await joinAs(tom, games(tom)[0]?.id ?? '', []);
    expect(refusals(tom)).toHaveLength(2);
  });

  it('prêt : la partie démarre quand les deux le sont, pas avant ; on peut se raviser', async () => {
    await openAndJoin();
    await duels.ready(lea.id, { ready: true });
    expect(view(tom)).toMatchObject({ phase: 'lobby', ready: { you: false, opponent: true } });
    await duels.ready(lea.id, { ready: false });
    expect(view(tom).ready).toEqual({ you: false, opponent: false });
    await duels.ready(lea.id, { ready: true });
    await duels.ready(tom.id, { ready: true });
    expect(view(lea)).toMatchObject({ phase: 'playing', round: 1, ready: null, subjects: ['maths'] });
    expect(question(lea)).toEqual(question(tom));
    // Un joueur étranger au salon ne peut rien changer.
    await duels.ready(ines.id, { ready: true });
    expect(duels.count()).toBe(1);
  });

  it('salon laissé sans suite : fermé après le délai', async () => {
    await openAndJoin();
    await duels.ready(lea.id, { ready: true });
    await vi.advanceTimersByTimeAsync(DUEL_SALON_TTL_MS);
    expect(duels.count()).toBe(0);
    expect([closed(lea), closed(tom)].map((c) => c.length)).toEqual([1, 1]);
    expect(duels.isBusy(lea.id)).toBe(false);
  });

  it('celui qui a rejoint quitte : l’hôte retrouve sa partie ouverte ; l’hôte annule : tout est fermé', async () => {
    await openAndJoin();
    const id = view(lea).id;
    duels.leave(tom.id);
    expect(closed(lea)).toEqual([id]);
    expect(games(lea)).toHaveLength(1);
    expect(games(lea)[0]).toMatchObject({ mine: true });
    expect(games(ines)).toHaveLength(1);
    expect(duels.count()).toBe(0);
    expect(duels.isBusy(tom.id)).toBe(false);
    // Un autre joueur peut rejoindre, puis l'hôte annule.
    await joinAs(ines, games(ines)[0]?.id ?? '', ['maths']);
    const second = view(lea).id;
    duels.leave(lea.id);
    expect(closed(ines)).toEqual([second]);
    expect(games(ines)).toEqual([]);
    expect(duels.count()).toBe(0);
  });

  it('coupure au salon : place gardée 30 s, puis départ ; retrouvé à la reconnexion', async () => {
    await openAndJoin();
    online.delete(tom.id);
    duels.disconnected(tom.id);
    expect(view(lea).opponent.away).toBe(true);
    await vi.advanceTimersByTimeAsync(MATCH_GRACE_MS - 1000);
    online.add(tom.id);
    duels.reconnected(tom.id);
    expect(view(tom)).toMatchObject({ phase: 'lobby', you: { away: false } });
    expect(view(lea).opponent.away).toBe(false);
    online.delete(tom.id);
    duels.disconnected(tom.id);
    await vi.advanceTimersByTimeAsync(MATCH_GRACE_MS);
    expect(duels.count()).toBe(0);
    expect(games(lea)).toHaveLength(1);
  });

  it('joueur pris par un autre mode, ou liaison retirée : le salon est effacé', async () => {
    await openAndJoin();
    elsewhere.add(tom.id);
    duels.prune();
    expect(duels.count()).toBe(0);
    elsewhere.clear();
    await cooldown();
    await openAndJoin();
    unlinked.add(tom.id);
    duels.prune();
    expect(duels.count()).toBe(0);
    expect(duels.isBusy(lea.id)).toBe(false);
  });

  it('départ pendant la préparation des questions : aucune partie', async () => {
    await openAndJoin();
    await duels.ready(lea.id, { ready: true });
    const pending = duels.ready(tom.id, { ready: true });
    duels.leave(lea.id);
    await pending;
    expect(duels.count()).toBe(0);
    expect(view(tom).phase).toBe('lobby');
  });

  it('préparation en échec : duel effacé, erreur remontée', async () => {
    await openAndJoin();
    await duels.ready(lea.id, { ready: true });
    medalsOf.mockRejectedValueOnce(new Error('base indisponible'));
    await expect(duels.ready(tom.id, { ready: true })).rejects.toThrow('base indisponible');
    expect(duels.count()).toBe(0);
  });

  it('matière plus débloquée au moment de partir : refus aux deux, aucune partie', async () => {
    await openAndJoin();
    const id = view(lea).id;
    medals.set(tom.id, freeMaths.slice(0, DEFI_MIN_MEDALS - 2));
    await duels.ready(lea.id, { ready: true });
    await duels.ready(tom.id, { ready: true });
    expect(refusals(tom)).toEqual([{ to: lea.id, message: DUEL_LOCKED_MESSAGE }]);
    expect(refusals(lea)).toEqual([{ to: tom.id, message: DUEL_LOCKED_MESSAGE }]);
    expect([closed(lea), closed(tom)]).toEqual([[id], [id]]);
    expect(duels.count()).toBe(0);
  });
});

describe('duel : durcissements', () => {
  it('rejoindre ne sonde pas les matières de l’hôte : un délai entre deux tentatives, rien d’envoyé par le client', async () => {
    medals.set(tom.id, []);
    await duels.create(lea, { subjects: ['maths'] });
    const duelId = games(tom)[0]?.id ?? '';
    await joinAs(tom, duelId, ['maths']);
    await joinAs(tom, duelId, ['sciences']);
    // La seconde tentative, trop rapprochée, n'obtient même pas de réponse.
    expect(refusals(tom)).toHaveLength(1);
    expect(DuelJoinSchema.safeParse({ duelId, subjects: ['sciences'] }).data).toEqual({ duelId });
    await cooldown();
    medals.set(tom.id, freeMaths.slice(0, DEFI_MIN_MEDALS));
    await joinAs(tom, duelId, ['maths']);
    expect(duels.count()).toBe(1);
  });

  it('la liste ne parvient qu’aux joueurs liés à l’hôte, à l’ouverture comme à l’annulation', async () => {
    await duels.create(lea, { subjects: ['maths'] });
    duels.leave(lea.id);
    expect(all(zoe, 'duel:games')).toEqual([]);
    expect(all(tom, 'duel:games')).toHaveLength(2);
    // Un joueur sans lien avec l'hôte ne reçoit rien non plus quand l'hôte se coupe.
    await cooldown();
    await duels.create(lea, { subjects: ['maths'] });
    online.delete(lea.id);
    duels.disconnected(lea.id);
    expect(games(tom)).toEqual([]);
    expect(all(zoe, 'duel:games')).toEqual([]);
  });

  it('vérification des matières en échec : rien ne reste en attente, une ouverture ultérieure fonctionne', async () => {
    medalsOf.mockRejectedValueOnce(new Error('base indisponible'));
    await expect(duels.create(lea, { subjects: ['maths'] })).rejects.toThrow('base indisponible');
    await cooldown();
    await duels.create(lea, { subjects: ['maths'] });
    expect(games(tom)).toHaveLength(1);
  });

  it('discussion refusée pendant la préparation de la partie', async () => {
    await openAndJoin();
    await duels.ready(lea.id, { ready: true });
    let release: () => void = () => undefined;
    medalsOf.mockImplementationOnce(
      () => new Promise((resolve) => (release = () => resolve({ progress: [], disabled: new Set() }))),
    );
    const pending = duels.ready(tom.id, { ready: true });
    duels.chat(lea.id, { message: 'salut' });
    expect(chats(tom)).toEqual([]);
    release();
    await pending.catch(() => undefined);
  });
});

describe('duel : discussion du salon (messages prédéfinis)', () => {
  it('le message est transmis aux deux, envoyeur compris, puis oublié', async () => {
    await openAndJoin();
    duels.chat(lea.id, { message: 'salut' });
    expect(chats(lea)).toEqual([{ duelId: view(lea).id, from: 'you', message: 'salut' }]);
    expect(chats(tom)).toEqual([{ duelId: view(lea).id, from: 'opponent', message: 'salut' }]);
    // Rien n'est gardé dans la vue ni rejoué à la reconnexion.
    expect(JSON.stringify(view(tom))).not.toContain('salut');
    inbox.set(tom.id, []);
    duels.reconnected(tom.id);
    expect(chats(tom)).toEqual([]);
  });

  it('seulement au salon : ni en liste, ni en partie, ni pour un étranger', async () => {
    duels.chat(lea.id, { message: 'salut' });
    await duels.create(lea, { subjects: ['maths'] });
    duels.chat(lea.id, { message: 'salut' });
    await joinAs(tom, games(tom)[0]?.id ?? '', ['maths']);
    duels.chat(ines.id, { message: 'salut' });
    await duels.ready(lea.id, { ready: true });
    await duels.ready(tom.id, { ready: true });
    duels.chat(lea.id, { message: 'fire' });
    expect([lea, tom, ines].flatMap(chats)).toEqual([]);
  });

  it('débit limité : délai minimal entre deux messages, et plafond par fenêtre', async () => {
    await openAndJoin();
    duels.chat(lea.id, { message: 'salut' });
    duels.chat(lea.id, { message: 'wave' });
    expect(chats(tom)).toHaveLength(1);
    for (let i = 0; i < DUEL_CHAT_MAX + 3; i++) {
      await vi.advanceTimersByTimeAsync(DUEL_CHAT_GAP_MS);
      duels.chat(lea.id, { message: 'fire' });
    }
    expect(chats(tom)).toHaveLength(DUEL_CHAT_MAX);
    // La fenêtre passée, il peut de nouveau écrire ; l'autre joueur n'était pas limité.
    await vi.advanceTimersByTimeAsync(DUEL_CHAT_WINDOW_MS);
    duels.chat(lea.id, { message: 'pret' });
    expect(chats(tom)).toHaveLength(DUEL_CHAT_MAX + 1);
    duels.chat(tom.id, { message: 'chance' });
    expect(chats(lea).at(-1)).toMatchObject({ from: 'opponent', message: 'chance' });
  });

  it('liste fermée : tout identifiant inconnu ou texte libre est refusé par le contrat', () => {
    for (const { id } of DUEL_CHAT_MESSAGES) expect(DuelChatSchema.safeParse({ message: id }).success).toBe(true);
    for (const bad of ['', 'Salut !', 'bonjour tout le monde', '<b>x</b>', 'wave ', 'constructor', 42, null]) {
      expect(DuelChatSchema.safeParse({ message: bad }).success).toBe(false);
    }
    expect(DuelChatSchema.safeParse({ message: 'salut', text: 'libre' }).data).toEqual({ message: 'salut' });
    expect(DUEL_CHAT_MESSAGES.map((m) => m.text)).toEqual(
      expect.arrayContaining(['Salut !', 'Bonne chance !', 'Prêt ?', 'Bien joué !', '👋', '😄', '🔥', '💪', '👍']),
    );
  });
});

describe('duel : matières communes aux deux joueurs', () => {
  const sciences = freeOf('sciences').slice(0, DEFI_MIN_MEDALS);
  const anglais = freeOf('anglais').slice(0, DEFI_MIN_MEDALS);
  const subjectsOf = (p: Profile) => view(p).subjects;

  beforeEach(() => {
    // Léa : maths + sciences ; Tom : maths + anglais.
    medals.set(lea.id, [...freeMaths.slice(0, DEFI_MIN_MEDALS), ...sciences]);
    medals.set(tom.id, [...freeMaths.slice(0, DEFI_MIN_MEDALS), ...anglais]);
  });

  it('le duel porte sur l’intersection des matières cochées et débloquées des deux', async () => {
    await duels.create(lea, { subjects: ['maths', 'sciences'] });
    await joinAs(tom, games(tom)[0]?.id ?? '', ['maths', 'anglais']);
    await duels.ready(lea.id, { ready: true });
    await duels.ready(tom.id, { ready: true });
    expect(subjectsOf(lea)).toEqual(['maths']);
    expect(subjectsOf(tom)).toEqual(['maths']);
    for (let i = 0; i < 10; i++) {
      expect(freeMaths).toContain(question(lea).skillId);
      await missBoth();
    }
  });

  it('plusieurs matières communes : les questions viennent des deux matières', async () => {
    medals.set(tom.id, [...freeMaths.slice(0, DEFI_MIN_MEDALS), ...sciences]);
    await duels.create(lea, { subjects: ['maths', 'sciences'] });
    await joinAs(tom, games(tom)[0]?.id ?? '', ['sciences', 'maths']);
    await duels.ready(lea.id, { ready: true });
    await duels.ready(tom.id, { ready: true });
    expect([...subjectsOf(tom)].sort()).toEqual(['maths', 'sciences']);
    const seen = new Set<string>();
    for (let i = 0; i < 40 && view(lea).phase === 'playing'; i++) {
      seen.add(getChapterOfSkill(question(lea).skillId)?.subject ?? '');
      await missBoth();
    }
    expect([...seen].sort()).toEqual(['maths', 'sciences']);
  });

  it('une matière cochée mais pas débloquée n’entre pas dans le duel', async () => {
    await duels.create(lea, { subjects: ['maths', 'histoire'] });
    await joinAs(tom, games(tom)[0]?.id ?? '', ['maths', 'histoire']);
    await duels.ready(lea.id, { ready: true });
    await duels.ready(tom.id, { ready: true });
    expect(view(lea).subjects).toEqual(['maths']);
  });

  it('aucune matière commune : refus neutre à celui qui rejoint', async () => {
    // Léa ne propose que les sciences, Tom n'y a rien débloqué.
    await duels.create(lea, { subjects: ['sciences'] });
    await joinAs(tom, games(tom)[0]?.id ?? '', ['maths', 'anglais']);
    expect(refusals(tom)).toEqual([{ to: lea.id, message: DUEL_LOCKED_MESSAGE }]);
    expect(refusals(lea)).toEqual([]);
    expect(duels.count()).toBe(0);
    expect(DUEL_LOCKED_MESSAGE).not.toMatch(/sciences|maths|anglais/i);
  });

  it('un joueur n’apprend jamais les matières de l’autre', async () => {
    await duels.create(lea, { subjects: ['maths', 'sciences'] });
    await joinAs(tom, games(tom)[0]?.id ?? '', ['maths', 'anglais']);
    await duels.ready(lea.id, { ready: true });
    await duels.ready(tom.id, { ready: true });
    await missBoth();
    sweep(lea);
    // Seules les matières communes circulent : ni les sciences de Léa chez Tom, ni l'anglais de Tom chez Léa.
    expect(JSON.stringify(inbox.get(tom.id))).not.toContain('sciences');
    expect(JSON.stringify(inbox.get(lea.id))).not.toContain('anglais');
  });

  it('la revanche garde le même adversaire et les mêmes matières communes', async () => {
    medals.set(tom.id, [...freeMaths.slice(0, DEFI_MIN_MEDALS), ...sciences]);
    await duels.create(lea, { subjects: ['maths', 'sciences'] });
    await joinAs(tom, games(tom)[0]?.id ?? '', ['maths']);
    await duels.ready(lea.id, { ready: true });
    await duels.ready(tom.id, { ready: true });
    sweep(lea);
    await wait(DUEL_ROUND_BREAK_SECONDS);
    sweep(lea);
    await duels.rematch(lea.id);
    await duels.rematch(tom.id);
    expect(view(lea)).toMatchObject({ phase: 'playing', subjects: ['maths'], opponent: { name: 'Tom' } });
    expect(view(tom).subjects).toEqual(['maths']);
  });
});

describe('duel : notions et niveau de la question commune', () => {
  const mine = () => freeMaths.slice(0, DEFI_MIN_MEDALS);
  const setBest = (p: Profile, best: number, skills = mine()) => {
    for (const id of skills) bests.set(`${p.id}/${id}`, best);
  };
  /** Niveaux des questions après l'échauffement. */
  const levelsAfterWarmup = async () => {
    await startDuel();
    for (let i = 0; i < 4; i++) {
      expect(question(lea).level).toBe(1);
      await missBoth();
    }
    const levels: [string, number][] = [];
    for (let i = 0; i < 12; i++) {
      levels.push([question(lea).skillId, question(lea).level]);
      await missBoth();
    }
    return levels;
  };

  it.each([
    ['bronze', BRONZE, 1],
    ['argent', SILVER, 2],
    ['or', GOLD, 3],
    ['diamant', GOLD + 1, 3],
  ])('médaille %s chez les deux : niveau %i (borné par la notion)', async (name, best, wanted) => {
    expect(medal({ best })).toBe(name);
    setBest(lea, best);
    setBest(tom, best);
    for (const [skillId, level] of await levelsAfterWarmup()) expect(level).toBe(Math.min(wanted, maxLevelOf(skillId)));
  });

  it('au niveau du plus faible des deux : or chez Léa, bronze chez Tom, même question au niveau 1', async () => {
    setBest(lea, GOLD);
    setBest(tom, BRONZE);
    for (const [, level] of await levelsAfterWarmup()) expect(level).toBe(1);
    expect(question(lea)).toEqual(question(tom));
  });

  it('chaque notion suit le plus faible : argent/or d’un côté, or/or de l’autre', async () => {
    const [a = '', b = '', ...rest] = mine();
    setBest(lea, GOLD, [a, b]);
    setBest(tom, SILVER, [a]);
    setBest(tom, GOLD, [b]);
    setBest(lea, BRONZE, rest);
    setBest(tom, BRONZE, rest);
    const expected = new Map([
      [a, 2],
      [b, 3],
    ]);
    for (const [skillId, level] of await levelsAfterWarmup()) {
      expect(level).toBe(Math.min(expected.get(skillId) ?? 1, maxLevelOf(skillId)));
    }
  });

  it('une notion que l’autre n’a pas médaillée est jouée au niveau 1 ; une notion premium ou désactivée n’est jamais posée', async () => {
    const extra = freeMaths.slice(DEFI_MIN_MEDALS);
    expect(extra.length).toBeGreaterThan(0);
    // Léa a plus de notions que Tom, dont une premium (la famille de Tom n'est pas abonnée) et une désactivée.
    const banned = extra[0] ?? '';
    medals.set(lea.id, [...mine(), ...extra, premiumSkill]);
    setBest(lea, GOLD, [...extra, premiumSkill]);
    disabled.add(banned);
    await startDuel();
    const seen = new Set<string>();
    for (let i = 0; i < 80 && view(lea).phase === 'playing'; i++) {
      const q = question(lea);
      seen.add(q.skillId);
      expect(q.skillId).not.toBe(premiumSkill);
      expect(q.skillId).not.toBe(banned);
      if (extra.includes(q.skillId) && i >= 4) expect(q.level).toBe(1);
      await missBoth();
    }
    expect([...seen].some((id) => extra.includes(id))).toBe(true);
    expect([...seen].some((id) => mine().includes(id))).toBe(true);
  });
});

describe('duel : partie', () => {
  it('la même question, en même temps, pour les deux joueurs', async () => {
    await startDuel();
    for (let i = 0; i < 5; i++) {
      expect(question(lea)).toEqual(question(tom));
      expect(question(lea).seq).toBe(i + 1);
      await missBoth();
    }
  });

  it('le premier à répondre juste tire ; la question change pour les deux et l’autre réponse est perdue', async () => {
    await startDuel();
    const first = question(lea);
    good(tom);
    expect(view(lea)).toMatchObject({ you: { lives: DUEL_LIVES - 1 }, lastShot: { by: 'opponent', outcome: 'hit' } });
    expect(view(tom)).toMatchObject({ opponent: { lives: DUEL_LIVES - 1 }, lastShot: { by: 'you', outcome: 'hit' } });
    expect(question(lea).seq).toBe(first.seq + 1);
    expect(question(tom)).toEqual(question(lea));
    // La réponse juste de Léa arrive trop tard (question passée) : aucun tir.
    duels.answer(lea.id, { seq: first.seq, response: rightResponse(first) });
    expect(view(tom).you.lives).toBe(DUEL_LIVES);
    // Réponse illisible : redemandée.
    duels.answer(lea.id, { seq: question(lea).seq, response: { kind: 'order', order: [99] } });
    expect(view(lea).you.lives).toBe(DUEL_LIVES - 1);
    expect(view(lea).answered).toBe(false);
  });

  it('mauvaise réponse : tir dévié et plus de réponse possible ; l’autre peut encore tirer', async () => {
    await startDuel();
    const q = question(lea);
    bad(lea);
    expect(view(tom)).toMatchObject({ lastShot: { by: 'opponent', outcome: 'missed' }, you: { lives: DUEL_LIVES } });
    expect(view(lea)).toMatchObject({ answered: true, question: { seq: q.seq } });
    expect(view(tom).answered).toBe(false);
    // Léa ne peut plus répondre à cette question, même juste.
    good(lea);
    expect(view(tom).you.lives).toBe(DUEL_LIVES);
    // Tom répond juste : touché, question suivante pour les deux.
    good(tom);
    expect(view(lea)).toMatchObject({ you: { lives: DUEL_LIVES - 1 }, answered: false });
    expect(question(lea).seq).toBe(q.seq + 1);
  });

  it('les deux ratent, ou le temps s’écoule : courte pause, puis la question suivante', async () => {
    await startDuel();
    const first = question(lea).seq;
    bad(lea);
    bad(tom);
    expect(view(lea).question).toBeNull();
    await vi.advanceTimersByTimeAsync(DUEL_MISS_PAUSE_MS - 1);
    expect(view(lea).question).toBeNull();
    await vi.advanceTimersByTimeAsync(1);
    expect(question(lea).seq).toBe(first + 1);
    expect(question(tom).seq).toBe(first + 1);
    // Temps écoulé : personne n'est touché.
    await wait(DUEL_QUESTION_SECONDS);
    expect(view(lea)).toMatchObject({ question: null, you: { lives: DUEL_LIVES }, opponent: { lives: DUEL_LIVES } });
    await vi.advanceTimersByTimeAsync(DUEL_MISS_PAUSE_MS);
    expect(question(lea).seq).toBe(first + 2);
    // Un a raté, l'autre laisse filer : pause aussi.
    bad(lea);
    await wait(DUEL_QUESTION_SECONDS);
    expect(view(tom).question).toBeNull();
  });

  it('critique : juste et rapide seulement, sans rien changer aux vies', async () => {
    await startDuel();
    good(lea);
    expect(view(tom)).toMatchObject({ you: { lives: DUEL_LIVES - 1 }, lastShot: { critical: true } });
    await wait(DUEL_QUESTION_SECONDS - 1);
    good(lea);
    expect(view(tom)).toMatchObject({ you: { lives: DUEL_LIVES - 2 }, lastShot: { critical: false } });
  });

  it('bouclier actif : le tir suivant reçu est bloqué', async () => {
    await startDuel();
    good(tom);
    good(tom);
    good(tom);
    expect(view(lea).opponent.shield).toBe(true);
    good(lea);
    expect(view(tom)).toMatchObject({ you: { lives: DUEL_LIVES, shield: false }, lastShot: { outcome: 'blocked' } });
    expect(view(lea).summary).toBeNull();
  });

  it('manches : égalité au temps, pause, puis victoire en 2 manches gagnantes', async () => {
    await startDuel();
    await wait(DUEL_ROUND_SECONDS);
    expect(view(lea)).toMatchObject({
      phase: 'round-over',
      roundWinner: 'both',
      question: null,
      you: { roundsWon: 1 },
      opponent: { roundsWon: 1 },
    });
    await wait(DUEL_ROUND_BREAK_SECONDS);
    expect(view(lea)).toMatchObject({ phase: 'playing', round: 2 });
    sweep(lea);
    expect(view(lea)).toMatchObject({ phase: 'over', end: 'match', winner: 'you', deadline: null, question: null });
    expect(view(tom)).toMatchObject({ winner: 'opponent', summary: { hits: 0, shields: 0, correct: 0 } });
    expect(view(lea).summary).toMatchObject({ hits: DUEL_LIVES, correct: DUEL_LIVES, shields: 1 });
    expect(duels.isBusy(lea.id)).toBe(false);
  });

  it('manche gagnée aux vies, puis match', async () => {
    await startDuel();
    good(tom);
    await wait(DUEL_ROUND_SECONDS);
    expect(view(tom)).toMatchObject({ phase: 'round-over', roundWinner: 'you' });
    await wait(DUEL_ROUND_BREAK_SECONDS);
    sweep(tom);
    expect(view(lea)).toMatchObject({ phase: 'over', winner: 'opponent' });
  });
});

describe('duel : coupures, départs et revanche', () => {
  it('coupure de moins de 30 s : le temps continue, reprise avec l’état courant', async () => {
    await startDuel();
    good(lea);
    const seq = question(tom).seq;
    online.delete(tom.id);
    duels.disconnected(tom.id);
    expect(view(lea).opponent.away).toBe(true);
    await vi.advanceTimersByTimeAsync(MATCH_GRACE_MS - 1000);
    online.add(tom.id);
    duels.reconnected(tom.id);
    expect(view(tom)).toMatchObject({ phase: 'playing', you: { lives: DUEL_LIVES - 1, away: false } });
    expect(question(tom).seq).toBeGreaterThanOrEqual(seq);
    expect(view(lea).opponent.away).toBe(false);
    await vi.advanceTimersByTimeAsync(MATCH_GRACE_MS);
    expect(view(lea).end).toBeNull();
  });

  it.each([
    [
      'coupure de plus de 30 s',
      async () => {
        online.delete(tom.id);
        duels.disconnected(tom.id);
        await vi.advanceTimersByTimeAsync(MATCH_GRACE_MS);
      },
    ],
    [
      'départ volontaire',
      () => {
        duels.leave(tom.id);
        return Promise.resolve();
      },
    ],
  ])('%s : fin propre, bilan au restant, aucun vainqueur', async (_label, quit) => {
    await startDuel();
    good(lea);
    await quit();
    expect(view(lea)).toMatchObject({
      phase: 'over',
      end: 'opponent-left',
      winner: null,
      rematch: null,
      question: null,
      summary: { hits: 1, correct: 1 },
    });
    expect(duels.isBusy(lea.id)).toBe(false);
    await duels.rematch(lea.id);
    await vi.advanceTimersByTimeAsync(DUEL_REMATCH_TTL_MS);
    expect(duels.count()).toBe(0);
    expect(closed(lea)).toEqual([]);
  });

  it('les deux partent : plus rien en mémoire', async () => {
    await startDuel();
    duels.leave(tom.id);
    duels.leave(lea.id);
    expect(duels.count()).toBe(0);
  });

  const finishedDuel = async () => {
    await startDuel();
    sweep(lea);
    await wait(DUEL_ROUND_BREAK_SECONDS);
    sweep(lea);
  };

  it('revanche : une nouvelle partie quand les deux l’acceptent', async () => {
    await finishedDuel();
    const old = view(lea).id;
    await duels.rematch(lea.id);
    expect(view(tom).rematch).toMatchObject({ you: false, opponent: true });
    await duels.rematch(tom.id);
    expect(closed(tom)).toEqual([old]);
    expect(view(tom)).toMatchObject({ phase: 'playing', round: 1, you: { lives: DUEL_LIVES, roundsWon: 0 } });
    expect(view(tom).id).not.toBe(old);
    expect(question(tom).seq).toBe(1);
    expect(duels.count()).toBe(1);
  });

  it('revanche : matière revérifiée', async () => {
    await finishedDuel();
    medals.set(tom.id, []);
    await duels.rematch(lea.id);
    await duels.rematch(tom.id);
    expect(refusals(tom)).toMatchObject([{ message: DUEL_LOCKED_MESSAGE }]);
    expect(refusals(lea)).toMatchObject([{ message: DUEL_LOCKED_MESSAGE }]);
    expect(duels.count()).toBe(0);
  });

  it('revanche expirée après 60 s : le bilan reste affiché, le duel est effacé', async () => {
    await finishedDuel();
    await duels.rematch(lea.id);
    await vi.advanceTimersByTimeAsync(DUEL_REMATCH_TTL_MS);
    expect(view(lea)).toMatchObject({ phase: 'over', rematch: null });
    await duels.rematch(tom.id);
    expect(duels.count()).toBe(0);
  });

  it('quitter le bilan, ou ouvrir une autre partie : plus de revanche', async () => {
    await finishedDuel();
    await duels.create(tom, { subjects: ['maths'] });
    expect(view(lea).rematch).toBeNull();
    expect(closed(tom)).toHaveLength(1);
    expect(games(ines)).toHaveLength(1);
    duels.leave(lea.id);
    expect(duels.count()).toBe(0);
  });

  /** Coupure d'un joueur, retrait de la liaison (signalé à la passerelle), puis retour. */
  const unlinkDuringCut = (p: Profile) => {
    online.delete(p.id);
    duels.disconnected(p.id);
    unlinked.add(p.id);
    duels.prune();
    // Effacé tout de suite, vu du joueur resté connecté.
    expect(duels.count()).toBe(0);
    online.add(p.id);
    inbox.set(p.id, []);
    duels.reconnected(p.id);
  };

  it.each([
    ['de l’hôte', lea],
    ['de celui qui a rejoint', tom],
  ])('retrait pendant une coupure %s, partie en cours : rien n’est renvoyé, duel effacé', async (_label, cut) => {
    await startDuel();
    const id = view(lea).id;
    unlinkDuringCut(cut);
    expect(all(cut, 'duel')).toEqual([]);
    expect(closed(cut === lea ? tom : lea)).toEqual([id]);
  });

  it.each([
    ['de l’hôte', lea],
    ['de celui qui a rejoint', tom],
  ])('retrait pendant une coupure %s, au salon : aucune vue', async (_label, cut) => {
    await openAndJoin();
    const id = view(lea).id;
    unlinkDuringCut(cut);
    expect(all(cut, 'duel')).toEqual([]);
    expect(closed(cut === lea ? tom : lea)).toEqual([id]);
  });

  it('les deux coupés au moment du retrait : le premier revenu ne reçoit rien de l’autre', async () => {
    await startDuel();
    const id = view(lea).id;
    for (const p of [lea, tom]) {
      online.delete(p.id);
      duels.disconnected(p.id);
    }
    unlinked.add(tom.id);
    online.add(lea.id);
    inbox.set(lea.id, []);
    duels.reconnected(lea.id);
    expect(inbox.get(lea.id)?.filter(([e]) => e === 'duel:closed')).toEqual([['duel:closed', id]]);
    expect(all(lea, 'duel')).toEqual([]);
    expect(duels.count()).toBe(0);
  });

  it('adversaire coupé mais toujours lié : la réponse compte', async () => {
    await startDuel();
    online.delete(tom.id);
    duels.disconnected(tom.id);
    good(lea);
    expect(view(lea).opponent.lives).toBe(DUEL_LIVES - 1);
  });

  it.each([
    [
      'réponse',
      () => {
        good(lea);
        return Promise.resolve();
      },
    ],
    ['revanche', () => duels.rematch(lea.id)],
  ])('liaison retirée, vérifiée à la %s : duel effacé sans effet', async (label, act) => {
    if (label === 'revanche') await finishedDuel();
    else await startDuel();
    const id = view(lea).id;
    const views = all(tom, 'duel').length;
    unlinked.add(tom.id);
    await act();
    expect(closed(tom)).toEqual([id]);
    expect(all(tom, 'duel')).toHaveLength(views);
    expect(duels.count()).toBe(0);
  });

  it('retrait sur le bilan : bilan effacé, plus de revanche', async () => {
    await finishedDuel();
    const id = view(lea).id;
    await duels.rematch(lea.id);
    unlinked.add(tom.id);
    duels.prune();
    expect([closed(lea), closed(tom)]).toEqual([[id], [id]]);
    await duels.rematch(tom.id);
    expect(duels.count()).toBe(0);
  });
});
