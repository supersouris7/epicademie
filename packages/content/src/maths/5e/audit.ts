import { objective } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, SensType, Skill } from '../../types.ts';

/**
 * Outils du lot d'audit de la 5e (ma-5e-audit) : notions du programme du cycle 4 (BO n°10 du 5 mars 2026)
 * absentes des chapitres existants, en 5 niveaux (grille de docs/contenus/README.md §1).
 */
const PROGRAMME = 'maths-cycle4-2026';

/** Phrase « sens » appuyée sur un passage exact du programme. */
export const sens = (type: SensType, text: string, citation: string): Sens => ({
  type,
  text,
  source: PROGRAMME,
  citation,
});

/** Notion à 5 niveaux : objectif officiel, source du registre et sens. */
export function notion(
  id: string,
  title: string,
  officialObjective: string,
  memo: readonly Rich[],
  why: Sens,
  generate: (rng: Rng, level: Level) => QuestionDraft,
): Skill {
  return {
    id,
    title,
    levels: 5,
    sens: [why],
    lesson: { memo, source: objective(officialObjective), sources: [PROGRAMME] },
    generate,
  };
}
