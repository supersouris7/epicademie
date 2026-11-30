import type { Grade, SubjectId } from '@epicademie/shared';
import type { MapId } from './cartes.ts';
import type { Rational } from './rational.ts';
import type { Rng } from './rng.ts';

/**
 * Texte enrichi en mini-balisage :
 * - `{3/4}` fraction empilée ;
 * - `^2` exposant (un chiffre) ;
 * - `**gras**`.
 */
export type Rich = string;

export type Level = 1 | 2 | 3 | 4 | 5;

/** Figures décrites par des données ; le rendu SVG est fait par l'application. */
export type Figure =
  | {
      readonly kind: 'numberLine';
      readonly min: number;
      readonly max: number;
      /** Nombre de sous-graduations par unité. */
      readonly subdivisions: number;
      /** Valeurs écrites sous la droite (les autres graduations restent muettes). */
      readonly labels: readonly number[];
      readonly points: readonly { name: string; at: number }[];
    }
  | {
      readonly kind: 'grid';
      /** Bornes du quadrillage (repère si `axes`). */
      readonly xMin: number;
      readonly xMax: number;
      readonly yMin: number;
      readonly yMax: number;
      readonly axes: boolean;
      readonly points: readonly { name: string; x: number; y: number; color?: 'accent' | 'muted' }[];
      readonly segments?: readonly [string, string][];
      /** Axe de symétrie tracé (droite passant par deux nœuds). */
      readonly axis?: { readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number };
      /** Le point à placer est saisi en touchant un nœud du quadrillage. */
      readonly pick?: boolean;
    }
  | {
      readonly kind: 'polygon';
      /** Sommets dans un repère libre (unités arbitraires, y vers le haut). */
      readonly vertices: readonly { name: string; x: number; y: number }[];
      readonly sideLabels?: readonly (string | null)[];
      readonly angleLabels?: readonly (string | null)[];
      /** Segments supplémentaires (hauteur, médiane…), en pointillés. */
      readonly extra?: readonly {
        readonly from: { x: number; y: number };
        readonly to: { x: number; y: number };
        readonly label?: string;
        /** Angle droit marqué à l'extrémité `to`. */
        readonly rightAngleAtEnd?: boolean;
        /** Point `to` milieu d'un côté : codage des deux moitiés égales. */
        readonly midpointOf?: readonly [number, number];
        /** Droite prolongée au-delà des points (médiatrice). */
        readonly infinite?: boolean;
      }[];
      readonly rightAngles?: readonly number[];
      /** Codage des côtés égaux : même nombre de traits pour les côtés de même longueur. */
      readonly ticks?: readonly number[];
    }
  | { readonly kind: 'disk'; readonly radiusLabel: string; readonly diameter?: boolean }
  | {
      readonly kind: 'solid';
      readonly solid: 'cube' | 'pave' | 'cylindre' | 'prisme';
      readonly labels: readonly string[];
    }
  | {
      readonly kind: 'parallels';
      /** Angle (degrés) entre la sécante et les parallèles. */
      readonly angle: number;
      /** Angles marqués : position 0-7 (4 autour de chaque intersection, sens horaire depuis le haut-droite). */
      readonly marks: readonly { at: number; label: string }[];
      readonly parallel: boolean;
    }
  | {
      readonly kind: 'bars';
      readonly title: string;
      readonly bars: readonly { label: string; value: number }[];
      readonly unit?: string;
    }
  | {
      readonly kind: 'table';
      readonly rows: readonly (readonly string[])[];
      /** La première colonne est un en-tête. */
      readonly header: boolean;
    }
  | {
      readonly kind: 'chart';
      readonly xLabel: string;
      readonly yLabel: string;
      readonly points: readonly { x: number; y: number }[];
      readonly line: boolean;
    }
  | { readonly kind: 'blocks'; readonly program: readonly Block[] }
  /** Extrait de texte numéroté ligne par ligne (lecture, source historique). */
  | {
      readonly kind: 'document';
      readonly title?: string;
      /** Une chaîne par ligne ; le rendu les numérote à partir de 1. */
      readonly lines: readonly string[];
      /** Origine de l'extrait (auteur, œuvre, date), affichée sous le texte. */
      readonly credit?: string;
    }
  /**
   * Carte (France régions ou départements, Europe, monde) : `highlight` colore des zones, `marks` pose un repère
   * (numéro ou lettre) au centre d'une zone. Les identifiants de zones sont ceux de `cartes-zones.ts`.
   */
  | {
      readonly kind: 'map';
      readonly map: MapId;
      readonly highlight?: readonly string[];
      readonly marks?: readonly { readonly zone: string; readonly label: string }[];
    }
  | { readonly kind: 'pattern'; readonly steps: readonly (readonly [number, number][])[] };

