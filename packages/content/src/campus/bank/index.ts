import { ENERGIE } from './energie.ts';
import { LANGUES } from './langues.ts';
import { MATHS } from './maths.ts';
import { NATURE } from './nature.ts';
import type { Question } from './question.ts';
import { ROBOTS } from './robots.ts';

export type { Question } from './question.ts';

/** Banque de questions par étape (25 étapes, au moins 12 questions chacune ; 3 sont tirées à chaque chantier). */
export const BANK: Readonly<Record<string, readonly Question[]>> = {
  ...NATURE,
  ...ENERGIE,
  ...ROBOTS,
  ...MATHS,
  ...LANGUES,
};
