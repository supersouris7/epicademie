import { asc, eq, gte, and, inArray, isNotNull, sql } from 'drizzle-orm';
import { highestTier } from '@epicademie/engine';
import {
  defaultHero,
  type BossMedal,
  type HeroId,
  type ItemId,
  type Profile,
  type ProfileCreate,
  type ProfileUpdate,
  type TitleChoice,
} from '@epicademie/shared';
import type { Executor } from '../../db/client.ts';
import { classRewards, inventory, masteryRewards, ownedHeroes, profiles, type ProfileRow } from '../../db/schema.ts';

/** Accès aux données des profils (aucune règle métier ici : voir profiles.service.ts). */

export const toProfile = (row: ProfileRow): Profile => ({
  id: row.id,
  name: row.name,
  avatar: row.avatar,
  gender: row.gender,
  birthDate: row.birthDate,
  hero: row.hero,
  heroChosen: row.heroChosen,
  grade: row.grade,
  xp: row.xp,
  coins: row.coins,
  diamonds: row.diamonds,
  soundOn: row.soundOn,
  musicOn: row.musicOn,
  duelSubjects: row.duelSubjects ?? null,
  duelGames: row.duelGames,
  duelWins: row.duelWins,
  titleChoice: row.titleChoice ?? null,
  createdAt: row.createdAt.toISOString(),
});

/** Gains à créditer à un profil (valeurs ≥ 0). */
export interface Rewards {
  readonly xp?: number;
  readonly coins?: number;
  readonly diamonds?: number;
}

