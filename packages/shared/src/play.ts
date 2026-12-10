import { z } from 'zod';
import { ChestSchema } from './items.ts';
import { MasteryRewardSchema } from './mastery.ts';
import { MODE_IDS } from './modes.ts';
import { SUBJECT_IDS, SubjectInputSchema } from './subjects.ts';

/** Contrats de l'entraînement (parties hors boss) : création, réponses, bilan, progression. */

/** Niveaux de difficulté : 1 à 3 (notions existantes), jusqu'à 5 pour les nouvelles (docs/adr/0034). */
export const LevelSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]);
export type Level = z.infer<typeof LevelSchema>;

/** Identifiant de notion ou de chapitre du contenu (`maths-5e-fractions`…). */
export const ContentIdSchema = z.string().min(1).max(80);

export const ResponseSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('number'), text: z.string().max(40) }),
  z.object({ kind: z.literal('fraction'), num: z.string().max(20), den: z.string().max(20) }),
  z.object({ kind: z.literal('choice'), index: z.number().int().min(0).max(20) }),
  z.object({ kind: z.literal('point'), x: z.number().int().min(-50).max(50), y: z.number().int().min(-50).max(50) }),
  /** Zone touchée sur une carte (identifiant de zone, ex. `53`, `fra`, `atlantique`). */
  z.object({ kind: z.literal('zone'), zone: z.string().regex(/^[a-z0-9-]{1,30}$/i) }),
  z.object({ kind: z.literal('text'), text: z.string().max(80) }),
  /** Ordre : indices des éléments dans l'ordre choisi (6 éléments au plus). */
  z.object({ kind: z.literal('order'), order: z.array(z.number().int().min(0).max(11)).min(2).max(12).readonly() }),
  /** Association : indice de la colonne de droite choisi pour chaque élément de gauche. */
  z.object({ kind: z.literal('match'), pairs: z.array(z.number().int().min(0).max(11)).min(2).max(12).readonly() }),
  /** Texte à trous : une saisie par trou. */
  z.object({ kind: z.literal('cloze'), answers: z.array(z.string().max(80)).min(1).max(12).readonly() }),
  /** « Je ne sais pas » : compte comme une erreur. */
  z.object({ kind: z.literal('unknown') }),
]);

/** Borne d'un score de défi (record repris de l'appareil). */
export const MAX_DEFI_POINTS = 1_000_000;

/** « Chapitre » des anciennes séries de révision (historique) : notions de plusieurs chapitres, voire matières. */
export const REVIEW_CHAPTER = 'revisions';

export const SessionCreateSchema = z.object({
  profileId: z.uuid(),
  mode: z.enum(MODE_IDS),
  subject: SubjectInputSchema,
  chapterId: ContentIdSchema,
  /** null = tout le chapitre. */
  skillId: ContentIdSchema.nullable(),
  /** Épreuve du chapitre, mode retiré (docs/adr/0050) : `true` est refusé. Gardé pour la v1. */
  epreuve: z.boolean().optional(),
  /**
   * Défis : record resté sur l'appareil, point de départ du record tenu par le serveur (il ne
   * peut que le relever).
   */
  localBest: z.number().int().nonnegative().max(MAX_DEFI_POINTS).optional(),
});
export type SessionCreate = z.infer<typeof SessionCreateSchema>;

export const SessionCreatedSchema = z.object({
  id: z.uuid(),
  /** Indices restants pour la série (quota de 3, tenu par le serveur ; ADR 0070). */
  hints: z.number().int().nonnegative(),
});
export type SessionCreated = z.infer<typeof SessionCreatedSchema>;

export const AnswerSubmitSchema = z.object({
  skillId: ContentIdSchema,
  level: LevelSchema,
  seed: z.number().int().nonnegative(),
  variant: z.boolean(),
  response: ResponseSchema,
  /** Temps de réponse : bonus de vitesse et rythme conseillé (aucun autre usage). */
  durationMs: z.number().int().nonnegative().max(3_600_000),
  /**
   * 1 : première réponse (compte pour le score et la progression) ; 2 : second essai après
   * l'erreur (Entraînement seul, enregistré comme « réussite avec aide » ; refusé ailleurs, 409).
   */
  attempt: z.union([z.literal(1), z.literal(2)]).default(1),
});
export type AnswerSubmit = z.infer<typeof AnswerSubmitSchema>;

/** Indice demandé avant de répondre à cette question (compté par le serveur, jamais cru sur parole). */
export const HintRequestSchema = z.object({
  skillId: ContentIdSchema,
  level: LevelSchema,
  seed: z.number().int().nonnegative(),
  /**
   * 1 : l'indice (seul rang possible à l'Entraînement : 1 par question, 3 par série). Redemander
   * un rang déjà pris ne consomme rien (double appui, réseau qui renvoie).
   */
  rank: z.union([z.literal(1), z.literal(2)]).default(1),
});
export type HintRequest = z.infer<typeof HintRequestSchema>;

/** `remaining` : indices restants pour la série (quota) ; `level` : indices pris pour la question. */
export const HintResultSchema = z.object({
  remaining: z.number().int().nonnegative(),
  level: z.number().int().min(1).max(2),
});
export type HintResult = z.infer<typeof HintResultSchema>;

export const ConfusedSchema = z.object({ skillId: ContentIdSchema });

