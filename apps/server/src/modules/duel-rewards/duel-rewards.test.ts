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
const statsOf = async (id: string) => {
  const p = (await t.http.inject('/api/v1/profiles')).json<Profile[]>().find((x) => x.id === id);
  return [p?.duelWins ?? 0, p?.duelGames ?? 0];
};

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
    const all = await Promise.all(
      Array.from({ length: rewardedPerDay + 2 }, () => t.app.duelRewards.reward(lea.id, false)),
    );
    expect(all.filter((r) => r?.xp === participationXp)).toHaveLength(rewardedPerDay);
    expect(all.filter((r) => r?.xp === 0 && r.chest === null)).toHaveLength(2);
    expect(all.filter((r) => r?.chest)).toHaveLength(1);
    expect(await xpOf(lea.id)).toBe(rewardedPerDay * participationXp);
    expect(await t.app.duelRewards.reward(tom.id, true)).toMatchObject({ xp: participationXp });
  });

  it('profil disparu : aucune récompense', async () => {
    expect(await t.app.duelRewards.reward('aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa', false)).toBeNull();
  });

  it('compteurs de la fiche : un duel joué par participant, une victoire pour le gagnant seulement', async () => {
    const lea = await profile('Léa');
    const tom = await profile('Tom');
    await t.app.duelRewards.reward(lea.id, true);
    await t.app.duelRewards.reward(tom.id, false);
    expect(await statsOf(lea.id)).toEqual([1, 1]);
    expect(await statsOf(tom.id)).toEqual([0, 1]);
    // Au-delà du plafond quotidien : plus de XP ni de coffre, mais le duel est quand même compté.
    const { rewardedPerDay } = ECONOMY.duel;
    for (let i = 0; i < rewardedPerDay; i++) await t.app.duelRewards.reward(lea.id, true);
    expect(await statsOf(lea.id)).toEqual([1 + rewardedPerDay, 1 + rewardedPerDay]);
    expect(await xpOf(lea.id)).toBe(rewardedPerDay * ECONOMY.duel.participationXp);
  });
});
