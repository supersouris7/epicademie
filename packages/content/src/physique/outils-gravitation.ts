import { choice } from '../build.ts';
import { dec, r, type Rational } from '../rational.ts';
import type { Rng } from '../rng.ts';
import type { QuestionDraft } from '../types.ts';

/** Outils communs aux notions du chapitre « Gravitation et poids » (3e). */

/** Un QCM : la bonne proposition, les erreurs typiques expliquées, le rappel et la première démarche guidée. */
export interface Qcm {
  readonly question: string;
  readonly bon: string;
  readonly faux: readonly (readonly [string, string])[];
  /** Rappel de cours, avant la réponse en gras. */
  readonly repere: string;
  /** Première bulle : ce qu’il faut faire pour commencer. */
  readonly demarche: string;
  readonly hint: string;
}

export function qcm(rng: Rng, q: Qcm, targetSeconds = 30): QuestionDraft {
  const { answer, traps } = choice(
    rng,
    q.bon,
    q.faux.map(([label, why]) => ({ label, why })),
  );
  return {
    prompt: q.question,
    answer,
    traps,
    hint: q.hint,
    steps: [q.demarche, `Rappelle-toi : ${q.repere}`, `Choisis donc : **${q.bon.replace(/\.$/, '')}**.`],
    targetSeconds,
  };
}

/** Astres des exercices : l’intensité de la pesanteur g est toujours donnée dans l’énoncé. */
export interface Astre {
  readonly id: 'terre' | 'lune';
  /** « sur la Terre ». */
  readonly lieu: string;
  readonly g: Rational;
  /** g écrit comme dans l’énoncé (virgule décimale). */
  readonly gTexte: string;
}

export const TERRE: Astre = { id: 'terre', lieu: 'sur la Terre', g: r(10), gTexte: '10' };
export const LUNE: Astre = { id: 'lune', lieu: 'sur la Lune', g: dec(16, 1), gTexte: '1,6' };

/** Variantes d’écriture d’un résultat saisi, avec ou sans unité. */
export const ecritures = (valeur: number, unite: string): string[] => [
  String(valeur),
  `${valeur} ${unite}`,
  `${valeur}${unite}`,
];