/** Programme par blocs (façon Scratch) pour la pensée informatique. */
export type Block =
  | { readonly op: 'ask'; readonly text: string; readonly answer: number }
  | { readonly op: 'set'; readonly variable: string; readonly expr: string }
  | { readonly op: 'change'; readonly variable: string; readonly by: string }
  | { readonly op: 'say'; readonly expr: string }
  | { readonly op: 'repeat'; readonly times: number; readonly body: readonly Block[] }
  /** Si … alors … sinon … (4e : instructions conditionnelles). */
  | { readonly op: 'if'; readonly cond: string; readonly then: readonly Block[]; readonly else?: readonly Block[] }
  /** Répéter jusqu'à … (3e : boucle conditionnelle). */
  | { readonly op: 'until'; readonly cond: string; readonly body: readonly Block[] };

export type AnswerSpec =
  | {
      readonly kind: 'number';
      readonly value: Rational;
      readonly unit?: string;
      /** Autres réponses justes (ex. arrondi obtenu avec π ≈ 3,14 au lieu de la touche π). */
      readonly accept?: readonly Rational[];
      /** Réponse à arrondir à ce nombre de décimales : une valeur proche non arrondie reçoit un rappel. */
      readonly round?: number;
    }
  | { readonly kind: 'fraction'; readonly value: Rational }
  | { readonly kind: 'choice'; readonly options: readonly Rich[]; readonly correct: number }
  | { readonly kind: 'point'; readonly x: number; readonly y: number }
  /** Toucher une zone d'une carte (identifiant de `cartes-zones.ts`). */
  | { readonly kind: 'zone'; readonly map: MapId; readonly zone: string }
  /** Réponse écrite (clavier) : comparée sans tenir compte de la casse, des espaces doublés ni de l'apostrophe typographique. */
  | { readonly kind: 'text'; readonly accepted: readonly string[] }
  /**
   * Remettre dans l'ordre : `items` est l'ordre présenté à l'élève, `correct` donne les indices de `items`
   * dans l'ordre juste (une permutation). Les éléments doivent être distincts : un seul ordre juste.
   */
  | { readonly kind: 'order'; readonly items: readonly Rich[]; readonly correct: readonly number[] }
  /**
   * Associer deux colonnes : `pairs[i]` est l'indice de `right` associé à `left[i]` (une permutation).
   * `right` est présenté tel quel (déjà mélangé par le générateur).
   */
  | {
      readonly kind: 'match';
      readonly left: readonly Rich[];
      readonly right: readonly Rich[];
      readonly pairs: readonly number[];
    }
  /** Texte à trous : `parts` compte un segment de plus que `blanks` ; le trou i s'insère entre parts[i] et parts[i+1]. */
  | { readonly kind: 'cloze'; readonly parts: readonly Rich[]; readonly blanks: readonly ClozeBlank[] };

/** Un trou : saisie courte (variantes acceptées) ou liste de propositions. */
export type ClozeBlank =
  | { readonly mode: 'text'; readonly accepted: readonly string[] }
  | { readonly mode: 'list'; readonly options: readonly string[]; readonly correct: number };

