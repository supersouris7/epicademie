import { and, asc, eq, inArray, isNotNull, sql } from 'drizzle-orm';
import { toStage, type SkillState } from '@epicademie/engine';
import type { AnswerSubmit, BossMedal, DefiRecord, ModeId, SkillProgress, SubjectId } from '@epicademie/shared';
import type { Executor } from '../../db/client.ts';
import {
  attempts,
  chapterRewards,
  defiRecords,
  medalRewards,
  sessions,
  skillStates,
  type SkillStateRow,
} from '../../db/schema.ts';
import type { DeviceCategory } from '../usage/index.ts';

/** Accès aux parties, réponses et états de répétition espacée. */

const toSkillState = (row: SkillStateRow): SkillState => ({
  skillId: row.skillId,
  stage: toStage(row.stage),
  due: row.due,
  attempts: row.attempts,
  correct: row.correct,
  recent: row.recent,
  maintained: row.maintained,
  best: row.bestSeries,
  bestLevel: row.bestLevel,
});

export interface NewSession {
  readonly profileId: string;
  readonly mode: ModeId;
  readonly subject: SubjectId;
  readonly chapterId: string;
  readonly skillId: string | null;
  /** État d'un combat de boss, déjà mis au format stocké par le module « combats ». */
  readonly battle?: unknown;
  /** Catégorie d'appareil (absente : la famille s'oppose aux statistiques d'usage). */
  readonly device?: DeviceCategory | null;
}

export interface NewAttempt extends Omit<AnswerSubmit, 'response' | 'attempt'> {
  readonly sessionId: string;
  readonly profileId: string;
  readonly response: unknown;
  readonly correct: boolean;
  readonly xp: number;
  readonly attempt?: 1 | 2;
  readonly hinted?: boolean;
  readonly collective?: boolean;
  readonly skillVersion: number;
  readonly diagnosis?: string | null;
}

