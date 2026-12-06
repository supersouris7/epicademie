import { z } from 'zod';

/**
 * Campus (docs/adr/0063) : mode facultatif où l'élève finance des projets avec ses pièces puis mène de courtes
 * campagnes de recherche. Il ne crédite jamais rien (ni XP, ni pièces, ni coffre). Les prix, les prérequis et les
 * bonnes réponses sont connus du serveur seul : le client ne reçoit que ce qu'il affiche.
 */

export const CAMPUS_NODE_IDS = ['n1', 'n2', 'n3', 'ph'] as const;
export const CampusNodeIdSchema = z.enum(CAMPUS_NODE_IDS);
export type CampusNodeId = z.infer<typeof CampusNodeIdSchema>;

/** Les niveaux jouables (le capteur de pH est annoncé, pas encore en vente). */
export const CampusLevelIdSchema = z.enum(['n1', 'n2', 'n3']);
export type CampusLevelId = z.infer<typeof CampusLevelIdSchema>;

export const CampusFundSchema = z.object({ nodeId: CampusLevelIdSchema });
export type CampusFund = z.infer<typeof CampusFundSchema>;

export const CampusPriceSchema = z.object({
  kind: z.enum(['coins', 'diamonds']),
  amount: z.number().int().positive(),
});
export type CampusPrice = z.infer<typeof CampusPriceSchema>;

/** Verrouillé (le précédent n'est pas terminé) · finançable · financé (campagne à mener) · terminé · bientôt. */
export const CampusNodeStateSchema = z.enum(['locked', 'fundable', 'funded', 'done', 'soon']);
export type CampusNodeState = z.infer<typeof CampusNodeStateSchema>;

export const CampusNodeSchema = z.object({
  id: CampusNodeIdSchema,
  /** Nom du financement (« Construire la station de la mare »). */
  title: z.string(),
  /** Étape de recherche débloquée (Observer, Comparer, Vérifier). */
  stage: z.string(),
  price: CampusPriceSchema,
  state: CampusNodeStateSchema,
  /** Ce que le financement débloque, en une phrase. */
  unlocks: z.string(),
});
export type CampusNode = z.infer<typeof CampusNodeSchema>;

export const CAMPUS_PLACE_IDS = ['mare', 'ruisseau', 'labo', 'serre'] as const;
export const CampusPlaceIdSchema = z.enum(CAMPUS_PLACE_IDS);
export type CampusPlaceId = z.infer<typeof CampusPlaceIdSchema>;

export const CAMPUS_ELEMENTS = ['cabane', 'poste', 'panneau'] as const;
export const CampusElementSchema = z.enum(CAMPUS_ELEMENTS);
export type CampusElement = z.infer<typeof CampusElementSchema>;

/** Un emplacement du plan : son état est toujours écrit (« Libre », « Station construite »…). */
export const CampusPlaceSchema = z.object({
  id: CampusPlaceIdSchema,
  name: z.string(),
  locked: z.boolean(),
  /** État en toutes lettres (jamais la couleur seule). */
  status: z.string(),
  elements: z.array(CampusElementSchema),
});
export type CampusPlace = z.infer<typeof CampusPlaceSchema>;

export const CampusStateSchema = z.object({
  /** Le Campus s'ouvre après la première partie terminée du profil. */
  available: z.boolean(),
  coins: z.number().int().nonnegative(),
  diamonds: z.number().int().nonnegative(),
  branch: z.string(),
  project: z.string(),
  problem: z.string(),
  nodes: z.array(CampusNodeSchema),
  places: z.array(CampusPlaceSchema),
  /** Un projet est finançable avec le solde actuel (pastille d'information « Nouveau projet »). */
  affordable: z.boolean(),
});
export type CampusState = z.infer<typeof CampusStateSchema>;

/** Type d'étape de la campagne : une carte par étape. */
export const CAMPUS_CARD_KINDS = [
  'tri',
  'methode',
  'comparaison',
  'calcul',
  'recommandation',
  'justification',
] as const;
export const CampusCardKindSchema = z.enum(CAMPUS_CARD_KINDS);
export type CampusCardKind = z.infer<typeof CampusCardKindSchema>;

