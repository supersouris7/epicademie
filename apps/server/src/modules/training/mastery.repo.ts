import { and, asc, eq, isNull } from 'drizzle-orm';
import { ChestSchema, type Chest, type MasteryReward } from '@epicademie/shared';
import type { Executor } from '../../db/client.ts';
import { classRewards, masteryRewards } from '../../db/schema.ts';

/**
 * Accès aux paliers de chapitre, de matière (`mastery_rewards`) et de classe (`class_rewards`)
 * gagnés.
 */
export function masteryRepo(db: Executor) {
  const columns = { kind: masteryRewards.kind, target: masteryRewards.target, tier: masteryRewards.tier };
  const classColumns = { target: classRewards.grade, tier: classRewards.tier };
  const asClass = <T extends object>(row: T) => ({ ...row, kind: 'classe' as const });
  return {
    async rewards(profileId: string): Promise<MasteryReward[]> {
      const rows = await db
        .select(columns)
        .from(masteryRewards)
        .where(eq(masteryRewards.profileId, profileId))
        .orderBy(asc(masteryRewards.obtainedAt), asc(masteryRewards.target));
      const classes = await db
        .select(classColumns)
        .from(classRewards)
        .where(eq(classRewards.profileId, profileId))
        .orderBy(asc(classRewards.obtainedAt), asc(classRewards.grade));
      return [...rows, ...classes.map(asClass)];
    },

    /** Inscrit un palier et son coffre ; false s'il l'était déjà (jamais deux fois). */
    async insert(profileId: string, { kind, target, tier }: MasteryReward, chest: Chest): Promise<boolean> {
      const rows =
        kind === 'classe'
          ? await db
              .insert(classRewards)
              .values({ profileId, grade: target as typeof classRewards.$inferInsert.grade, tier, chest })
              .onConflictDoNothing()
              .returning({ tier: classRewards.tier })
          : await db
              .insert(masteryRewards)
              .values({ profileId, kind, target, tier, chest })
              .onConflictDoNothing()
              .returning({ tier: masteryRewards.tier });
      return rows.length > 0;
    },

    /** Coffre tel qu'il a été remis (objets réellement ajoutés au sac). */
    async setChest(profileId: string, { kind, target, tier }: MasteryReward, chest: Chest): Promise<void> {
      if (kind === 'classe') {
        await db
          .update(classRewards)
          .set({ chest })
          .where(
            and(
              eq(classRewards.profileId, profileId),
              eq(classRewards.grade, target as typeof classRewards.$inferSelect.grade),
              eq(classRewards.tier, tier),
            ),
          );
        return;
      }
      await db
        .update(masteryRewards)
        .set({ chest })
        .where(
          and(
            eq(masteryRewards.profileId, profileId),
            eq(masteryRewards.kind, kind),
            eq(masteryRewards.target, target),
            eq(masteryRewards.tier, tier),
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
      const classes = await db
        .update(classRewards)
        .set({ shownAt: at })
        .where(and(eq(classRewards.profileId, profileId), isNull(classRewards.shownAt)))
        .returning({ ...classColumns, chest: classRewards.chest });
      return [...rows, ...classes.map(asClass)].map((r) => ({ ...r, chest: ChestSchema.parse(r.chest) }));
    },
  };
}
