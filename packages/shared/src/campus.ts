import { z } from 'zod';

/**
 * Campus (docs/adr/0063 et 0064, v3) : l'élève développe quatre quartiers (Écologie, Technologie, Informatique, Maths
 * appliquées ; Langues arrive ensuite) en construisant et en améliorant des équipements avec ses pièces, puis en menant
 * de courtes campagnes de cartes de décision. Aucun gain : seul le débit existe. Prix, prérequis et bonnes réponses sont
 * connus du serveur seul.
 */

export const CAMPUS_QUARTER_IDS = ['eco', 'tech', 'info', 'maths', 'langues'] as const;
export const CampusQuarterIdSchema = z.enum(CAMPUS_QUARTER_IDS);
export type CampusQuarterId = z.infer<typeof CampusQuarterIdSchema>;

export const CAMPUS_EQUIPMENT_IDS = [
  'eco-jardin',
  'eco-mare',
  'eco-serre',
  'tech-atelier',
  'tech-eolienne',
  'tech-solaire',
  'info-robots',
  'info-arrosage',
  'info-navette',
  'maths-plans',
  'maths-cantine',
  'maths-stade',
] as const;
export const CampusEquipmentIdSchema = z.enum(CAMPUS_EQUIPMENT_IDS);
export type CampusEquipmentId = z.infer<typeof CampusEquipmentIdSchema>;

export const CAMPUS_MONUMENT_IDS = ['eco-biodome', 'tech-phare', 'info-serveurs', 'maths-planetarium'] as const;
export const CampusMonumentIdSchema = z.enum(CAMPUS_MONUMENT_IDS);
export type CampusMonumentId = z.infer<typeof CampusMonumentIdSchema>;

export const CAMPUS_PROJECT_IDS = ['serre-intelligente', 'stade-eclaire', 'passerelle-ruisseau'] as const;
export const CampusProjectIdSchema = z.enum(CAMPUS_PROJECT_IDS);
export type CampusProjectId = z.infer<typeof CampusProjectIdSchema>;

export const CAMPUS_EVENT_IDS = ['panne-courant', 'coup-de-vent', 'bug-cantine', 'tomates-assoiffees'] as const;
export const CampusEventIdSchema = z.enum(CAMPUS_EVENT_IDS);
export type CampusEventId = z.infer<typeof CampusEventIdSchema>;

/** Tout ce qui se joue en campagne : équipement (par niveau), Défi d'un quartier, projet transverse ou événement. */
export const CampusTargetIdSchema = z.union([
  CampusEquipmentIdSchema,
  CampusMonumentIdSchema,
  CampusProjectIdSchema,
  CampusEventIdSchema,
]);
export type CampusTargetId = z.infer<typeof CampusTargetIdSchema>;
export type CampusUnlockKind = 'projet' | 'monument' | 'evenement';

export const CAMPUS_DECOR_IDS = [
  'eco-buisson',
  'eco-arbre',
  'eco-bacs',
  'eco-nichoir',
  'tech-lampadaire',
  'tech-guirlandes',
  'tech-tri',
  'tech-drone',
  'info-feu',
  'info-colis',
  'info-borne',
  'info-ecran',
  'maths-fontaine',
  'maths-statue',
  'maths-banc',
  'maths-affichage',
  'maths-velos',
  'gain-pont',
  'gain-projecteur',
  'gain-capteur',
  'gain-lanterne',
  'gain-girouette',
  'gain-kiosque',
  'gain-jardiniere',
] as const;
export const CampusDecorIdSchema = z.enum(CAMPUS_DECOR_IDS);
export type CampusDecorId = z.infer<typeof CampusDecorIdSchema>;

/** Trois emplacements de décor libres par quartier. */
export const CAMPUS_SLOT_IDS = [1, 2, 3].flatMap((n) => CAMPUS_QUARTER_IDS.map((q) => `${q}-${n}`));
export const CampusSlotIdSchema = z.string().refine((s) => CAMPUS_SLOT_IDS.includes(s), 'emplacement inconnu');

