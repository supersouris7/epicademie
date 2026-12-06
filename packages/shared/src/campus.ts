import { z } from 'zod';

/**
 * Campus (docs/adr/0063, v2) : l'élève construit et améliore des équipements de recherche avec ses pièces, puis mène de
 * courtes campagnes (questions vrai/faux avec explication) dont le score va dans un carnet. Aucun gain : seul le débit
 * existe. Prix, prérequis et bonnes réponses sont connus du serveur seul.
 */

export const CAMPUS_EQUIPMENT_IDS = ['jardin', 'mare', 'observatoire', 'serre'] as const;
export const CampusEquipmentIdSchema = z.enum(CAMPUS_EQUIPMENT_IDS);
export type CampusEquipmentId = z.infer<typeof CampusEquipmentIdSchema>;

/** Prix de construction (le Jardin est gratuit : c'est la racine). Amélioration : `campusUpgradeCost`. */
export const CAMPUS_PRICES: Record<CampusEquipmentId, number> = { jardin: 0, mare: 110, observatoire: 125, serre: 150 };
export const CAMPUS_MAX_LEVEL = 3;
/** Une campagne déjà validée à ce niveau se rejoue contre cette somme. */
export const CAMPUS_REPLAY_FEE = 15;
export const CAMPUS_PH_DIAMONDS = 3;
/** Entrées de carnet gardées par profil : les plus anciennes sont supprimées. */
export const CAMPUS_NOTEBOOK_MAX = 50;

/** Coût de l'amélioration d'un équipement de niveau `level` (1 ou 2) vers le suivant. */
export const campusUpgradeCost = (level: number): number => 65 + 35 * level;

export const CampusFundSchema = z.object({ equipmentId: CampusEquipmentIdSchema });
export type CampusFund = z.infer<typeof CampusFundSchema>;

export const CampusModuleSchema = z.object({ module: z.literal('ph') });

export const CampusEquipmentSchema = z.object({
  id: CampusEquipmentIdSchema,
  name: z.string(),
  icon: z.string(),
  /** Équipement dont une campagne doit être terminée pour ouvrir celui-ci (`null` : la racine). */
  parent: CampusEquipmentIdSchema.nullable(),
  /** 0 : pas encore construit. */
  level: z.number().int().min(0).max(CAMPUS_MAX_LEVEL),
  /** Une campagne a été terminée au niveau actuel. */
  tested: z.boolean(),
  unlocked: z.boolean(),
  /** Ce que permet chaque niveau. */
  levels: z.array(z.string()),
  /** Prix du prochain niveau (construire ou améliorer) ; `null` au niveau maximal. */
  cost: z.number().int().nonnegative().nullable(),
  /** Action du bouton principal ; `null` : rien à faire (niveau maximal). */
  action: z.enum(['fund', 'improve']).nullable(),
  /** L'action est possible maintenant (prérequis et solde). */
  canAct: z.boolean(),
  /** Règle affichée sous le détail. */
  requirement: z.string(),
  /** Prix de la campagne (0 la première fois à un niveau, sinon le tarif de rejeu). */
  fee: z.number().int().nonnegative(),
  canRun: z.boolean(),
  /** Seule la Station a un module (capteur de pH). */
  module: z.object({ installed: z.boolean(), canInstall: z.boolean(), diamonds: z.number().int() }).nullable(),
});
export type CampusEquipment = z.infer<typeof CampusEquipmentSchema>;

export const CampusStateSchema = z.object({
  /** Le Campus s'ouvre après la première partie terminée du profil. */
  available: z.boolean(),
  coins: z.number().int().nonnegative(),
  diamonds: z.number().int().nonnegative(),
  branch: z.string(),
  built: z.number().int().nonnegative(),
  total: z.number().int().positive(),
  /** Un équipement peut être construit ou amélioré avec le solde actuel (pastille d'information de l'accueil). */
  affordable: z.boolean(),
  equipment: z.array(CampusEquipmentSchema),
});
export type CampusState = z.infer<typeof CampusStateSchema>;

export const CampusTableSchema = z.object({
  caption: z.string(),
  headers: z.array(z.string()),
  rows: z.array(z.array(z.string())),
});
export type CampusTable = z.infer<typeof CampusTableSchema>;

export const CampusQuestionSchema = z.object({
  equipmentId: CampusEquipmentIdSchema,
  topic: z.string(),
  level: z.number().int().min(1).max(CAMPUS_MAX_LEVEL),
  /** Rang de la question (à partir de 0) et nombre de questions de la campagne. */
  position: z.number().int().nonnegative(),
  total: z.number().int().positive(),
  text: z.string(),
  /** Relevé à lire pour répondre (vrai tableau). */
  table: CampusTableSchema.nullable(),
  /** Prix de la campagne, débité à son enregistrement. */
  fee: z.number().int().nonnegative(),
});
export type CampusQuestion = z.infer<typeof CampusQuestionSchema>;

export const CampusRunStartSchema = z.object({ equipmentId: CampusEquipmentIdSchema });
export const CampusRunSchema = z.object({ question: CampusQuestionSchema });
export type CampusRun = z.infer<typeof CampusRunSchema>;

export const CampusAnswerSchema = z.object({ position: z.number().int().min(0).max(20), answer: z.boolean() });
export type CampusAnswer = z.infer<typeof CampusAnswerSchema>;

export const CampusAnswerResultSchema = z.object({
  correct: z.boolean(),
  /** La bonne réponse et son explication, montrées après chaque réponse. */
  expected: z.boolean(),
  explanation: z.string(),
  /** Question suivante, ou `null` à la fin. */
  next: CampusQuestionSchema.nullable(),
  /** Fin de campagne : le score enregistré au carnet. */
  done: z.object({ score: z.number().int(), total: z.number().int(), paid: z.number().int() }).nullable(),
});
export type CampusAnswerResult = z.infer<typeof CampusAnswerResultSchema>;

export const CampusNotebookEntrySchema = z.object({
  id: z.uuid(),
  createdAt: z.string(),
  equipmentId: CampusEquipmentIdSchema,
  topic: z.string(),
  level: z.number().int(),
  score: z.number().int(),
  total: z.number().int(),
});
export type CampusNotebookEntry = z.infer<typeof CampusNotebookEntrySchema>;
export const CampusNotebookSchema = z.array(CampusNotebookEntrySchema);