/** « Je me sens capable ? » en fin de séance (3 smileys) : 1 pas encore, 2 un peu, 3 oui. Rien d'autre n'est demandé. */
export const FeelingSchema = z.object({ feeling: z.union([z.literal(1), z.literal(2), z.literal(3)]) });
export type Feeling = z.infer<typeof FeelingSchema>['feeling'];

export const AnswerResultSchema = z.object({
  correct: z.boolean(),
  /** Réponse illisible (ex. « 3,,2 ») : ni juste ni fausse, le joueur la corrige. */
  invalid: z.boolean(),
  xp: z.number().int().nonnegative(),
});
export type AnswerResult = z.infer<typeof AnswerResultSchema>;

/** Étape de répétition espacée : 0 nouvelle, 1 à revoir, 2 en cours, 3 acquise. */
export const StageSchema = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]);
/** Jour AAAA-MM-JJ. */
export const DaySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const SkillProgressSchema = z.object({
  skillId: z.string(),
  stage: StageSchema,
  due: DaySchema.nullable(),
  attempts: z.number().int().nonnegative(),
  correct: z.number().int().nonnegative(),
  recent: z.array(z.boolean()).readonly(),
  maintained: z.number().int().nonnegative(),
  /** Meilleure série sur la notion (0 à 6) : fixe la médaille (6 Diamant, 5 Or, 4 Argent, 3 Bronze). */
  best: z.number().int().min(0).max(6),
  /** Plus haut niveau de difficulté (1 à 5) auquel une série a été réussie ; 0 = inconnu. */
  bestLevel: z.number().int().min(0).max(5).optional(),
  /** Jour de dernière pratique (fuseau de la famille) : le moteur espace les répétitions. */
  lastPracticed: DaySchema.nullable(),
});
export type SkillProgress = z.infer<typeof SkillProgressSchema>;

const Tally = z.object({ answered: z.number().int().nonnegative(), correct: z.number().int().nonnegative() });

export const SessionSkillSummarySchema = z.object({
  skillId: z.string(),
  answered: z.number().int().nonnegative(),
  correct: z.number().int().nonnegative(),
  stageBefore: z.number().int(),
  stageAfter: z.number().int(),
  /** Meilleure série avant et après la partie (médaille). */
  bestBefore: z.number().int(),
  bestAfter: z.number().int(),
  due: DaySchema.nullable(),
});
export type SessionSkillSummary = z.infer<typeof SessionSkillSummarySchema>;

/** Résultat d'une Épreuve du chapitre : mode retiré, plus jamais envoyé (gardé pour la v1). */
const EpreuveResultSchema = z.object({
  chapterId: z.string(),
  passed: z.boolean(),
  /** Première validation du chapitre : coffre « chapitre » et trophée gagnés maintenant. */
  rewarded: z.boolean(),
  /** Chapitre déjà validé avant cette épreuve. */
  alreadyValidated: z.boolean(),
  /** Notion à renforcer en priorité (conseil d'entraînement), null si tout est réussi. */
  weakestSkillId: z.string().nullable(),
});

/** Trophée d'une ancienne Épreuve du chapitre réussie. */
export const ChapterTrophySchema = z.object({ chapterId: z.string(), obtainedAt: z.iso.datetime() });
export type ChapterTrophy = z.infer<typeof ChapterTrophySchema>;

/** Record personnel d'un défi (par matière et par classe), tenu par le serveur. */
export const DefiRecordSchema = z.object({
  mode: z.enum(['chrono', 'survie']),
  subject: z.enum(SUBJECT_IDS),
  grade: z.string(),
  points: z.number().int().nonnegative(),
});
export type DefiRecord = z.infer<typeof DefiRecordSchema>;

/** Issue d'un défi : points comptés par le serveur et record personnel. */
export const DefiResultSchema = z.object({
  points: z.number().int().nonnegative(),
  /** Record avant cette partie (0 : aucun). */
  previousBest: z.number().int().nonnegative(),
  record: z.boolean(),
  /**
   * Le coffre complet du jour avait déjà été ouvert sur cette notion : la partie n'a donné que
   * des pièces (décision du 09/12/2026, docs/adr/0019).
   */
  dailyChestDone: z.boolean().optional(),
});
export type DefiResult = z.infer<typeof DefiResultSchema>;

export const SessionSummarySchema = z.object({
  regular: Tally,
  variants: Tally,
  scoreOn20: z.number().min(0).max(20),
  xpGained: z.number().int().nonnegative(),
  coinsGained: z.number().int().nonnegative(),
  perfect: z.boolean(),
  /** « Série autonome » : série terminée sans aucun indice, bonus d'XP inclus (ADR 0070). */
  autonomous: z.boolean().optional(),
  levelBefore: z.number().int().positive(),
  levelAfter: z.number().int().positive(),
  skills: z.array(SessionSkillSummarySchema).readonly(),
  /**
   * Plus beau coffre gagné, ou null : il récompense une progression (palier de chapitre ou de
   * matière, nouveau record de défi).
   */
  chest: ChestSchema.nullable(),
  /** Tous les coffres à ouvrir, le plus beau en dernier (égal à `chest`). */
  chests: z.array(ChestSchema).readonly(),
  /** Paliers de chapitre et de matière à annoncer avec les coffres. */
  rewards: z.array(MasteryRewardSchema).readonly().optional(),
  /** Mode retiré : jamais envoyé. */
  epreuve: EpreuveResultSchema.optional(),
  /** Présent seulement pour un défi (Contre-la-montre, Survie). */
  defi: DefiResultSchema.optional(),
});
export type SessionSummary = z.infer<typeof SessionSummarySchema>;
