import { and, eq, gt, isNotNull, sql } from 'drizzle-orm';
import { CAMPUS_BUILDING_IDS, type CampusBuildingId } from '@epicademie/shared';
import { EMPTY_BUILDING, type BuildingData, type CampusData, type SiteData } from '@epicademie/content';
import type { Executor } from '../../db/client.ts';
import { campusBuildings, campusCollection, campusSites, duelDailyRewards, sessions } from '../../db/schema.ts';

const stars3 = (stars: readonly number[]): BuildingData['stars'] => [stars[0] ?? 0, stars[1] ?? 0, stars[2] ?? 0];

/** Accès aux données du Campus (aucune règle : voir `@epicademie/content` et campus.service.ts). Tout est rangé par profil. */
export function campusRepo(db: Executor) {
  return {
    /** Bâtiments, chantiers et collection d'un profil, au format des règles pures. */
    async load(profileId: string): Promise<CampusData> {
      const buildings = Object.fromEntries(CAMPUS_BUILDING_IDS.map((id) => [id, EMPTY_BUILDING])) as Record<
        CampusBuildingId,
        BuildingData
      >;
      for (const row of await db.select().from(campusBuildings).where(eq(campusBuildings.profileId, profileId)))
        buildings[row.building] = {
          level: Math.min(Math.max(row.level, 0), 3) as BuildingData['level'],
          lane: row.lane,
          stars: stars3(row.stars),
          lanePaid: row.lanePaid,
        };
      const sites: Partial<Record<CampusBuildingId, SiteData>> = {};
      for (const row of await db.select().from(campusSites).where(eq(campusSites.profileId, profileId)))
        sites[row.building] = {
          step: row.step as SiteData['step'],
          lane: row.lane,
          replay: row.replay,
          seed: row.seed,
          position: row.position,
          errors: row.errors,
          paid: row.paid,
        };
      const collection: Record<string, number> = {};
      for (const row of await db.select().from(campusCollection).where(eq(campusCollection.profileId, profileId)))
        collection[row.variantId] = row.bestStars;
      return { buildings, sites, collection };
    },

    async saveBuilding(profileId: string, building: CampusBuildingId, data: BuildingData): Promise<void> {
      const values = { level: data.level, lane: data.lane, stars: [...data.stars], lanePaid: data.lanePaid };
      await db
        .insert(campusBuildings)
        .values({ profileId, building, ...values })
        .onConflictDoUpdate({ target: [campusBuildings.profileId, campusBuildings.building], set: values });
    },

    /** Enregistre le chantier d'un bâtiment, ou le supprime (`undefined`). */
    async saveSite(profileId: string, building: CampusBuildingId, site: SiteData | undefined): Promise<void> {
      if (!site) {
        await db
          .delete(campusSites)
          .where(and(eq(campusSites.profileId, profileId), eq(campusSites.building, building)));
        return;
      }
      const values = {
        step: site.step,
        lane: site.lane,
        replay: site.replay,
        seed: site.seed,
        position: site.position,
        errors: site.errors,
        paid: site.paid,
        startedAt: new Date(),
      };
      await db
        .insert(campusSites)
        .values({ profileId, building, ...values })
        .onConflictDoUpdate({ target: [campusSites.profileId, campusSites.building], set: values });
    },

    async saveVariant(profileId: string, variantId: string, bestStars: number): Promise<void> {
      await db
        .insert(campusCollection)
        .values({ profileId, variantId, bestStars })
        .onConflictDoUpdate({
          target: [campusCollection.profileId, campusCollection.variantId],
          set: { bestStars: sql`greatest(${campusCollection.bestStars}, ${bestStars})`, at: new Date() },
        });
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
