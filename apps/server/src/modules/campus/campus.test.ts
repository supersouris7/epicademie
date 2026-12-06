import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq, sql } from 'drizzle-orm';
import { campusLevel, createRng } from '@epicademie/content';
import {
  CAMPUS_NOTEBOOK_MAX,
  CAMPUS_PRICES,
  type CampusAnswerResult,
  type CampusLevelId,
  type CampusNotebookEntry,
  type CampusRun,
  type CampusState,
  type Profile,
} from '@epicademie/shared';
import { campusNotebook, campusRuns, profiles, sessions } from '../../db/schema.ts';
import { createTestApp, profileInput } from '../../testing/harness.ts';
import { campusRepo } from './campus.repo.ts';

let t: Awaited<ReturnType<typeof createTestApp>>;
let profile: Profile;

beforeAll(async () => {
  t = await createTestApp();
});
afterAll(() => t.close());
beforeEach(async () => {
  await t.reset();
  profile = (await t.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput() })).json<Profile>();
});

const base = (id = profile.id) => `/api/v1/profiles/${id}/campus`;
const setCoins = (coins: number, id = profile.id) =>
  t.database.db.update(profiles).set({ coins }).where(eq(profiles.id, id));
const state = async (id = profile.id) => (await t.http.inject(base(id))).json<CampusState>();
const fund = (nodeId: string, id = profile.id) =>
  t.http.inject({ method: 'POST', url: `${base(id)}/fund`, payload: { nodeId } });
const start = (nodeId: string, id = profile.id) =>
  t.http.inject({ method: 'POST', url: `${base(id)}/run`, payload: { nodeId } });
const answer = (cardId: string, choice: string, id = profile.id) =>
  t.http.inject({ method: 'POST', url: `${base(id)}/run/answer`, payload: { cardId, choice } });
const node = (s: CampusState, id: string) => s.nodes.find((n) => n.id === id);
const rowsOf = (res: unknown): { n: number }[] => (res as { rows: { n: number }[] }).rows;
const rowCount = async (table: string): Promise<number> =>
  rowsOf(await t.database.db.execute(sql`select count(*)::int as n from ${sql.identifier(table)}`))[0]?.n ?? 0;
const coinsOf = async () => (await state()).coins;
const finishAGame = () =>
  t.database.db
    .insert(sessions)
    .values({ profileId: profile.id, mode: 'entrainement', subject: 'maths', chapterId: 'x', finishedAt: new Date() });

/** Cartes du scénario en cours (graine lue en base, comme le serveur : le client, lui, ne la connaît pas). */
async function scenario(nodeId: CampusLevelId) {
  const [run] = await t.database.db.select().from(campusRuns).where(eq(campusRuns.profileId, profile.id));
  return campusLevel(nodeId).level.generate(run?.seed == null ? null : createRng(run.seed));
}

/** Joue la campagne en entier, en se trompant d'abord à chaque carte si `mistakes`. */
async function play(nodeId: CampusLevelId, mistakes = false): Promise<CampusAnswerResult> {
  const started = await start(nodeId);
  expect(started.statusCode).toBe(200);
  let card = started.json<CampusRun>().card;
  const cards = (await scenario(nodeId)).cards;
  let last: CampusAnswerResult | null = null;
  for (const def of cards) {
    expect(card.id).toBe(def.id);
    if (mistakes) {
      const wrong = def.choices.find((c) => c.id !== def.correct);
      const res = await answer(card.id, wrong?.id ?? '');
      expect(res.statusCode).toBe(200);
      const body = res.json<CampusAnswerResult>();
      expect(body.correct).toBe(false);
      expect(body.consequence).toBe(def.consequences[wrong?.id ?? '']);
      expect(body.card?.tried).toEqual([wrong?.id]);
    }
    last = (await answer(card.id, def.correct)).json<CampusAnswerResult>();
    expect(last.correct).toBe(true);
    if (last.card) card = last.card;
  }
  if (!last) throw new Error('campagne vide');
  return last;
}

