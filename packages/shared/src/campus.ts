import { z } from 'zod';

/**
 * Campus v4 « Mon campus qui grandit » (docs/adr/0066). Cinq bâtiments ; chacun a un arbre de trois étapes : une étape
 * commune, puis deux voies de deux étapes (la voie se choisit à la 2e étape, pour de bon, sauf « Recommencer l'arbre »).
 * Une étape se débloque avec des pièces, puis se construit en réussissant un chantier de trois questions. Prix, choix,
 * remboursements, étoiles et badges sont décidés par le serveur seul ; les bonnes réponses ne quittent jamais le serveur.
 */

export const CAMPUS_BUILDING_IDS = ['nature', 'energie', 'robots', 'maths', 'langues'] as const;
export const CampusBuildingIdSchema = z.enum(CAMPUS_BUILDING_IDS);
export type CampusBuildingId = z.infer<typeof CampusBuildingIdSchema>;

export const CAMPUS_LANE_IDS = ['a', 'b'] as const;
export const CampusLaneIdSchema = z.enum(CAMPUS_LANE_IDS);
export type CampusLaneId = z.infer<typeof CampusLaneIdSchema>;

/** Prix des étapes 1, 2 et 3 (la toute première étape du joueur est offerte). */
export const CAMPUS_STEP_PRICES = [30, 80, 150] as const;
/** Questions d'un chantier (une brique par bonne réponse). */
export const CAMPUS_QUESTIONS = 3;
export const CAMPUS_STARS_MAX = 45;
export const CAMPUS_VARIANTS = 10;

const Stars = z.number().int().min(0).max(3);
const StepSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export type CampusStep = z.infer<typeof StepSchema>;

export const CampusUnlockSchema = z.object({
  building: CampusBuildingIdSchema,
  step: StepSchema,
  /** Obligatoire à l'étape 2 (le choix de la voie) ; à l'étape 3, la voie déjà choisie. */
  lane: CampusLaneIdSchema.optional(),
});
export type CampusUnlock = z.infer<typeof CampusUnlockSchema>;

export const CampusReplaySchema = z.object({ building: CampusBuildingIdSchema, step: StepSchema });
export type CampusReplay = z.infer<typeof CampusReplaySchema>;

export const CampusBuildingRefSchema = z.object({ building: CampusBuildingIdSchema });
export type CampusBuildingRef = z.infer<typeof CampusBuildingRefSchema>;

export const CampusAnswerSchema = z.object({
  building: CampusBuildingIdSchema,
  /** Rang de la question (briques déjà posées), pour qu'une réponse en double ne compte pas deux fois. */
  position: z
    .number()
    .int()
    .min(0)
    .max(CAMPUS_QUESTIONS - 1),
  choice: z.enum(['a', 'b', 'c']),
});
export type CampusAnswer = z.infer<typeof CampusAnswerSchema>;

export const CampusNodeStateSchema = z.enum(['done', 'avail', 'choice', 'build', 'lock', 'closed']);
export type CampusNodeState = z.infer<typeof CampusNodeStateSchema>;

/** Un nœud de l'arbre (une étape d'une voie, ou l'étape commune). */
export const CampusNodeSchema = z.object({
  step: StepSchema,
  lane: CampusLaneIdSchema.nullable(),
  name: z.string(),
  description: z.string(),
  /** Pictogramme de l'étape (décoratif). */
  icon: z.string(),
  /**
   * `done` construit · `avail` disponible · `choice` à choisir (étape 2, aucune voie choisie) · `build` en chantier ·
   * `lock` verrouillé · `closed` voie fermée.
   */
  state: CampusNodeStateSchema,
  /** Prix demandé pour cette étape (0 : offerte). */
  price: z.number().int().nonnegative(),
  stars: Stars,
  /** Le solde permet de la débloquer maintenant. */
  canAct: z.boolean(),
});
export type CampusNode = z.infer<typeof CampusNodeSchema>;

export const CampusLaneSchema = z.object({
  id: CampusLaneIdSchema,
  label: z.string(),
  icon: z.string(),
  color: z.string(),
  roof: z.enum(['dome', 'peak']),
  /** Ce qu'on apprend dans cette voie (carte « Si tu choisis… »). */
  learn: z.string(),
  badge: z.string(),
  /** `none` : pas encore de choix possible ; `choice` : à choisir ; `mine` : la voie choisie ; `closed` : fermée. */
  status: z.enum(['none', 'choice', 'mine', 'closed']),
  /** Le badge de cette voie est déjà dans la collection. */
  obtained: z.boolean(),
  nodes: z.tuple([CampusNodeSchema, CampusNodeSchema]),
});
export type CampusLane = z.infer<typeof CampusLaneSchema>;

