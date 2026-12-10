import { and, count, countDistinct, eq, gte, inArray, isNull, or, sql, type SQL } from 'drizzle-orm';
import { MAX_GAME_SECONDS, NO_DEVICE, NO_GRADE, OTHERS_KEY } from '@epicademie/shared';
import type { Executor } from '../../db/client.ts';
import { attempts, families, profiles, sessions } from '../../db/schema.ts';
import { NO_CATEGORY } from './purge.ts';

/**
 * Accès aux statistiques d'usage : uniquement des agrégats (jamais de ligne par enfant), sans les
 * parties des familles qui s'y opposent.
 */

/** Textes constants écrits tels quels : l'expression doit être identique dans le `group by`. */
const orElse = (column: unknown, fallback: string) => sql<string>`coalesce(${column}, ${sql.raw(`'${fallback}'`)})`;

const KEYS = {
  device: orElse(sessions.deviceType, NO_DEVICE),
  system: orElse(sessions.deviceSystem, NO_DEVICE),
  install: sql<string>`case when ${sessions.deviceInstalled} then 'installee' when not ${sessions.deviceInstalled} then 'navigateur' else ${sql.raw(`'${NO_DEVICE}'`)} end`,
  grade: orElse(profiles.grade, NO_GRADE),
  mode: sql<string>`${sessions.mode}`,
  subject: sql<string>`${sessions.subject}`,
};
export type UsageKey = keyof typeof KEYS;

/** Valeur du critère, remplacée par « autres » pour les valeurs à regrouper. */
function grouped(key: UsageKey, merged: readonly string[]): SQL<string> {
  const value = KEYS[key];
  if (merged.length === 0) return value;
  return sql<string>`case when ${inArray(value, [...merged])} then ${OTHERS_KEY} else ${value} end`;
}

/** Durée d'une partie terminée (nulle sinon), plafonnée. */
const seconds = sql`case when ${sessions.finishedAt} is not null then least(extract(epoch from (${sessions.finishedAt} - ${sessions.startedAt})), ${sql.raw(String(MAX_GAME_SECONDS))}) end`;

const counted = (from: Date): SQL | undefined =>
  and(gte(sessions.startedAt, from), or(isNull(families.id), eq(families.usageStats, true)));

export function usageRepo(db: Executor) {
  return {
    async familyAccepts(familyId: string): Promise<boolean> {
      const [row] = await db.select({ ok: families.usageStats }).from(families).where(eq(families.id, familyId));
      return row?.ok ?? false;
    },

    async setFamilyAccepts(familyId: string, accepts: boolean): Promise<void> {
      await db.update(families).set({ usageStats: accepts }).where(eq(families.id, familyId));
    },

    /** Efface les catégories déjà enregistrées sur les parties de la famille. */
    async clearFamily(familyId: string): Promise<void> {
      const ids = db.select({ id: profiles.id }).from(profiles).where(eq(profiles.familyId, familyId));
      await db.update(sessions).set(NO_CATEGORY).where(inArray(sessions.profileId, ids));
    },

    /**
     * Agrégats des parties commencées depuis `from`, groupés selon `key` ; les valeurs `merged`
     * forment une seule ligne. Les profils distincts sont comptés par la base.
     */
    breakdown(key: UsageKey, from: Date, merged: readonly string[] = []) {
      // Premières réponses individuelles de chaque partie.
      const answers = db
        .select({
          sessionId: attempts.sessionId,
          // Noms propres à la sous-requête : « answered » existe déjà sur les parties.
          answered: count().as('first_answers'),
          succeeded: sql<number>`count(*) filter (where ${attempts.correct})`.as('first_successes'),
        })
        .from(attempts)
        .where(and(gte(attempts.createdAt, from), eq(attempts.attempt, 1), eq(attempts.collective, false)))
        .groupBy(attempts.sessionId)
        .as('answers');
      return (
        db
          .select({
            key: grouped(key, merged),
            games: count(),
            profiles: countDistinct(sessions.profileId),
            finished: count(sessions.finishedAt),
            finishedProfiles: sql<
              string | number
            >`count(distinct ${sessions.profileId}) filter (where ${sessions.finishedAt} is not null)`,
            answeredProfiles: sql<
              string | number
            >`count(distinct ${sessions.profileId}) filter (where ${answers.sessionId} is not null)`,
            playSeconds: sql<string | number | null>`sum(${seconds})`,
            medianSeconds: sql<string | number | null>`percentile_cont(0.5) within group (order by ${seconds})`,
            answeredGames: count(answers.sessionId),
            answered: sql<string | number | null>`sum(${answers.answered})`,
            succeeded: sql<string | number | null>`sum(${answers.succeeded})`,
          })
          .from(sessions)
          .innerJoin(profiles, eq(profiles.id, sessions.profileId))
          .leftJoin(families, eq(families.id, profiles.familyId))
          .leftJoin(answers, eq(answers.sessionId, sessions.id))
          .where(counted(from))
          // Par position : l'expression de regroupement porte des paramètres.
          .groupBy(sql`1`)
          .orderBy(sql`count(*) desc`, sql`1`)
      );
    },

    /** Croisé appareil × mode, avec les mêmes regroupements que les deux tableaux. */
    deviceByMode(from: Date, devices: readonly string[], modes: readonly string[]) {
      return db
        .select({
          device: grouped('device', devices),
          mode: grouped('mode', modes),
          games: count(),
          profiles: countDistinct(sessions.profileId),
        })
        .from(sessions)
        .innerJoin(profiles, eq(profiles.id, sessions.profileId))
        .leftJoin(families, eq(families.id, profiles.familyId))
        .where(counted(from))
        .groupBy(sql`1`, sql`2`)
        .orderBy(sql`1`, sql`2`);
    },
  };
}

export type UsageAggregate = Awaited<ReturnType<ReturnType<typeof usageRepo>['breakdown']>>[number];
