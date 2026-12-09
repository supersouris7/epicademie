import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Sens, Skill } from '../../types.ts';
import { referencesObjets } from './donnees-6e-objets.ts';

type Niveau = (rng: Rng) => QuestionDraft;

/** Notion du chapitre « Matériaux et objets techniques » (6e) : cinq niveaux, sources du chapitre. */
export const notionObjets = (s: {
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
  lesson: { memo: s.memo, ...referencesObjets(...s.faits) },
  generate: (rng, level) => (s.niveaux[level - 1] ?? s.niveaux[0])(rng),
});