describe('Campus : accès et état', () => {
  it('s’ouvre après la première partie terminée, avec les prix du serveur et l’arbre Écologie', async () => {
    const before = await state();
    expect(before.available).toBe(false);
    await finishAGame();
    const s = await state();
    expect(s.available).toBe(true);
    expect(s).toMatchObject({ branch: 'Écologie', project: 'Station de la mare', coins: 0, affordable: false });
    expect(s.nodes.map((n) => [n.id, n.state, n.price])).toEqual([
      ['n1', 'fundable', { kind: 'coins', amount: 50 }],
      ['n2', 'locked', { kind: 'coins', amount: 120 }],
      ['n3', 'locked', { kind: 'coins', amount: 200 }],
      ['ph', 'soon', { kind: 'diamonds', amount: 3 }],
    ]);
    expect(s.places.map((p) => `${p.name}: ${p.status}`)).toEqual([
      'Mare: Libre',
      'Ruisseau: Libre',
      'Labo: Verrouillé',
      'Serre: Verrouillé',
    ]);
  });

  it('un duel récompensé ouvre aussi le Campus', async () => {
    await t.app.duelRewards.reward(profile.id);
    expect((await state()).available).toBe(true);
  });

  it('« nouveau projet » (affordable) seulement avec le solde du prochain projet', async () => {
    await setCoins(49);
    expect((await state()).affordable).toBe(false);
    await setCoins(50);
    expect((await state()).affordable).toBe(true);
  });

  it('le capteur de pH n’est pas en vente : aucune route de financement', async () => {
    await setCoins(1000);
    expect((await fund('ph')).statusCode).toBe(400);
    expect(await coinsOf()).toBe(1000);
  });
});

describe('Campus : financement', () => {
  beforeEach(async () => {
    await finishAGame();
  });

  it('refuse de financer avant la première partie terminée, sans rien débiter', async () => {
    await t.database.db.delete(sessions);
    await setCoins(500);
    const res = await fund('n1');
    expect(res.statusCode).toBe(409);
    expect(await coinsOf()).toBe(500);
  });

  it('sans assez de pièces : refus 409, rien débité', async () => {
    await setCoins(CAMPUS_PRICES.n1 - 1);
    const res = await fund('n1');
    expect(res.statusCode).toBe(409);
    expect(res.json()).toMatchObject({ error: 'Il te faut 50 pièces.' });
    const s = await state();
    expect(s.coins).toBe(49);
    expect(node(s, 'n1')?.state).toBe('fundable');
  });

  it('débite exactement 50 pièces, une seule fois : la cabane apparaît à la mare', async () => {
    await setCoins(100);
    const res = await fund('n1');
    expect(res.statusCode).toBe(200);
    const s = res.json<CampusState>();
    expect(s.coins).toBe(50);
    expect(node(s, 'n1')?.state).toBe('funded');
    expect(s.places[0]).toMatchObject({ status: 'Station construite', elements: ['cabane'] });
    // Deuxième demande (double appui, autre onglet) : refus, aucun nouveau débit.
    const again = await fund('n1');
    expect(again.statusCode).toBe(409);
    expect(await coinsOf()).toBe(50);
  });

  it('demandes simultanées (deux onglets) : un seul débit', async () => {
    await setCoins(500);
    const results = await Promise.all([fund('n1'), fund('n1'), fund('n1'), fund('n1')]);
    expect(results.map((r) => r.statusCode).sort()).toEqual([200, 409, 409, 409]);
    expect(await coinsOf()).toBe(450);
  });

  it('refuse un niveau sans prérequis, sans débiter (même avec assez de pièces)', async () => {
    await setCoins(1000);
    for (const id of ['n2', 'n3']) {
      const res = await fund(id);
      expect(res.statusCode).toBe(409);
      expect(res.json()).toMatchObject({ error: 'Termine d’abord la recherche précédente.' });
    }
    await fund('n1');
    // Financé mais pas terminé : le suivant reste fermé.
    expect((await fund('n2')).statusCode).toBe(409);
    expect(await coinsOf()).toBe(950);
  });

  it('le client ne peut pas choisir le prix : le corps ne contient que le niveau', async () => {
    await setCoins(1000);
    const res = await t.http.inject({ method: 'POST', url: `${base()}/fund`, payload: { nodeId: 'n1', price: 1 } });
    expect(res.statusCode).toBe(200);
    expect(await coinsOf()).toBe(950);
  });
});

