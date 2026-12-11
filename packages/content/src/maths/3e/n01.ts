import type { Rng } from '../../rng.ts';
import type { Advice, Level, QuestionDraft, Rich, Sens, SensType, Skill } from '../../types.ts';
import { S } from './commun.ts';

/**
 * Lot ma-3e-n01 (nombres premiers et fractions irréductibles, puissances et notation
 * scientifique) : notions existantes portées à 5 niveaux.
 * Les citations reprennent mot pour mot le programme du cycle 4 en vigueur pour le brevet
 * de la classe de 3e (BOEN n° 31 du 30 juillet 2020).
 */
const PROGRAMME_2020 = 'cycle4-2020';

const sens = (type: SensType, text: string, citation: string): Sens => ({
  type,
  text,
  source: PROGRAMME_2020,
  citation,
});

export const SENS = {
  decomposition: sens(
    'usage',
    'Décomposer un nombre en facteurs premiers, c’est le préparer pour un partage équitable.',
    'Décomposer un nombre entier en produit de facteurs premiers (à la main ou à l’aide d’un logiciel).',
  ),
  premier: sens(
    'usage',
    'Savoir si un nombre est premier règle les problèmes d’engrenages et de conjonctions.',
    'Modéliser et résoudre des problèmes mettant en jeu la divisibilité (engrenages, conjonction de phénomènes, etc.).',
  ),
  irreductible: sens(
    'usage',
    'Une fraction irréductible, c’est la même part écrite le plus simplement possible.',
    'Simplifier une fraction pour la rendre irréductible.',
  ),
  exposantNegatif: sens(
    'usage',
    'Les très petits nombres, comme la taille d’une cellule, s’écrivent avec des puissances négatives.',
    'Puissance d’un nombre (exposants entiers, positifs ou négatifs).',
  ),
  quotientPuissances: sens(
    'usage',
    'Multiplier des puissances de même base, c’est compter tous les facteurs d’un seul coup.',
    'La mise en acte de produits et de quotients de puissances de même base résulte de l’application de la définition plutôt que de celle d’une formule.',
  ),
  notationScientifique: sens(
    'usage',
    'La notation scientifique rend lisibles les très grands et les très petits nombres.',
    'Utiliser diverses représentations d’un même nombre (écriture décimale ou fractionnaire, notation scientifique, repérage sur une droite graduée).',
  ),
  problemesScientifique: sens(
    'usage',
    'Les scientifiques comparent des ordres de grandeur grâce à la notation scientifique.',
    'Les puissances sont introduites pour faciliter l’évaluation d’ordres de grandeurs (notamment en relation avec d’autres disciplines) et la simplification de certaines écritures.',
  ),
} as const;

interface Options {
  readonly mental?: true;
  readonly advice?: Advice;
}

/** Notion reprise du lot : 5 niveaux, `version` 2 (énoncés et réponses changés), sources et sens. */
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
  return {
    ...s,
    levels: 5,
    version: 2,
    sens: why,
    lesson: { ...s.lesson, sources: ['maths-cycle4-2026', PROGRAMME_2020] },
  };
}
