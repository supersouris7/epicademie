import { ECONOMY, fillChest } from '@epicademie/engine';
import type { ArenaReward } from '@epicademie/shared';
import type { Clock } from '../../core/clock.ts';
import type { Random } from '../../core/random.ts';
import type { Db } from '../../db/client.ts';
import { grantChest } from '../inventory/index.ts';
import { profilesRepo } from '../profiles/index.ts';
import { duelRewardsRepo } from './duel-rewards.repo.ts';

export interface DuelRewardsDeps {
  readonly db: Db;
  readonly clock: Clock;
  readonly random: Random;
  /** Monnaie distribuée (métriques). */
  readonly onFinished?: (rewards: { readonly coins: number; readonly diamonds: number }) => void;
}

/**
 * Récompense d'un participant à la fin d'un duel : le duel est compté (fiche du profil), XP fixe
 * (gagnant ou non) et, au premier duel du jour, un petit coffre. Au-delà du plafond quotidien, le
 * duel ne rapporte plus que son compteur (XP 0). Le tout dans une transaction (pas de gain partiel).
 */
export function createDuelRewards({ db, clock, random, onFinished }: DuelRewardsDeps) {
  return {
    async reward(profileId: string, won: boolean): Promise<Omit<ArenaReward, 'arenaId'> | null> {
      const reward = await db.transaction(async (tx) => {
        const profiles = profilesRepo(tx);
        if (!(await profiles.findForUpdate(profileId))) return null;
        await profiles.recordDuel(profileId, won);
        const { dailyChest, participationXp, rewardedPerDay } = ECONOMY.duel;
        const rank = await duelRewardsRepo(tx).claimDailyReward(profileId, clock.today(), rewardedPerDay);
        if (rank === null) return { xp: 0, chest: null };
        const chest = rank === 1 ? await grantChest(tx, profileId, fillChest(dailyChest, random.float)) : null;
        const xp = participationXp;
        await profiles.credit(profileId, { xp, coins: chest?.coins ?? 0, diamonds: chest?.diamonds ?? 0 });
        return { xp, chest };
      });
      if (reward) onFinished?.({ coins: reward.chest?.coins ?? 0, diamonds: reward.chest?.diamonds ?? 0 });
      return reward;
    },
  };
}

export type DuelRewards = ReturnType<typeof createDuelRewards>;
