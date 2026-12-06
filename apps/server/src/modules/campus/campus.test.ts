import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq, sql } from 'drizzle-orm';
import { buildCampaign, type CardDef } from '@epicademie/content';
import {
  CAMPUS_NOTEBOOK_MAX,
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
  if (!e) throw new Error(`bâtiment absent : ${id}`);
  return e;
};
const post = (path: string, payload: object, id = profile.id) =>
  t.http.inject({ method: 'POST', url: `${base(id)}${path}`, payload });
const fund = (targetId: string, id = profile.id) => post('/fund', { targetId }, id);
const start = (targetId: string, id = profile.id) => post('/run', { targetId }, id);
const answer = (position: number, choice: string, id = profile.id) => post('/run/answer', { position, choice }, id);
const rowsOf = (res: unknown): { n: number }[] => (res as { rows: { n: number }[] }).rows;
const rowCount = async (table: string): Promise<number> =>
  rowsOf(await t.database.db.execute(sql`select count(*)::int as n from ${sql.identifier(table)}`))[0]?.n ?? 0;
const coinsOf = async () => (await state()).coins;
const finishAGame = () =>
  t.database.db
    .insert(sessions)
    .values({ profileId: profile.id, mode: 'entrainement', subject: 'maths', chapterId: 'x', finishedAt: new Date() });

/** Cartes de la campagne en cours (graine lue en base, comme le serveur : le client, lui, ne la connaît pas). */
async function cards(): Promise<{ cards: readonly CardDef[]; level: number }> {
  const [run] = await t.database.db.select().from(campusRuns).where(eq(campusRuns.profileId, profile.id));
  if (!run) throw new Error('aucune campagne');
  const { cards: list } = buildCampaign({ target: run.targetId, level: run.level, seed: run.seed, ph: run.ph });
  return { cards: list, level: run.level };
}

const wrongOf = (card: CardDef) => {
  if (card.kind !== 'ordre') return card.choices.find((c) => c.id !== card.correct)?.id ?? '';
  const ids = card.choices.map((c) => c.id);
  return [ids.join(','), [...ids].reverse().join(',')].find((order) => order !== card.correct) ?? '';
};

/** Mène une campagne en entier ; `errors` : se trompe une fois sur chacune des premières cartes. */
async function play(targetId: string, errors = 0): Promise<CampusAnswerResult> {
  const started = await start(targetId);
  expect(started.statusCode, started.body).toBe(200);
  const { cards: list } = await cards();
  expect(started.json<CampusRun>().card).toMatchObject({ position: 0, total: list.length, prompt: list[0]?.prompt });
  let last: CampusAnswerResult | null = null;
  for (const [i, card] of list.entries()) {
    if (i < errors) {
      const miss = await answer(i, wrongOf(card));
      expect(miss.statusCode, miss.body).toBe(200);
      expect(miss.json<CampusAnswerResult>()).toMatchObject({ correct: false, next: null, done: null });
    }
    const res = await answer(i, card.correct);
    expect(res.statusCode, res.body).toBe(200);
    last = res.json<CampusAnswerResult>();
    expect(last.correct).toBe(true);
  }
  if (!last?.done) throw new Error('campagne non terminée');
  return last;
}

/** Joue le Jardin puis construit et teste un bâtiment (le solde est rempli au besoin). */
async function raise(id: CampusEquipmentId, upTo = 1) {
  await setCoins(5000);
  if (eq_(await state(), id).level === 0) expect((await fund(id)).statusCode).toBe(200);
  for (let level = eq_(await state(), id).level; level < upTo; level++) {
    await play(id);
    expect((await fund(id)).statusCode).toBe(200);
  }
  await play(id);
}

