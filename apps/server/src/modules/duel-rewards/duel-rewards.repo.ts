import type { Executor } from '../../db/client.ts';
import { duelDailyChests } from '../../db/schema.ts';

/** Accès aux données des récompenses de duel (aucune règle : voir duel-rewards.service.ts). */
export function duelRewardsRepo(db: Executor) {
  return {
    /** Réserve le coffre du jour ; false s'il est déjà pris. */
    async claimDailyChest(profileId: string, day: string): Promise<boolean> {
      const rows = await db
        .insert(duelDailyChests)
        .values({ profileId, day })
        .onConflictDoNothing()
        .returning({ day: duelDailyChests.day });
      return rows.length > 0;
    },
  };
}