export const CampusSiteInfoSchema = z.object({
  step: StepSchema,
  lane: CampusLaneIdSchema.nullable(),
  replay: z.boolean(),
});

export const CampusBuildingSchema = z.object({
  id: CampusBuildingIdSchema,
  theme: z.string(),
  name: z.string(),
  short: z.string(),
  color: z.string(),
  /** Étapes construites (0 à 3). */
  level: z.number().int().min(0).max(3),
  lane: CampusLaneIdSchema.nullable(),
  stars: z.tuple([Stars, Stars, Stars]),
  /** Pièces rendues si l'élève recommence l'arbre ; `null` tant qu'aucune voie n'est choisie. */
  refund: z.number().int().nonnegative().nullable(),
  /** Les trois étapes de la voie ont trois étoiles. */
  golden: z.boolean(),
  site: CampusSiteInfoSchema.nullable(),
  root: CampusNodeSchema,
  lanes: z.tuple([CampusLaneSchema, CampusLaneSchema]),
});
export type CampusBuilding = z.infer<typeof CampusBuildingSchema>;

export const CampusVariantSchema = z.object({
  id: z.string(),
  building: CampusBuildingIdSchema,
  lane: CampusLaneIdSchema,
  buildingName: z.string(),
  short: z.string(),
  label: z.string(),
  /** Nom du bâtiment final de la voie. */
  name: z.string(),
  icon: z.string(),
  badge: z.string(),
  /** Meilleur total d'étoiles (0 à 9) ; `null` : à découvrir. */
  best: z.number().int().min(0).max(9).nullable(),
});
export type CampusVariant = z.infer<typeof CampusVariantSchema>;

export const CampusStateSchema = z.object({
  /** Le Campus s'ouvre après la première partie terminée du profil. */
  available: z.boolean(),
  coins: z.number().int().nonnegative(),
  stars: z.number().int().nonnegative(),
  starsMax: z.number().int().positive(),
  collected: z.number().int().nonnegative(),
  collectionMax: z.number().int().positive(),
  /** Une étape peut être débloquée avec le solde actuel (pastille d'information de l'accueil). */
  affordable: z.boolean(),
  buildings: z.array(CampusBuildingSchema).length(CAMPUS_BUILDING_IDS.length),
  collection: z.array(CampusVariantSchema).length(CAMPUS_VARIANTS),
});
export type CampusState = z.infer<typeof CampusStateSchema>;

/** Une question de chantier, sans sa bonne réponse. */
export const CampusQuestionSchema = z.object({
  prompt: z.string(),
  choices: z.array(z.object({ id: z.enum(['a', 'b', 'c']), label: z.string() })).length(3),
});
export type CampusQuestion = z.infer<typeof CampusQuestionSchema>;

/** Le chantier en cours d'un bâtiment (repris tel quel si l'élève revient). */
export const CampusSiteSchema = z.object({
  building: CampusBuildingIdSchema,
  step: StepSchema,
  lane: CampusLaneIdSchema.nullable(),
  replay: z.boolean(),
  /** Briques posées (0 à 2). */
  position: z
    .number()
    .int()
    .min(0)
    .max(CAMPUS_QUESTIONS - 1),
  errors: z.number().int().nonnegative(),
  question: CampusQuestionSchema,
});
export type CampusSite = z.infer<typeof CampusSiteSchema>;

export const CampusSiteOpenedSchema = z.object({ state: CampusStateSchema, site: CampusSiteSchema });
export type CampusSiteOpened = z.infer<typeof CampusSiteOpenedSchema>;

export const CampusAnswerResultSchema = z.object({
  correct: z.boolean(),
  /** Explication de la réponse (bonne ou mauvaise) : l'élève la lit avant de continuer ou de réessayer. */
  explanation: z.string(),
  /** Briques posées après cette réponse. */
  position: z.number().int().min(0).max(CAMPUS_QUESTIONS),
  /** Question suivante (bonne réponse, chantier non terminé) ; `null` après une erreur (même question) ou à la fin. */
  next: CampusQuestionSchema.nullable(),
  done: z
    .object({
      step: StepSchema,
      lane: CampusLaneIdSchema.nullable(),
      replay: z.boolean(),
      stars: z.number().int().min(1).max(3),
      errors: z.number().int().nonnegative(),
      /** Nom du badge gagné pour la première fois, sinon `null`. */
      badge: z.string().nullable(),
    })
    .nullable(),
});
export type CampusAnswerResult = z.infer<typeof CampusAnswerResultSchema>;
