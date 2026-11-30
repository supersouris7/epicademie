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

/** Dessins qui se réduisent sur téléphone sans devenir illisibles (voir `Figure`). */
export const SHRINKABLE_FIGURES: ReadonlySet<string> = new Set([
  'bars',
  'chart',
  'disk',
  'grid',
  'parallels',
  'polygon',
  'solid',
]);

/** Avec une figure, sur téléphone, l'énoncé est écrit un peu plus petit (explication comprise). */
export const promptSize = ({ figure }: Question) => (figure ? 'phone:[&_h1]:text-xl' : '');

/**
 * Hauteur de l'énoncé et de sa figure. Sur téléphone, avec une figure, l'énoncé prend sa hauteur
 * naturelle (la figure reste entière à l'écran), écrit un peu plus petit, et la zone de réponse se
 * contente du reste. La figure qu'on touche pour répondre y est plus grande.
 */
export function statementSize(question: Question): string {
  if (!question.figure) return 'flex-1';
  const size = `flex-1 phone:flex-[0_1_auto] ${promptSize(question)}`;
  return question.answer.kind === 'point' ? `${size} phone:[--figure-max:28dvh]` : size;
}

/**
 * Hauteur minimale de la zone de réponse sur téléphone avec une figure. Pavé : touches d'au moins
 * 44 px, même calculatrice fermée (la fraction empile deux cases au-dessus). QCM : tous les
 * boutons quand le dessin peut se réduire ; sinon la figure passe avant et les réponses défilent.
 */
function phoneMinHeight({ answer, figure }: Question): string {
  if (answer.kind === 'point') return 'phone:min-h-[190px]';
  if (answer.kind === 'choice') {
    if (answer.options.length <= 2 || !figure || !SHRINKABLE_FIGURES.has(figure.kind)) return 'phone:min-h-[190px]';
    return answer.options.length === 3 ? 'phone:min-h-[260px]' : 'phone:min-h-[320px]';
  }
  const pad = answer.kind === 'fraction' ? 'phone:min-h-[376px]' : 'phone:min-h-[320px]';
  return `${pad} phone:has-[[data-tool=calc]]:min-h-[376px]`;
}

/** Hauteur de la zone de réponse, complément de `statementSize`. */
export function dockSize(question: Question): string {
  if (!question.figure) {
    // Clavier sur téléphone : un peu plus haut, pour des touches d'accents de 44 px.
    const keyboard = question.answer.kind === 'text' ? ' phone:h-[clamp(360px,48dvh,420px)]' : '';
    return `shrink-0 ${DOCK_HEIGHT}${keyboard}`;
  }
  return `shrink-0 ${DOCK_HEIGHT} phone:h-auto! phone:flex-1! ${phoneMinHeight(question)}`;
}