describe('Campus : accès et état', () => {
  it('s’ouvre après la première partie terminée ; le Jardin gratuit est déjà là, le reste à construire', async () => {
    expect((await state()).available).toBe(false);
    await finishAGame();
    const s = await state();
    expect(s).toMatchObject({ available: true, built: 1, total: 12, coins: 0, stars: 0, population: 4, title: null });
    expect(s.quarters.map((q) => [q.id, q.state])).toEqual([
      ['eco', 'open'],
      ['tech', 'open'],
      ['info', 'open'],
      ['maths', 'open'],
      ['langues', 'soon'],
    ]);
    expect(s.equipment.map((e) => [e.id, e.level, e.unlocked, e.cost])).toEqual([
      ['eco-jardin', 1, true, 90],
      ['eco-mare', 0, false, 120],
      ['eco-serre', 0, false, 180],
      ['tech-atelier', 0, true, 40],
      ['tech-eolienne', 0, false, 120],
      ['tech-solaire', 0, false, 180],
      ['info-robots', 0, true, 40],
      ['info-arrosage', 0, false, 120],
      ['info-navette', 0, false, 180],
      ['maths-plans', 0, true, 40],
      ['maths-cantine', 0, false, 120],
      ['maths-stade', 0, false, 180],
    ]);
    expect(s.objective).toMatchObject({ action: 'run', target: 'eco-jardin' });
    expect(s.quarters[0]?.module).toMatchObject({ installed: false, canInstall: false, diamonds: 3 });
  });

  it('un duel récompensé ouvre aussi le Campus', async () => {
    await t.app.duelRewards.reward(profile.id);
    expect((await state()).available).toBe(true);
  });
});

describe('Campus : construction et amélioration', () => {
  beforeEach(async () => {
    await finishAGame();
  });

  it('refuse avant la première partie terminée, sans rien débiter', async () => {
    await t.database.db.delete(sessions);
    await setCoins(500);
    const res = await fund('tech-atelier');
    expect(res.statusCode).toBe(409);
    expect(res.json<{ error: string }>().error).toMatch(/première partie/);
    expect(await coinsOf()).toBe(500);
  });

  it('le premier bâtiment d’un quartier : 40 pièces ; les suivants restent fermés tant qu’il n’a pas de campagne', async () => {
    await setCoins(500);
    expect((await fund('tech-eolienne')).statusCode).toBe(409);
    expect((await fund('tech-atelier')).statusCode).toBe(200);
    expect(await coinsOf()).toBe(460);
    expect((await fund('tech-eolienne')).statusCode).toBe(409);
    await play('tech-atelier');
    const res = await fund('tech-eolienne');
    expect(res.statusCode, res.body).toBe(200);
    expect(await coinsOf()).toBe(340);
    expect(eq_(res.json<CampusState>(), 'tech-eolienne')).toMatchObject({ level: 1, tested: false });
  });

  it('solde insuffisant : refus, rien débité', async () => {
    await setCoins(39);
    const res = await fund('tech-atelier');
    expect(res.statusCode).toBe(409);
    expect(res.json<{ error: string }>().error).toBe('Il te faut 40 pièces.');
    expect(await coinsOf()).toBe(39);
    expect(eq_(await state(), 'tech-atelier').level).toBe(0);
  });

  it('demandes simultanées (deux onglets) : un seul achat, un seul débit', async () => {
    await setCoins(500);
    const results = await Promise.all([fund('maths-plans'), fund('maths-plans'), fund('maths-plans')]);
    expect(results.map((r) => r.statusCode).sort()).toEqual([200, 409, 409]);
    expect(await coinsOf()).toBe(460);
  });

  it('double amélioration : un seul débit', async () => {
    await setCoins(1000);
    await play('eco-jardin');
    const results = await Promise.all([fund('eco-jardin'), fund('eco-jardin')]);
    expect(results.map((r) => r.statusCode).sort()).toEqual([200, 409]);
    expect(await coinsOf()).toBe(910);
  });

  it('amélioration : seulement après une campagne au niveau actuel, 90 puis 150, jusqu’au niveau 3', async () => {
    await setCoins(1000);
    expect((await fund('eco-jardin')).statusCode).toBe(409);
    await play('eco-jardin');
    expect((await fund('eco-jardin')).statusCode).toBe(200);
    expect(await coinsOf()).toBe(910);
    expect((await fund('eco-jardin')).statusCode).toBe(409);
    await play('eco-jardin');
    expect((await fund('eco-jardin')).statusCode).toBe(200);
    expect(await coinsOf()).toBe(760);
    await play('eco-jardin');
    const max = await fund('eco-jardin');
    expect(max.statusCode).toBe(409);
    expect(max.json<{ error: string }>().error).toMatch(/Niveau maximal/);
    expect(eq_(await state(), 'eco-jardin')).toMatchObject({ level: 3, cost: null, action: null });
  });

  it('le client ne choisit pas le prix ; un identifiant inconnu est refusé', async () => {
    await setCoins(500);
    expect((await post('/fund', { targetId: 'tech-atelier', cost: 0 })).statusCode).toBe(200);
    expect(await coinsOf()).toBe(460);
    expect((await fund('inconnu')).statusCode).toBe(400);
    expect((await fund('tech-phare')).statusCode).toBe(409);
  });

  it('monument : trois bâtiments au niveau 3 puis 200 pièces, une seule fois ; son Défi est gratuit', async () => {
    await setCoins(1000);
    await raise('tech-atelier', 3);
    await raise('tech-eolienne', 3);
    await raise('tech-solaire', 3);
    expect(eq_(await state(), 'tech-solaire').level).toBe(3);
    await setCoins(199);
    expect((await fund('tech-phare')).statusCode).toBe(409);
    await setCoins(500);
    const built = await fund('tech-phare');
    expect(built.statusCode, built.body).toBe(200);
    expect(await coinsOf()).toBe(300);
    expect((await fund('tech-phare')).statusCode).toBe(409);
    expect(await coinsOf()).toBe(300);
    const defi = await play('tech-phare');
    expect(defi.done?.total).toBe(6);
    expect((await state()).monuments.find((m) => m.id === 'tech-phare')).toMatchObject({ state: 'done', stars: 3 });
    expect(await coinsOf()).toBe(300);
  });
});

