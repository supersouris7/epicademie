import { chapterOfAnySkill, type Question, type Skill } from '@epicademie/content';
import type { SubjectId } from '@epicademie/shared';
import type { DockTab } from './PlayDock.tsx';
import { conversionNeeded } from './conversion.ts';

/** Matières où l'on calcule : seules à proposer calculatrice, brouillon et tableau de conversion. */
const NUMERIC_SUBJECTS: readonly SubjectId[] = ['maths', 'sciences'];

/**
 * Onglets d'une question (audit du 21/11/2026) :
 * - langues, histoire, géographie : la réponse seule (pas d'outil de calcul) ;
 * - maths et physique-chimie : brouillon ; calculatrice quand l'énoncé contient des nombres, sauf
 *   quand calculer est l'objectif de la notion (calcul mental) ; tableau de conversion quand la
 *   notion le prévoit ou que la question mêle deux unités d'une même grandeur.
 */
export function toolTabs(question: Question, skill: Skill | undefined): DockTab[] {
  const subject = chapterOfAnySkill(question.skillId)?.subject;
  if (!subject || !NUMERIC_SUBJECTS.includes(subject)) return ['reponse'];
  const tools = skill?.tools ?? [];
  const measured = question.answer.kind === 'number' ? conversionNeeded(question.prompt, question.answer.unit) : null;
  const withNumbers = /\d/.test(question.prompt);
  return [
    'reponse',
    ...(skill?.mental || !withNumbers ? [] : (['calculatrice'] as const)),
    'brouillon',
    ...(tools.length > 0 || measured ? (['conversion'] as const) : []),
  ];
}

/**
 * Hauteur de la zone « Répondre » et outils en portrait (téléphone) : assez pour le pavé entier
 * (4 rangées et l'affichage), davantage quand la calculatrice est ouverte (touches de fonction).
 */
const DOCK_HEIGHT =
  'h-[clamp(300px,46dvh,420px)] md:h-[clamp(360px,50dvh,560px)] has-[[data-tool=calc]]:h-[clamp(360px,58dvh,520px)] md:has-[[data-tool=calc]]:h-[clamp(420px,60dvh,640px)]';

/** Téléphone tenu droit : la place manque en hauteur (variante CSS `phone` d'index.css). */
export const PHONE_PORTRAIT = '(orientation: portrait) and (max-width: 640px)';

/** Réponse en quelques boutons (choix, point) : le pavé peut être bas. */
const isCompact = ({ answer }: Question) => answer.kind === 'choice' || answer.kind === 'point';

/**
 * Hauteur de l'énoncé et de sa figure. Sur téléphone, avec une figure, l'énoncé prend sa hauteur
 * naturelle (la figure reste entière à l'écran) et la zone de réponse se contente du reste. La
 * figure qu'on touche pour répondre y est plus grande.
 */
export function statementSize(question: Question): string {
  if (!question.figure) return 'flex-1';
  const size = 'flex-1 phone:flex-[0_1_auto]';
  return question.answer.kind === 'point' ? `${size} phone:[--figure-max:28dvh]` : size;
}

/** Hauteur de la zone de réponse, complément de `statementSize`. */
export function dockSize(question: Question): string {
  if (!question.figure) return `shrink-0 ${DOCK_HEIGHT}`;
  const min = isCompact(question)
    ? 'phone:min-h-[190px]'
    : 'phone:min-h-[310px] phone:has-[[data-tool=calc]]:min-h-[360px]';
  return `shrink-0 ${DOCK_HEIGHT} phone:h-auto! phone:flex-1! ${min}`;
}