/** Barème (pièces ; le module se paie en diamants). Le Jardin, racine de l'Écologie, est gratuit. */
export const CAMPUS_COSTS = {
  first: 40,
  second: 120,
  third: 180,
  upgrade: [90, 150],
  monument: 200,
  phDiamonds: 3,
} as const;
export const CAMPUS_MAX_LEVEL = 3;
export const CAMPUS_PH_DIAMONDS = CAMPUS_COSTS.phDiamonds;
/** Entrées de carnet gardées par profil : les plus anciennes sont supprimées. */
export const CAMPUS_NOTEBOOK_MAX = 50;
/** Un événement peut apparaître après chaque campagne d'équipement multiple de ce nombre. */
export const CAMPUS_EVENT_EVERY = 3;

export const CampusFundSchema = z.object({ targetId: z.union([CampusEquipmentIdSchema, CampusMonumentIdSchema]) });
export type CampusFund = z.infer<typeof CampusFundSchema>;
export const CampusModuleSchema = z.object({ module: z.literal('ph') });
export const CampusIgnoreSchema = z.object({ eventId: CampusEventIdSchema });
export const CampusDecorActionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('buy'), decorId: CampusDecorIdSchema }),
  z.object({ action: z.literal('place'), decorId: CampusDecorIdSchema, slot: CampusSlotIdSchema.nullable() }),
]);
export type CampusDecorAction = z.infer<typeof CampusDecorActionSchema>;

const Stars = z.number().int().min(0).max(3);

export const CampusEquipmentSchema = z.object({
  id: CampusEquipmentIdSchema,
  quarter: CampusQuarterIdSchema,
  name: z.string(),
  /** Identifiant d'une icône du catalogue (jamais d'emoji). */
  icon: z.string(),
  /** Rang dans le quartier (1 à 3). */
  order: z.number().int().min(1).max(3),
  /** Équipement dont une campagne doit être terminée pour ouvrir celui-ci (`null` : le premier du quartier). */
  parent: CampusEquipmentIdSchema.nullable(),
  /** 0 : pas encore construit. */
  level: z.number().int().min(0).max(CAMPUS_MAX_LEVEL),
  /** Une campagne a été terminée au niveau actuel. */
  tested: z.boolean(),
  unlocked: z.boolean(),
  /** Étoiles du meilleur résultat à chaque niveau (0 : pas encore joué). */
  stars: z.array(Stars).length(3),
  /** Ce que permet chaque niveau. */
  levels: z.array(z.string()).length(3),
  /** Prix du prochain niveau (construire ou améliorer) ; `null` au niveau maximal. */
  cost: z.number().int().nonnegative().nullable(),
  /** Action du bouton principal ; `null` : rien à faire (niveau maximal). */
  action: z.enum(['fund', 'improve']).nullable(),
  /** L'action est possible maintenant (prérequis et solde). */
  canAct: z.boolean(),
  /** Règle affichée sous le détail. */
  requirement: z.string(),
  /** Une campagne est jouable (toujours gratuite). */
  canRun: z.boolean(),
  /** Notions travaillées (niveau affiché : « cycle 4 » tant que les sources ne sont pas vérifiées). */
  notions: z.string(),
});
export type CampusEquipment = z.infer<typeof CampusEquipmentSchema>;

export const CampusQuarterSchema = z.object({
  id: CampusQuarterIdSchema,
  name: z.string(),
  color: z.enum(['green', 'orange', 'cyan', 'violet', 'pink']),
  /** `soon` : visible mais bâché (Langues). */
  state: z.enum(['open', 'soon']),
  /** Condition d'ouverture écrite d'un quartier bâché. */
  condition: z.string().nullable(),
  referent: z.object({ name: z.string(), line: z.string() }),
  /** Le problème concret du campus que le quartier résout. */
  problem: z.string(),
  equipment: z.array(CampusEquipmentIdSchema),
  /** Module du quartier (capteur de pH en Écologie), ou `null`. */
  module: z
    .object({ name: z.string(), installed: z.boolean(), canInstall: z.boolean(), diamonds: z.number().int() })
    .nullable(),
});
export type CampusQuarter = z.infer<typeof CampusQuarterSchema>;

