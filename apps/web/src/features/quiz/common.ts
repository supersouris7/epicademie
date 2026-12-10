import { gradeInfo, type Grade } from '@epicademie/shared';

/** Éléments partagés par l'écran de la famille (hôte) et la page des invités (téléphones) du Quiz TV. */

/** Nom court d'un niveau : « CM2 », « 5e », « Adulte ». */
export const gradeName = (grade: Grade) => gradeInfo(grade).name;

/** « Aux CM2 de jouer ! » (annonce sur l'écran). */
export const announceText = (grade: Grade) =>
  grade === 'adulte' ? 'Aux adultes de jouer !' : `Aux ${gradeName(grade)} de jouer !`;

/** « C'est au tour des CM2 ! » (téléphone des autres niveaux). */
export const turnText = (grade: Grade) =>
  grade === 'adulte' ? 'C’est au tour des adultes !' : `C’est au tour des ${gradeName(grade)} !`;

/** Portrait d'un joueur (planche des portraits du jeu). */
export const avatarSrc = (avatar: string) => `/assets/avatars/${avatar}.webp`;

/** Formes et lettres des quatre réponses : jamais la couleur seule. */
export const SHAPES = ['▲', '◆', '●', '■'] as const;
export const LETTERS = ['A', 'B', 'C', 'D'] as const;
/** Couleurs des réponses (le texte reste lisible dessus, AA) : rouge, bleu, jaune, vert. */
export const ANSWER_STYLES = [
  'bg-[#d92a3f] text-white',
  'bg-[#1f6fe0] text-white',
  'bg-[#ffc61a] text-[#1d1238]',
  'bg-[#3fc944] text-[#1d1238]',
] as const;

/** « 1er » (ou « 1re »), « 2e »… pour une place. */
export const ordinal = (n: number, feminine = false) => (n === 1 ? (feminine ? '1re' : '1er') : `${n}e`);