export function profilesRepo(db: Executor) {
  return {
    /** Acad-Héros possédés (héros de départ, puis trouvés dans les coffres). */
    async heroes(profileId: string): Promise<HeroId[]> {
      const rows = await db
        .select({ hero: ownedHeroes.hero })
        .from(ownedHeroes)
        .where(eq(ownedHeroes.profileId, profileId))
        .orderBy(asc(ownedHeroes.obtainedAt), asc(ownedHeroes.hero));
      return rows.map((r) => r.hero);
    },

    /** Ajoute un héros à la collection (sans effet s'il y est déjà). */
    async addHero(profileId: string, hero: HeroId, source: 'depart' | 'coffre'): Promise<void> {
      await db.insert(ownedHeroes).values({ profileId, hero, source }).onConflictDoNothing();
    },

    /** Objet du kit de départ, à la création du profil (l'inventaire est encore vide). */
    async addStarterItem(profileId: string, item: ItemId, count: number): Promise<void> {
      await db.insert(inventory).values({ profileId, item, count });
    },

    /** Profils d'une famille, du plus ancien au plus récent. */
    async list(familyId: string): Promise<Profile[]> {
      const rows = await db
        .select()
        .from(profiles)
        .where(eq(profiles.familyId, familyId))
        .orderBy(asc(profiles.createdAt), asc(profiles.id));
      return rows.map(toProfile);
    },

    /** Palier du meilleur titre de classe récupéré de chaque profil qui en a un (contour de son avatar). */
    async classTiers(ids: readonly string[]): Promise<Map<string, BossMedal>> {
      if (ids.length === 0) return new Map();
      const rows = await db
        .select({ profileId: classRewards.profileId, tier: classRewards.tier })
        .from(classRewards)
        .where(and(inArray(classRewards.profileId, [...ids]), isNotNull(classRewards.titleAt)));
      const tiers = new Map<string, BossMedal>();
      for (const { profileId, tier } of rows) {
        tiers.set(profileId, highestTier([tier, tiers.get(profileId) ?? null]) ?? tier);
      }
      return tiers;
    },

    async find(id: string): Promise<ProfileRow | undefined> {
      const [row] = await db.select().from(profiles).where(eq(profiles.id, id));
      return row;
    },

    /** Lit le profil en le verrouillant jusqu'à la fin de la transaction (gains, achats). */
    async findForUpdate(id: string): Promise<ProfileRow | undefined> {
      const [row] = await db.select().from(profiles).where(eq(profiles.id, id)).for('update');
      return row;
    },

    async exists(id: string): Promise<boolean> {
      const [row] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.id, id));
      return row !== undefined;
    },

    async insert(
      input: Omit<ProfileCreate, 'gender' | 'birthDate'> &
        Partial<Pick<ProfileCreate, 'gender' | 'birthDate'>> & { readonly diamonds: number; readonly familyId: string },
    ): Promise<ProfileRow> {
      const [row] = await db
        .insert(profiles)
        .values({ ...input, hero: input.hero ?? defaultHero(input.gender) })
        .returning();
      if (!row) throw new Error('insertion de profil sans retour');
      return row;
    },

    async update(
      id: string,
      patch: ProfileUpdate & { readonly heroChosen?: boolean },
    ): Promise<ProfileRow | undefined> {
      const [row] = await db.update(profiles).set(patch).where(eq(profiles.id, id)).returning();
      return row;
    },

    /** Enregistre les titres portés (ceinture + insigne) ; la règle métier est dans le service. */
    async setTitleChoice(id: string, choice: TitleChoice): Promise<ProfileRow | undefined> {
      const [row] = await db.update(profiles).set({ titleChoice: choice }).where(eq(profiles.id, id)).returning();
      return row;
    },

    /**
     * Titres gagnés et récupérés d'un profil, prêts à être portés : clés « classe:palier » pour
     * les titres de classe et « matière:classe:palier » pour les titres de matière.
     */
    async wonTitles(
      id: string,
    ): Promise<{ readonly classes: ReadonlySet<string>; readonly subjects: ReadonlySet<string> }> {
      const classRows = await db
        .select({ grade: classRewards.grade, tier: classRewards.tier })
        .from(classRewards)
        .where(and(eq(classRewards.profileId, id), isNotNull(classRewards.titleAt)));
      const subjectRows = await db
        .select({ target: masteryRewards.target, tier: masteryRewards.tier })
        .from(masteryRewards)
        .where(
          and(eq(masteryRewards.profileId, id), eq(masteryRewards.kind, 'matiere'), isNotNull(masteryRewards.titleAt)),
        );
      return {
        classes: new Set(classRows.map((r) => `${r.grade}:${r.tier}`)),
        subjects: new Set(subjectRows.map((r) => `${r.target}:${r.tier}`)),
      };
    },

    async remove(id: string): Promise<boolean> {
      const removed = await db.delete(profiles).where(eq(profiles.id, id)).returning({ id: profiles.id });
      return removed.length > 0;
    },

    /** Crédite XP, pièces et diamant de façon atomique (pas de lecture-écriture concurrente). */
    async credit(id: string, r: Rewards): Promise<ProfileRow | undefined> {
      const [row] = await db
        .update(profiles)
        .set({
          xp: sql`${profiles.xp} + ${r.xp ?? 0}`,
          coins: sql`${profiles.coins} + ${r.coins ?? 0}`,
          diamonds: sql`${profiles.diamonds} + ${r.diamonds ?? 0}`,
        })
        .where(eq(profiles.id, id))
        .returning();
      return row;
    },

    /** Compte un duel joué, et une victoire pour le gagnant (compteurs de la fiche du profil). */
    async recordDuel(id: string, won: boolean): Promise<void> {
      await db
        .update(profiles)
        .set({
          duelGames: sql`${profiles.duelGames} + 1`,
          duelWins: sql`${profiles.duelWins} + ${won ? 1 : 0}`,
        })
        .where(eq(profiles.id, id));
    },

    /** Débite des diamants si le solde suffit (sinon `undefined`). */
    async spendDiamonds(id: string, diamonds: number): Promise<ProfileRow | undefined> {
      const [row] = await db
        .update(profiles)
        .set({ diamonds: sql`${profiles.diamonds} - ${diamonds}` })
        .where(and(eq(profiles.id, id), gte(profiles.diamonds, diamonds)))
        .returning();
      return row;
    },

    /** Débite des pièces si le solde suffit (sinon `undefined`), et crédite des diamant. */
    async spend(id: string, coins: number, diamondsGained = 0): Promise<ProfileRow | undefined> {
      const [row] = await db
        .update(profiles)
        .set({ coins: sql`${profiles.coins} - ${coins}`, diamonds: sql`${profiles.diamonds} + ${diamondsGained}` })
        .where(and(eq(profiles.id, id), gte(profiles.coins, coins)))
        .returning();
      return row;
    },
  };
}
