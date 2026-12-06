import type {
  CampusCardKind,
  CampusElement,
  CampusLevelId,
  CampusPlaceId,
  CampusPrice,
  CampusTable,
  SubjectId,
} from '@epicademie/shared';
import type { Rng } from '../rng.ts';

/**
 * Modèle de contenu du Campus (docs/adr/0063, docs/campus.md) : branche → projets → niveaux → campagne → cartes.
 * Un nouveau parcours (maths, informatique, technologie, langues…) ajoute une branche, sans toucher au moteur
 * ni au serveur : les cartes ne sont que des données (texte, tableau, choix, bonne réponse, conséquences).
 */

/** Valeurs d'un scénario tiré : variables des gabarits de texte et du carnet. */
export type Values = Readonly<Record<string, string | number>>;

export interface Term {
  readonly word: string;
  readonly definition: string;
}

/** Carte d'une campagne. `correct` et `consequences` ne quittent jamais le serveur. */
export interface CardDef {
  readonly id: string;
  readonly kind: CampusCardKind;
  readonly intro: string | null;
  readonly table: CampusTable | null;
  readonly prompt: string;
  readonly terms: readonly Term[];
  readonly choices: readonly { readonly id: string; readonly label: string }[];
  readonly correct: string;
  /** Conséquence visible de chaque mauvais choix (toutes les clés sauf `correct`). */
  readonly consequences: Readonly<Record<string, string>>;
}

/** Un scénario : les cartes d'une partie, et les valeurs gardées dans le carnet à la réussite. */
export interface Scenario {
  readonly cards: readonly CardDef[];
  readonly notebook: Values;
  /** Emplacement où la campagne pose le panneau (campagne « Vérifier »), sinon `null`. */
  readonly placed: Site | null;
}

export type Site = 'mare' | 'ruisseau';

/** Source du programme invoquée par un niveau ; `checked` : texte officiel ouvert et lu (sinon à vérifier). */
export interface CampusSource {
  readonly label: string;
  readonly url: string;
  readonly checked: boolean;
}

export interface LevelDef {
  readonly id: CampusLevelId;
  /** Étape de recherche débloquée (Observer, Comparer, Vérifier). */
  readonly stage: string;
  /** Nom du financement. */
  readonly title: string;
  readonly price: CampusPrice;
  /** Ce que le financement débloque, en une phrase. */
  readonly unlocks: string;
  /** Changement visible sur le campus ; `recommande` : l'emplacement que la campagne désigne. */
  readonly change: { readonly place: Site | 'recommande'; readonly element: CampusElement };
  /** Tire un scénario ; `null` : le scénario par défaut (1re partie). */
  readonly generate: (rng: Rng | null) => Scenario;
  /** Phrases du carnet (« J'ai décidé : … », « Je me suis appuyé sur : … ») depuis les valeurs gardées. */
  readonly notebook: (values: Values) => { readonly decision: string; readonly basis: string };
  readonly notions: readonly string[];
  readonly sources: readonly CampusSource[];
}

export interface ProjectDef {
  readonly id: string;
  readonly name: string;
  /** Le problème, en une phrase. */
  readonly problem: string;
  readonly levels: readonly LevelDef[];
}

/** Module permanent acheté en diamants, dont la campagne n'existe pas encore (affiché « Bientôt »). */
export interface ModuleDef {
  readonly id: 'ph';
  readonly title: string;
  readonly stage: string;
  readonly price: CampusPrice;
  readonly unlocks: string;
  readonly available: false;
}

export interface PlaceDef {
  readonly id: CampusPlaceId;
  readonly name: string;
  readonly locked: boolean;
}

export interface BranchDef {
  readonly id: string;
  readonly name: string;
  readonly subjects: readonly SubjectId[];
  readonly icon: string;
  readonly places: readonly PlaceDef[];
  readonly projects: readonly ProjectDef[];
  readonly modules: readonly ModuleDef[];
}

/** Remplit un gabarit `{variable}` ; une variable absente est une erreur (jamais de « undefined » à l'écran). */
export function fill(template: string, values: Values): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = values[key];
    if (value === undefined) throw new Error(`variable {${key}} absente de « ${template} »`);
    return String(value);
  });
}

/** Ordre des choix : mélangé par le générateur d'une partie, fixe pour le scénario par défaut. */
export function arrange<T>(rng: Rng | null, items: readonly T[]): T[] {
  return rng ? rng.shuffle(items) : [...items];
}

/** Choix identifiés a, b, c… dans l'ordre affiché (l'identifiant ne dit rien de la bonne réponse). */
export function lettered<K extends string>(
  items: readonly { readonly key: K; readonly label: string; readonly consequence?: string }[],
  right: K,
): Pick<CardDef, 'choices' | 'correct' | 'consequences'> {
  const ids = items.map((_, i) => String.fromCharCode(97 + i));
  const consequences: Record<string, string> = {};
  items.forEach((item, i) => {
    if (item.key !== right && item.consequence !== undefined) consequences[ids[i] ?? ''] = item.consequence;
  });
  return {
    choices: items.map((item, i) => ({ id: ids[i] ?? '', label: item.label })),
    correct: ids[items.findIndex((item) => item.key === right)] ?? '',
    consequences,
  };
}
