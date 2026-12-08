import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { chaptersOf, fmt, generate } from '@epicademie/content';
import {
  CHEST_RARITIES,
  SUBJECTS,
  type MasteryClaim,
  type MasteryCollect,
  type MasteryReward,
  type MasteryState,
  type Profile,
  type SessionSummary,
} from '@epicademie/shared';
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
    .values(ids.map((skillId) => ({ profileId, skillId, recent: [], bestSeries: best, bestLevel: 5 })));
const idsOf = (chapters: typeof CHAPTERS) => chapters.flatMap((c) => c.skills.map((s) => s.id));
const others = CALCUL.skills.map((s) => s.id).filter((id) => id !== 'm5-tables');

const get = async <T>(url: string) => (await t.http.inject(`/api/v1/profiles/${profileId}${url}`)).json<T>();
const me = () => get<Profile>('');
const rewards = () => get<MasteryState[]>('/mastery-rewards');
const connect = () => get('/skills');
const collect = async (what: MasteryCollect['what'], kind: MasteryCollect['kind'], target: string) =>
  (
    await t.http.inject({
      method: 'POST',
      url: `/api/v1/profiles/${profileId}/mastery-rewards/collect`,
      payload: { what, kind, target },
    })
  ).json<MasteryClaim>();
const chestsOf = (kind: MasteryCollect['kind'], target: string) => collect('chest', kind, target);
const label = (list: readonly MasteryReward[]) => list.map((r) => `${r.kind} ${r.target} ${r.tier}`);
const coinsIn = (c: MasteryClaim['chests']) => c.reduce((n, x) => n + x.coins, 0);
const pendingChests = async () => (await rewards()).filter((r) => r.chestPending);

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
  // Notion engagée au niveau 5 (le Diamant se gagne à son dernier niveau, ADR 0069).
  const values = { recent: [true], bestLevel: 5 };
  await t.database.db
    .insert(skillStates)
    .values({ profileId, skillId: 'm5-tables', ...values })
    .onConflictDoUpdate({ target: [skillStates.profileId, skillStates.skillId], set: values });
  const id = (await start()).json<{ id: string }>().id;
  for (let seed = 1; seed <= 5; seed++) {
    const q = generate('m5-tables', 5, seed);
    if (q.answer.kind !== 'number') throw new Error('attendu : nombre');
    await t.http.inject({
      method: 'POST',
      url: `/api/v1/sessions/${id}/answers`,
      payload: {
        skillId: 'm5-tables',
        level: 5,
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

  it('plusieurs paliers d’un coup : gagnés à récupérer, rien n’est remis ni crédité', async () => {
    await played(others, 6);
    const summary = await finish(await perfect());
    expect(summary).toMatchObject({ chests: [], chest: null });
    expect(label(summary.rewards ?? [])).toEqual(
      ['bronze', 'argent', 'or', 'diamant'].map((tier) => `chapitre m5-calcul ${tier}`),
    );
    expect((await me()).coins).toBe(0);
    expect((await rewards()).map((r) => r.chestPending)).toEqual([true, true, true, true]);
  });

  it('récupération : les 4 coffres à la suite, crédités une seule fois, puis plus rien', async () => {
    await played(others, 6);
    await finish(await perfect());
    const got = await chestsOf('chapitre', 'm5-calcul');
    expect(got.chests.map((c) => [c.startRarity, c.from])).toEqual([
      ['commun', CALCUL.title],
      ['rare', CALCUL.title],
      ['epique', CALCUL.title],
      ['legendaire', CALCUL.title],
    ]);
    // La matière finale ne descend jamais sous celle du palier.
    got.chests.forEach((c, i) => expect(CHEST_RARITIES.indexOf(c.rarity)).toBeGreaterThanOrEqual(i));
    expect(got.rewards.map((r) => r.tier)).toEqual(['bronze', 'argent', 'or', 'diamant']);
    expect((await me()).coins).toBe(coinsIn(got.chests));
    expect(await pendingChests()).toEqual([]);
    expect(await chestsOf('chapitre', 'm5-calcul')).toEqual({ rewards: [], chests: [] });
    expect((await me()).coins).toBe(coinsIn(got.chests));
  });

  it('un coffre gagné avant l’échelle unique (ancien format) garde sa matière à l’ouverture', async () => {
    await played(idsOf([CALCUL]), 3);
    await connect();
    const legacy = { rarity: 'epique', medal: 'or', grand: true, items: {}, coins: 70, diamonds: 1, hero: null };
    await t.database.db.update(masteryRewards).set({ chest: legacy }).where(eq(masteryRewards.profileId, profileId));
    const got = await chestsOf('chapitre', 'm5-calcul');
    expect(got.chests).toHaveLength(1);
    expect(got.chests[0]).toMatchObject({ rarity: 'epique', coins: 70, diamonds: 1 });
    expect(got.chests[0]?.startRarity).toBeUndefined();
  });

  it('récupérer une autre cible ou une cible inconnue ne remet rien', async () => {
    await played(others, 6);
    await finish(await perfect());
    expect(await chestsOf('chapitre', 'm5-inconnu')).toEqual({ rewards: [], chests: [] });
    expect(await chestsOf('matiere', 'maths:5e')).toEqual({ rewards: [], chests: [] });
    expect(await pendingChests()).toHaveLength(4);
    expect((await me()).coins).toBe(0);
  });

  it('un chapitre n’a pas de titre à récupérer', async () => {
    await played(others, 6);
    await finish(await perfect());
    expect((await rewards()).every((r) => !r.titlePending)).toBe(true);
    expect(await collect('title', 'chapitre', 'm5-calcul')).toEqual({ rewards: [], chests: [] });
  });

  it('deux parties finies en même temps : un seul palier par niveau, à récupérer une fois', async () => {
    await played(others, 6);
    const ids = [await perfect(), await perfect()];
    const done = await Promise.all(ids.map(finish));
    expect(
      done
        .flatMap((s) => s.rewards ?? [])
        .map((r) => r.tier)
        .sort(),
    ).toEqual(['argent', 'bronze', 'diamant', 'or']);
    const got = await Promise.all([chestsOf('chapitre', 'm5-calcul'), chestsOf('chapitre', 'm5-calcul')]);
    const chests = got.flatMap((g) => g.chests);
    expect(chests.map((c) => c.startRarity).sort()).toEqual(['commun', 'epique', 'legendaire', 'rare']);
    expect((await me()).coins).toBe(coinsIn(chests));
  });
});

describe('rattrapage à la connexion', () => {
  it('rendu « à récupérer » dès la lecture de la progression, sans rien ouvrir ni créditer', async () => {
    await played(idsOf([CALCUL]), 4);
    await connect();
    expect((await me()).coins).toBe(0);
    expect(label(await rewards()).sort()).toEqual(['chapitre m5-calcul argent', 'chapitre m5-calcul bronze']);
    expect((await rewards()).every((r) => r.chestPending)).toBe(true);
    await connect();
    expect(await rewards()).toHaveLength(2);
    const first = await chestsOf('chapitre', 'm5-calcul');
    expect(first.chests.map((c) => c.startRarity)).toEqual(['commun', 'rare']);
    expect((await me()).coins).toBe(coinsIn(first.chests));
    expect(await chestsOf('chapitre', 'm5-calcul')).toEqual({ rewards: [], chests: [] });
    await connect();
    expect(await pendingChests()).toEqual([]);
  });

  it('demandes simultanées : aucune double remise', async () => {
    await played(idsOf([CALCUL]), 6);
    await connect();
    const results = await Promise.all([
      chestsOf('chapitre', 'm5-calcul'),
      chestsOf('chapitre', 'm5-calcul'),
      connect(),
      chestsOf('chapitre', 'm5-calcul'),
    ]);
    const chests = results
      .filter((r): r is MasteryClaim => typeof r === 'object' && r !== null && 'chests' in r)
      .flatMap((c) => c.chests);
    expect(chests).toHaveLength(4);
    expect(await rewards()).toHaveLength(4);
    expect((await me()).coins).toBe(coinsIn(chests));
  });

  it('coffres en attente : la partie suivante ne les ouvre pas', async () => {
    await played(idsOf([CALCUL]), 3);
    await connect();
    const summary = await finish(await perfect());
    expect(summary.chests).toEqual([]);
    expect((await me()).coins).toBe(0);
    expect((await pendingChests()).map((r) => r.tier)).toEqual(['bronze']);
  });

  it('tous les chapitres de la classe : 2 coffres et titre de matière à récupérer à part', async () => {
    await played(idsOf(CHAPTERS), 3);
    await connect();
    const matiere = (await rewards()).find((r) => r.kind === 'matiere');
    expect(matiere).toMatchObject({ target: 'maths:5e', tier: 'bronze', chestPending: true, titlePending: true });
    const chest = await chestsOf('matiere', 'maths:5e');
    expect(chest.rewards).toEqual([{ kind: 'matiere', target: 'maths:5e', tier: 'bronze' }]);
    // Taille = nombre de coffres : 2 pour une matière, chacun parti du bronze.
    expect(chest.chests).toHaveLength(2);
    for (const c of chest.chests) expect(c).toMatchObject({ startRarity: 'commun', from: 'Maths · 5e' });
    // Le titre reste à récupérer après le coffre ; il ne remet rien.
    expect((await rewards()).find((r) => r.kind === 'matiere')).toMatchObject({
      chestPending: false,
      titlePending: true,
    });
    const coins = (await me()).coins;
    const title = await collect('title', 'matiere', 'maths:5e');
    expect(title).toEqual({ rewards: [{ kind: 'matiere', target: 'maths:5e', tier: 'bronze' }], chests: [] });
    expect(await collect('title', 'matiere', 'maths:5e')).toEqual({ rewards: [], chests: [] });
    expect((await me()).coins).toBe(coins);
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
  const classSkills = [...new Set(idsOf(classChapters))];
  // Part des notions de la classe médaillées (règle : 20 / 40 / 70 / 100 %, ADR 0058).
  const share = (percent: number) => classSkills.slice(0, Math.ceil((classSkills.length * percent) / 100));

  it('moins de 20 % des notions de la classe médaillées : pas de titre de classe', async () => {
    await played(share(15), 3);
    await connect();
    expect(await ofClass()).toEqual([]);
  });

  it('40 % des notions : Coach et Champion', async () => {
    await played(share(40), 3);
    await connect();
    expect((await ofClass()).map((r) => r.tier)).toEqual(['bronze', 'argent']);
  });

  it('rattrapage : 3 coffres de classe à récupérer une seule fois malgré des demandes simultanées', async () => {
    await played(share(25), 3);
    await Promise.all([connect(), connect(), connect()]);
    expect(await ofClass()).toEqual([
      { kind: 'classe', target: '5e', tier: 'bronze', chestPending: true, titlePending: true },
    ]);
    expect((await me()).coins).toBe(0);
    // Le contour de l'avatar attend la récupération du titre.
    expect((await me()).classTier).toBeUndefined();
    const results = await Promise.all([chestsOf('classe', '5e'), chestsOf('classe', '5e'), chestsOf('classe', '5e')]);
    const got = results.filter((r) => r.chests.length > 0);
    expect(got).toHaveLength(1);
    expect(got[0]!.rewards).toEqual([{ kind: 'classe', target: '5e', tier: 'bronze' }]);
    expect(got[0]!.chests).toHaveLength(3);
    for (const c of got[0]!.chests)
      expect(c).toMatchObject({ startRarity: 'commun', from: 'Toutes les matières · 5e' });
    expect((await me()).coins).toBe(coinsIn(got[0]!.chests));
    const title = await Promise.all([collect('title', 'classe', '5e'), collect('title', 'classe', '5e')]);
    expect(title.filter((r) => r.rewards.length > 0)).toHaveLength(1);
    expect((await ofClass())[0]).toMatchObject({ chestPending: false, titlePending: false });
    expect((await me()).classTier).toBe('bronze');
  });

  it('deux parties finies en même temps : un seul palier de classe', async () => {
    await played(
      classSkills.filter((id) => id !== 'm5-tables'),
      3,
    );
    const ids = [await perfect(), await perfect()];
    const done = await Promise.all(ids.map(finish));
    // Coach, Champion, Maître puis Grand maître (dernière notion médaillée) : chacun une seule fois.
    expect(done.flatMap((s) => s.rewards ?? []).filter((r) => r.kind === 'classe')).toHaveLength(4);
    expect(await ofClass()).toHaveLength(4);
  });

  it('supprimer le profil efface ses paliers de classe', async () => {
    await played(share(25), 3);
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
