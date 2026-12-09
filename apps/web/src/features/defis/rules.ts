import { formatAnswer, type Level, type Question } from '@epicademie/content';
import { comboOf, referenceSecondsOf } from '@epicademie/engine';
import { MAX_DEFI_POINTS } from '@epicademie/shared';

export { comboOf };
export { basePoints, pointsFor, SPEED_BONUS_MAX, defiSpeedBonus as speedBonus } from '@epicademie/engine';

/** Défis (docs/adr/0026-defis.md) : règles pures, testées. */
export type DefiId = 'chrono' | 'survie';

/** Contre-la-montre : durée de départ. */
export const CHRONO_MS = 60_000;
/**
 * Contre-la-montre : temps gagné par bonne réponse = GAIN_RATIO × durée de référence de la question,
 * borné entre GAIN_MIN_S et GAIN_MAX_S. Coefficients réglés par simulation (rules.test.ts) :
 * - 0,5 : un bon joueur qui répond en une durée de référence perd la moitié du temps utilisé, d'où une partie
 *   de 60 s × 1 / (1 − 0,5) ≈ 120 s (cible 90 à 150 s) ; plus de 0,6 rendrait la partie interminable ;
 * - le plancher (1,5 s) et le plafond (10 s) évitent un gain dérisoire sur une question éclair ou trop généreux
 *   sur un problème long ;
 * - une erreur coûte toujours 5 s : un joueur qui devine au hasard ne gagne jamais de temps net.
 */
export const GAIN_RATIO = 0.5;
export const GAIN_MIN_S = 1.5;
export const GAIN_MAX_S = 10;
/** Contre-la-montre : temps perdu par erreur. */
export const WRONG_PENALTY_MS = 5_000;
/** Mise sous pression : les 10 dernières secondes. */
export const PRESSURE_S = 10;

/** Fin de défi sans coffre : comment gagner le prochain. */
export const DEFI_CHEST_HINT = 'Un coffre t’attend quand tu bats ton record avec assez de bonnes réponses !';

/** Record battu mais coffre du jour déjà ouvert : message neutre, sans culpabilisation. */
export const DEFI_CHEST_SPENT =
  'Le coffre du jour pour ce défi est déjà ouvert : tu repars avec des pièces à la place !';

/** Survie : cœurs au départ. */
export const SURVIE_HEARTS = 3;
/** Survie : la difficulté monte toutes les 5 bonnes réponses. */
export const SURVIE_STEP = 5;

/** Niveau de la question : Contre-la-montre alterne 1 et 2 ; Survie monte avec les bonnes réponses. */
export function levelFor(defi: DefiId, correct: number, random: number, maxLevel: Level = 3): Level {
  if (defi === 'chrono') return random < 0.5 ? 1 : 2;
  return Math.min(maxLevel, 1 + Math.floor(correct / SURVIE_STEP)) as Level;
}

export interface DefiScore {
  readonly correct: number;
  readonly answered: number;
  readonly hearts: number;
  /** Score en points. */
  readonly points: number;
  /** Bonnes réponses d'affilée. */
  readonly streak: number;
  /** Temps gagné moins temps perdu (Contre-la-montre), en ms. */
  readonly timeAdjustMs: number;
}

export const INITIAL_SCORE: DefiScore = {
  correct: 0,
  answered: 0,
  hearts: SURVIE_HEARTS,
  points: 0,
  streak: 0,
  timeAdjustMs: 0,
};

/** Durée de référence (s) d'une question (voir `referenceSecondsOf`, @epicademie/engine). */
export const referenceSeconds = (q: Question): number => referenceSecondsOf(q, formatAnswer(q));

/** Temps gagné (ms) par une bonne réponse : GAIN_RATIO × durée de référence, entre GAIN_MIN_S et GAIN_MAX_S. */
export const timeGainMs = (q: Question): number =>
  Math.round(1000 * Math.min(GAIN_MAX_S, Math.max(GAIN_MIN_S, GAIN_RATIO * referenceSeconds(q))));

/** Temps restant (ms) du Contre-la-montre. */
export const remainingMs = (s: DefiScore, elapsedMs: number) => Math.max(0, CHRONO_MS + s.timeAdjustMs - elapsedMs);

/** Fin du défi : temps écoulé (Contre-la-montre) ou plus de cœurs (Survie). */
export const isOver = (defi: DefiId, s: DefiScore, elapsedMs: number) =>
  defi === 'chrono' ? remainingMs(s, elapsedMs) <= 0 : s.hearts <= 0;

/**
 * Réponse : une bonne réponse rapporte `gained` points, `gainMs` de temps et prolonge la série ; une erreur casse la
 * série, coûte 5 s (Contre-la-montre) ou un cœur (Survie).
 */
export const scoreAfter = (defi: DefiId, s: DefiScore, correct: boolean, gained = 0, gainMs = 0): DefiScore => ({
  correct: s.correct + (correct ? 1 : 0),
  answered: s.answered + 1,
  hearts: defi === 'survie' && !correct ? s.hearts - 1 : s.hearts,
  points: s.points + (correct ? gained : 0),
  streak: correct ? s.streak + 1 : 0,
  timeAdjustMs: defi === 'chrono' ? s.timeAdjustMs + (correct ? gainMs : -WRONG_PENALTY_MS) : 0,
});

/**
 * Ancien record gardé sur l'appareil (avant que le serveur ne tienne les records) : relu une fois
 * pour servir de point de départ, puis effacé quand le serveur l'a reçu.
 * Clé « af:defi-pts » : les records en bonnes réponses (« af:defi ») ne sont pas repris.
 */
const key = (defi: DefiId, profileId: string, grade: string, subject: string) =>
  `af:defi-pts:${defi}:${profileId}:${grade}:${subject}`;
export function legacyBest(defi: DefiId, profileId: string, subject: string, grade: string): number {
  try {
    const value = Math.floor(Number(localStorage.getItem(key(defi, profileId, grade, subject)) ?? 0));
    return value > 0 ? Math.min(value, MAX_DEFI_POINTS) : 0;
  } catch {
    return 0;
  }
}
export function forgetLegacyBest(defi: DefiId, profileId: string, subject: string, grade: string): void {
  try {
    localStorage.removeItem(key(defi, profileId, grade, subject));
  } catch {
    // Stockage indisponible : sans conséquence.
  }
}