export type Response =
  | { readonly kind: 'number'; readonly text: string }
  | { readonly kind: 'fraction'; readonly num: string; readonly den: string }
  | { readonly kind: 'choice'; readonly index: number }
  | { readonly kind: 'point'; readonly x: number; readonly y: number }
  | { readonly kind: 'zone'; readonly zone: string }
  | { readonly kind: 'text'; readonly text: string }
  /** Ordre : indices de `items` dans l'ordre choisi par l'élève (tous les éléments). */
  | { readonly kind: 'order'; readonly order: readonly number[] }
  /** Association : `pairs[i]` est l'indice de `right` choisi pour `left[i]`. */
  | { readonly kind: 'match'; readonly pairs: readonly number[] }
  /** Texte à trous : une saisie par trou (le texte de la proposition choisie pour une liste). */
  | { readonly kind: 'cloze'; readonly answers: readonly string[] }
  /** « Je ne sais pas » : compte comme une erreur (indice, puis explication). */
  | { readonly kind: 'unknown' };

/** Erreur typique prévue : valeur fausse attendue et explication ciblée. */
export type Trap =
  | { readonly value: Rational; readonly why: Rich }
  | { readonly option: number; readonly why: Rich }
  | { readonly point: { x: number; y: number }; readonly why: Rich }
  | { readonly zone: string; readonly why: Rich }
  | { readonly text: string; readonly why: Rich };

/** Texte à écouter et sa langue (code BCP 47 : `fr-FR`, `en-GB`, `es-ES`…). */
export interface Audio {
  readonly text: string;
  readonly lang: string;
}

export interface Question {
  readonly skillId: string;
  readonly level: Level;
  readonly seed: number;
  readonly prompt: Rich;
  readonly figure?: Figure;
  /**
   * Audio lu par la synthèse vocale de l'appareil (jamais envoyé à l'extérieur). Le texte lu n'apparaît pas
   * dans l'énoncé : question d'écoute. Sans voix pour `lang`, la question est remplacée par une autre.
   */
  readonly audio?: Audio;
  readonly answer: AnswerSpec;
  readonly traps: readonly Trap[];
  /**
   * Explication pas à pas, sur le ton de Questy qui parle à l'enfant : ce qu'on cherche,
   * comment on s'y prend et pourquoi. Une bulle par étape ; la dernière donne la réponse en gras.
   */
  readonly steps: readonly Rich[];
  /** Indice pour le 2e essai : met sur la voie sans donner la réponse. */
  readonly hint: Rich;
  /** Animation montrée dans l'explication (ex. le nombre placé dans le tableau de conversion). */
  readonly demo?: Demo;
  /** Temps « confortable » en secondes (bonus de vitesse au-dessous). */
  readonly targetSeconds: number;
}

export type QuestionDraft = Omit<Question, 'skillId' | 'level' | 'seed' | 'traps' | 'targetSeconds'> & {
  readonly traps?: readonly Trap[];
  readonly targetSeconds?: number;
};

/**
 * Schéma montré dans l'explication (et dans le dictionnaire) :
 * - `conversion` : le nombre placé sous son unité dans le tableau, puis lu dans l'unité demandée ;
 * - `division` : la division posée, chaque nombre étiqueté (dividende, diviseur, quotient, reste),
 *   le partage en paquets et l'égalité dividende = diviseur × quotient + reste ;
 * - `unites` : le lien longueur → aire → volume (1 cm, 1 cm², 1 cm³) ;
 * - `rangs` : le nombre dans le tableau des rangs (partie entière, décimales) ;
 * - `fraction` : la fraction dessinée en parts égales (dénominateur), parts prises coloriées (barre ou gâteau) ;
 * - `droite` : des nombres relatifs placés sur une droite graduée autour de zéro.
 */
