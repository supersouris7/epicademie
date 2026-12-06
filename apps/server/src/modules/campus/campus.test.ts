import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq, sql } from 'drizzle-orm';
import { campusQuestions } from '@epicademie/content';
import {
  CAMPUS_NOTEBOOK_MAX,
  CAMPUS_PRICES,
  campusUpgradeCost,
  type CampusAnswerResult,
  type CampusEquipmentId,
  type CampusNotebookEntry,
  type CampusRun,
  type CampusState,
  type Profile,
} from '@epicademie/shared';
import { campusRuns, profiles, sessions } from '../../db/schema.ts';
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
const setDiamonds = (diamonds: number) =>
  t.database.db.update(profiles).set({ diamonds }).where(eq(profiles.id, profile.id));
const state = async (id = profile.id) => (await t.http.inject(base(id))).json<CampusState>();
const eq_ = (s: CampusState, id: CampusEquipmentId) => {
  const e = s.equipment.find((x) => x.id === id);
  if (!e) throw new Error(`équipement absent : ${id}`);
  return e;
};
const fund = (equipmentId: string, id = profile.id) =>
  t.http.inject({ method: 'POST', url: `${base(id)}/fund`, payload: { equipmentId } });
const start = (equipmentId: string, id = profile.id) =>
  t.http.inject({ method: 'POST', url: `${base(id)}/run`, payload: { equipmentId } });
const answer = (position: number, value: boolean, id = profile.id) =>
  t.http.inject({ method: 'POST', url: `${base(id)}/run/answer`, payload: { position, answer: value } });
const rowsOf = (res: unknown): { n: number }[] => (res as { rows: { n: number }[] }).rows;
const rowCount = async (table: string): Promise<number> =>
  rowsOf(await t.database.db.execute(sql`select count(*)::int as n from ${sql.identifier(table)}`))[0]?.n ?? 0;
const coinsOf = async () => (await state()).coins;
const finishAGame = () =>
  t.database.db
    .insert(sessions)
    .values({ profileId: profile.id, mode: 'entrainement', subject: 'maths', chapterId: 'x', finishedAt: new Date() });

/** Questions de la campagne en cours (graine lue en base, comme le serveur : le client, lui, ne la connaît pas). */
async function questions() {
  const [run] = await t.database.db.select().from(campusRuns).where(eq(campusRuns.profileId, profile.id));
  if (!run) throw new Error('aucune campagne');
  return campusQuestions(run.equipmentId, run.level, { seed: run.seed, offset: run.rotation, ph: run.ph });
}

/** Mène une campagne en entier ; `mistakes` : se trompe à chaque question (le score est alors 0). */
async function play(equipmentId: CampusEquipmentId, mistakes = false): Promise<CampusAnswerResult> {
  const started = await start(equipmentId);
  expect(started.statusCode, started.body).toBe(200);
  const list = await questions();
  expect(started.json<CampusRun>().question).toMatchObject({ position: 0, total: list.length, text: list[0]?.text });
  let last: CampusAnswerResult | null = null;
  for (const [i, q] of list.entries()) {
    const res = await answer(i, mistakes ? !q.answer : q.answer);
    expect(res.statusCode, res.body).toBe(200);
    last = res.json<CampusAnswerResult>();
    expect(last).toMatchObject({ correct: !mistakes, expected: q.answer, explanation: q.explanation });
  }
  if (!last?.done) throw new Error('campagne non terminée');
  return last;
}

/** Garde les équipements construits et testés (accès à la suite de l'arbre). */
async function unlockSerre() {
  await setCoins(5000);
  await play('jardin');
  await fund('mare');
  await play('mare');
  await fund('serre');
}