export function trainingRepo(db: Executor) {
  return {
    async insertSession(s: NewSession): Promise<string> {
      const { device, ...session } = s;
      const [row] = await db
        .insert(sessions)
        .values({ ...session, ...device })
        .returning({ id: sessions.id });
      if (!row) throw new Error('insertion de partie sans retour');
      return row.id;
    },

    async findSession(id: string) {
      const [row] = await db.select().from(sessions).where(eq(sessions.id, id));
      return row;
    },

    /** Verrouille la partie jusqu'à la fin de la transaction : deux requêtes simultanées
     *  sur la même partie (double clic, réseau qui rejoue) s'exécutent l'une après l'autre. */
    async findSessionForUpdate(id: string) {
      const [row] = await db.select().from(sessions).where(eq(sessions.id, id)).for('update');
      return row;
    },

    async updateSession(id: string, patch: Partial<typeof sessions.$inferInsert>): Promise<void> {
      await db.update(sessions).set(patch).where(eq(sessions.id, id));
    },

    /** Réponses d'une partie, dans l'ordre. */
    attemptsOf(sessionId: string) {
      return db.select().from(attempts).where(eq(attempts.sessionId, sessionId)).orderBy(asc(attempts.id));
    },

    async insertAttempt(a: NewAttempt): Promise<void> {
      await db.insert(attempts).values({
        sessionId: a.sessionId,
        profileId: a.profileId,
        skillId: a.skillId,
        level: a.level,
        seed: a.seed,
        variant: a.variant,
        response: a.response,
        correct: a.correct,
        durationMs: a.durationMs,
        xp: a.xp,
        attempt: a.attempt ?? 1,
        hinted: a.hinted ?? false,
        collective: a.collective ?? false,
        skillVersion: a.skillVersion,
        // Texte de correction tronqué : sert à compter les erreurs récurrentes.
        diagnosis: a.diagnosis?.slice(0, 300) ?? null,
      });
    },

    /** Premières réponses d'une partie, dans l'ordre (les seconds essais ne comptent pas au score). */
    firstAttemptsOf(sessionId: string) {
      return db
        .select()
        .from(attempts)
        .where(and(eq(attempts.sessionId, sessionId), eq(attempts.attempt, 1)))
        .orderBy(asc(attempts.id));
    },

    /** Inscrit les médailles d'une notion pas encore notées (clé primaire : une seule fois chacune). */
    async recordMedals(
      profileId: string,
      skillId: string,
      medals: readonly BossMedal[],
      sessionId: string,
    ): Promise<void> {
      if (medals.length === 0) return;
      await db
        .insert(medalRewards)
        .values(medals.map((medal) => ({ profileId, skillId, medal, sessionId })))
        .onConflictDoNothing();
    },

    async chapterTrophies(profileId: string) {
      const rows = await db
        .select({ chapterId: chapterRewards.chapterId, obtainedAt: chapterRewards.obtainedAt })
        .from(chapterRewards)
        .where(eq(chapterRewards.profileId, profileId))
        .orderBy(asc(chapterRewards.obtainedAt));
      return rows.map((r) => ({ chapterId: r.chapterId, obtainedAt: r.obtainedAt.toISOString() }));
    },

    async defiRecords(profileId: string): Promise<DefiRecord[]> {
      return db
        .select({
          mode: defiRecords.mode,
          subject: defiRecords.subject,
          grade: defiRecords.grade,
          points: defiRecords.points,
        })
        .from(defiRecords)
        .where(eq(defiRecords.profileId, profileId));
    },

    async defiBest(profileId: string, k: Omit<DefiRecord, 'points'>): Promise<number> {
      const [row] = await db
        .select({ points: defiRecords.points })
        .from(defiRecords)
        .where(
          and(
            eq(defiRecords.profileId, profileId),
            eq(defiRecords.mode, k.mode),
            eq(defiRecords.subject, k.subject),
            eq(defiRecords.grade, k.grade),
          ),
        );
      return row?.points ?? 0;
    },

    /** Enregistre un score : le record ne peut que monter. */
    async raiseDefiBest(profileId: string, record: DefiRecord): Promise<void> {
      await db
        .insert(defiRecords)
        .values({ profileId, ...record })
        .onConflictDoUpdate({
          target: [defiRecords.profileId, defiRecords.mode, defiRecords.subject, defiRecords.grade],
          set: { points: sql`greatest(${defiRecords.points}, ${record.points})`, updatedAt: new Date() },
        });
    },

    /**
     * Un coffre complet de défi a-t-il déjà été donné aujourd'hui (jour famille) pour ce mode et
     * cette portée (notion, ou matière pour un défi sur toute la matière) ? Lu dans les parties
     * terminées : `chest` n'est renseigné que pour un coffre complet.
     */
    async defiChestOpenedToday(
      profileId: string,
      mode: DefiRecord['mode'],
      scope: string,
      day: string,
      timeZone: string,
    ): Promise<boolean> {
      const [row] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(sessions)
        .where(
          and(
            eq(sessions.profileId, profileId),
            eq(sessions.mode, mode),
            sql`coalesce(${sessions.skillId}, ${sessions.subject}) = ${scope}`,
            isNotNull(sessions.finishedAt),
            isNotNull(sessions.chest),
            sql`to_char(${sessions.finishedAt} at time zone ${timeZone}, 'YYYY-MM-DD') = ${day}`,
          ),
        );
      return (row?.n ?? 0) > 0;
    },

    /** Progression par notion, avec le jour de dernière pratique (fuseau de la famille). */
    async skillProgress(profileId: string, timeZone: string): Promise<SkillProgress[]> {
      const rows = await db
        .select({
          row: skillStates,
          day: sql<string>`to_char(${skillStates.updatedAt} at time zone ${timeZone}, 'YYYY-MM-DD')`,
        })
        .from(skillStates)
        .where(eq(skillStates.profileId, profileId));
      return rows.map(({ row, day }) => ({ ...toSkillState(row), lastPracticed: day }));
    },

    async skillStates(profileId: string): Promise<SkillState[]> {
      const rows = await db.select().from(skillStates).where(eq(skillStates.profileId, profileId));
      return rows.map(toSkillState);
    },

    /** États des notions demandées (celles jamais jouées sont absentes), en une requête. */
    async skillStatesOf(profileId: string, skillIds: readonly string[]): Promise<Map<string, SkillState>> {
      if (skillIds.length === 0) return new Map();
      const rows = await db
        .select()
        .from(skillStates)
        .where(and(eq(skillStates.profileId, profileId), inArray(skillStates.skillId, [...skillIds])));
      return new Map(rows.map((r) => [r.skillId, toSkillState(r)]));
    },

    async saveSkillState(profileId: string, s: SkillState): Promise<void> {
      const values = {
        stage: s.stage,
        due: s.due,
        attempts: s.attempts,
        correct: s.correct,
        recent: [...s.recent],
        maintained: s.maintained,
        bestSeries: s.best,
        bestLevel: s.bestLevel,
        updatedAt: new Date(),
      };
      await db
        .insert(skillStates)
        .values({ profileId, skillId: s.skillId, ...values })
        .onConflictDoUpdate({ target: [skillStates.profileId, skillStates.skillId], set: values });
    },
  };
}
