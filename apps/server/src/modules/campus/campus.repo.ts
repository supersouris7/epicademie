import { and, asc, desc, eq, gt, inArray, isNotNull, sql } from 'drizzle-orm';
import { CAMPUS_NOTEBOOK_MAX, type CampusEquipmentId, type CampusTargetId } from '@epicademie/shared';
import type { Executor } from '../../db/client.ts';
import {
  campusDecor,
  campusEquipment,
  campusNotebook,
  campusProfile,
  campusRuns,
  campusUnlocks,
  duelDailyRewards,
  sessions,
} from '../../db/schema.ts';

export type CampusEquipmentRow = typeof campusEquipment.$inferSelect;
export type CampusRunRow = typeof campusRuns.$inferSelect;
export type CampusNotebookRow = typeof campusNotebook.$inferSelect;
export type CampusUnlockRow = typeof campusUnlocks.$inferSelect;

/** Bâtiments, déblocages, décors et compteur de campagnes d'un profil. */
function buildingsRepo(db: Executor) {
  return {
    equipment(profileId: string): Promise<CampusEquipmentRow[]> {
      return db.select().from(campusEquipment).where(eq(campusEquipment.profileId, profileId));
    },

    unlocks(profileId: string): Promise<CampusUnlockRow[]> {
      return db.select().from(campusUnlocks).where(eq(campusUnlocks.profileId, profileId));
    },

    decor(profileId: string): Promise<{ decorId: string; slot: string | null }[]> {
      return db
        .select({ decorId: campusDecor.decorId, slot: campusDecor.slot })
        .from(campusDecor)
        .where(eq(campusDecor.profileId, profileId));
    },

    async campaigns(profileId: string): Promise<number> {
      const [row] = await db.select().from(campusProfile).where(eq(campusProfile.profileId, profileId));
      return row?.campaigns ?? 0;
    },

    async setCampaigns(profileId: string, campaigns: number): Promise<void> {
      await db
        .insert(campusProfile)
        .values({ profileId, campaigns })
        .onConflictDoUpdate({ target: campusProfile.profileId, set: { campaigns } });
    },

    /** Le Jardin (racine gratuite) existe dès la première action ; sans effet s'il est déjà là. */
    async ensureGarden(profileId: string): Promise<void> {
      await db.insert(campusEquipment).values({ profileId, equipmentId: 'eco-jardin', level: 1 }).onConflictDoNothing();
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

    /** Enregistre les étoiles d'un niveau (et la campagne terminée si c'est le niveau actuel). */
    async finishEquipment(
      profileId: string,
      equipmentId: CampusEquipmentId,
      stars: readonly number[],
      level: number,
    ): Promise<void> {
      await db
        .update(campusEquipment)
        .set({ stars: [...stars], tested: sql`${campusEquipment.tested} or ${campusEquipment.level} = ${level}` })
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
            eq(campusEquipment.equipmentId, 'eco-mare'),
            eq(campusEquipment.phSensor, false),
          ),
        )
        .returning({ id: campusEquipment.equipmentId });
      return rows.length > 0;
    },

    /** Marque un monument construit ; `false` s'il l'était déjà (la clé primaire tranche). */
    async buildMonument(profileId: string, unlockId: string): Promise<boolean> {
      const rows = await db
        .insert(campusUnlocks)
        .values({ profileId, unlockId, kind: 'monument', state: 'built' })
        .onConflictDoNothing()
        .returning({ id: campusUnlocks.unlockId });
      return rows.length > 0;
    },

    /** Campagne terminée d'un projet, d'un monument ou d'un événement : état « fait » et meilleures étoiles. */
    async finishUnlock(
      profileId: string,
      unlockId: string,
      kind: 'projet' | 'monument' | 'evenement',
      stars: number,
    ): Promise<void> {
      await db
        .insert(campusUnlocks)
        .values({ profileId, unlockId, kind, state: 'done', stars })
        .onConflictDoUpdate({
          target: [campusUnlocks.profileId, campusUnlocks.unlockId],
          set: { state: 'done', stars, at: new Date() },
        });
    },

    /** Un événement apparaît (jamais deux fois le même). */
    async openEvent(profileId: string, unlockId: string): Promise<void> {
      await db
        .insert(campusUnlocks)
        .values({ profileId, unlockId, kind: 'evenement', state: 'open' })
        .onConflictDoNothing();
    },

    /** Ignore l'événement en cours ; `false` s'il n'est pas en cours. */
    async ignoreEvent(profileId: string, unlockId: string): Promise<boolean> {
      const rows = await db
        .update(campusUnlocks)
        .set({ state: 'ignored' })
        .where(
          and(
            eq(campusUnlocks.profileId, profileId),
            eq(campusUnlocks.unlockId, unlockId),
            eq(campusUnlocks.state, 'open'),
          ),
        )
        .returning({ id: campusUnlocks.unlockId });
      return rows.length > 0;
    },

    /** Ajoute un décor à l'inventaire ; `false` s'il y était déjà. */
    async addDecor(profileId: string, decorId: string): Promise<boolean> {
      const rows = await db
        .insert(campusDecor)
        .values({ profileId, decorId })
        .onConflictDoNothing()
        .returning({ id: campusDecor.decorId });
      return rows.length > 0;
    },

    /** Place un décor (le décor qui occupait l'emplacement retourne dans l'inventaire) ou le range. */
    async placeDecor(profileId: string, decorId: string, slot: string | null): Promise<void> {
      if (slot !== null)
        await db
          .update(campusDecor)
          .set({ slot: null })
          .where(and(eq(campusDecor.profileId, profileId), eq(campusDecor.slot, slot)));
      await db
        .update(campusDecor)
        .set({ slot })
        .where(and(eq(campusDecor.profileId, profileId), eq(campusDecor.decorId, decorId)));
    },
  };
}

/** Campagne en cours, carnet et accès au Campus. */
function runsRepo(db: Executor) {
  return {
    /** Campagne en cours, verrouillée jusqu'à la fin de la transaction (deux réponses ne se mélangent pas). */
    async runForUpdate(profileId: string): Promise<CampusRunRow | undefined> {
      const [row] = await db.select().from(campusRuns).where(eq(campusRuns.profileId, profileId)).for('update');
      return row;
    },

    async startRun(
      profileId: string,
      run: { targetId: CampusTargetId; level: number; seed: number | null; ph: boolean },
    ): Promise<void> {
      const fresh = { ...run, position: 0, score: 0, errors: 0, missed: false, startedAt: new Date() };
      await db
        .insert(campusRuns)
        .values({ profileId, ...fresh })
        .onConflictDoUpdate({ target: campusRuns.profileId, set: fresh });
    },

    async setRunProgress(
      profileId: string,
      progress: { position: number; score: number; errors: number; missed: boolean },
    ): Promise<void> {
      await db.update(campusRuns).set(progress).where(eq(campusRuns.profileId, profileId));
    },

    async endRun(profileId: string): Promise<void> {
      await db.delete(campusRuns).where(eq(campusRuns.profileId, profileId));
    },

    /** Ajoute une entrée de carnet et ne garde que les plus récentes. */
    async addNotebook(
      profileId: string,
      entry: {
        targetId: CampusTargetId;
        level: number;
        score: number;
        total: number;
        stars: number;
        journal: { decided: string; basedOn: string };
      },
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

/** Accès aux données du Campus (aucune règle : voir campus.service.ts). Tout est rangé par profil. */
export function campusRepo(db: Executor) {
  return { ...buildingsRepo(db), ...runsRepo(db) };
}
