import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { ECONOMY } from '@epicademie/engine';
import type { Profile } from '@epicademie/shared';
import { createTestApp, profileInput } from '../../testing/harness.ts';

let t: Awaited<ReturnType<typeof createTestApp>>;

async function profile(name: string): Promise<Profile> {
  const res = await t.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput(name) });
  return res.json<Profile>();
}
const xpOf = async (id: string) =>
  (await t.http.inject('/api/v1/profiles')).json<Profile[]>().find((p) => p.id === id)?.xp;

beforeAll(async () => {
  t = await createTestApp();
});
afterAll(() => t.close());
beforeEach(() => t.reset());

describe('récompenses des duels', () => {
  it('plafond quotidien par profil : au-delà, ni XP ni coffre ; l’autre profil garde le sien', async () => {
    const lea = await profile('Léa');
    const tom = await profile('Tom');
    const { participationXp, rewardedPerDay } = ECONOMY.duel;
    // Fins de duel simultanées : le plafond tient quand même.
    const all = await Promise.all(Array.from({ length: rewardedPerDay + 2 }, () => t.app.duelRewards.reward(lea.id)));
    expect(all.filter((r) => r?.xp === participationXp)).toHaveLength(rewardedPerDay);
    expect(all.filter((r) => r?.xp === 0 && r.chest === null)).toHaveLength(2);
    expect(all.filter((r) => r?.chest)).toHaveLength(1);
    expect(await xpOf(lea.id)).toBe(rewardedPerDay * participationXp);
    expect(await t.app.duelRewards.reward(tom.id)).toMatchObject({ xp: participationXp });
  });

  it('profil disparu : aucune récompense', async () => {
    expect(await t.app.duelRewards.reward('aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa')).toBeNull();
  });
});
