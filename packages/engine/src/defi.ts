import type { Level } from '@epicademie/shared';
import { medal, type SkillState } from './srs.ts';

/**
 * Règles des défis partagées. Barème en points (docs/adr/0042-economie-medailles.md) : l'écran
 * l'affiche en direct, le serveur le recalcule pour tenir le record personnel. Déblocage par matière
 * (docs/adr/0048-defis-verrouilles.md).
 */

/** Notions médaillées (bronze ou mieux) qu'il faut dans une matière pour y débloquer les défis. */
export const DEFI_MIN_MEDALS = 5;

/** Accès d'un joueur aux défis d'une matière. */
export interface DefiAccess {
  /** Notions où tirer les questions : médaillées et jouables. */
  readonly skillIds: readonly string[];
  readonly medals: number;
  /** Médailles qu'il reste à gagner (0 : débloqué). */
  readonly missing: number;
  readonly unlocked: boolean;
}

/**
 * Déblocage des défis d'une matière : au moins `DEFI_MIN_MEDALS` notions médaillées, toutes classes
 * confondues. `subjectSkillIds` : les notions de la matière que le joueur peut ouvrir (filtrées par
 * l'appelant) ; une notion désactivée (`disabled`) ne compte pas et n'est pas tirée.
 */
export function defiAccess(
  subjectSkillIds: readonly string[],
  progress: readonly Pick<SkillState, 'skillId' | 'best'>[],
  disabled?: ReadonlySet<string>,
): DefiAccess {
  const medalled = new Set(progress.filter((s) => medal(s) !== 'aucune').map((s) => s.skillId));
  const skillIds = [...new Set(subjectSkillIds)].filter((id) => medalled.has(id) && !disabled?.has(id));
  const missing = Math.max(0, DEFI_MIN_MEDALS - skillIds.length);
  return { skillIds, medals: skillIds.length, missing, unlocked: missing === 0 };
}

/** Points de base selon le niveau de la question. */
export const BASE_BY_LEVEL: Readonly<Record<Level, number>> = { 1: 10, 2: 20, 3: 30, 4: 40, 5: 50 };
/** Supplément pour une réponse saisie (clavier, point) plutôt que choisie parmi des propositions. */
export const TYPED_BONUS = 5;
/**
 * Bonus de rapidité maximal, obtenu en répondant en 0,4 durée de référence ou moins ; nul à partir de 2 durées
 * de référence (pour une référence de 5 s : 2 s et 10 s, comme avant).
 */
export const SPEED_BONUS_MAX = 10;
export const SPEED_FAST_RATIO = 0.4;
export const SPEED_SLOW_RATIO = 2;
/** Multiplicateur de série : +1 toutes les 3 bonnes réponses d'affilée, plafonné à ×5. */
export const COMBO_STEP = 3;
export const COMBO_MAX = 5;

/** Ce qu'il faut d'une question pour la noter (structure d'une question du contenu). */
export interface ScoredQuestion {
  readonly level: Level;
  readonly prompt: string;
  readonly figure?: unknown;
  readonly steps: readonly unknown[];
  readonly answer: { readonly kind: string };
}

/** Multiplicateur de série pour une série de `streak` bonnes réponses (×1 à ×5). */
export const comboOf = (streak: number) => Math.min(COMBO_MAX, 1 + Math.floor(streak / COMBO_STEP));

/** Points de base : niveau de la question, plus un supplément pour une réponse saisie. */
export const basePoints = (level: Level, answerKind: string) =>
  BASE_BY_LEVEL[level] + (answerKind === 'choice' ? 0 : TYPED_BONUS);

/**
 * Durée de référence (s) : temps qu'un élève à l'aise met pour lire, réfléchir et répondre, calculée depuis le
 * contenu de la question. Choix multiple 3 s, saisie 6 s, point à placer ou zone à toucher 7 s ; +1,5 s par niveau au-dessus du 1er ;
 * +0,05 s par caractère de l'énoncé (lecture) ; +0,15 s par caractère de la réponse saisie (`answerText`) ;
 * +2 s avec une figure ; +1 s par étape d'explication au-delà de 2 (problème en plusieurs étapes). Bornée à 3-25 s.
 */
export function referenceSecondsOf(q: ScoredQuestion, answerText: string): number {
  const kind = q.answer.kind;
  const base = kind === 'choice' ? 3 : kind === 'point' || kind === 'zone' ? 7 : 6;
  const typedLen = kind === 'choice' || kind === 'point' || kind === 'zone' ? 0 : answerText.length;
  const t =
    base +
    1.5 * (q.level - 1) +
    0.05 * q.prompt.length +
    0.15 * typedLen +
    (q.figure ? 2 : 0) +
    Math.max(0, q.steps.length - 2);
  return Math.min(25, Math.max(3, t));
}

/** Bonus de rapidité : maximal jusqu'à 0,4 durée de référence, décroît linéairement jusqu'à 0 à 2 durées. */
export function defiSpeedBonus(durationMs: number, referenceS: number): number {
  const fast = SPEED_FAST_RATIO * referenceS * 1000;
  const slow = SPEED_SLOW_RATIO * referenceS * 1000;
  const t = (slow - durationMs) / (slow - fast);
  return Math.round(SPEED_BONUS_MAX * Math.min(1, Math.max(0, t)));
}

/** Coup critique d'un défi : réponse juste assez rapide pour rapporter un bonus de rapidité. */
export const isDefiCritical = (durationMs: number, referenceS: number) => defiSpeedBonus(durationMs, referenceS) > 0;

/**
 * Coefficient de variété (docs/adr/0059-coefficient-de-variete-defis.md) : avec peu de notions en jeu, les
 * questions sont faciles et reviennent souvent ; les points montent donc avec la taille du pool de la partie.
 * min(1, 0,4 + 0,06 × notions) : ×0,46 avec 1 notion, ×0,52 avec 2, ×0,82 avec 7, ×1 dès 10.
 * Calculé en centièmes entiers pour éviter les écarts de virgule flottante.
 */
export const varietyOf = (notions: number) => Math.min(100, 40 + 6 * Math.max(0, notions)) / 100;

/**
 * Points d'une bonne réponse : (base + rapidité) × multiplicateur de la série (qui compte cette réponse) ×
 * coefficient de variété des `notions` en jeu ; arrondi à l'entier, au moins 1.
 */
export function pointsFor(answer: Omit<DefiAnswer, 'correct'>, streakAfter: number, notions: number): number {
  const { level, answerKind, durationMs, referenceS } = answer;
  const raw = (basePoints(level, answerKind) + defiSpeedBonus(durationMs, referenceS)) * comboOf(streakAfter);
  return Math.max(1, Math.round(raw * varietyOf(notions)));
}

/** Réponse d'un défi, dans l'ordre où elle a été donnée. */
export interface DefiAnswer {
  readonly correct: boolean;
  readonly level: Level;
  readonly answerKind: string;
  readonly durationMs: number;
  readonly referenceS: number;
}

/** Score d'un défi à `notions` notions en jeu : somme des points, la série repartant de zéro à chaque erreur. */
export function defiScore(answers: readonly DefiAnswer[], notions: number): number {
  let streak = 0;
  let points = 0;
  for (const a of answers) {
    streak = a.correct ? streak + 1 : 0;
    if (a.correct) points += pointsFor(a, streak, notions);
  }
  return points;
}
