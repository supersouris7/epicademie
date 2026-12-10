import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, SensType, Skill } from '../../types.ts';
import { S } from './commun.ts';

/** Outils des notions ajoutées par l’audit de la 4e (ma-4e-audit) : 5 niveaux, source et sens. */
const PROGRAMME = 'maths-cycle4-2026';

/** Phrase de « sens » appuyée sur le programme de mathématiques du cycle 4. */
export const sens = (type: SensType, text: string, citation: string): Sens => ({
  type,
  text,
  source: PROGRAMME,
  citation,
});

/** Notion à 5 niveaux : objectif officiel, mémo, sens et générateur. */
export function N(
  id: string,
  title: string,
  objective: string,
  memo: readonly Rich[],
  phrases: readonly Sens[],
  generate: (rng: Rng, level: Level) => QuestionDraft,
  mental?: true,
): Skill {
  const s = S(id, title, objective, memo, generate, mental ? { mental } : {});
  return { ...s, levels: 5, sens: phrases, lesson: { ...s.lesson, sources: [PROGRAMME] } };
}
