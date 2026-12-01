import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { chaptersOf, fmt, generate } from '@epicademie/content';
import { SUBJECTS, type MasteryClaim, type MasteryReward, type Profile, type SessionSummary } from '@epicademie/shared';
import { classRewards, masteryRewards, skillStates } from '../../db/schema.ts';
import { createTestApp, fixedRandom } from '../../testing/harness.ts';

/** Paliers de chapitre et de matière : attribution par le serveur, une seule fois (docs/adr/0050). */
let t: Awaited<ReturnType<typeof createTestApp>>;
let profileId: string;

const CHAPTERS = chaptersOf('maths', '5e');
const CALCUL = CHAPTERS.find((c) => c.id === 'm5-calcul')!;

beforeAll(async () => {
  // Tirage haut : jamais de héros dans les coffres.
  t = await createTestApp({ today: '2026-11-16', random: fixedRandom(0.99) });
});
afterAll(() => t.close());

beforeEach(async () => {
  await t.reset();
  const res = await t.http.inject({
    method: 'POST',
    url: '/api/v1/profiles',
    payload: {
      name: 'Léa',
      avatar: { style: 'portrait', seed: '07' },
      gender: 'fille',
      birthDate: '2014-03-09',
      grade: '5e',
    },
  });
  profileId = res.json<Profile>().id;
});

/** Progression déjà enregistrée : meilleure série `best` sur ces notions. */
const played = (ids: readonly string[], best: number) =>
  t.database.db
    .insert(skillStates)
    .values(ids.map((skillId) => ({ profileId, skillId, recent: [], bestSeries: best })));
const idsOf = (chapters: typeof CHAPTERS) => chapters.flatMap((c) => c.skills.map((s) => s.id));
const others = CALCUL.skills.map((s) => s.id).filter((id) => id !== 'm5-tables');

const get = async <T>(url: string) => (await t.http.inject(`/api/v1/profiles/${profileId}${url}`)).json<T>();
const me = () => get<Profile>('');
const rewards = () => get<MasteryReward[]>('/mastery-rewards');
const connect = () => get('/skills');
const claim = async () =>
  (
    await t.http.inject({ method: 'POST', url: `/api/v1/profiles/${profileId}/mastery-rewards/claim` })
  ).json<MasteryClaim>();
const label = (list: readonly MasteryReward[]) => list.map((r) => `${r.kind} ${r.target} ${r.tier}`);
const coinsIn = (c: MasteryClaim['chests']) => c.reduce((n, x) => n + x.coins, 0);

const start = async (body: Record<string, unknown> = {}) =>
  t.http.inject({
    method: 'POST',
    url: '/api/v1/sessions',
    payload: {
      profileId,
      mode: 'entrainement',
      subject: 'maths',
      chapterId: 'm5-calcul',
      skillId: 'm5-tables',
      ...body,
    },
  });

/** Série de tables jouée sans faute, pas encore terminée. */
async function perfect() {
  const id = (await start()).json<{ id: string }>().id;
  for (let seed = 1; seed <= 5; seed++) {
    const q = generate('m5-tables', 1, seed);
    if (q.answer.kind !== 'number') throw new Error('attendu : nombre');
    await t.http.inject({
      method: 'POST',
      url: `/api/v1/sessions/${id}/answers`,
      payload: {
        skillId: 'm5-tables',
        level: 1,
        seed,
        variant: false,
        response: { kind: 'number', text: fmt(q.answer.value) },
        durationMs: 2000,
      },
    });
  }
  return id;
}
const finish = async (id: string) =>
  (await t.http.inject({ method: 'POST', url: `/api/v1/sessions/${id}/finish` })).json<SessionSummary>();

describe('coffres de chapitre', () => {
  it('une série seule ne rapporte que de l’XP : ni pièce ni coffre', async () => {
    const summary = await finish(await perfect());
    expect(summary).toMatchObject({ coinsGained: 0, chest: null, chests: [], rewards: [] });
    expect(summary.xpGained).toBeGreaterThan(0);
    expect((await me()).coins).toBe(0);
    expect(await rewards()).toEqual([]);
  });

  it('plusieurs paliers d’un coup : 4 coffres à la suite, crédités une seule fois', async () => {
    await played(others, 6);
    const summary = await finish(await perfect());
    expect(summary.chests.map((c) => [c.medal, c.rarity, c.from])).toEqual([
      ['bronze', 'commun', CALCUL.title],
      ['argent', 'rare', CALCUL.title],
      ['or', 'epique', CALCUL.title],
      ['diamant', 'legendaire', CALCUL.title],
    ]);
    expect(summary.chest).toEqual(summary.chests.at(-1));
    expect(label(summary.rewards ?? [])).toEqual(
      ['bronze', 'argent', 'or', 'diamant'].map((tier) => `chapitre m5-calcul ${tier}`),
    );
    expect((await me()).coins).toBe(coinsIn(summary.chests));
    expect(await finish(await perfect())).toMatchObject({ chests: [], rewards: [] });
    expect(await claim()).toEqual({ rewards: [], chests: [] });
    expect((await me()).coins).toBe(coinsIn(summary.chests));
  });

  it('deux parties finies en même temps : un seul coffre par palier', async () => {
    await played(others, 6);
    const ids = [await perfect(), await perfect()];
    const done = await Promise.all(ids.map(finish));
    const chests = done.flatMap((s) => s.chests);
    expect(chests.map((c) => c.medal).sort()).toEqual(['argent', 'bronze', 'diamant', 'or']);
    expect((await me()).coins).toBe(coinsIn(chests));
  });
});

