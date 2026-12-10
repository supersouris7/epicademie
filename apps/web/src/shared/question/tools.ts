import { calculatorAllowed, chapterOfAnySkill, toolPolicyOf, type Question, type Skill } from '@epicademie/content';
import type { SubjectId } from '@epicademie/shared';
import type { DockTab } from './PlayDock.tsx';
import { conversionNeeded } from './conversion.ts';

/** Matières où l'on calcule : seules à proposer calculatrice, brouillon et tableau de conversion. */
const NUMERIC_SUBJECTS: readonly SubjectId[] = ['maths', 'sciences'];

/**
 * Règle des outils sur téléphone (la place y est comptée) : calculatrice, brouillon et tableau de conversion
 * n'accompagnent qu'une réponse qui se calcule, c'est-à-dire un nombre ou une fraction. Un QCM, un texte,
 * un ordre, des paires, une zone ou un point se répondent en touchant : aucun outil, l'énoncé garde la place.
 * Ailleurs que sur téléphone, les outils suivent seulement la matière (voir ci-dessous).
 */
export const calculates = (answer: Question['answer']): boolean =>
  answer.kind === 'number' || answer.kind === 'fraction';

/**
 * Onglets d'une question (audit du 21/11/2026, règle des outils du 08/12/2026, docs/adr/0068) :
 * - langues, histoire, géographie : la réponse seule (pas d'outil de calcul) ;
 * - maths et physique-chimie : brouillon toujours ; tableau de conversion quand la notion le prévoit
 *   ou que la question mêle deux unités d'une même grandeur ;
 * - chaque notion porte une politique explicite (`toolPolicy.ts`) déduite de son objectif ;
 * - « Poser une opération » : UNIQUEMENT quand l'objectif est la technique opératoire (`poser`),
 *   pour une réponse en nombre, et jamais avec la calculatrice ;
 * - calculatrice : seulement quand calculer n'est pas l'objectif (`calculatrice`), ou à partir d'un niveau
 *   pour les notions de principe (puissances : petits nombres d'abord) ; jamais pour `aucune`.
 */
export function toolTabs(question: Question, skill: Skill | undefined, phone = false): DockTab[] {
  const subject = chapterOfAnySkill(question.skillId)?.subject;
  if (!subject || !NUMERIC_SUBJECTS.includes(subject)) return ['reponse'];
  if (phone && !calculates(question.answer)) return ['reponse'];
  const tools = skill?.tools ?? [];
  const measured = question.answer.kind === 'number' ? conversionNeeded(question.prompt, question.answer.unit) : null;
  const withNumbers = /\d/.test(question.prompt);
  const policy = toolPolicyOf(question.skillId);
  const posed = policy === 'poser' && question.answer.kind === 'number';
  const calculator = withNumbers && calculatorAllowed(policy, question.level);
  return [
    'reponse',
    ...(posed ? (['operation'] as const) : []),
    ...(calculator ? (['calculatrice'] as const) : []),
    'brouillon',
    ...(tools.length > 0 || measured ? (['conversion'] as const) : []),
  ];
}

/**
 * Hauteur de la zone « Répondre » et outils en portrait (hors téléphone) : assez pour le pavé entier
 * (4 rangées et l'affichage), davantage quand la calculatrice est ouverte (touches de fonction).
 */
const DOCK_HEIGHT =
  'h-[clamp(300px,46dvh,420px)] md:h-[clamp(360px,50dvh,560px)] has-[[data-tool=calc]]:h-[clamp(360px,58dvh,520px)] md:has-[[data-tool=calc]]:h-[clamp(420px,60dvh,640px)] has-[[data-tool=operation]]:h-[clamp(420px,60dvh,560px)] md:has-[[data-tool=operation]]:h-[clamp(440px,62dvh,640px)]';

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
 * Hauteur de l'énoncé et de sa figure : il prend toute la place libre. Sur téléphone, il garde
 * toujours une part de l'écran, même quand un outil est ouvert (la hauteur des figures suit l'état
 * de la zone de réponse : voir index.css).
 */
export const statementSize = (question: Question): string =>
  `flex-1 phone:min-h-[20dvh] typing:min-h-[calc(var(--visible-height)*0.3)]! ${promptSize(question)}`;

/**
 * Hauteur de la zone de réponse, complément de `statementSize`. Sur téléphone, elle suit son
 * contenu : une barre fine au repos, davantage quand un outil est ouvert. Clavier de l'appareil
 * ouvert, elle se limite aussi à son contenu.
 */
export const dockSize = (): string =>
  `shrink-0 ${DOCK_HEIGHT} phone:h-auto! phone:min-h-0 phone:shrink! typing:h-auto! typing:min-h-0!`;