describe('Campus : accès et état', () => {
  it('s’ouvre après la première partie terminée ; le Jardin gratuit est déjà là, le reste à construire', async () => {
    expect((await state()).available).toBe(false);
    await finishAGame();
    const s = await state();
    expect(s).toMatchObject({ available: true, branch: 'Écologie', built: 1, total: 4, coins: 0 });
    expect(s.equipment.map((e) => [e.id, e.level, e.unlocked, e.cost, e.action])).toEqual([
      ['jardin', 1, true, 100, 'improve'],
      ['mare', 0, false, 110, 'fund'],
      ['observatoire', 0, false, 125, 'fund'],
      ['serre', 0, false, 150, 'fund'],
    ]);
    expect(eq_(s, 'mare').module).toMatchObject({ installed: false, canInstall: false, diamonds: 3 });
    expect(eq_(s, 'jardin').module).toBeNull();
  });

  it('un duel récompensé ouvre aussi le Campus', async () => {
    await t.app.duelRewards.reward(profile.id);
    expect((await state()).available).toBe(true);
  });

  it('les prix sont ceux du serveur : 110, 125, 150 ; amélioration 65 + 35 × niveau', () => {
    expect(CAMPUS_PRICES).toEqual({ jardin: 0, mare: 110, observatoire: 125, serre: 150 });
    expect([campusUpgradeCost(1), campusUpgradeCost(2)]).toEqual([100, 135]);
  });
});

describe('Campus : construction et amélioration', () => {
  beforeEach(async () => {
    await finishAGame();
  });

  it('refuse avant la première partie terminée, sans rien débiter', async () => {
    await t.database.db.delete(sessions);
    await setCoins(500);
    expect((await fund('mare')).statusCode).toBe(409);
    expect(await coinsOf()).toBe(500);
  });

  it('un équipement fermé (parent sans campagne terminée) est refusé, même avec assez de pièces', async () => {
    await setCoins(1000);
    const res = await fund('mare');
    expect(res.statusCode).toBe(409);
    expect(res.json()).toMatchObject({ error: 'Termine d’abord une campagne avec Jardin expérimental.' });
    expect((await fund('serre')).statusCode).toBe(409);
    expect(await coinsOf()).toBe(1000);
  });

  it('après une campagne du Jardin : la Station s’ouvre, débit exact de 110, une seule fois', async () => {
    await setCoins(300);
    await play('jardin');
    const built = await fund('mare');
    expect(built.statusCode).toBe(200);
    const s = built.json<CampusState>();
    expect(s.coins).toBe(190);
    expect(eq_(s, 'mare')).toMatchObject({ level: 1, tested: false, cost: 100 });
    expect(s.built).toBe(2);
    expect((await fund('mare')).statusCode).toBe(409);
    expect(await coinsOf()).toBe(190);
  });

  it('solde insuffisant : refus, rien débité', async () => {
    await setCoins(1000);
    await play('jardin');
    await setCoins(109);
    const res = await fund('mare');
    expect(res.statusCode).toBe(409);
    expect(res.json()).toMatchObject({ error: 'Il te faut 110 pièces.' });
    expect(await coinsOf()).toBe(109);
  });

  it('demandes simultanées (deux onglets) : un seul débit', async () => {
    await setCoins(1000);
    await play('jardin');
    const results = await Promise.all([fund('mare'), fund('mare'), fund('mare'), fund('mare')]);
    expect(results.map((r) => r.statusCode).sort()).toEqual([200, 409, 409, 409]);
    expect(await coinsOf()).toBe(890);
  });

  it('amélioration : seulement après une campagne au niveau actuel, 65 + 35 × niveau, jusqu’au niveau 3', async () => {
    await setCoins(1000);
    // Jardin niveau 1 : campagne pas encore faite → amélioration refusée.
    const early = await fund('jardin');
    expect(early.statusCode).toBe(409);
    expect(early.json()).toMatchObject({ error: 'Termine une campagne au niveau actuel pour l’améliorer.' });
    await play('jardin');
    const up1 = (await fund('jardin')).json<CampusState>();
    expect(eq_(up1, 'jardin')).toMatchObject({ level: 2, tested: false });
    expect(up1.coins).toBe(1000 - 100);
    expect((await fund('jardin')).statusCode).toBe(409);
    await play('jardin'); // gratuite : 1re campagne du niveau 2
    const up2 = (await fund('jardin')).json<CampusState>();
    expect(eq_(up2, 'jardin')).toMatchObject({ level: 3, cost: null, action: null });
    expect(up2.coins).toBe(1000 - 100 - 135);
    await play('jardin');
    expect((await fund('jardin')).statusCode).toBe(409);
  });

  it('amélioration d’un parent : ouvre aussi ses enfants', async () => {
    await setCoins(1000);
    await play('jardin');
    await fund('jardin');
    expect(eq_(await state(), 'observatoire').unlocked).toBe(true);
  });

  it('le client ne choisit pas le prix', async () => {
    await setCoins(1000);
    await play('jardin');
    const res = await t.http.inject({
      method: 'POST',
      url: `${base()}/fund`,
      payload: { equipmentId: 'mare', price: 1 },
    });
    expect(res.statusCode).toBe(200);
    expect(await coinsOf()).toBe(890);
  });
});

