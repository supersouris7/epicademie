import { and, eq, gt, gte, inArray, isNotNull, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import {
  ChestSchema,
  ItemIdSchema,
  QuestIdSchema,
  type Chest,
  type FireStepDays,
  type ItemId,
  type QuestId,
} from '@epicademie/shared';
import type { Executor } from '../../db/client.ts';
import {
  attempts,
  dailyQuests,
  duelDailyRewards,
  fireChests,
  fireSteps,
  medalRewards,
  sessions,
  skillStates,
} from '../../db/schema.ts';

/**
 * Rendez-vous du jour : la ligne du jour (quêtes tirées, coffre), les coffres de flamme ouverts, les
 * étapes du feu attribuées et les faits de jeu déjà enregistrés qui les valident. Les jours sont découpés dans le fuseau de la famille.
 */

/** Colonnes `jsonb` relues en base : validées, jamais castées (docs/adr/0009). */
const QuestsSchema = z.array(QuestIdSchema);

export interface DailyRow {
  readonly quests: QuestId[];
  readonly chestOpened: boolean;
}

/** Une réponse d'un jour : de quoi valider les quêtes. */
export interface DayAnswer {
  readonly day: string;
  readonly skillId: string;
  /** Première réponse juste, sans Indice, d'un joueur seul. */
  readonly alone: boolean;
  readonly collective: boolean;
}

export function dailyRepo(db: Executor, timeZone: string) {
  const dayOf = (column: unknown) => sql<string>`to_char(${column} at time zone ${timeZone}, 'YYYY-MM-DD')`;

  return {
    /** Tirage du jour `day`, s'il a eu lieu. */
    async row(profileId: string, day: string): Promise<DailyRow | null> {
      const [found] = await db
        .select()
        .from(dailyQuests)
        .where(and(eq(dailyQuests.profileId, profileId), eq(dailyQuests.day, day)));
      if (!found) return null;
      return { quests: QuestsSchema.parse(found.quests), chestOpened: found.chestOpenedAt !== null };
    },

    /** Fige le tirage du jour ; sans effet s'il existe déjà (deux appels simultanés). */
    async insert(profileId: string, day: string, quests: QuestId[]): Promise<void> {
      await db.insert(dailyQuests).values({ profileId, day, quests }).onConflictDoNothing();
    },

    /** Marque le coffre du jour comme pris ; `false` s'il l'était déjà. */
    async openChest(profileId: string, day: string, at: Date): Promise<boolean> {
      const opened = await db
        .update(dailyQuests)
        .set({ chestOpenedAt: at })
        .where(and(eq(dailyQuests.profileId, profileId), eq(dailyQuests.day, day), isNull(dailyQuests.chestOpenedAt)))
        .returning({ day: dailyQuests.day });
      return opened.length > 0;
    },

    /** Semaines (lundis) dont le coffre de flamme a été ouvert. */
    async fireWeeks(profileId: string): Promise<Set<string>> {
      const rows = await db
        .select({ week: fireChests.week })
        .from(fireChests)
        .where(eq(fireChests.profileId, profileId));
      return new Set(rows.map((r) => r.week));
    },

    /** Marque le coffre de flamme de la semaine comme ouvert ; `false` s'il l'était déjà. */
    async openFireChest(profileId: string, week: string, at: Date): Promise<boolean> {
      const opened = await db
        .insert(fireChests)
        .values({ profileId, week, openedAt: at })
        .onConflictDoNothing()
        .returning({ week: fireChests.week });
      return opened.length > 0;
    },

    /** Garde un coffre ouvert d'office tant qu'il n'a pas été montré. */
    async keepUnseen(profileId: string, week: string, chest: Chest): Promise<void> {
      await db
        .update(fireChests)
        .set({ unseenChest: chest })
        .where(and(eq(fireChests.profileId, profileId), eq(fireChests.week, week)));
    },

    /** Coffres ouverts d'office pas encore vus, de la semaine la plus ancienne à la plus récente. */
    async unseenFireChests(profileId: string): Promise<{ week: string; chest: Chest }[]> {
      const rows = await db
        .select({ week: fireChests.week, chest: fireChests.unseenChest })
        .from(fireChests)
        .where(and(eq(fireChests.profileId, profileId), isNotNull(fireChests.unseenChest)))
        .orderBy(fireChests.week);
      return rows.map((r) => ({ week: r.week, chest: ChestSchema.parse(r.chest) }));
    },

    async seeFireChests(profileId: string, weeks: readonly string[]): Promise<void> {
      await db
        .update(fireChests)
        .set({ unseenChest: null })
        .where(and(eq(fireChests.profileId, profileId), inArray(fireChests.week, [...weeks])));
    },

    /** Étapes du feu déjà attribuées, avec l'objet reçu. */
    async fireSteps(profileId: string): Promise<{ week: string; days: number; item: ItemId | null }[]> {
      const rows = await db
        .select({ week: fireSteps.week, days: fireSteps.days, item: fireSteps.item })
        .from(fireSteps)
        .where(eq(fireSteps.profileId, profileId));
      return rows.map((r) => ({ ...r, item: ItemIdSchema.nullable().parse(r.item) }));
    },

    /** Marque une étape comme attribuée ; `false` si elle l'était déjà. */
    async addFireStep(
      profileId: string,
      step: { readonly week: string; readonly days: FireStepDays; readonly item: ItemId | null },
      at: Date,
    ): Promise<boolean> {
      const added = await db
        .insert(fireSteps)
        .values({ profileId, ...step, grantedAt: at })
        .onConflictDoNothing()
        .returning({ week: fireSteps.week });
      return added.length > 0;
    },

    /**
     * Jours joués depuis `since`, sans doublon : mêmes faits que le feu de la semaine (réponse,
     * partie terminée avec une réponse, duel), pour relire plusieurs semaines à peu de frais.
     */
    async playedDaysSince(profileId: string, since: Date, from: string): Promise<Set<string>> {
      const answered = await db
        .selectDistinct({ day: dayOf(attempts.createdAt) })
        .from(attempts)
        .where(and(eq(attempts.profileId, profileId), gte(attempts.createdAt, since)));
      const finished = await db
        .selectDistinct({ day: dayOf(sessions.finishedAt) })
        .from(sessions)
        .where(
          and(
            eq(sessions.profileId, profileId),
            isNotNull(sessions.finishedAt),
            gte(sessions.finishedAt, since),
            gt(sessions.answered, 0),
          ),
        );
      const duels = await this.duelDays(profileId, from);
      return new Set([...answered.map((r) => r.day), ...finished.map((r) => r.day), ...duels]);
    },

    /** Réponses données depuis l'instant `since`, avec leur jour. */
    async answers(profileId: string, since: Date): Promise<DayAnswer[]> {
      const rows = await db
        .select({
          day: dayOf(attempts.createdAt),
          skillId: attempts.skillId,
          attempt: attempts.attempt,
          correct: attempts.correct,
          hinted: attempts.hinted,
          collective: attempts.collective,
          mode: sessions.mode,
        })
        .from(attempts)
        .innerJoin(sessions, eq(sessions.id, attempts.sessionId))
        .where(and(eq(attempts.profileId, profileId), gte(attempts.createdAt, since)));
      return rows.map((r) => ({
        day: r.day,
        skillId: r.skillId,
        // L'Arène d'évaluation mesure : elle compte comme jour joué, pas pour les quêtes.
        alone: r.mode !== 'evaluation' && r.attempt === 1 && r.correct && !r.hinted && !r.collective,
        collective: r.collective,
      }));
    },

    /** Parties terminées (avec au moins une réponse) depuis `since`, avec leur jour de fin. */
    async finished(profileId: string, since: Date) {
      const rows = await db
        .select({ day: dayOf(sessions.finishedAt), mode: sessions.mode, answered: sessions.answered })
        .from(sessions)
        .where(and(eq(sessions.profileId, profileId), isNotNull(sessions.finishedAt), gte(sessions.finishedAt, since)));
      return rows
        .filter((r) => r.answered > 0)
        .map((r) => ({ day: r.day, boss: r.mode === 'boss', practice: r.mode !== 'evaluation' }));
    },

    /** Jours de duel (les duels ne passent pas par les parties). */
    async duelDays(profileId: string, from: string): Promise<string[]> {
      const rows = await db
        .select({ day: duelDailyRewards.day })
        .from(duelDailyRewards)
        .where(and(eq(duelDailyRewards.profileId, profileId), gte(duelDailyRewards.day, from)));
      return rows.map((r) => r.day);
    },

    /** Jours des médailles de notion gagnées en jouant depuis `since`. */
    async medalDays(profileId: string, since: Date): Promise<string[]> {
      const rows = await db
        .select({ day: dayOf(medalRewards.obtainedAt) })
        .from(medalRewards)
        .where(
          and(
            eq(medalRewards.profileId, profileId),
            // Sans partie : médaille reprise de l'historique, pas gagnée ce jour-là.
            isNotNull(medalRewards.sessionId),
            gte(medalRewards.obtainedAt, since),
          ),
        );
      return rows.map((r) => r.day);
    },

    /** Notions parmi `skillIds` déjà essayées avant le jour `day`, ou à tout moment sans `day`. */
    async triedSkills(profileId: string, skillIds: readonly string[], before?: string): Promise<Set<string>> {
      if (skillIds.length === 0) return new Set();
      const rows = await db
        .selectDistinct({ skillId: attempts.skillId })
        .from(attempts)
        .where(
          and(
            eq(attempts.profileId, profileId),
            inArray(attempts.skillId, [...skillIds]),
            eq(attempts.collective, false),
            before === undefined ? undefined : sql`${dayOf(attempts.createdAt)} < ${before}`,
          ),
        );
      return new Set(rows.map((r) => r.skillId));
    },

    /** Meilleure série de chaque notion travaillée (elle fixe la médaille). */
    skillStates(profileId: string) {
      return db
        .select({ skillId: skillStates.skillId, best: skillStates.bestSeries })
        .from(skillStates)
        .where(eq(skillStates.profileId, profileId));
    },
  };
}