/** Relevé : un vrai tableau (la 1re cellule de chaque ligne en est l'en-tête). */
export const CampusTableSchema = z.object({
  caption: z.string(),
  headers: z.array(z.string()),
  rows: z.array(z.array(z.string())),
});
export type CampusTable = z.infer<typeof CampusTableSchema>;

export const CampusCardSchema = z.object({
  id: z.string(),
  node: CampusLevelIdSchema,
  /** Nom de l'étape de recherche (Observer, Comparer, Vérifier). */
  stage: z.string(),
  kind: CampusCardKindSchema,
  /** Rang de la carte (à partir de 1) et nombre de cartes de la campagne. */
  position: z.number().int().positive(),
  total: z.number().int().positive(),
  /** Phrase d'introduction du relevé (saison, durée…), le cas échéant. */
  intro: z.string().nullable(),
  table: CampusTableSchema.nullable(),
  prompt: z.string(),
  /** Mots définis à leur première apparition. */
  terms: z.array(z.object({ word: z.string(), definition: z.string() })),
  choices: z.array(z.object({ id: z.string(), label: z.string() })).min(2),
  /** Choix déjà essayés sur cette carte (grisés, barrés). */
  tried: z.array(z.string()),
});
export type CampusCard = z.infer<typeof CampusCardSchema>;

export const CampusRunStartSchema = z.object({ nodeId: CampusLevelIdSchema });
export type CampusRunStart = z.infer<typeof CampusRunStartSchema>;

export const CampusRunSchema = z.object({ card: CampusCardSchema });
export type CampusRun = z.infer<typeof CampusRunSchema>;

export const CampusAnswerSchema = z.object({ cardId: z.string().min(1).max(40), choice: z.string().min(1).max(40) });
export type CampusAnswer = z.infer<typeof CampusAnswerSchema>;

/** Fin de campagne : la décision écrite dans le carnet et ce qui change sur le campus. */
export const CampusDoneSchema = z.object({
  node: CampusLevelIdSchema,
  decision: z.string(),
  basis: z.string(),
  /** Première réussite de ce niveau (le changement sur le campus vient d'arriver). */
  first: z.boolean(),
  /** Emplacement du panneau (campagne « Vérifier »). */
  placed: CampusPlaceIdSchema.nullable(),
});
export type CampusDone = z.infer<typeof CampusDoneSchema>;

export const CampusAnswerResultSchema = z.object({
  correct: z.boolean(),
  /** Conséquence visible d'un mauvais choix. */
  consequence: z.string().nullable(),
  /** Carte à afficher ensuite : la même (choix grisés) après une erreur, la suivante après une réussite. */
  card: CampusCardSchema.nullable(),
  done: CampusDoneSchema.nullable(),
});
export type CampusAnswerResult = z.infer<typeof CampusAnswerResultSchema>;

export const CampusNotebookEntrySchema = z.object({
  id: z.uuid(),
  createdAt: z.string(),
  node: CampusLevelIdSchema,
  project: z.string(),
  stage: z.string(),
  decision: z.string(),
  basis: z.string(),
});
export type CampusNotebookEntry = z.infer<typeof CampusNotebookEntrySchema>;

export const CampusNotebookSchema = z.array(CampusNotebookEntrySchema);

/**
 * Prix des financements, en un seul endroit (le serveur les lit ici ; le client reçoit ceux de ses nœuds). Jamais de
 * prix variable, de réduction ou de coût de rejeu. Le capteur de pH est annoncé mais pas encore en vente.
 */
export const CAMPUS_PRICES = { n1: 50, n2: 120, n3: 200 } as const;
export const CAMPUS_PH_DIAMONDS = 3;
/** Entrées de carnet gardées par profil : les plus anciennes sont supprimées. */
export const CAMPUS_NOTEBOOK_MAX = 50;
