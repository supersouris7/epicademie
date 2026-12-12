import type { Chapter } from '../../types.ts';
import { developper, equations, natureLitterale, reduire } from './litteralCalculs.ts';
import { formules, substitution, testerEgalite } from './litteralExpressions.ts';
import { motifs } from './litteralMotifs.ts';

export const litteral: Chapter = {
  id: 'm5-litteral',
  subject: 'maths',
  grade: '5e',
  domain: 'nombres',
  title: 'Calcul littéral',
  skills: [motifs, formules, substitution, testerEgalite, natureLitterale, developper, reduire, equations],
};
