import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, SensType, Skill } from '../../types.ts';
import { MINUS } from '../kit.ts';
import { S } from './commun.ts';

/**
 * Lot ma-4e-n02 (puissances, racine carrée, calcul littéral et équations) : notions portées à 5 niveaux.
 * Chaque citation reprend mot pour mot le programme de mathématiques du cycle 4 (BO n°10 du 5 mars 2026).
 */
const PROGRAMME = 'maths-cycle4-2026';

const sens = (type: SensType, text: string, citation: string): Sens => ({ type, text, source: PROGRAMME, citation });

export const SENS = {
  produitItere: sens(
    'usage',
    'Les puissances servent à compter des situations qui se répètent, comme un produit répété.',
    'L’apprentissage des puissances se fonde sur des situations mathématiques illustrant, par exemple, un produit itéré, comme le comptage de situations répétitives',
  ),
  grandsNombres: sens(
    'usage',
    'Les puissances de dix écrivent les grands nombres de l’astronomie ou de l’informatique.',
    'L’apprentissage des puissances de dix prend appui sur des grands nombres issus de domaines scientifiques ou technologiques tels que l’astronomie, les sciences physiques, l’informatique, le traitement de l’information, pour ce qui est des exposants positifs.',
  ),
  prefixes: sens(
    'savais-tu',
    'Des préfixes, de nano à giga, désignent les puissances de dix.',
    'On introduit en fonction des besoins les préfixes des puissances de dix de nano à giga.',
  ),
  carreAire: sens(
    'usage',
    'La racine carrée donne le côté d’un carré dont tu connais l’aire.',
    'La racine carrée est introduite, en lien avec des situations géométriques (longueur du côté d’un carré d’aire donnée, théorème de Pythagore).',
  ),
  racineDeux: sens(
    'savais-tu',
    'La racine carrée de 2 n’est pas un nombre décimal.',
    '√2 n’est pas décimal (démonstration par l’absurde en considérant le chiffre des unités).',
  ),
  irrationnels: sens(
    'savais-tu',
    'Il existe des nombres irrationnels, liés à l’aire d’un carré et à la longueur de son côté.',
    'Découverte de l’existence de nombres irrationnels (lien entre l’aire d’un carré et la longueur d’un de ses côtés).',
  ),
  generaliser: sens(
    'usage',
    'Le calcul littéral permet de généraliser, de démontrer et de modéliser.',
    'Son objectif principal est de permettre la généralisation, la démonstration et la modélisation.',
  ),
  demontrer: sens(
    'usage',
    'Le calcul algébrique sert à produire des démonstrations.',
    'Utiliser le calcul algébrique pour produire des démonstrations.',
  ),
  formules: sens(
    'usage',
    'Tu apprends à produire des formules, par exemple pour l’aire de formes simples.',
    'Produire des formules et tester leur vraisemblance : aires de formes géométriques simples, nombres pairs/impairs, etc.',
  ),
  validation: sens(
    'savais-tu',
    'Le calcul littéral reste relié aux nombres, ce qui permet de valider les expressions obtenues.',
    'tout en restant connecté à celui-ci afin d’assurer une validation des expressions obtenues.',
  ),
  alJabr: sens(
    'histoire',
    'Al Khwarizmi appelait « Al-jabr » la résolution d’équations du type x + b = c.',
    'Spécificité de la résolution des équations du type 𝑥 + b = c (« Al-jabr ») et du type a𝑥 = c (« Al-hatt ») chez Al Khwarizmi.',
  ),
  chose: sens(
    'histoire',
    'Al Khwarizmi résolvait les problèmes en faisant appel à la « chose » qu’on cherche.',
    'Lien avec Al Khwarizmi pour qui la résolution des problèmes fait appel à la « chose » qu’on cherche.',
  ),
  concret: sens(
    'usage',
    'Le calcul littéral sert à résoudre des problèmes concrets, qui en justifient l’usage.',
    'Il doit ainsi être intégré à la résolution de problèmes concrets ou internes aux mathématiques, qui en justifient l’usage et en renforcent la pertinence.',
  ),
} as const;

interface Options {
  readonly mental?: true;
}

/** Notion à 5 niveaux (version 2) : objectif officiel, source du registre et sens. */
export function notion(
  id: string,
  title: string,
  officialObjective: string,
  memo: readonly Rich[],
  why: readonly Sens[],
  generate: (rng: Rng, level: Level) => QuestionDraft,
  options: Options = {},
): Skill {
  const s = S(id, title, officialObjective, memo, generate, options);
  return { ...s, levels: 5, version: 2, sens: why, lesson: { ...s.lesson, sources: [PROGRAMME] } };
}

/** Terme « + b » ou « − b » (b > 0 ou < 0), avec espaces : « + 5 », « − 3 ». */
export const plus = (b: number) => `${b < 0 ? MINUS : '+'} ${Math.abs(b)}`;

/** Coefficient devant x : 1 → « x », −1 → « −x », sinon « 3x » ou « −3x ». */
export const coef = (a: number) => (a === 1 ? 'x' : a === -1 ? `${MINUS}x` : `${a < 0 ? MINUS : ''}${Math.abs(a)}x`);

/** Expression ax + b écrite proprement (b non nul). */
export const lin = (a: number, b: number) => `${coef(a)} ${plus(b)}`;
