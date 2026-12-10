import type { Rng } from '../../rng.ts';
import { r } from '../../rational.ts';
import type { Advice, AnswerSpec, Level, QuestionDraft, Rich, Sens, SensType, Skill } from '../../types.ts';
import { sgn } from '../kit.ts';
import { S } from './commun.ts';

/**
 * Lot ma-4e-n03 (translations et symétries, pyramides, cônes et volumes) : notions portées à 5 niveaux.
 * Chaque citation reprend mot pour mot le programme de mathématiques du cycle 4 (BO n°10 du 5 mars 2026).
 */
const PROGRAMME = 'maths-cycle4-2026';

const sens = (type: SensType, text: string, citation: string): Sens => ({ type, text, source: PROGRAMME, citation });

export const SENS = {
  demiTour: sens(
    'usage',
    'Construire le symétrique d’un point par demi-tour fait partie des automatismes de 4e.',
    'Construire le symétrique d’un point par demi-tour.',
  ),
  images: sens(
    'usage',
    'Tu apprends à dire si deux figures sont images l’une de l’autre par un demi-tour, en repérant son centre.',
    'Dire si des figures planes sont images l’une de l’autre par une symétrie axiale (dont on identifie l’axe) ou par un demi-tour (dont on identifie le centre).',
  ),
  translation: sens(
    'usage',
    'Comprendre l’effet d’une translation est un objectif de la 4e.',
    'Comprendre l’effet d’une translation.',
  ),
  pavage: sens(
    'savais-tu',
    'Le programme de 4e cite les pavages d’Escher ou de l’Alhambra en lien avec les translations.',
    'Pavage d’Escher ou de l’Alhambra',
  ),
  conservation: sens(
    'usage',
    'Les translations ont des propriétés de conservation : tu apprends à les connaître et à les utiliser.',
    'Connaitre et utiliser les propriétés de conservations des translations.',
  ),
  solides: sens(
    'usage',
    'En 4e, tu apprends à reconnaître deux nouveaux solides : la pyramide et le cône de révolution.',
    'Reconnaitre des solides (pyramide, cône de révolution).',
  ),
  louvre: sens(
    'histoire',
    'La pyramide du Louvre et les pyramides égyptiennes sont des pyramides.',
    'Lien avec la pyramide du Louvre, les pyramides égyptiennes.',
  ),
  volumePyramideCone: sens(
    'usage',
    'Tu apprends à connaître le volume de la pyramide et celui du cône de révolution.',
    'Connaitre le volume de la pyramide et du cône de révolution.',
  ),
  volumesUsuels: sens(
    'usage',
    'Tu utilises les formules du volume d’un cube, d’un pavé, d’un prisme et d’un cylindre.',
    'Connaitre et utiliser les formules du volume d’un cube, d’un pavé, d’un prisme, d’un cylindre.',
  ),
} as const;

interface Options {
  readonly advice?: Advice;
  readonly mental?: true;
}

/** Notion à 5 niveaux de la 4e : objectif officiel, mémo, sens et générateur. */
export function notion(
  id: string,
  title: string,
  objective: string,
  memo: readonly Rich[],
  phrases: readonly Sens[],
  generate: (rng: Rng, level: Level) => QuestionDraft,
  options: Options = {},
): Skill {
  const s = S(id, title, objective, memo, generate, options);
  return { ...s, levels: 5, version: 2, sens: phrases, lesson: { ...s.lesson, sources: [PROGRAMME] } };
}

/** Coordonnées écrites « (x ; y) », avec le signe moins typographique. */
export const pt = (x: number, y: number) => `(${sgn(x)} ; ${sgn(y)})`;

/** Réponse arrondie à l'unité : la valeur exacte (touche π) ou celle obtenue avec π ≈ 3,14. */
export const rounded = (exact: number, approx: number, unit: string): AnswerSpec => ({
  kind: 'number',
  value: r(Math.round(exact)),
  unit,
  accept: [r(Math.round(approx))],
  round: 0,
});