export const CampusMonumentSchema = z.object({
  id: CampusMonumentIdSchema,
  quarter: CampusQuarterIdSchema,
  name: z.string(),
  /** `locked` : bâché ; `ready` : conditions remplies, à financer ; `built` : construit ; `done` : Défi terminé. */
  state: z.enum(['locked', 'ready', 'built', 'done']),
  condition: z.string(),
  cost: z.number().int().nonnegative(),
  canFund: z.boolean(),
  canRun: z.boolean(),
  stars: Stars,
});
export type CampusMonument = z.infer<typeof CampusMonumentSchema>;

export const CampusProjectSchema = z.object({
  id: CampusProjectIdSchema,
  name: z.string(),
  quarters: z.array(CampusQuarterIdSchema),
  state: z.enum(['locked', 'open', 'done']),
  condition: z.string(),
  summary: z.string(),
  canRun: z.boolean(),
  stars: Stars,
});
export type CampusProject = z.infer<typeof CampusProjectSchema>;

export const CampusEventSchema = z.object({ id: CampusEventIdSchema, name: z.string(), intro: z.string() });
export type CampusEvent = z.infer<typeof CampusEventSchema>;

export const CampusDecorSchema = z.object({
  id: CampusDecorIdSchema,
  name: z.string(),
  /** Forme dessinée par l'interface. */
  shape: z.string(),
  /** Prix en pièces ; `null` : décor gagné (projet ou événement). */
  price: z.number().int().positive().nullable(),
  /** Comment l'obtenir. */
  how: z.string(),
  owned: z.boolean(),
  slot: z.string().nullable(),
  canBuy: z.boolean(),
});
export type CampusDecor = z.infer<typeof CampusDecorSchema>;

export const CampusTitleSchema = z.object({ id: z.string(), name: z.string(), hint: z.string(), earned: z.boolean() });
export type CampusTitle = z.infer<typeof CampusTitleSchema>;

export const CampusObjectiveSchema = z.object({
  text: z.string(),
  /** Ce que propose le bouton : jouer une campagne, construire ou améliorer, ou rien. */
  action: z.enum(['run', 'fund', 'none']),
  target: CampusTargetIdSchema.nullable(),
});
export type CampusObjective = z.infer<typeof CampusObjectiveSchema>;

export const CampusStateSchema = z.object({
  /** Le Campus s'ouvre après la première partie terminée du profil. */
  available: z.boolean(),
  coins: z.number().int().nonnegative(),
  diamonds: z.number().int().nonnegative(),
  built: z.number().int().nonnegative(),
  total: z.number().int().positive(),
  stars: z.number().int().nonnegative(),
  /** 4 étudiants par niveau construit. */
  population: z.number().int().nonnegative(),
  /** Titre de campus affiché sur la bannière (le dernier gagné) ou `null`. */
  title: z.string().nullable(),
  titles: z.array(CampusTitleSchema),
  /** Un équipement peut être construit ou amélioré avec le solde actuel (pastille d'information de l'accueil). */
  affordable: z.boolean(),
  objective: CampusObjectiveSchema,
  quarters: z.array(CampusQuarterSchema),
  equipment: z.array(CampusEquipmentSchema),
  monuments: z.array(CampusMonumentSchema),
  projects: z.array(CampusProjectSchema),
  event: CampusEventSchema.nullable(),
  decor: z.array(CampusDecorSchema),
});
export type CampusState = z.infer<typeof CampusStateSchema>;

export const CampusTableSchema = z.object({
  caption: z.string(),
  headers: z.array(z.string()),
  rows: z.array(z.array(z.string())),
});
export type CampusTable = z.infer<typeof CampusTableSchema>;