describe('Campus : campagnes', () => {
  beforeEach(async () => {
    await finishAGame();
  });

  it('un équipement non construit n’a pas de campagne', async () => {
    expect((await start('mare')).statusCode).toBe(409);
    expect((await answer(0, true)).statusCode).toBe(409);
  });

  it('la 1re campagne d’un niveau est gratuite ; le score va au carnet ; la bonne réponse et l’explication suivent chaque réponse', async () => {
    const res = await play('jardin');
    expect(res.done).toEqual({ score: 3, total: 3, paid: 0 });
    const book = (await t.http.inject(`${base()}/notebook`)).json<CampusNotebookEntry[]>();
    expect(book).toHaveLength(1);
    expect(book[0]).toMatchObject({ equipmentId: 'jardin', topic: 'Biodiversité', level: 1, score: 3, total: 3 });
    expect(eq_(await state(), 'jardin').tested).toBe(true);
  });

  it('la vue d’une question ne contient jamais la réponse ni l’explication', async () => {
    const started = await start('jardin');
    expect(started.body).not.toMatch(/"answer"|"expected"|"explanation"/);
    expect(Object.keys(started.json<CampusRun>().question).sort()).toEqual(
      ['equipmentId', 'fee', 'level', 'position', 'table', 'text', 'topic', 'total'].sort(),
    );
  });

  it('un score imparfait est enregistré tel quel', async () => {
    const res = await play('jardin', true);
    expect(res.done).toMatchObject({ score: 0, total: 3 });
    expect((await t.http.inject(`${base()}/notebook`)).json<CampusNotebookEntry[]>()[0]).toMatchObject({ score: 0 });
  });

  it('rejouer la campagne d’un niveau déjà validé coûte 15 pièces, débitées à l’enregistrement', async () => {
    await setCoins(100);
    await play('jardin');
    expect(await coinsOf()).toBe(100);
    const started = await start('jardin');
    expect(started.json<CampusRun>().question.fee).toBe(15);
    expect(await coinsOf()).toBe(100); // pas débité au lancement
    const list = await questions();
    for (const [i, q] of list.entries()) await answer(i, q.answer);
    expect(await coinsOf()).toBe(85);
    expect((await t.http.inject(`${base()}/notebook`)).json<CampusNotebookEntry[]>()).toHaveLength(2);
  });

  it('rejeu sans 15 pièces : refusé au lancement', async () => {
    await play('jardin');
    expect((await start('jardin')).statusCode).toBe(409);
  });

  it('refuse une question qui n’est plus en cours', async () => {
    await start('jardin');
    expect((await answer(2, true)).statusCode).toBe(409);
    expect((await answer(0, true)).statusCode).toBe(200);
    expect((await answer(0, true)).statusCode).toBe(409);
  });

  it('la dernière réponse n’est comptée qu’une fois (double appui) : un seul carnet', async () => {
    await start('jardin');
    const list = await questions();
    for (const [i, q] of list.slice(0, -1).entries()) await answer(i, q.answer);
    const last = list.length - 1;
    const both = await Promise.all([answer(last, true), answer(last, true)]);
    expect(both.map((r) => r.statusCode).sort()).toEqual([200, 409]);
    expect(await rowCount('campus_notebook')).toBe(1);
  });

  it('la Station reprend le parcours de la mare : scénario par défaut la 1re fois, un nouveau tirage ensuite', async () => {
    await setCoins(1000);
    await play('jardin');
    await fund('mare');
    await start('mare');
    const [first] = await t.database.db.select().from(campusRuns).where(eq(campusRuns.profileId, profile.id));
    expect(first).toMatchObject({ seed: null, level: 1, ph: false });
    expect((await questions())[0]?.text).toContain('observation');
    await play('mare');
    await start('mare');
    const [replay] = await t.database.db.select().from(campusRuns).where(eq(campusRuns.profileId, profile.id));
    expect(replay?.seed).toEqual(expect.any(Number));
  });

  it('niveaux 2 et 3 de la Station : le comparatif à durée égale puis la vérification sur plusieurs jours', async () => {
    await setCoins(2000);
    await play('jardin');
    await fund('mare');
    await play('mare');
    await fund('mare');
    await start('mare');
    expect((await questions()).map((q) => q.table?.headers[0])).toEqual(['Lieu', 'Lieu', 'Lieu']);
    for (const [i, q] of (await questions()).entries()) await answer(i, q.answer);
    await fund('mare');
    expect(eq_(await state(), 'mare').level).toBe(3);
    await start('mare');
    expect((await questions())[0]?.table?.headers).toEqual(['Jour', 'Mare', 'Ruisseau']);
  });

  it('capteur de pH : 3 diamants une fois, une question de plus aux campagnes de la Station', async () => {
    await setCoins(1000);
    await play('jardin');
    expect(
      (await t.http.inject({ method: 'POST', url: `${base()}/module`, payload: { module: 'ph' } })).statusCode,
    ).toBe(409);
    await fund('mare');
    await setDiamonds(2);
    expect(
      (await t.http.inject({ method: 'POST', url: `${base()}/module`, payload: { module: 'ph' } })).statusCode,
    ).toBe(409);
    await setDiamonds(4);
    const done = await t.http.inject({ method: 'POST', url: `${base()}/module`, payload: { module: 'ph' } });
    expect(done.statusCode).toBe(200);
    expect(done.json<CampusState>()).toMatchObject({ diamonds: 1 });
    expect(eq_(done.json<CampusState>(), 'mare').module).toMatchObject({ installed: true, canInstall: false });
    expect(
      (await t.http.inject({ method: 'POST', url: `${base()}/module`, payload: { module: 'ph' } })).statusCode,
    ).toBe(409);
    await start('mare');
    const list = await questions();
    expect(list).toHaveLength(5);
    expect(list.map((q) => q.text)).toContain('Une eau de pH inférieur à 7 est acide.');
  });

  it('la Serre s’ouvre avec la Station : parcours complet jusqu’à la Serre', async () => {
    await unlockSerre();
    expect(eq_(await state(), 'serre').level).toBe(1);
  });

  it('le carnet ne garde que les 50 entrées les plus récentes', async () => {
    for (let i = 0; i < CAMPUS_NOTEBOOK_MAX + 5; i++)
      await campusRepo(t.database.db).addNotebook(profile.id, {
        equipmentId: 'jardin',
        level: 1,
        score: i % 4,
        total: 3,
      });
    expect((await t.http.inject(`${base()}/notebook`)).json<CampusNotebookEntry[]>()).toHaveLength(CAMPUS_NOTEBOOK_MAX);
  });

  it('campagne dont l’équipement a disparu du catalogue : abandonnée proprement (409), pas de 500', async () => {
    await start('jardin');
    await t.database.db
      .update(campusRuns)
      .set({ equipmentId: 'cantine' as never })
      .where(eq(campusRuns.profileId, profile.id));
    expect((await answer(0, true)).statusCode).toBe(409);
    expect(await rowCount('campus_runs')).toBe(0);
  });

  it('campagne périmée (niveau changé entre-temps) : abandonnée sans enregistrer', async () => {
    await start('jardin');
    await t.database.db.update(campusRuns).set({ level: 3 }).where(eq(campusRuns.profileId, profile.id));
    const list = await questions();
    for (const [i, q] of list.slice(0, -1).entries()) await answer(i, q.answer);
    expect((await answer(list.length - 1, true)).statusCode).toBe(409);
    expect(await rowCount('campus_notebook')).toBe(0);
    expect(await rowCount('campus_runs')).toBe(0);
  });
});

