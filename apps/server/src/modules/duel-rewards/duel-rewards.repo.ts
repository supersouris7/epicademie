import { lt, sql } from 'drizzle-orm';
import type { Executor } from '../../db/client.ts';
import { duelDailyRewards } from '../../db/schema.ts';

/** Accès aux données des récompenses de duel (aucune règle : voir duel-rewards.service.ts). */
export function duelRewardsRepo(db: Executor) {
  return {
    /** Compte un duel récompensé de plus ; rend son rang du jour, ou null si le plafond est atteint. */
    async claimDailyReward(profileId: string, day: string, limit: number): Promise<number | null> {
      const rows = await db
        .insert(duelDailyRewards)
        .values({ profileId, day })
        .onConflictDoUpdate({
          target: [duelDailyRewards.profileId, duelDailyRewards.day],
          set: { rewarded: sql`${duelDailyRewards.rewarded} + 1` },
          setWhere: lt(duelDailyRewards.rewarded, limit),
        })
        .returning({ rewarded: duelDailyRewards.rewarded });
      return rows[0]?.rewarded ?? null;
    },
  };
}
