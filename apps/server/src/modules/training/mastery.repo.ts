import { and, asc, eq, isNull } from 'drizzle-orm';
import { ChestSchema, type Chest, type MasteryReward } from '@epicademie/shared';
import type { Executor } from '../../db/client.ts';
import { masteryRewards } from '../../db/schema.ts';

/** Accès aux paliers de chapitre et de matière gagnés. */
export function masteryRepo(db: Executor) {
  const columns = { kind: masteryRewards.kind, target: masteryRewards.target, tier: masteryRewards.tier };
  return {
    rewards(profileId: string): Promise<MasteryReward[]> {
      return db
        .select(columns)
        .from(masteryRewards)
        .where(eq(masteryRewards.profileId, profileId))
        .orderBy(asc(masteryRewards.obtainedAt), asc(masteryRewards.target));
    },

    /** Inscrit un palier et son coffre ; false s'il l'était déjà (jamais deux fois). */
    async insert(profileId: string, reward: MasteryReward, chest: Chest): Promise<boolean> {
      const rows = await db
        .insert(masteryRewards)
        .values({ profileId, ...reward, chest })
        .onConflictDoNothing()
        .returning({ tier: masteryRewards.tier });
      return rows.length > 0;
    },

    /** Coffre tel qu'il a été remis (objets réellement ajoutés au sac). */
    async setChest(profileId: string, r: MasteryReward, chest: Chest): Promise<void> {
      await db
        .update(masteryRewards)
        .set({ chest })
        .where(
          and(
            eq(masteryRewards.profileId, profileId),
            eq(masteryRewards.kind, r.kind),
            eq(masteryRewards.target, r.target),
            eq(masteryRewards.tier, r.tier),
          ),
        );
    },

    /** Paliers pas encore montrés, marqués montrés par la même requête (donnés une seule fois). */
    async takeUnshown(profileId: string, at: Date): Promise<(MasteryReward & { readonly chest: Chest })[]> {
      const rows = await db
        .update(masteryRewards)
        .set({ shownAt: at })
        .where(and(eq(masteryRewards.profileId, profileId), isNull(masteryRewards.shownAt)))
        .returning({ ...columns, chest: masteryRewards.chest });
      return rows.map((r) => ({ ...r, chest: ChestSchema.parse(r.chest) }));
    },
  };
}
