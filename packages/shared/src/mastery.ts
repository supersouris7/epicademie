import { z } from 'zod';
import { ChestSchema } from './items.ts';
import type { Grade } from './grades.ts';
import type { SubjectId } from './subjects.ts';

/**
 * Récompenses de maîtrise (docs/adr/0050, 0053) : par chapitre (coffre et coupe), par matière d'une
 * classe (grand coffre, trophée et titre) et par classe (méga coffre et titre), à quatre paliers.
 * Dans l'ordre d'attribution et d'ouverture.
 */
export const MASTERY_KINDS = ['chapitre', 'matiere', 'classe'] as const;
export type MasteryKind = (typeof MASTERY_KINDS)[number];

/** Palier gagné. */
export const MasteryRewardSchema = z.object({
  kind: z.enum(MASTERY_KINDS),
  /** Chapitre : son identifiant. Matière : `subjectTarget(matière, classe)`. Classe : la classe. */
  target: z.string(),
  tier: z.enum(['bronze', 'argent', 'or', 'diamant']),
});
export type MasteryReward = z.infer<typeof MasteryRewardSchema>;

/** Un titre gagné, désigné par sa cible (classe ou matière d'une classe) et son palier. */
export const TitlePickSchema = MasteryRewardSchema.pick({ target: true, tier: true });
export type TitlePick = z.infer<typeof TitlePickSchema>;

/**
 * Titres portés par un profil (docs/adr/0055) : la ceinture est un titre de classe (null : ceinture
 * de base), l'insigne un titre de matière (null : emplacement vide).
 */
export const TitleChoiceSchema = z.object({
  belt: TitlePickSchema.nullable(),
  insignia: TitlePickSchema.nullable(),
});
export type TitleChoice = z.infer<typeof TitleChoiceSchema>;

/** Paliers pas encore montrés au joueur, avec leurs coffres (dans l'ordre d'ouverture). */
export const MasteryClaimSchema = z.object({
  rewards: z.array(MasteryRewardSchema).readonly(),
  chests: z.array(ChestSchema).readonly(),
});
export type MasteryClaim = z.infer<typeof MasteryClaimSchema>;

/** Désigne la matière d'une classe, par exemple `maths:5e`. */
export const subjectTarget = (subject: SubjectId, grade: Grade) => `${subject}:${grade}`;