/** Visuel d'une carte, dessiné en SVG par l'interface (jamais une image à fournir). */
export const CampusVisualSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('barres'),
    caption: z.string(),
    unit: z.string(),
    bars: z.array(z.object({ label: z.string(), value: z.number() })),
  }),
  z.object({
    kind: z.literal('courbe'),
    caption: z.string(),
    xLabel: z.string(),
    yLabel: z.string(),
    points: z.array(z.object({ x: z.string(), y: z.number() })),
  }),
  z.object({
    kind: z.literal('grille'),
    caption: z.string(),
    size: z.number().int(),
    /** Cases (colonne, ligne) depuis le coin haut gauche ; le robot regarde vers la droite au départ. */
    start: z.object({ x: z.number().int(), y: z.number().int() }),
    goal: z.object({ x: z.number().int(), y: z.number().int() }),
    hazards: z.array(z.object({ x: z.number().int(), y: z.number().int() })),
  }),
  z.object({
    kind: z.literal('plan'),
    caption: z.string(),
    places: z.array(z.object({ id: z.string(), label: z.string(), x: z.number(), y: z.number() })),
    links: z.array(z.object({ from: z.string(), to: z.string(), label: z.string() })),
  }),
]);
export type CampusVisual = z.infer<typeof CampusVisualSchema>;

export const CampusCardKindSchema = z.enum([
  'tri',
  'methode',
  'calcul',
  'comparaison',
  'recommandation',
  'justification',
  'ordre',
]);

/** Une carte de décision, sans sa bonne réponse. Réponse : l'identifiant du choix (`ordre` : les identifiants séparés par des virgules). */
export const CampusCardSchema = z.object({
  targetId: CampusTargetIdSchema,
  quarter: CampusQuarterIdSchema,
  /** Nom de la campagne (équipement, Défi, projet ou événement). */
  topic: z.string(),
  level: z.number().int().min(1).max(CAMPUS_MAX_LEVEL),
  /** Rang de la carte (à partir de 0) et nombre de cartes de la campagne. */
  position: z.number().int().nonnegative(),
  total: z.number().int().positive(),
  kind: CampusCardKindSchema,
  intro: z.string().nullable(),
  prompt: z.string(),
  terms: z.array(z.object({ word: z.string(), definition: z.string() })),
  table: CampusTableSchema.nullable(),
  visual: CampusVisualSchema.nullable(),
  choices: z.array(z.object({ id: z.string(), label: z.string() })),
  /** Référent du quartier qui pose le problème. */
  referent: z.string(),
});
export type CampusCard = z.infer<typeof CampusCardSchema>;

export const CampusRunStartSchema = z.object({ targetId: CampusTargetIdSchema });
export const CampusRunSchema = z.object({ card: CampusCardSchema });
export type CampusRun = z.infer<typeof CampusRunSchema>;

export const CampusAnswerSchema = z.object({
  position: z.number().int().min(0).max(20),
  choice: z.string().min(1).max(40),
});
export type CampusAnswer = z.infer<typeof CampusAnswerSchema>;

export const CampusJournalSchema = z.object({ decided: z.string(), basedOn: z.string() });

export const CampusAnswerResultSchema = z.object({
  correct: z.boolean(),
  /** Conséquence visible d'une erreur, ou félicitation du référent ; la carte reste la même après une erreur. */
  message: z.string(),
  /** Mini-scène de la conséquence (quartier concerné), `null` après une bonne réponse. */
  scene: CampusQuarterIdSchema.nullable(),
  /** Carte suivante (bonne réponse) ; `null` après une erreur (même carte) ou à la fin. */
  next: CampusCardSchema.nullable(),
  /** Fin de campagne : résultat enregistré au carnet. */
  done: z
    .object({
      score: z.number().int(),
      total: z.number().int(),
      errors: z.number().int(),
      stars: Stars,
      journal: CampusJournalSchema,
      /** Décor gagné (projet ou événement), ou `null`. */
      reward: z.string().nullable(),
      /** Événement apparu après cette campagne. */
      event: CampusEventSchema.nullable(),
    })
    .nullable(),
});
export type CampusAnswerResult = z.infer<typeof CampusAnswerResultSchema>;

export const CampusNotebookEntrySchema = z.object({
  id: z.uuid(),
  createdAt: z.string(),
  targetId: CampusTargetIdSchema,
  topic: z.string(),
  level: z.number().int(),
  score: z.number().int(),
  total: z.number().int(),
  stars: Stars,
  journal: CampusJournalSchema.nullable(),
});
export type CampusNotebookEntry = z.infer<typeof CampusNotebookEntrySchema>;
export const CampusNotebookSchema = z.array(CampusNotebookEntrySchema);
