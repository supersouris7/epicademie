import { and, asc, eq, isNull, sql, type SQL } from 'drizzle-orm';
import { ChestSchema, type Chest, type MasteryKind, type MasteryReward, type MasteryState } from '@epicademie/shared';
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
    /** Paliers gagnés, avec ce qui reste à récupérer. */
    async rewards(profileId: string): Promise<MasteryState[]> {
      const pending = {
        chestPending: sql<boolean>`${masteryRewards.collectedAt} is null`,
        titlePending: sql<boolean>`${masteryRewards.titleAt} is null`,
      };
      const rows = await db
        .select({ ...columns, ...pending })
        .from(masteryRewards)
        .where(eq(masteryRewards.profileId, profileId))
        .orderBy(asc(masteryRewards.obtainedAt), asc(masteryRewards.target));
      const classes = await db
        .select({
          ...classColumns,
          chestPending: sql<boolean>`${classRewards.collectedAt} is null`,
          titlePending: sql<boolean>`${classRewards.titleAt} is null`,
        })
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
              .values({ profileId, kind, target, tier, chest, ...(kind === 'chapitre' ? { titleAt: new Date() } : {}) })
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

    /**
     * Coffres gagnés d'une cible et pas encore récupérés, marqués récupérés par la même requête : deux
     * demandes simultanées ne les reçoivent pas deux fois.
     */
    async takeChests(
      profileId: string,
      kind: MasteryKind,
      target: string,
      at: Date,
    ): Promise<(MasteryReward & { readonly chest: Chest })[]> {
      if (kind === 'classe') {
        const rows = await db
          .update(classRewards)
          .set({ collectedAt: at })
          .where(and(...ofClass(profileId, target), isNull(classRewards.collectedAt)))
          .returning({ ...classColumns, chest: classRewards.chest });
        return rows.map(asClass).map((r) => ({ ...r, chest: ChestSchema.parse(r.chest) }));
      }
      const rows = await db
        .update(masteryRewards)
        .set({ collectedAt: at })
        .where(and(...ofTarget(profileId, kind, target), isNull(masteryRewards.collectedAt)))
        .returning({ ...columns, chest: masteryRewards.chest });
      return rows.map((r) => ({ ...r, chest: ChestSchema.parse(r.chest) }));
    },

    /** Titres gagnés d'une cible et pas encore récupérés, marqués récupérés (donnés une seule fois). */
    async takeTitles(profileId: string, kind: MasteryKind, target: string, at: Date): Promise<MasteryReward[]> {
      if (kind === 'classe') {
        const rows = await db
          .update(classRewards)
          .set({ titleAt: at })
          .where(and(...ofClass(profileId, target), isNull(classRewards.titleAt)))
          .returning(classColumns);
        return rows.map(asClass);
      }
      if (kind === 'chapitre') return [];
      return db
        .update(masteryRewards)
        .set({ titleAt: at })
        .where(and(...ofTarget(profileId, kind, target), isNull(masteryRewards.titleAt)))
        .returning(columns);
    },
  };
}

const ofTarget = (profileId: string, kind: MasteryKind, target: string): SQL[] => [
  eq(masteryRewards.profileId, profileId),
  eq(masteryRewards.kind, kind as Exclude<MasteryKind, 'classe'>),
  eq(masteryRewards.target, target),
];
const ofClass = (profileId: string, grade: string): SQL[] => [
  eq(classRewards.profileId, profileId),
  eq(classRewards.grade, grade as typeof classRewards.$inferSelect.grade),
];