describe('Campus : campagnes', () => {
  beforeEach(async () => {
    await finishAGame();
  });

  it('un bâtiment non construit n’a pas de campagne', async () => {
    const res = await start('tech-atelier');
    expect(res.statusCode).toBe(409);
    expect(res.json<{ error: string }>().error).toMatch(/Construis d’abord/);
  });

  it('une campagne est gratuite, même rejouée, et la 1re suit le scénario par défaut', async () => {
    await setCoins(100);
    await play('eco-jardin');
    expect(await coinsOf()).toBe(100);
    await start('eco-jardin'); // 2e partie : un tirage
    const [run] = await t.database.db.select().from(campusRuns);
    expect(run?.seed).not.toBeNull();
    await play('eco-jardin');
    await play('eco-jardin');
    expect(await coinsOf()).toBe(100);
    const [notebook] = (await t.http.inject(`${base()}/notebook`)).json<CampusNotebookEntry[]>();
    expect(notebook).toMatchObject({ targetId: 'eco-jardin', stars: 3 });
  });

  it('la 1re campagne d’un niveau utilise la graine nulle (scénario par défaut)', async () => {
    await start('eco-jardin');
    const [run] = await t.database.db.select().from(campusRuns);
    expect(run?.seed).toBeNull();
  });

  it('la vue d’une carte ne contient jamais la bonne réponse ni les conséquences', async () => {
    const started = await start('eco-jardin');
    const body = started.body;
    const { cards: list } = await cards();
    const first = list[0];
    expect(body).not.toContain('correct');
    expect(body).not.toContain('consequences');
    for (const text of Object.values(first?.consequences ?? {})) expect(body).not.toContain(text);
  });

  it('une erreur montre sa conséquence sans changer de carte, un nouvel essai est possible, les étoiles baissent', async () => {
    await start('eco-jardin');
    const { cards: list } = await cards();
    const first = list[0];
    if (!first) throw new Error('carte absente');
    const wrong = first.choices.find((c) => c.id !== first.correct)?.id ?? '';
    const miss = (await answer(0, wrong)).json<CampusAnswerResult>();
    expect(miss).toMatchObject({
      correct: false,
      scene: 'eco',
      next: null,
      done: null,
      message: first.consequences[wrong],
    });
    // Même carte : la mauvaise position est refusée, la bonne carte accepte la bonne réponse.
    expect((await answer(1, first.correct)).statusCode).toBe(409);
    const retry = (await answer(0, first.correct)).json<CampusAnswerResult>();
    expect(retry.correct).toBe(true);
    expect(retry.next).toMatchObject({ position: 1 });
    for (const [i, card] of list.slice(1).entries()) await answer(i + 1, card.correct);
    const [entry] = (await t.http.inject(`${base()}/notebook`)).json<CampusNotebookEntry[]>();
    expect(entry).toMatchObject({ stars: 2, score: list.length - 1, total: list.length });
    expect(entry?.journal?.decided).toMatch(/^J’ai /);
  });

  it('étoiles : 3 sans erreur, 1 au-delà de deux erreurs ; le meilleur score reste', async () => {
    await play('eco-jardin', 3);
    expect(eq_(await state(), 'eco-jardin').stars).toEqual([1, 0, 0]);
    await play('eco-jardin', 0);
    expect(eq_(await state(), 'eco-jardin').stars).toEqual([3, 0, 0]);
    await play('eco-jardin', 3);
    expect(eq_(await state(), 'eco-jardin').stars).toEqual([3, 0, 0]);
    expect((await state()).stars).toBe(3);
  });

  it('refuse une carte qui n’est plus en cours et un choix inconnu', async () => {
    await start('eco-jardin');
    const { cards: list } = await cards();
    const first = list[0]?.choices[0]?.id ?? '';
    expect((await answer(3, first)).statusCode).toBe(409);
    expect((await answer(0, 'zzz')).statusCode).toBe(409);
    expect((await answer(0, first)).statusCode).toBe(200);
  });

  it('la dernière réponse n’est comptée qu’une fois (double appui) : un seul carnet', async () => {
    await start('eco-jardin');
    const { cards: list } = await cards();
    for (const [i, card] of list.slice(0, -1).entries()) await answer(i, card.correct);
    const last = list.length - 1;
    const results = await Promise.all([
      answer(last, list[last]?.correct ?? ''),
      answer(last, list[last]?.correct ?? ''),
    ]);
    expect(results.map((r) => r.statusCode).sort()).toEqual([200, 409]);
    expect(await rowCount('campus_notebook')).toBe(1);
    expect(await rowCount('campus_runs')).toBe(0);
  });

  it('la Station reprend le parcours de la mare ; le capteur de pH : 3 diamants une fois, une carte de plus', async () => {
    await setCoins(1000);
    await setDiamonds(5);
    await raise('eco-jardin');
    await fund('eco-mare');
    expect((await post('/module', { module: 'ph' })).statusCode).toBe(200);
    expect((await state()).diamonds).toBe(2);
    expect((await post('/module', { module: 'ph' })).statusCode).toBe(409);
    expect((await state()).diamonds).toBe(2);
    await start('eco-mare');
    const { cards: list } = await cards();
    expect(list.at(-1)?.id).toBe('ph');
    expect((await state()).quarters[0]?.module).toMatchObject({ installed: true, canInstall: false });
  });

  it('le capteur de pH exige la Station et assez de diamants', async () => {
    await setDiamonds(9);
    expect((await post('/module', { module: 'ph' })).statusCode).toBe(409);
    await setCoins(1000);
    await raise('eco-jardin');
    await fund('eco-mare');
    await setDiamonds(2);
    expect((await post('/module', { module: 'ph' })).statusCode).toBe(409);
    expect((await state()).diamonds).toBe(2);
  });

  it('les bâtiments des quartiers : parcours complet Technologie, Informatique et Maths appliquées', async () => {
    await setCoins(5000);
    await play('eco-jardin');
    for (const id of ['tech-atelier', 'info-robots', 'maths-plans'] as const) {
      await fund(id);
      await play(id);
    }
    for (const id of ['tech-eolienne', 'info-arrosage', 'maths-cantine'] as const) {
      await fund(id);
      await play(id);
    }
    const s = await state();
    expect(s.built).toBe(7);
    expect(s.stars).toBe(21);
    expect(s.population).toBe(28);
  });

  it('le carnet ne garde que les 50 entrées les plus récentes', async () => {
    const repo = campusRepo(t.database.db);
    for (let i = 0; i < CAMPUS_NOTEBOOK_MAX + 5; i++)
      await repo.addNotebook(profile.id, {
        targetId: 'eco-jardin',
        level: 1,
        score: 1,
        total: 4,
        stars: 2,
        journal: { decided: 'J’ai décidé.', basedOn: 'Je me suis appuyé sur un relevé.' },
      });
    expect(await rowCount('campus_notebook')).toBe(CAMPUS_NOTEBOOK_MAX);
  });

  it('campagne dont la cible a disparu du catalogue : abandonnée proprement (409), pas de 500', async () => {
    await t.database.db.execute(
      sql`insert into campus_equipment (profile_id, equipment_id, level) values (${profile.id}::uuid, 'eco-jardin', 1) on conflict do nothing`,
    );
    await t.database.db.execute(
      sql`insert into campus_runs (profile_id, target_id, level) values (${profile.id}::uuid, 'disparu', 1)`,
    );
    expect((await answer(0, 'a')).statusCode).toBe(409);
    expect(await rowCount('campus_runs')).toBe(0);
  });

  it('campagne périmée (niveau changé entre-temps) : abandonnée sans enregistrer', async () => {
    await play('eco-jardin');
    await setCoins(500);
    await start('eco-jardin');
    const { cards: list } = await cards();
    await t.database.db.execute(sql`update campus_equipment set level = 2, tested = false`);
    for (const [i, card] of list.slice(0, -1).entries()) await answer(i, card.correct);
    expect((await answer(list.length - 1, list.at(-1)?.correct ?? '')).statusCode).toBe(409);
    expect(await rowCount('campus_notebook')).toBe(1);
    expect(await rowCount('campus_runs')).toBe(0);
  });
});