describe('Campus : campagnes', () => {
  beforeEach(async () => {
    await finishAGame();
  });

  it('sans financement : pas de campagne', async () => {
    const res = await start('n1');
    expect(res.statusCode).toBe(409);
    expect((await answer('t1', 'observe')).statusCode).toBe(409);
  });

  it('N1 : se tromper donne une conséquence et grise le choix, puis on passe ; le carnet garde la décision', async () => {
    await setCoins(50);
    await fund('n1');
    const res = await play('n1', true);
    expect(res.done).toMatchObject({
      node: 'n1',
      first: true,
      placed: null,
      decision: 'comparer la mare au ruisseau avant de poser le panneau.',
      basis: 'mon relevé de la mare (12 animaux en 30 minutes), en séparant ce que j’ai vu de ce que je suppose.',
    });
    const s = await state();
    expect(node(s, 'n1')?.state).toBe('done');
    expect(node(s, 'n2')?.state).toBe('fundable');
    const book = (await t.http.inject(`${base()}/notebook`)).json<CampusNotebookEntry[]>();
    expect(book).toHaveLength(1);
    expect(book[0]).toMatchObject({ node: 'n1', project: 'Station de la mare', stage: 'Observer' });
    expect(book[0]?.decision).toBe(res.done?.decision);
  });

  it('la 1re partie utilise le scénario par défaut, le rejeu un nouveau tirage (graine gardée par le serveur)', async () => {
    await setCoins(50);
    await fund('n1');
    await start('n1');
    const [first] = await t.database.db.select().from(campusRuns).where(eq(campusRuns.profileId, profile.id));
    expect(first?.seed).toBeNull();
    await play('n1');
    await start('n1');
    const [replay] = await t.database.db.select().from(campusRuns).where(eq(campusRuns.profileId, profile.id));
    expect(replay?.seed).toEqual(expect.any(Number));
  });

  it('la vue ne contient jamais la bonne réponse ; les mauvais choix déjà essayés restent grisés', async () => {
    await setCoins(50);
    await fund('n1');
    const started = await start('n1');
    expect(started.body).not.toMatch(/correct|consequence|panneau d’essai/);
    const card = started.json<CampusRun>().card;
    expect(card).toMatchObject({ id: 't1', position: 1, total: 6, stage: 'Observer', kind: 'tri' });
    expect(card.table?.headers).toEqual(['Animal', 'Nombre']);
    // « Observé » est la bonne réponse de la carte 1 (libellules) ; « Supposé » est faux.
    const wrong = (await answer('t1', 'suppose')).json<CampusAnswerResult>();
    expect(wrong).toMatchObject({ correct: false, consequence: 'C’est noté dans ton relevé : tu l’as vu toi-même.' });
    expect(wrong.card?.tried).toEqual(['suppose']);
    // Même erreur répétée : pas de doublon.
    expect((await answer('t1', 'suppose')).json<CampusAnswerResult>().card?.tried).toEqual(['suppose']);
    const next = (await answer('t1', 'observe')).json<CampusAnswerResult>();
    expect(next).toMatchObject({ correct: true, consequence: null, done: null });
    expect(next.card).toMatchObject({ id: 't2', position: 2, tried: [] });
  });

  it('campagne dont le niveau a disparu du catalogue : abandonnée proprement (409), pas de 500', async () => {
    await setCoins(50);
    await fund('n1');
    await start('n1');
    await t.database.db
      .update(campusRuns)
      .set({ nodeId: 'n9' as never })
      .where(eq(campusRuns.profileId, profile.id));
    expect((await answer('t1', 'observe')).statusCode).toBe(409);
    expect(await rowCount('campus_runs')).toBe(0);
    await t.database.db.delete(campusRuns);
    await start('n1');
    await t.database.db.update(campusRuns).set({ cardIndex: 99 }).where(eq(campusRuns.profileId, profile.id));
    expect((await answer('t1', 'observe')).statusCode).toBe(409);
    expect(await rowCount('campus_runs')).toBe(0);
  });

  it('refuse une carte qui n’est plus en cours et un choix inconnu', async () => {
    await setCoins(50);
    await fund('n1');
    await start('n1');
    expect((await answer('t3', 'observe')).statusCode).toBe(409);
    expect((await answer('t1', 'nimportequoi')).statusCode).toBe(400);
  });

  it('la dernière réponse est comptée une seule fois (double appui)', async () => {
    await setCoins(50);
    await fund('n1');
    await start('n1');
    const cards = (await scenario('n1')).cards;
    for (const def of cards.slice(0, -1)) await answer(def.id, def.correct);
    const lastDef = cards.at(-1);
    if (!lastDef) throw new Error('carte absente');
    const both = await Promise.all([answer(lastDef.id, lastDef.correct), answer(lastDef.id, lastDef.correct)]);
    expect(both.map((r) => r.statusCode).sort()).toEqual([200, 409]);
    expect((await t.http.inject(`${base()}/notebook`)).json<CampusNotebookEntry[]>()).toHaveLength(1);
  });

  it('parcours complet N1 → N2 → N3 : panneau posé à l’emplacement recommandé, et il ne bouge plus au rejeu', async () => {
    await setCoins(50 + 120 + 200);
    await fund('n1');
    await play('n1');
    expect((await fund('n2')).json<CampusState>().places[1]).toMatchObject({ status: 'Poste construit' });
    const n2 = await play('n2');
    expect(n2.done).toMatchObject({ decision: 'le ruisseau montre plus d’animaux.' });
    await fund('n3');
    const n3 = await play('n3', true);
    expect(n3.done).toMatchObject({
      node: 'n3',
      first: true,
      placed: 'ruisseau',
      decision: 'installer le panneau au ruisseau.',
      basis: '3 jours de relevés à durée égale (16 animaux contre 11).',
    });
    let s = await state();
    expect(s.coins).toBe(0);
    expect(s.places[1]).toMatchObject({ status: 'Panneau installé', elements: ['poste', 'panneau'] });
    expect(s.nodes.map((n) => n.state)).toEqual(['done', 'done', 'done', 'soon']);
    // Rejeu gratuit, scénarios tirés : le panneau ne bouge plus, seul le carnet s'enrichit.
    for (let i = 0; i < 4; i++) {
      const replay = await play('n3');
      expect(replay.done?.first).toBe(false);
      expect(replay.done?.placed).toBe('ruisseau');
    }
    s = await state();
    expect(s.coins).toBe(0);
    expect(s.places.map((p) => p.elements)).toEqual([['cabane'], ['poste', 'panneau'], [], []]);
    const book = (await t.http.inject(`${base()}/notebook`)).json<CampusNotebookEntry[]>();
    // Le carnet ne garde que la 1re décision de chaque niveau : les rejeux ne l'enrichissent pas.
    expect(book).toHaveLength(3);
    expect(book.map((b) => b.node)).toEqual(['n3', 'n2', 'n1']);
  });

  it('le carnet ne garde que les 50 entrées les plus récentes', async () => {
    for (let i = 0; i < CAMPUS_NOTEBOOK_MAX + 5; i++)
      await campusRepo(t.database.db).addNotebook(profile.id, 'n1', { total: i });
    const book = (await t.http.inject(`${base()}/notebook`)).json<CampusNotebookEntry[]>();
    expect(book).toHaveLength(CAMPUS_NOTEBOOK_MAX);
    const kept = await t.database.db.select().from(campusNotebook).where(eq(campusNotebook.profileId, profile.id));
    expect(kept.map((r) => Number(r.entryValues.total)).sort((a, b) => a - b)[0]).toBe(5);
  });
});

