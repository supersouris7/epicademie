import type { Chapter, Skill } from '../../types.ts';
import { addition, dunNombre, problemes, soustraction } from './fractionsCalculs.ts';
import { comparer, egales, entier } from './fractionsComparer.ts';
import { decimales, droite, quotient } from './fractionsNombres.ts';

/** Conseil de brouillon : notions où l'on écrit des étapes. */
const draft = (s: Skill): Skill => ({ ...s, advice: 'brouillon' });

export const fractions: Chapter = {
  id: 'm5-fractions',
  subject: 'maths',
  grade: '5e',
  domain: 'nombres',
  title: 'Fractions',
  skills: [
    decimales,
    quotient,
    droite,
    draft(egales),
    draft(comparer),
    entier,
    draft(addition),
    draft(soustraction),
    dunNombre,
    draft(problemes),
  ],
};