describe('Campus : événements, projets, décors', () => {
  beforeEach(async () => {
    await finishAGame();
  });

  it('après la 3e campagne d’un bâtiment, un événement peut apparaître ; un seul à la fois, sans expiration, ignorable', async () => {
    await setCoins(5000);
    await play('eco-jardin');
    await fund('tech-atelier');
    await play('tech-atelier');
    await fund('tech-eolienne');
    expect((await state()).event).toBeNull();
    await play('tech-eolienne');
    expect((await state()).event).toBeNull(); // 3e campagne : « Coup de vent » exige l’Éolienne au niveau 2
    await fund('tech-eolienne');
    await play('tech-eolienne');
    await play('tech-eolienne');
    await play('tech-eolienne');
    const s = await state();
    expect(s.event).toMatchObject({ id: 'coup-de-vent', name: 'Coup de vent' });
    expect(s.objective).toMatchObject({ action: 'run', target: 'coup-de-vent' });
    // Un seul à la fois : ni nouvel événement, ni expiration avec le temps.
    await play('tech-eolienne');
    await play('tech-eolienne');
    await play('tech-eolienne');
    expect((await state()).event?.id).toBe('coup-de-vent');
    expect((await post('/ignore', { eventId: 'panne-courant' })).statusCode).toBe(409);
    const ignored = await post('/ignore', { eventId: 'coup-de-vent' });
    expect(ignored.statusCode).toBe(200);
    expect(ignored.json<CampusState>().event).toBeNull();
    expect((await post('/ignore', { eventId: 'coup-de-vent' })).statusCode).toBe(409);
  });

  it('terminer un événement donne son décor gratuit, une seule fois', async () => {
    await t.database.db.execute(
      sql`insert into campus_equipment (profile_id, equipment_id, level) values (${profile.id}::uuid, 'eco-jardin', 1), (${profile.id}::uuid, 'tech-eolienne', 2)`,
    );
    await t.database.db.execute(
      sql`insert into campus_unlocks (profile_id, unlock_id, kind, state) values (${profile.id}::uuid, 'coup-de-vent', 'evenement', 'open')`,
    );
    const done = await play('coup-de-vent');
    expect(done.done).toMatchObject({ reward: 'Girouette', stars: 3 });
    const s = await state();
    expect(s.event).toBeNull();
    expect(s.decor.find((d) => d.id === 'gain-girouette')).toMatchObject({ owned: true, slot: null, price: null });
    expect((await start('coup-de-vent')).statusCode).toBe(409);
    expect(await coinsOf()).toBe(0);
  });

  it('projet transverse : fermé hors conditions, gratuit, décor gagné', async () => {
    expect((await start('serre-intelligente')).statusCode).toBe(409);
    await t.database.db.execute(
      sql`insert into campus_equipment (profile_id, equipment_id, level) values (${profile.id}::uuid, 'eco-jardin', 1), (${profile.id}::uuid, 'eco-serre', 2), (${profile.id}::uuid, 'info-arrosage', 2)`,
    );
    expect((await state()).projects.find((p) => p.id === 'serre-intelligente')?.state).toBe('open');
    const done = await play('serre-intelligente', 1);
    expect(done.done).toMatchObject({ reward: 'Capteur d’humidité', stars: 2 });
    expect((await state()).projects.find((p) => p.id === 'serre-intelligente')).toMatchObject({
      state: 'done',
      stars: 2,
    });
    expect(await coinsOf()).toBe(0);
  });

  it('décors : achat au prix du serveur, une seule fois, placement sur un emplacement libre', async () => {
    await setCoins(100);
    expect((await post('/decor', { action: 'buy', decorId: 'gain-pont' })).statusCode).toBe(409);
    const bought = await post('/decor', { action: 'buy', decorId: 'eco-buisson' });
    expect(bought.statusCode, bought.body).toBe(200);
    expect(await coinsOf()).toBe(80);
    expect((await post('/decor', { action: 'buy', decorId: 'eco-buisson' })).statusCode).toBe(409);
    expect(await coinsOf()).toBe(80);
    await post('/decor', { action: 'buy', decorId: 'eco-arbre' });
    expect((await post('/decor', { action: 'place', decorId: 'eco-buisson', slot: 'eco-1' })).statusCode).toBe(200);
    const moved = await post('/decor', { action: 'place', decorId: 'eco-arbre', slot: 'eco-1' });
    expect(moved.statusCode).toBe(200);
    const decor = moved.json<CampusState>().decor;
    expect(decor.find((d) => d.id === 'eco-arbre')?.slot).toBe('eco-1');
    expect(decor.find((d) => d.id === 'eco-buisson')?.slot).toBeNull();
    expect((await post('/decor', { action: 'place', decorId: 'maths-banc', slot: 'eco-1' })).statusCode).toBe(409);
    expect((await post('/decor', { action: 'place', decorId: 'eco-arbre', slot: 'inconnu' })).statusCode).toBe(400);
    await setCoins(10);
    expect((await post('/decor', { action: 'buy', decorId: 'maths-fontaine' })).statusCode).toBe(409);
    expect(await coinsOf()).toBe(10);
  });

  it('l’objectif change avec la situation (campagne due, pièces manquantes, quartier à ouvrir)', async () => {
    expect((await state()).objective.text).toBe('Lance la campagne : Jardin expérimental, niveau 1 (gratuite).');
    await play('eco-jardin');
    expect((await state()).objective.text).toBe('Il te manque 40 pièces pour ouvrir un quartier (40 pièces).');
    await setCoins(40);
    expect((await state()).objective).toMatchObject({ action: 'fund' });
  });
});