describe('rattrapage à la connexion', () => {
  it('attribué dès la lecture de la progression, montré une seule fois', async () => {
    await played(idsOf([CALCUL]), 4);
    await connect();
    const coins = (await me()).coins;
    expect(coins).toBeGreaterThan(0);
    expect(label(await rewards()).sort()).toEqual(['chapitre m5-calcul argent', 'chapitre m5-calcul bronze']);
    await connect();
    const first = await claim();
    expect(first.chests.map((c) => c.medal)).toEqual(['bronze', 'argent']);
    expect(coinsIn(first.chests)).toBe(coins);
    expect(await claim()).toEqual({ rewards: [], chests: [] });
    expect((await me()).coins).toBe(coins);
  });

  it('demandes simultanées : aucune double attribution', async () => {
    await played(idsOf([CALCUL]), 6);
    const results = await Promise.all([claim(), claim(), connect(), claim(), connect()]);
    const claims = results.filter((r): r is MasteryClaim => typeof r === 'object' && r !== null && 'chests' in r);
    const chests = claims.flatMap((c) => c.chests);
    expect(chests).toHaveLength(4);
    expect(await rewards()).toHaveLength(4);
    expect((await me()).coins).toBe(coinsIn(chests));
  });

  it('coffres en attente : ils s’ouvrent à la fin de la partie suivante', async () => {
    await played(idsOf([CALCUL]), 3);
    await connect();
    const summary = await finish(await perfect());
    expect(summary.chests.map((c) => c.medal)).toEqual(['bronze']);
  });

  it('tous les chapitres de la classe : grand coffre, après ceux des chapitres', async () => {
    await played(idsOf(CHAPTERS), 3);
    const got = await claim();
    expect(got.chests).toHaveLength(CHAPTERS.length + 1);
    expect(got.rewards.at(-1)).toEqual({ kind: 'matiere', target: 'maths:5e', tier: 'bronze' });
    expect(got.chests.at(-1)).toMatchObject({ grand: true, medal: 'bronze', from: 'Maths · 5e' });
  });

  it('supprimer le profil efface ses paliers', async () => {
    await played(idsOf([CALCUL]), 3);
    await connect();
    await t.http.inject({ method: 'DELETE', url: `/api/v1/profiles/${profileId}` });
    expect(await t.database.db.select().from(masteryRewards).where(eq(masteryRewards.profileId, profileId))).toEqual(
      [],
    );
  });
});

describe('paliers de classe', () => {
  const classChapters = SUBJECTS.filter((s) => s.available).flatMap((s) => chaptersOf(s.id, '5e'));
  const ofClass = async () => (await rewards()).filter((r) => r.kind === 'classe');

  it('une matière sans trophée : pas de méga coffre', async () => {
    await played(idsOf(classChapters.filter((c) => c.subject !== 'anglais')), 3);
    await connect();
    expect((await rewards()).some((r) => r.kind === 'matiere')).toBe(true);
    expect(await ofClass()).toEqual([]);
  });

  it('rattrapage : méga coffre en dernier, une seule fois malgré des demandes simultanées', async () => {
    await played(idsOf(classChapters), 3);
    const results = await Promise.all([claim(), claim(), connect(), claim(), connect()]);
    const claims = results.filter((r): r is MasteryClaim => typeof r === 'object' && r !== null && 'chests' in r);
    const chests = claims.flatMap((c) => c.chests);
    expect(chests.filter((c) => c.mega)).toHaveLength(1);
    const got = claims.find((c) => c.chests.length > 0)!;
    expect(got.rewards.at(-1)).toEqual({ kind: 'classe', target: '5e', tier: 'bronze' });
    expect(got.chests.at(-1)).toMatchObject({ mega: true, medal: 'bronze', from: 'Toutes les matières · 5e' });
    expect(await ofClass()).toEqual([{ kind: 'classe', target: '5e', tier: 'bronze' }]);
    expect((await me()).coins).toBe(coinsIn(chests));
    await connect();
    expect(await claim()).toEqual({ rewards: [], chests: [] });
    expect((await me()).coins).toBe(coinsIn(chests));
  });

  it('deux parties finies en même temps : un seul méga coffre', async () => {
    await played(
      idsOf(classChapters).filter((id) => id !== 'm5-tables'),
      3,
    );
    const ids = [await perfect(), await perfect()];
    const done = await Promise.all(ids.map(finish));
    expect(done.flatMap((s) => s.chests).filter((c) => c.mega)).toHaveLength(1);
    expect(done.map((s) => s.chest?.mega).filter(Boolean)).toHaveLength(1);
  });

  it('supprimer le profil efface ses paliers de classe', async () => {
    await played(idsOf(classChapters), 3);
    await connect();
    await t.http.inject({ method: 'DELETE', url: `/api/v1/profiles/${profileId}` });
    expect(await t.database.db.select().from(classRewards).where(eq(classRewards.profileId, profileId))).toEqual([]);
  });
});

it('Épreuve du chapitre retirée : lancement refusé', async () => {
  const res = await start({ skillId: null, epreuve: true });
  expect(res.statusCode).toBe(400);
  expect(res.body).toContain('n’existe plus');
});
