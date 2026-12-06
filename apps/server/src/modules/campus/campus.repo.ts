import { and, asc, desc, eq, gt, inArray, isNotNull, sql } from 'drizzle-orm';
import { CAMPUS_NOTEBOOK_MAX, type CampusLevelId, type CampusPlaceId } from '@epicademie/shared';
import type { Executor } from '../../db/client.ts';
import { campusNodes, campusNotebook, campusRuns, duelDailyRewards, sessions } from '../../db/schema.ts';

export type CampusNodeRow = typeof campusNodes.$inferSelect;
export type CampusRunRow = typeof campusRuns.$inferSelect;
export type CampusNotebookRow = typeof campusNotebook.$inferSelect;

/** Accès aux données du Campus (aucune règle : voir campus.service.ts). Tout est rangé par profil. */
export function campusRepo(db: Executor) {
  return {
    nodes(profileId: string): Promise<CampusNodeRow[]> {
      return db.select().from(campusNodes).where(eq(campusNodes.profileId, profileId));
    },

    /** Enregistre le financement ; `false` si le niveau était déjà financé (la clé primaire tranche). */
    async fund(profileId: string, nodeId: CampusLevelId): Promise<boolean> {
      const rows = await db
        .insert(campusNodes)
        .values({ profileId, nodeId, state: 'funded' })
        .onConflictDoNothing()
        .returning({ nodeId: campusNodes.nodeId });
      return rows.length > 0;
    },

    /** Première réussite : le niveau passe à « terminé » (et pose le panneau) ; sans effet s'il l'est déjà. */
    async complete(profileId: string, nodeId: CampusLevelId, placed: CampusPlaceId | null, at: Date): Promise<boolean> {
      const rows = await db
        .update(campusNodes)
        .set({ state: 'done', completedAt: at, placed })
        .where(
          and(eq(campusNodes.profileId, profileId), eq(campusNodes.nodeId, nodeId), eq(campusNodes.state, 'funded')),
        )
        .returning({ nodeId: campusNodes.nodeId });
      return rows.length > 0;
    },

    /** Campagne en cours, verrouillée jusqu'à la fin de la transaction (deux réponses ne se mélangent pas). */
    async runForUpdate(profileId: string): Promise<CampusRunRow | undefined> {
      const [row] = await db.select().from(campusRuns).where(eq(campusRuns.profileId, profileId)).for('update');
      return row;
    },

    async startRun(profileId: string, nodeId: CampusLevelId, seed: number | null): Promise<void> {
      const fresh = { nodeId, seed, cardIndex: 0, tried: [], startedAt: new Date() };
      await db
        .insert(campusRuns)
        .values({ profileId, ...fresh })
        .onConflictDoUpdate({ target: campusRuns.profileId, set: fresh });
    },

    async setRunCard(profileId: string, cardIndex: number, tried: string[]): Promise<void> {
      await db.update(campusRuns).set({ cardIndex, tried }).where(eq(campusRuns.profileId, profileId));
    },

    async endRun(profileId: string): Promise<void> {
      await db.delete(campusRuns).where(eq(campusRuns.profileId, profileId));
    },

    /** Ajoute une entrée de carnet et ne garde que les plus récentes. */
    async addNotebook(profileId: string, nodeId: CampusLevelId, entryValues: Record<string, string | number>) {
      await db.insert(campusNotebook).values({ profileId, nodeId, entryValues });
      const old = await db
        .select({ id: campusNotebook.id })
        .from(campusNotebook)
        .where(eq(campusNotebook.profileId, profileId))
        .orderBy(desc(campusNotebook.createdAt), desc(campusNotebook.id))
        .offset(CAMPUS_NOTEBOOK_MAX);
      if (old.length > 0)
        await db.delete(campusNotebook).where(
          inArray(
            campusNotebook.id,
            old.map((r) => r.id),
          ),
        );
    },

    notebook(profileId: string): Promise<CampusNotebookRow[]> {
      return db
        .select()
        .from(campusNotebook)
        .where(eq(campusNotebook.profileId, profileId))
        .orderBy(desc(campusNotebook.createdAt), asc(campusNotebook.id));
    },

    /** Le profil a terminé au moins une partie (entraînement, boss, évaluation) ou un duel récompensé. */
    async hasPlayed(profileId: string): Promise<boolean> {
      const [played] = await db
        .select({ one: sql<number>`1` })
        .from(sessions)
        .where(and(eq(sessions.profileId, profileId), isNotNull(sessions.finishedAt)))
        .limit(1);
      if (played) return true;
      const [duel] = await db
        .select({ one: sql<number>`1` })
        .from(duelDailyRewards)
        .where(and(eq(duelDailyRewards.profileId, profileId), gt(duelDailyRewards.rewarded, 0)))
        .limit(1);
      return duel !== undefined;
    },
  };
}
