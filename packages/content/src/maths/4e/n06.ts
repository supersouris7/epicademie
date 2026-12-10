import type { Rng } from '../../rng.ts';
import type { Advice, Level, QuestionDraft, Rich, Sens, SensType, Skill } from '../../types.ts';
import { S } from './commun.ts';

/**
 * Lot ma-4e-n06 (proportionnalité et pourcentages, programmes de calcul et fonctions,
 * algorithmique) : notions portées à 5 niveaux.
 * Chaque citation reprend mot pour mot le programme de mathématiques du cycle 4 (BO n°10 du 5 mars 2026).
 */
const PROGRAMME = 'maths-cycle4-2026';

const sens = (type: SensType, text: string, citation: string): Sens => ({ type, text, source: PROGRAMME, citation });

export const SENS = {
  quatriemeProportionnelle: sens(
    'usage',
    'Au marché, le prix se calcule au poids : la quatrième proportionnelle te fait payer le juste prix.',
    'Identifier des situations de proportionnalité dans des contextes concrets (prix, recettes, distances, échelles).',
  ),
  coefficient: sens(
    'usage',
    'En période de soldes, le coefficient multiplicateur calcule le nouveau prix en une seule opération.',
    'Rendre compte d’une augmentation ou une diminution exprimée en pourcentages au moyen d’un coefficient multiplicateur',
  ),
  partage: sens(
    'usage',
    'Partager une cagnotte selon le temps de chacun, c’est un partage proportionnel.',
    'Résoudre des problèmes de partage proportionnel.',
  ),
  vitesse: sens(
    'usage',
    'Ta vitesse moyenne dit combien de kilomètres tu parcours en une heure.',
    'Utiliser des grandeurs quotients, avec ou sans unités.',
  ),
  programmeCalcul: sens(
    'usage',
    'Un programme de calcul enchaîne les opérations dans l’ordre, sans te tromper.',
    'Savoir appliquer un programme de calcul à deux (plusieurs) étapes à un nombre simple puis à une variable.',
  ),
  remonter: sens(
    'usage',
    'Remonter un programme de calcul, c’est retrouver le nombre choisi au départ.',
    'Savoir retrouver le nombre de départ après avoir remonté un programme de calcul simple.',
  ),
  formule: sens(
    'usage',
    'Une formule donne le prix total avant même d’avoir tout compté.',
    'Produire une formule littérale représentant la dépendance d’une grandeur en fonction d’une autre.',
  ),
  graphique: sens(
    'usage',
    'Sur un graphique, la hauteur de la courbe donne la valeur cherchée.',
    'En quatrième, on donne des exemples où on utilise une formule, un graphique ou un tableau de valeurs pour traduire la dépendance d’une grandeur en fonction d’une autre.',
  ),
  conditionnelle: sens(
    'usage',
    'Une instruction conditionnelle choisit quoi faire selon un test.',
    'Écrire des instructions conditionnelles.',
  ),
  variable: sens(
    'usage',
    'Une variable garde en mémoire le score qui change à chaque tour.',
    'Manipuler une variable.',
  ),
  modifier: sens(
    'usage',
    'Changer un paramètre d’un programme change le résultat final.',
    'Modifier un programme donné pour changer son comportement.',
  ),
} as const;

interface Options {
  readonly mental?: true;
  readonly advice?: Advice;
}

/** Notion reprise du lot : 5 niveaux, `version` 2 (énoncés et réponses changés), source et sens. */
export function notion(
  id: string,
  title: string,
  officialObjective: string,
  memo: readonly Rich[],
  why: readonly Sens[],
  generate: (rng: Rng, level: Level) => QuestionDraft,
  options: Options = {},
): Skill {
  const s = S(id, title, officialObjective, memo, generate, options);
  return { ...s, levels: 5, version: 2, sens: why, lesson: { ...s.lesson, sources: [PROGRAMME] } };
}
