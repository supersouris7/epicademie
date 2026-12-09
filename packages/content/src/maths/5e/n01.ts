import { objective } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { Advice, Level, QuestionDraft, Rich, Sens, SensType, Skill } from '../../types.ts';

/**
 * Lot ma-5e-n01 (calcul mental, opérations et priorités) : notions portées à 5 niveaux. Chaque citation reprend
 * mot pour mot le programme de mathématiques du cycle 4 (BO n°10 du 5 mars 2026).
 */
const PROGRAMME = 'maths-cycle4-2026';

const sens = (type: SensType, text: string, citation: string): Sens => ({ type, text, source: PROGRAMME, citation });

export const SENS = {
  memoire: sens(
    'usage',
    'Des réflexes de calcul bien appris libèrent ta mémoire pour les problèmes difficiles.',
    'En libérant la mémoire de travail, ils permettent aux élèves de se concentrer sur des tâches complexes',
  ),
  mental: sens(
    'savais-tu',
    'Même avec une calculatrice, le calcul de tête reste un grand objectif au collège.',
    'l’usage de la calculatrice ne doit jamais se substituer à l’acquisition de compétences techniques fondamentales. Le calcul mental, le calcul réfléchi et le calcul posé restent des objectifs majeurs du cycle 4',
  ),
  coherence: sens(
    'usage',
    'Les ordres de grandeur t’aident à vérifier qu’un résultat est cohérent.',
    'la vérification de la cohérence des résultats à travers la maitrise des ordres de grandeurs',
  ),
  tomates: sens(
    'usage',
    'Avec le prix d’un kilo de tomates, tu peux calculer le prix de 4,3 kg.',
    'si l’on connait le prix d’un kilogramme de tomates, on sait comment calculer le prix de 3 kg ou de 4,3 kg de tomates',
  ),
  prefixes: sens(
    'savais-tu',
    'Des préfixes, de nano à giga, désignent des puissances de dix et servent aux conversions.',
    'les préfixes des puissances de dix de nano à giga. On fait le lien avec les conversions',
  ),
  machine: sens(
    'usage',
    'Une calculatrice a des limites : son résultat demande à être bien interprété.',
    'à interpréter correctement les résultats fournis par la machine et à en comprendre les limites',
  ),
  mots: sens(
    'usage',
    'Mettre en mots ta façon de calculer t’aide à la retenir et à prendre du recul.',
    'Verbaliser, c’est mettre en mots une idée, une procédure ou une stratégie, ce qui favorise à la fois la mémorisation et la prise de recul',
  ),
  algorithme: sens(
    'savais-tu',
    'La pensée informatique aide à comprendre la place des algorithmes dans le monde actuel.',
    'La locution « pensée informatique » englobe une attitude intellectuelle et un ensemble de savoirs et savoir-faire essentiels pour comprendre les enjeux contemporains liés à la place des algorithmes',
  ),
  lettres: sens(
    'usage',
    'La distributivité te servira aussi à développer et factoriser des expressions avec des lettres.',
    'Connaitre et utiliser la distributivité simple pour développer et factoriser une expression algébrique',
  ),
  fractions: sens(
    'usage',
    'Les multiples et les diviseurs servent avec les fractions et pour résoudre des problèmes.',
    'Les multiples et les diviseurs sont utilisés en lien avec les fractions, mais également dans le cadre de résolution de problèmes',
  ),
  premiers: sens(
    'savais-tu',
    'Il existe une infinité de nombres premiers.',
    'existence d’un nombre infini de nombres premiers',
  ),
} as const;

interface Options {
  readonly mental?: true;
  readonly advice?: Advice;
  readonly version?: number;
}

/** Notion à 5 niveaux : objectif officiel, source du registre et sens. */
export function notion(
  id: string,
  title: string,
  officialObjective: string,
  memo: readonly Rich[],
  why: readonly Sens[],
  generate: (rng: Rng, level: Level) => QuestionDraft,
  { version = 2, ...options }: Options = {},
): Skill {
  return {
    id,
    title,
    levels: 5,
    version,
    ...options,
    sens: why,
    lesson: { memo, source: objective(officialObjective), sources: [PROGRAMME] },
    generate,
  };
}
