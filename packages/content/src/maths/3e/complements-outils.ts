import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, SensType, Skill } from '../../types.ts';
import { S } from './commun.ts';

/**
 * Outils des notions ajoutées par l’audit de la 3e (ma-3e-audit) : 5 niveaux, source et sens.
 * Programme de référence : cycle 4 en vigueur pour le brevet de la classe de 3e
 * (arrêté du 18 février 2026, BO n° 10).
 */
const PROGRAMME = 'maths-cycle4-2026';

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

type Options = Parameters<typeof S>[5];

/**
 * Notion existante reprise à 5 niveaux par un lot `-nXX` : identifiant conservé, `version` relevée à 2
 * (les énoncés changent), sens et source du registre ajoutés.
 */
export function N2(
  id: string,
  title: string,
  objective: string,
  memo: readonly Rich[],
  why: Sens | readonly Sens[],
  generate: (rng: Rng, level: Level) => QuestionDraft,
  options?: Options,
): Skill {
  const s = S(id, title, objective, memo, generate, options);
  const sensList: readonly Sens[] = Array.isArray(why) ? (why as readonly Sens[]) : [why as Sens];
  return { ...s, levels: 5, version: 2, sens: sensList, lesson: { ...s.lesson, sources: [PROGRAMME] } };
}
