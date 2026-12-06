import type { CampusTable, CampusVisual } from '@epicademie/shared';
import type { Rng } from '../rng.ts';

/** Cartes des scénarios de la Station de la mare (observé/supposé, comparer à durée égale, vérifier sur plusieurs jours). */

/** Valeurs d'un scénario tiré : variables des gabarits de texte et du carnet. */
export type Values = Readonly<Record<string, string | number>>;

export interface Term {
  readonly word: string;
  readonly definition: string;
}

/** Carte d'une campagne. `correct` et `consequences` ne quittent jamais le serveur. */
export interface CardDef {
  readonly id: string;
  readonly kind: 'tri' | 'methode' | 'comparaison' | 'calcul' | 'recommandation' | 'justification' | 'ordre';
  readonly intro: string | null;
  readonly table: CampusTable | null;
  /** Graphique, grille ou plan dessiné en SVG (facultatif). */
  readonly visual?: CampusVisual | null;
  readonly prompt: string;
  readonly terms: readonly Term[];
  readonly choices: readonly { readonly id: string; readonly label: string }[];
  readonly correct: string;
  /**
   * Conséquence visible de chaque mauvais choix (toutes les clés sauf `correct`). Carte `ordre` : une seule clé `*`
   * (toute mauvaise remise en ordre ; la bonne réponse est les identifiants dans l'ordre, séparés par des virgules).
   */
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

/** Phrase du carnet de décisions (gabarit « J'ai décidé… / Je me suis appuyé sur… »). */
export interface Journal {
  readonly decided: string;
  readonly basedOn: string;
}

/** Une campagne prête à jouer : ses cartes et la phrase du carnet, remplies avec les valeurs du scénario tiré. */
export interface Campaign {
  readonly cards: readonly CardDef[];
  readonly journal: Journal;
}
