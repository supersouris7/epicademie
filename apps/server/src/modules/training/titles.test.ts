import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Profile, TitleChoice } from '@epicademie/shared';
import { classRewards, masteryRewards, titleChoices } from '../../db/schema.ts';
import { createTestApp, profileInput } from '../../testing/harness.ts';

/** Titres portés : choix enregistré par profil, seulement parmi les titres gagnés (docs/adr/0055). */
let t: Awaited<ReturnType<typeof createTestApp>>;
let profileId: string;

beforeAll(async () => {
  t = await createTestApp({ today: '2026-12-01' });
});
afterAll(() => t.close());

const create = async (name: string) =>
  (await t.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput(name) })).json<Profile>().id;

beforeEach(async () => {
  await t.reset();
  profileId = await create('Léa');
});

const chest = { rarity: 'commun', items: {}, coins: 0, rubies: 0, hero: null };
/** « Maître de 5e » et « Virtuose en Maths · 5e » gagnés. */
const earn = async (id = profileId) => {
  await t.database.db.insert(classRewards).values({ profileId: id, grade: '5e', tier: 'or', chest });
  await t.database.db
    .insert(masteryRewards)
    .values({ profileId: id, kind: 'matiere', target: 'maths:5e', tier: 'or', chest });
};

const url = (id: string) => `/api/v1/profiles/${id}/title-choice`;
const read = async (id = profileId) => (await t.http.inject(url(id))).json<TitleChoice>();
const wear = (choice: object, id = profileId) => t.http.inject({ method: 'PUT', url: url(id), payload: choice });

const NONE: TitleChoice = { belt: null, insignia: null };
const MASTER: TitleChoice = {
  belt: { target: '5e', tier: 'or' },
  insignia: { target: 'maths:5e', tier: 'or' },
};

describe('titres portés', () => {
  it('sans choix : ceinture de base et emplacement vide', async () => {
    await earn();
    expect(await read()).toEqual(NONE);
  });

  it('titres gagnés : enregistrés, relus, puis retirés', async () => {
    await earn();
    const saved = await wear(MASTER);
    expect(saved.statusCode).toBe(200);
    expect(saved.json()).toEqual(MASTER);
    expect(await read()).toEqual(MASTER);
    expect((await wear(NONE)).statusCode).toBe(200);
    expect(await read()).toEqual(NONE);
    expect(await t.database.db.select().from(titleChoices)).toHaveLength(1);
  });

  it.each<[string, TitleChoice]>([
    ['palier de classe non gagné', { ...MASTER, belt: { target: '5e', tier: 'diamant' } }],
    ['classe non gagnée', { ...MASTER, belt: { target: '4e', tier: 'or' } }],
    ['insigne d’une matière non gagnée', { ...MASTER, insignia: { target: 'anglais:5e', tier: 'or' } }],
    ['titre de matière porté en ceinture', { ...MASTER, belt: { target: 'maths:5e', tier: 'or' } }],
    ['titre de classe porté en insigne', { ...MASTER, insignia: { target: '5e', tier: 'or' } }],
  ])('%s : refusé, rien n’est enregistré', async (_, choice) => {
    await earn();
    expect((await wear(choice)).statusCode).toBe(409);
    expect(await read()).toEqual(NONE);
  });

  it('les titres d’un autre profil ne se portent pas', async () => {
    await earn(await create('Tom'));
    expect((await wear(MASTER)).statusCode).toBe(409);
  });

  it('profil d’une autre famille : ni lu ni modifié', async () => {
    await earn();
    const other = t.as((await t.signup('autre@exemple.fr')).cookie);
    expect((await other.inject(url(profileId))).statusCode).toBe(404);
    expect((await other.inject({ method: 'PUT', url: url(profileId), payload: NONE })).statusCode).toBe(404);
  });

  it('exporté avec la famille, effacé avec le profil', async () => {
    await earn();
    await wear(MASTER);
    const exported = (await t.http.inject('/api/v1/family/export')).body;
    expect(exported).toContain('"beltTarget":"5e"');
    await t.http.inject({ method: 'DELETE', url: `/api/v1/profiles/${profileId}` });
    expect(await t.database.db.select().from(titleChoices)).toEqual([]);
  });
});
