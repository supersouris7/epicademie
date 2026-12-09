import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, SensType, Skill } from '../../types.ts';
import { S } from './commun.ts';

/**
 * Outils des notions ajoutées par l’audit de la 3e (ma-3e-audit) : 5 niveaux, source et sens.
 * Programme de référence : cycle 4 en vigueur pour le brevet de la classe de 3e
 * (BOEN n° 31 du 30 juillet 2020, version Éduscol).
 */
const PROGRAMME = 'cycle4-2020';

/** Phrase de « sens » appuyée sur un passage exact du programme du cycle 4. */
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
  why: Sens,
  generate: (rng: Rng, level: Level) => QuestionDraft,
): Skill {
  const s = S(id, title, objective, memo, generate);
  return { ...s, levels: 5, sens: [why], lesson: { ...s.lesson, sources: [PROGRAMME] } };
}
