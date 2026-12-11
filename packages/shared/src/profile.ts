import { z } from 'zod';
import { GRADES } from './grades.ts';
import { SUBJECT_IDS } from './subjects.ts';

/**
 * Avatar de profil : un des 25 portraits dessinés (planche fournie le 21/11/2026), numérotés
 * « 01 » à « 25 ». Les anciens avatars générés (bibliothèque DiceBear) sont retirés (migration 0013).
 */
export const AVATAR_IDS = Array.from({ length: 25 }, (_, i) => String(i + 1).padStart(2, '0'));
export const AVATAR_STYLES = ['portrait'] as const;
export type AvatarStyle = (typeof AVATAR_STYLES)[number];

export const AvatarConfigSchema = z.object({
  style: z.enum(AVATAR_STYLES),
  seed: z.string().refine((s) => AVATAR_IDS.includes(s), 'Avatar inconnu'),
});
export type AvatarConfig = z.infer<typeof AvatarConfigSchema>;

/** Héros jouables (illustrations : apps/web/public/assets/characters). Le héros se change à tout moment. */
export const HEROES = ['alex', 'lina', 'pixel'] as const;
export type HeroId = (typeof HEROES)[number];
/** Héros jouables aujourd'hui (illustrations livrées) ; les autres sont « À venir ». */
export const AVAILABLE_HEROES: readonly HeroId[] = ['alex', 'lina', 'pixel'];
/** Héros débloqués dès la création du profil (les suivants viendront des coffres). */
export const STARTING_HEROES: readonly HeroId[] = ['alex', 'lina', 'pixel'];
/** Héros proposé par défaut : Lina pour une fille, Alex sinon. */
export const defaultHero = (gender: Gender | null | undefined): HeroId => (gender === 'fille' ? 'lina' : 'alex');
const PlayableHeroSchema = z.enum(HEROES).refine((h) => AVAILABLE_HEROES.includes(h), 'Ce héros arrive bientôt');
/** Nom du chat ninja (confirmé par le client le 06/12/2026) : une seule constante. */
const PIXEL_NAME = 'Pixel';
export const HERO_NAMES: Record<HeroId, string> = {
  alex: 'Alex',
  lina: 'Lina',
  pixel: PIXEL_NAME,
};

export const ProfileNameSchema = z.string().trim().min(1, 'Le prénom est obligatoire').max(20, '20 caractères maximum');

export const GENDERS = ['fille', 'garcon'] as const;
export type Gender = (typeof GENDERS)[number];

/** Date de naissance AAAA-MM-JJ plausible (de 3 à 100 ans). */
export const BirthDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide')
  .refine((d) => {
    const y = Number(d.slice(0, 4));
    const now = new Date().getFullYear();
    return !Number.isNaN(Date.parse(d)) && y >= now - 100 && y <= now - 3;
  }, 'Date de naissance invalide');

/** Paliers d'un titre de classe (mêmes que `BOSS_MEDALS`, non importé : dépendance circulaire). */
export const ClassTierSchema = z.enum(['bronze', 'argent', 'or', 'diamant']);

/**
 * Titre porté : la ceinture (titre de classe) et l'insigne de matière affichés dans l'en-tête de
 * « Mes progrès » (docs/adr/0070). `belt` nul : ceinture de base (aucun titre de classe) ;
 * `insignia` nul : emplacement rond de la ceinture vide. Le serveur n'enregistre que des titres
 * gagnés par le profil.
 */
export const TitleBeltSchema = z
  .object({
    /** Classe du titre de classe porté. */
    grade: z.enum(GRADES),
    tier: ClassTierSchema,
  })
  .nullable();
export const TitleInsigniaSchema = z
  .object({
    /** Matière d'une classe (`subjectTarget(matière, classe)`, ex. « maths:5e »). */
    target: z.string().min(1).max(80),
    tier: ClassTierSchema,
  })
  .nullable();
export const TitleChoiceSchema = z.object({
  belt: TitleBeltSchema,
  insignia: TitleInsigniaSchema,
});
export type TitleChoice = z.infer<typeof TitleChoiceSchema>;

export const ProfileSchema = z.object({
  id: z.string(),
  name: ProfileNameSchema,
  avatar: AvatarConfigSchema,
  gender: z.enum(GENDERS).nullable(),
  birthDate: z.string().nullable(),
  hero: z.enum(HEROES),
  /** Faux tant que le joueur n'a jamais choisi son héros. */
  heroChosen: z.boolean(),
  /** Classe (null pour les profils créés avant le choix de la classe). */
  grade: z.enum(GRADES).nullable(),
  xp: z.number().int().nonnegative(),
  coins: z.number().int().nonnegative(),
  diamonds: z.number().int().nonnegative(),
  soundOn: z.boolean(),
  musicOn: z.boolean(),
  /** Matières cochées pour le Duel ; null : toutes les matières entraînées. */
  duelSubjects: z.array(z.enum(SUBJECT_IDS)).nullable().optional(),
  /** Duels (arène) joués / gagnés : historique affiché sur la fiche du profil, sans classement public. */
  duelGames: z.number().int().nonnegative().optional(),
  duelWins: z.number().int().nonnegative().optional(),
  createdAt: z.string(),
  /** Palier du meilleur titre de classe gagné (contour de l'avatar) ; absent sans titre. */
  classTier: ClassTierSchema.optional(),
  /** Titres portés (ceinture + insigne), choisis par l'enfant ; null : ceinture de base, sans insigne. */
  titleChoice: TitleChoiceSchema.nullish(),
});
export type Profile = z.infer<typeof ProfileSchema>;

export const ProfileCreateSchema = z.object({
  name: ProfileNameSchema,
  avatar: AvatarConfigSchema,
  gender: z.enum(GENDERS),
  birthDate: BirthDateSchema,
  grade: z.enum(GRADES),
  hero: PlayableHeroSchema.optional(),
});
export type ProfileCreate = z.infer<typeof ProfileCreateSchema>;

export const ProfileUpdateSchema = z
  .object({
    name: ProfileNameSchema,
    avatar: AvatarConfigSchema,
    gender: z.enum(GENDERS),
    birthDate: BirthDateSchema,
    grade: z.enum(GRADES),
    hero: PlayableHeroSchema,
    soundOn: z.boolean(),
    musicOn: z.boolean(),
    duelSubjects: z.array(z.enum(SUBJECT_IDS)).max(SUBJECT_IDS.length).nullable(),
  })
  .partial();
export type ProfileUpdate = z.infer<typeof ProfileUpdateSchema>;

/** Âge en années révolues à une date donnée (AAAA-MM-JJ). */
export function ageOn(birthDate: string, today: string): number {
  const [by, bm, bd] = birthDate.split('-').map(Number) as [number, number, number];
  const [ty, tm, td] = today.split('-').map(Number) as [number, number, number];
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
}

/** Accord selon le genre du profil (masculin par défaut si non renseigné). */
export const accord = (gender: Gender | null | undefined, masculin: string, feminin: string) =>
  gender === 'fille' ? feminin : masculin;