describe('Campus : indépendance et isolation', () => {
  beforeEach(async () => {
    await finishAGame();
  });

  it('ne rapporte rien : ni XP, ni pièces, ni diamants, ni coffres, ni missions, ni parties', async () => {
    await setCoins(500);
    await play('eco-jardin', 4);
    await fund('tech-atelier');
    await play('tech-atelier');
    await post('/decor', { action: 'buy', decorId: 'eco-buisson' });
    const p = (await t.http.inject('/api/v1/profiles')).json<Profile[]>().find((x) => x.id === profile.id);
    expect(p).toMatchObject({ xp: 0, coins: 500 - 40 - 20, diamonds: 2 });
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
    await play('eco-jardin');
    const other = await t.signup();
    const theirs = t.as(other.cookie);
    for (const [method, suffix, payload] of [
      ['GET', '', undefined],
      ['GET', '/notebook', undefined],
      ['POST', '/fund', { targetId: 'tech-atelier' }],
      ['POST', '/module', { module: 'ph' }],
      ['POST', '/run', { targetId: 'eco-jardin' }],
      ['POST', '/run/answer', { position: 0, choice: 'a' }],
      ['POST', '/ignore', { eventId: 'panne-courant' }],
      ['POST', '/decor', { action: 'buy', decorId: 'eco-buisson' }],
    ] as const) {
      const res = await theirs.inject({ method, url: `${base()}${suffix}`, payload });
      expect(res.statusCode, `${method} ${suffix}`).toBe(404);
    }
    expect(await coinsOf()).toBe(500);
    expect(await rowCount('campus_decor')).toBe(0);
    expect((await t.http.inject({ url: base(), headers: { cookie: '' } })).statusCode).toBe(401);
  });

  it('les profils d’une même famille ne partagent pas leur campus', async () => {
    const sibling = (
      await t.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput('Tom') })
    ).json<Profile>();
    await setCoins(500);
    await play('eco-jardin');
    await post('/decor', { action: 'buy', decorId: 'eco-buisson' });
    const theirs = await state(sibling.id);
    expect(eq_(theirs, 'eco-jardin').tested).toBe(false);
    expect(theirs.decor.every((d) => !d.owned)).toBe(true);
    expect(await rowCount('campus_notebook')).toBe(1);
  });

  it('supprimer le profil supprime tout son Campus', async () => {
    await play('eco-jardin');
    await start('eco-jardin');
    await post('/decor', { action: 'buy', decorId: 'eco-buisson' });
    await t.database.db.delete(profiles).where(eq(profiles.id, profile.id));
    for (const table of [
      'campus_equipment',
      'campus_notebook',
      'campus_runs',
      'campus_unlocks',
      'campus_decor',
      'campus_profile',
    ])
      expect(await rowCount(table), table).toBe(0);
  });

  it('l’export de la famille contient le Campus du profil', async () => {
    await setCoins(100);
    await play('eco-jardin');
    await post('/decor', { action: 'buy', decorId: 'eco-buisson' });
    const res = await t.http.inject('/api/v1/family/export');
    expect(res.statusCode).toBe(200);
    const progression = res.json<{ progression: Record<string, unknown[]> }>().progression;
    expect(progression.campusEquipment).toHaveLength(1);
    expect(progression.campusNotebook).toHaveLength(1);
    expect(progression.campusDecor).toHaveLength(1);
    expect(progression.campusProfile).toHaveLength(1);
    expect(progression).toHaveProperty('campusRuns');
    expect(progression).toHaveProperty('campusUnlocks');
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
          payload: { position: 0, choice: 'a' },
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
