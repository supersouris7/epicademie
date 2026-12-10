import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Profile, TitleChoice } from '@epicademie/shared';
import { classRewards, masteryRewards } from '../../db/schema.ts';
import { createTestApp, profileInput } from '../../testing/harness.ts';

/**
 * Titres portés (docs/adr/0070) : ceinture de classe + insigne de matière choisis par l'enfant,
 * enregistrés par profil et contrôlés côté serveur (un titre non gagné est refusé).
 */
let t: Awaited<ReturnType<typeof createTestApp>>;
let profileId: string;

beforeAll(async () => {
  t = await createTestApp({ today: '2026-12-10' });
});
afterAll(() => t.close());
beforeEach(async () => {
  await t.reset();
  const res = await t.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput('Léa') });
  profileId = res.json<Profile>().id;
});

const chest = { rarity: 'commun', items: {}, coins: 0, diamonds: 0, hero: null };
/** Titre de classe gagné (et récupéré si `titleAt` est donné). */
const winClass = (
  grade: '5e' | '4e',
  tier: 'bronze' | 'argent' | 'or' | 'diamant',
  titleAt: Date | null = new Date(),
) => t.database.db.insert(classRewards).values({ profileId, grade, tier, chest, titleAt });
/** Titre de matière gagné (et récupéré si `titleAt` est donné). */
const winSubject = (target: string, tier: 'bronze' | 'argent' | 'or' | 'diamant', titleAt: Date | null = new Date()) =>
  t.database.db.insert(masteryRewards).values({ profileId, kind: 'matiere', target, tier, chest, titleAt });

const put = async (choice: TitleChoice) =>
  t.http.inject({ method: 'PUT', url: `/api/v1/profiles/${profileId}/title-choice`, payload: choice });
const read = async () => (await t.http.inject(`/api/v1/profiles/${profileId}`)).json<Profile>().titleChoice;

describe('titres portés (ceinture + insigne)', () => {
  it('par défaut : aucune ceinture, aucun insigne', async () => {
    expect(await read()).toBeNull();
  });

  it('enregistre et recharge un choix de titres gagnés', async () => {
    await winClass('5e', 'or');
    await winSubject('maths:5e', 'argent');
    const choice: TitleChoice = { belt: { grade: '5e', tier: 'or' }, insignia: { target: 'maths:5e', tier: 'argent' } };
    const res = await put(choice);
    expect(res.statusCode).toBe(200);
    expect(res.json<Profile>().titleChoice).toEqual(choice);
    expect(await read()).toEqual(choice);
  });

  it('la ceinture de base et l’emplacement vide (null) sont toujours acceptés', async () => {
    await winClass('5e', 'bronze');
    const res = await put({ belt: null, insignia: null });
    expect(res.statusCode).toBe(200);
    expect(await read()).toEqual({ belt: null, insignia: null });
  });

  it('refuse un titre de classe non gagné (409)', async () => {
    await winClass('5e', 'bronze');
    const res = await put({ belt: { grade: '5e', tier: 'diamant' }, insignia: null });
    expect(res.statusCode).toBe(409);
    expect(await read()).toBeNull();
  });

  it('refuse un titre de classe d’une autre classe non gagnée, même gagnée ailleurs', async () => {
    await winClass('4e', 'or');
    const res = await put({ belt: { grade: '5e', tier: 'or' }, insignia: null });
    expect(res.statusCode).toBe(409);
  });

  it('refuse un insigne de matière non gagné (409)', async () => {
    await winSubject('maths:5e', 'bronze');
    const res = await put({ belt: null, insignia: { target: 'maths:5e', tier: 'or' } });
    expect(res.statusCode).toBe(409);
    const other = await put({ belt: null, insignia: { target: 'francais:5e', tier: 'bronze' } });
    expect(other.statusCode).toBe(409);
  });

  it('refuse un titre gagné mais pas encore récupéré (409)', async () => {
    await winClass('5e', 'bronze', null);
    await winSubject('maths:5e', 'bronze', null);
    const res = await put({ belt: { grade: '5e', tier: 'bronze' }, insignia: { target: 'maths:5e', tier: 'bronze' } });
    expect(res.statusCode).toBe(409);
  });

  it('corps invalide : 400 (palier inconnu, cible vide)', async () => {
    const badTier = await put({ belt: { grade: '5e', tier: 'platine' as never }, insignia: null });
    expect(badTier.statusCode).toBe(400);
    const emptyTarget = await put({ belt: null, insignia: { target: '', tier: 'bronze' } });
    expect(emptyTarget.statusCode).toBe(400);
  });

  it('profil inconnu : 404', async () => {
    const res = await t.http.inject({
      method: 'PUT',
      url: '/api/v1/profiles/00000000-0000-4000-8000-000000000000/title-choice',
      payload: { belt: null, insignia: null },
    });
    expect(res.statusCode).toBe(404);
  });
});
