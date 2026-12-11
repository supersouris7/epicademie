import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Sens, Skill } from '../../types.ts';
import { referencesObjetsCm1 } from './donnees-cm1-objets.ts';

type Niveau = (rng: Rng) => QuestionDraft;

/** Notion du chapitre « Matériaux et objets techniques » (CM1) : cinq niveaux, sources du chapitre. */
export const notionObjetsCm1 = (s: {
  id: string;
  title: string;
  memo: readonly string[];
  sens: readonly Sens[];
  faits: readonly string[];
  niveaux: readonly [Niveau, Niveau, Niveau, Niveau, Niveau];
}): Skill => ({
  id: s.id,
  title: s.title,
  levels: 5,
  version: 1,
  sens: s.sens,
  lesson: { memo: s.memo, ...referencesObjetsCm1(...s.faits) },
  generate: (rng, level) => (s.niveaux[level - 1] ?? s.niveaux[0])(rng),
});