describe('Campus : indépendance et isolation', () => {
  beforeEach(async () => {
    await finishAGame();
  });

  it('ne rapporte rien : ni XP, ni pièces, ni diamants, ni coffres, ni missions, ni parties', async () => {
    await setCoins(500);
    await fund('n1');
    await play('n1', true);
    await fund('n2');
    await play('n2');
    const p = (await t.http.inject('/api/v1/profiles')).json<Profile[]>().find((x) => x.id === profile.id);
    expect(p).toMatchObject({ xp: 0, coins: 500 - 50 - 120, diamonds: 2 });
    for (const table of [
      'attempts',
      'boss_records',
      'medal_rewards',
      'mastery_rewards',
      'class_rewards',
      'daily_quests',
      'fire_chests',
      'fire_steps',
      'streak_chests',
      'duel_daily_rewards',
      'chapter_rewards',
      'defi_records',
    ])
      expect(await rowCount(table), table).toBe(0);
    // Seule la partie terminée avant le Campus existe : rien n'est ajouté.
    expect(await rowCount('sessions')).toBe(1);
  });

  it('une autre famille ne voit rien : 404 sur chaque route, et rien n’est débité', async () => {
    await setCoins(500);
    await fund('n1');
    const other = await t.signup();
    const theirs = t.as(other.cookie);
    for (const [method, suffix, payload] of [
      ['GET', '', undefined],
      ['GET', '/notebook', undefined],
      ['POST', '/fund', { nodeId: 'n1' }],
      ['POST', '/run', { nodeId: 'n1' }],
      ['POST', '/run/answer', { cardId: 't1', choice: 'observe' }],
    ] as const) {
      const res = await theirs.inject({ method, url: `${base()}${suffix}`, payload });
      expect(res.statusCode, `${method} ${suffix}`).toBe(404);
    }
    expect(await coinsOf()).toBe(450);
    expect((await t.http.inject({ url: base(), headers: { cookie: '' } })).statusCode).toBe(401);
  });

  it('les profils d’une même famille ne partagent pas leur campus', async () => {
    const sibling = (
      await t.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput('Tom') })
    ).json<Profile>();
    await setCoins(500);
    await fund('n1');
    expect(node(await state(sibling.id), 'n1')?.state).toBe('fundable');
    expect((await state(sibling.id)).coins).toBe(0);
  });

  it('supprimer le profil supprime tout son Campus', async () => {
    await setCoins(50);
    await fund('n1');
    await start('n1');
    await campusRepo(t.database.db).addNotebook(profile.id, 'n1', { total: 12 });
    await t.database.db.delete(profiles).where(eq(profiles.id, profile.id));
    for (const table of ['campus_nodes', 'campus_notebook', 'campus_runs']) {
      expect(await rowCount(table), table).toBe(0);
    }
  });

  it('l’export de la famille contient le Campus du profil', async () => {
    await setCoins(50);
    await fund('n1');
    const res = await t.http.inject('/api/v1/family/export');
    expect(res.statusCode).toBe(200);
    const progression = res.json<{ progression: Record<string, unknown[]> }>().progression;
    expect(progression.campusNodes).toHaveLength(1);
    expect(progression).toHaveProperty('campusNotebook');
    expect(progression).toHaveProperty('campusRuns');
  });
});

describe('Campus : limitation de débit', () => {
  it('la limite globale s’applique à la réponse aux cartes', async () => {
    const limited = await createTestApp({ config: { rateLimitMax: 10 } });
    try {
      const created = await limited.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput() });
      const id = created.json<Profile>().id;
      const codes: number[] = [];
      for (let i = 0; i < 25; i++) {
        const res = await limited.http.inject({
          method: 'POST',
          url: `/api/v1/profiles/${id}/campus/run/answer`,
          payload: { cardId: 't1', choice: 'observe' },
        });
        codes.push(res.statusCode);
      }
      expect(codes).toContain(429);
      expect(codes[0]).toBe(409);
    } finally {
      await limited.close();
    }
  });
});