describe('Campus : indépendance et isolation', () => {
  beforeEach(async () => {
    await finishAGame();
  });

  it('ne rapporte rien : ni XP, ni pièces, ni diamants, ni coffres, ni missions, ni parties', async () => {
    await setCoins(500);
    await play('jardin', true);
    await fund('mare');
    await play('mare');
    const p = (await t.http.inject('/api/v1/profiles')).json<Profile[]>().find((x) => x.id === profile.id);
    expect(p).toMatchObject({ xp: 0, coins: 500 - 110, diamonds: 2 });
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
    await play('jardin');
    const other = await t.signup();
    const theirs = t.as(other.cookie);
    for (const [method, suffix, payload] of [
      ['GET', '', undefined],
      ['GET', '/notebook', undefined],
      ['POST', '/fund', { equipmentId: 'mare' }],
      ['POST', '/module', { module: 'ph' }],
      ['POST', '/run', { equipmentId: 'jardin' }],
      ['POST', '/run/answer', { position: 0, answer: true }],
    ] as const) {
      const res = await theirs.inject({ method, url: `${base()}${suffix}`, payload });
      expect(res.statusCode, `${method} ${suffix}`).toBe(404);
    }
    expect(await coinsOf()).toBe(500);
    expect((await t.http.inject({ url: base(), headers: { cookie: '' } })).statusCode).toBe(401);
  });

  it('les profils d’une même famille ne partagent pas leur campus', async () => {
    const sibling = (
      await t.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput('Tom') })
    ).json<Profile>();
    await setCoins(500);
    await play('jardin');
    expect(eq_(await state(sibling.id), 'jardin').tested).toBe(false);
    expect(await rowCount('campus_notebook')).toBe(1);
  });

  it('supprimer le profil supprime tout son Campus', async () => {
    await play('jardin');
    await start('jardin');
    await t.database.db.delete(profiles).where(eq(profiles.id, profile.id));
    for (const table of ['campus_equipment', 'campus_notebook', 'campus_runs'])
      expect(await rowCount(table), table).toBe(0);
  });

  it('l’export de la famille contient le Campus du profil', async () => {
    await play('jardin');
    const res = await t.http.inject('/api/v1/family/export');
    expect(res.statusCode).toBe(200);
    const progression = res.json<{ progression: Record<string, unknown[]> }>().progression;
    expect(progression.campusEquipment).toHaveLength(1);
    expect(progression.campusNotebook).toHaveLength(1);
    expect(progression).toHaveProperty('campusRuns');
  });
});

describe('Campus : limitation de débit', () => {
  it('la limite globale s’applique à la réponse aux questions', async () => {
    const limited = await createTestApp({ config: { rateLimitMax: 10 } });
    try {
      const created = await limited.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput() });
      const id = created.json<Profile>().id;
      const codes: number[] = [];
      for (let i = 0; i < 25; i++) {
        const res = await limited.http.inject({
          method: 'POST',
          url: `/api/v1/profiles/${id}/campus/run/answer`,
          payload: { position: 0, answer: true },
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
