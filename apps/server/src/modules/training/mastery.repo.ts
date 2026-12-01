import { and, asc, eq, isNull } from 'drizzle-orm';
import { ChestSchema, TitleChoiceSchema, type Chest, type MasteryReward, type TitleChoice } from '@epicademie/shared';
import type { Executor } from '../../db/client.ts';
import { classRewards, masteryRewards, titleChoices } from '../../db/schema.ts';

/**
 * Accès aux paliers de chapitre, de matière (`mastery_rewards`) et de classe (`class_rewards`)
 * gagnés, et aux titres portés (`title_choices`).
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

    /** Titres portés ; sans choix enregistré : ceinture de base, emplacement vide. */
    async titleChoice(profileId: string): Promise<TitleChoice> {
      const [row] = await db.select().from(titleChoices).where(eq(titleChoices.profileId, profileId));
      const pick = (target: string | null | undefined, tier: string | null | undefined) =>
        target ? { target, tier } : null;
      return TitleChoiceSchema.parse({
        belt: pick(row?.beltTarget, row?.beltTier),
        insignia: pick(row?.insigniaTarget, row?.insigniaTier),
      });
    },

    async saveTitleChoice(profileId: string, { belt, insignia }: TitleChoice, at: Date): Promise<void> {
      const values = {
        beltTarget: belt?.target ?? null,
        beltTier: belt?.tier ?? null,
        insigniaTarget: insignia?.target ?? null,
        insigniaTier: insignia?.tier ?? null,
        updatedAt: at,
      };
      await db
        .insert(titleChoices)
        .values({ profileId, ...values })
        .onConflictDoUpdate({ target: titleChoices.profileId, set: values });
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