export type Demo =
  | {
      readonly kind: 'conversion';
      readonly table: 'longueur' | 'aire' | 'volume' | 'masse';
      readonly value: Rational;
      readonly from: string;
      readonly to: string;
    }
  | { readonly kind: 'division'; readonly dividend: number; readonly divisor: number }
  | { readonly kind: 'unites'; readonly focus: 'longueur' | 'aire' | 'volume'; readonly unit?: string }
  | { readonly kind: 'rangs'; readonly value: string }
  | {
      readonly kind: 'fraction';
      readonly parts: readonly { readonly num: number; readonly den: number }[];
      /** Parts dessinées en gâteau rond (par défaut : en barre). */
      readonly shape?: 'cake';
    }
  | { readonly kind: 'droite'; readonly values: readonly number[] };

export interface Lesson {
  /** « Le truc à retenir » : 2-3 phrases courtes à hauteur d'enfant, avec un mini-exemple. */
  readonly memo: readonly Rich[];
  /** Référence : objectif du programme officiel et éventuelle source complémentaire. */
  readonly source: string;
  /**
   * Identifiants du registre des sources (`sources.ts`) : programme de la classe et sources des faits.
   * Obligatoire pour toute notion à 5 niveaux (docs/adr/0034) ; facultatif pour les notions historiques.
   */
  readonly sources?: readonly string[];
}

/** Outils d'aide en plus du pavé, du brouillon et de la calculatrice (toujours là sauf `mental`). */
export type Tool = 'conversion-longueur' | 'conversion-aire' | 'conversion-volume' | 'conversion-masse';

/** Conseil donné par Questy au début de chaque question de la notion. */
export type Advice = 'calculatrice' | 'brouillon';

/**
 * « Sens des matières » (docs/contenus/README.md) : les quatre façons de dire à l'enfant pourquoi
 * apprendre une notion.
 */
export const SENS_LABELS = {
  usage: 'À quoi ça sert',
  'savais-tu': 'Le sais-tu ?',
  metier: 'Qui s’en sert',
  histoire: 'Un peu d’histoire',
} as const;
export type SensType = keyof typeof SENS_LABELS;

export interface Sens {
  readonly type: SensType;
  /** Une phrase courte, à hauteur d'enfant. */
  readonly text: Rich;
  /** Identifiant du registre des sources (`sources.ts`) : institutionnelle ou encyclopédique. */
  readonly source: string;
  /** Passage exact de la source qui appuie la phrase. */
  readonly citation: string;
}

export interface Skill {
  readonly id: string;
  readonly title: string;
  readonly tools?: readonly Tool[];
  /**
   * Calcul visé : savoir calculer est l'objectif de la notion (tables, opérations, relatifs, fractions…),
   * donc pas de calculatrice. Ailleurs elle est toujours proposée : un calcul annexe (un carré, une
   * aire…) ne doit pas bloquer l'enfant.
   */
  readonly mental?: true;
  /** Conseil de Questy à la 1re question de la notion (aucun par défaut). */
  readonly advice?: Advice;
  readonly lesson: Lesson;
  /** Sens de la notion (au moins une phrase attendue) ; facultatif tant que tous les contenus ne l'ont pas. */
  readonly sens?: readonly Sens[];
  /** Niveau maximal de la notion : 3 par défaut, 5 pour les nouvelles notions (docs/adr/0034). */
  readonly levels?: 3 | 5;
  readonly generate: (rng: Rng, level: Level) => QuestionDraft;
  /**
   * Version de la notion (1 par défaut). À incrémenter quand le générateur change les énoncés ou
   * les réponses : l'historique des réponses garde la version avec laquelle l'élève a répondu.
   */
  readonly version?: number;
}

/** Niveau maximal d'une notion (3 si non précisé). */
export const skillLevels = (skill: Pick<Skill, 'levels'> | undefined): 3 | 5 => skill?.levels ?? 3;

/** Version d'une notion (1 si non précisée). */
export const skillVersion = (skill: Pick<Skill, 'version'> | undefined) => skill?.version ?? 1;

