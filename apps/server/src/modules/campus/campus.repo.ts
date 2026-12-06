import { and, asc, desc, eq, gt, inArray, isNotNull, sql } from 'drizzle-orm';
import { CAMPUS_NOTEBOOK_MAX, type CampusEquipmentId } from '@epicademie/shared';
import type { Executor } from '../../db/client.ts';
import { campusEquipment, campusNotebook, campusRuns, duelDailyRewards, sessions } from '../../db/schema.ts';

export type CampusEquipmentRow = typeof campusEquipment.$inferSelect;
export type CampusRunRow = typeof campusRuns.$inferSelect;
export type CampusNotebookRow = typeof campusNotebook.$inferSelect;

/** Accès aux données du Campus (aucune règle : voir campus.service.ts). Tout est rangé par profil. */
export function campusRepo(db: Executor) {
  return {
    equipment(profileId: string): Promise<CampusEquipmentRow[]> {
      return db.select().from(campusEquipment).where(eq(campusEquipment.profileId, profileId));
    },

    /** Le Jardin (racine gratuite) existe dès la première action ; sans effet s'il est déjà là. */
    async ensureGarden(profileId: string): Promise<void> {
      await db.insert(campusEquipment).values({ profileId, equipmentId: 'jardin', level: 1 }).onConflictDoNothing();
    },

    /** Construit un équipement (niveau 1) ; `false` s'il l'était déjà (la clé primaire tranche). */
    async build(profileId: string, equipmentId: CampusEquipmentId): Promise<boolean> {
      const rows = await db
        .insert(campusEquipment)
        .values({ profileId, equipmentId, level: 1 })
        .onConflictDoNothing()
        .returning({ id: campusEquipment.equipmentId });
      return rows.length > 0;
    },

    /** Passe au niveau suivant, seulement depuis le niveau attendu et après une campagne terminée. */
    async improve(profileId: string, equipmentId: CampusEquipmentId, fromLevel: number): Promise<boolean> {
      const rows = await db
        .update(campusEquipment)
        .set({ level: fromLevel + 1, tested: false })
        .where(
          and(
            eq(campusEquipment.profileId, profileId),
            eq(campusEquipment.equipmentId, equipmentId),
            eq(campusEquipment.level, fromLevel),
            eq(campusEquipment.tested, true),
          ),
        )
        .returning({ id: campusEquipment.equipmentId });
      return rows.length > 0;
    },

    async markTested(profileId: string, equipmentId: CampusEquipmentId): Promise<void> {
      await db
        .update(campusEquipment)
        .set({ tested: true })
        .where(and(eq(campusEquipment.profileId, profileId), eq(campusEquipment.equipmentId, equipmentId)));
    },

    /** Installe le capteur de pH ; `false` s'il l'était déjà ou si la Station n'existe pas. */
    async installSensor(profileId: string): Promise<boolean> {
      const rows = await db
        .update(campusEquipment)
        .set({ phSensor: true })
        .where(
          and(
            eq(campusEquipment.profileId, profileId),
            eq(campusEquipment.equipmentId, 'mare'),
            eq(campusEquipment.phSensor, false),
          ),
        )
        .returning({ id: campusEquipment.equipmentId });
      return rows.length > 0;
    },

    /** Campagne en cours, verrouillée jusqu'à la fin de la transaction (deux réponses ne se mélangent pas). */
    async runForUpdate(profileId: string): Promise<CampusRunRow | undefined> {
      const [row] = await db.select().from(campusRuns).where(eq(campusRuns.profileId, profileId)).for('update');
      return row;
    },

    async startRun(
      profileId: string,
      run: { equipmentId: CampusEquipmentId; level: number; seed: number | null; rotation: number; ph: boolean },
    ): Promise<void> {
      const fresh = { ...run, position: 0, score: 0, startedAt: new Date() };
      await db
        .insert(campusRuns)
        .values({ profileId, ...fresh })
        .onConflictDoUpdate({ target: campusRuns.profileId, set: fresh });
    },

    async setRunProgress(profileId: string, position: number, score: number): Promise<void> {
      await db.update(campusRuns).set({ position, score }).where(eq(campusRuns.profileId, profileId));
    },

    async endRun(profileId: string): Promise<void> {
      await db.delete(campusRuns).where(eq(campusRuns.profileId, profileId));
    },

    /** Nombre d'entrées du carnet pour un équipement (fait tourner l'ordre des questions). */
    async countEntries(profileId: string, equipmentId: CampusEquipmentId): Promise<number> {
      const [row] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(campusNotebook)
        .where(and(eq(campusNotebook.profileId, profileId), eq(campusNotebook.equipmentId, equipmentId)));
      return row?.n ?? 0;
    },

    /** Ajoute une entrée de carnet et ne garde que les plus récentes. */
    async addNotebook(
      profileId: string,
      entry: { equipmentId: CampusEquipmentId; level: number; score: number; total: number },
    ): Promise<void> {
      await db.insert(campusNotebook).values({ profileId, ...entry });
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
