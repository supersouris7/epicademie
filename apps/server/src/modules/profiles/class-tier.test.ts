import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Profile } from '@epicademie/shared';
import { classRewards } from '../../db/schema.ts';
import { createTestApp, profileInput } from '../../testing/harness.ts';

/** Contour d'avatar : le palier du meilleur titre de classe gagné, et rien d'autre (docs/adr/0056). */
let t: Awaited<ReturnType<typeof createTestApp>>;
let profileId: string;

beforeAll(async () => {
  t = await createTestApp({ today: '2026-12-01' });
});
afterAll(() => t.close());
beforeEach(async () => {
  await t.reset();
  const res = await t.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput('Léa') });
  profileId = res.json<Profile>().id;
});

const chest = { rarity: 'commun', items: {}, coins: 0, diamonds: 0, hero: null };
const win = (grade: '5e' | '4e', tier: 'bronze' | 'or', titleAt: Date | null = new Date()) =>
  t.database.db.insert(classRewards).values({ profileId, grade, tier, chest, titleAt });
const listed = async () => (await t.http.inject('/api/v1/profiles')).json<Profile[]>()[0];

describe('meilleur titre de classe d’un profil', () => {
  it('sans titre de classe : aucun palier', async () => {
    expect(await listed()).not.toHaveProperty('classTier');
  });

  it('titre gagné mais pas encore récupéré : pas de contour', async () => {
    await win('5e', 'bronze', null);
    expect(await listed()).not.toHaveProperty('classTier');
  });

  it('le plus haut palier, toutes classes confondues', async () => {
    await win('5e', 'bronze');
    await win('4e', 'or');
    expect(await listed()).toMatchObject({ classTier: 'or' });
    expect((await t.http.inject(`/api/v1/profiles/${profileId}`)).json()).toMatchObject({ classTier: 'or' });
  });
});
