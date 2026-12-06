import { eq, inArray, or } from 'drizzle-orm';
import type { Executor } from '../../db/client.ts';
import {
  accounts,
  attempts,
  bossRecords,
  campusDecor,
  campusEquipment,
  campusNotebook,
  campusProfile,
  campusRuns,
  campusUnlocks,
  chapterRewards,
  classRewards,
  dailyQuests,
  defiRecords,
  masteryRewards,
  medalRewards,
  duelDailyRewards,
  evaluationCompetences,
  evaluations,
  families,
  fireChests,
  fireSteps,
  friendships,
  inventory,
  ownedHeroes,
  profiles,
  questionReports,
  sessions,
  skillStates,
  streakChests,
  studiedChapters,
  subscriptions,
} from '../../db/schema.ts';

/** Export et effacement des données d'une famille (droit d'accès, de portabilité et d'effacement). */
export function erasureRepo(db: Executor) {
  const rows = (list: object[]) => list as Record<string, unknown>[];
  return {
    /** Toutes les données de la famille, sans empreintes de mot de passe, de PIN ni de jetons. */
    async collect(familyId: string) {
      const account = await db
        .select({ id: accounts.id, email: accounts.email, role: accounts.role, createdAt: accounts.createdAt })
        .from(accounts)
        .where(eq(accounts.familyId, familyId));
      const profileRows = await db.select().from(profiles).where(eq(profiles.familyId, familyId));
      const ids = profileRows.map((p) => p.id);
      const none = ids.length === 0;
      const byProfile = async <T extends object>(read: (ids: string[]) => Promise<T[]>) =>
        rows(none ? [] : await read(ids));
      const evals = await byProfile((i) => db.select().from(evaluations).where(inArray(evaluations.profileId, i)));
      const evalIds = evals.map((e) => e.id as string);
      return {
        account,
        profiles: profileRows,
        progression: {
          skillStates: await byProfile((i) => db.select().from(skillStates).where(inArray(skillStates.profileId, i))),
          sessions: await byProfile((i) => db.select().from(sessions).where(inArray(sessions.profileId, i))),
          attempts: await byProfile((i) => db.select().from(attempts).where(inArray(attempts.profileId, i))),
          inventory: await byProfile((i) => db.select().from(inventory).where(inArray(inventory.profileId, i))),
          ownedHeroes: await byProfile((i) => db.select().from(ownedHeroes).where(inArray(ownedHeroes.profileId, i))),
          bossRecords: await byProfile((i) => db.select().from(bossRecords).where(inArray(bossRecords.profileId, i))),
          chapterRewards: await byProfile((i) =>
            db.select().from(chapterRewards).where(inArray(chapterRewards.profileId, i)),
          ),
          defiRecords: await byProfile((i) => db.select().from(defiRecords).where(inArray(defiRecords.profileId, i))),
          medalRewards: await byProfile((i) =>
            db.select().from(medalRewards).where(inArray(medalRewards.profileId, i)),
          ),
          masteryRewards: await byProfile((i) =>
            db.select().from(masteryRewards).where(inArray(masteryRewards.profileId, i)),
          ),
          classRewards: await byProfile((i) =>
            db.select().from(classRewards).where(inArray(classRewards.profileId, i)),
          ),
          dailyQuests: await byProfile((i) => db.select().from(dailyQuests).where(inArray(dailyQuests.profileId, i))),
          fireChests: await byProfile((i) => db.select().from(fireChests).where(inArray(fireChests.profileId, i))),
          fireSteps: await byProfile((i) => db.select().from(fireSteps).where(inArray(fireSteps.profileId, i))),
          streakChests: await byProfile((i) =>
            db.select().from(streakChests).where(inArray(streakChests.profileId, i)),
          ),
          duelDailyRewards: await byProfile((i) =>
            db.select().from(duelDailyRewards).where(inArray(duelDailyRewards.profileId, i)),
          ),
          studiedChapters: await byProfile((i) =>
            db.select().from(studiedChapters).where(inArray(studiedChapters.profileId, i)),
          ),
          campusEquipment: await byProfile((i) =>
            db.select().from(campusEquipment).where(inArray(campusEquipment.profileId, i)),
          ),
          campusNotebook: await byProfile((i) =>
            db.select().from(campusNotebook).where(inArray(campusNotebook.profileId, i)),
          ),
          campusRuns: await byProfile((i) => db.select().from(campusRuns).where(inArray(campusRuns.profileId, i))),
          campusUnlocks: await byProfile((i) =>
            db.select().from(campusUnlocks).where(inArray(campusUnlocks.profileId, i)),
          ),
          campusDecor: await byProfile((i) => db.select().from(campusDecor).where(inArray(campusDecor.profileId, i))),
          campusProfile: await byProfile((i) =>
            db.select().from(campusProfile).where(inArray(campusProfile.profileId, i)),
          ),
          evaluations: evals,
          evaluationCompetences:
            evalIds.length === 0
              ? []
              : rows(
                  await db
                    .select()
                    .from(evaluationCompetences)
                    .where(inArray(evaluationCompetences.evaluationId, evalIds)),
                ),
          friendships: await byProfile((i) =>
            db
              .select()
              .from(friendships)
              .where(or(inArray(friendships.profileA, i), inArray(friendships.profileB, i))),
          ),
          questionReports: rows(await db.select().from(questionReports).where(eq(questionReports.familyId, familyId))),
        },
        subscriptions: rows(await db.select().from(subscriptions).where(eq(subscriptions.familyId, familyId))),
      };
    },

    /**
     * Efface la famille. Les signalements (liés par « set null ») sont supprimés explicitement ;
     * tout le reste suit par les suppressions en cascade des clés étrangères.
     */
    async erase(familyId: string): Promise<void> {
      await db.delete(questionReports).where(eq(questionReports.familyId, familyId));
      await db.delete(families).where(eq(families.id, familyId));
    },
  };
}