/** Domaines des programmes officiels (maths cycles 3 et 4). */
export const DOMAINS = {
  nombres: 'Nombres et calculs',
  grandeurs: 'Grandeurs et mesures',
  geometrie: 'Espace et géométrie',
  donnees: 'Données et probabilités',
  fonctions: 'Proportionnalité, fonctions',
  informatique: 'Pensée informatique',
  langue: 'Langue : grammaire et vocabulaire',
  reperes: 'Repères (lieux et dates)',
  // Matière « Sciences » (collège) : un domaine par discipline.
  'physique-chimie': 'Physique-chimie',
  svt: 'Sciences de la vie et de la Terre',
  technologie: 'Technologie',
  // Matière « Français » et domaines ajoutés par l'ADR 0034 (l'EMC est un domaine de la matière histoire).
  grammaire: 'Grammaire',
  conjugaison: 'Conjugaison',
  orthographe: 'Orthographe',
  vocabulaire: 'Vocabulaire',
  lecture: 'Lecture',
  litterature: 'Littérature',
  histoire: 'Histoire',
  geographie: 'Géographie',
  emc: 'Enseignement moral et civique',
  'comprehension-orale': 'Compréhension orale',
  culture: 'Culture',
} as const;
export type DomainId = keyof typeof DOMAINS;

/** Domaines de la matière Sciences : physique-chimie, SVT et technologie (une matière, trois domaines). */
export const SCIENCES_DOMAINS = ['physique-chimie', 'svt', 'technologie'] as const satisfies readonly DomainId[];
export type SciencesDomain = (typeof SCIENCES_DOMAINS)[number];

/** Combat de boss d'un chapitre : 2 problèmes en contexte puis 1 piège (docs/SPEC.md §6.2 bis). */
export interface BossContent {
  readonly problems: readonly Skill[];
  readonly traps: readonly Skill[];
}

export interface Chapter {
  /** Retiré du programme : plus proposé, seulement affiché dans l'historique. */
  readonly retired?: boolean;
  readonly id: string;
  readonly subject: SubjectId;
  readonly grade: Grade;
  readonly domain: DomainId;
  readonly title: string;
  readonly skills: readonly Skill[];
  /** Absent : boss « À venir ». */
  readonly boss?: BossContent;
}

/**
 * Chapitre de fondamentaux du CE2 : utilisé seulement par l'Épreuve des Origines et l'exploration des
 * prérequis (ADR 0030). Absent de `CHAPTERS` : aucune classe CE2 jouable, aucun menu.
 */
export type EvalChapter = Omit<Chapter, 'grade' | 'boss'> & { readonly grade: 'ce2' };

export interface CheckResult {
  readonly correct: boolean;
  /** Saisie illisible (ex. « 3,,2 ») : on redemande sans compter d'erreur. */
  readonly invalid?: boolean;
  /** Texte à trous, association : réussite de chaque trou ou de chaque paire (correction une à une). */
  readonly parts?: readonly boolean[];
  /** Explication de l'erreur typique reconnue, le cas échéant. */
  readonly why?: Rich;
}

/**
 * Relecture pédagogique d'une notion à une version (docs/adr/0034, point 7) : une ligne par notion et version relue.
 */
export interface Relecture {
  readonly skillId: string;
  /** Version de la notion relue (`Skill.version`, 1 par défaut). */
  readonly version: number;
  /** Lot de production (ex. `fr-cm1-01`). */
  readonly lot: string;
  /** AAAA-MM-JJ. */
  readonly date: string;
  readonly verdict: 'ok' | 'corriger';
}

/** Mot défini dans le glossaire d'une matière (docs/adr/0034, point 8). */
export interface SubjectTerm {
  readonly id: string;
  readonly word: string;
  /** Formes reconnues (minuscules, pluriels compris). */
  readonly forms: readonly string[];
  readonly definition: Rich;
  readonly example: Rich;
}
