import { SUBJECTS, type DuelView, type SubjectId } from '@epicademie/shared';
import type { DuelNotice } from './store.ts';

/** Libellés du Duel : ton de coach, « pas encore » plutôt qu'un mot qui décourage. */

export const subjectName = (id: SubjectId) => SUBJECTS.find((s) => s.id === id)?.name ?? id;

/** Matières d'un duel, en une ligne : « Maths, Anglais ». */
export const subjectsText = (ids: readonly SubjectId[]) => ids.map(subjectName).join(', ');

export const noticeText = (notice: DuelNotice) =>
  notice.kind === 'unavailable'
    ? `${notice.name} n’est pas disponible pour le moment. Réessaie plus tard !`
    : 'Ce duel n’a pas pu démarrer. Tu peux en proposer un autre !';

/** Ce que vient de faire le dernier tir. */
export function shotText({ lastShot, opponent }: DuelView): string | null {
  if (!lastShot) return null;
  const { name } = opponent;
  const { outcome, critical } = lastShot;
  if (lastShot.by === 'you') {
    if (outcome === 'hit') return `${critical ? 'Tir critique ! ' : 'Touché ! '}Une vie en moins pour ${name}.`;
    if (outcome === 'blocked') return `Le bouclier de ${name} arrête ton tir.`;
    return 'Ton tir est dévié : personne n’est touché.';
  }
  if (outcome === 'hit') return `${name} te touche : une vie en moins.`;
  if (outcome === 'blocked') return `Ton bouclier arrête le tir de ${name} !`;
  return `Le tir de ${name} est dévié.`;
}

export function roundText({ roundWinner, opponent }: DuelView): string {
  if (roundWinner === 'you') return 'Cette manche est pour toi !';
  if (roundWinner === 'opponent') return `Manche pour ${opponent.name}. La prochaine est à prendre !`;
  return 'Égalité parfaite : la manche compte pour vous deux !';
}

export interface Outcome {
  readonly title: string;
  readonly line: string;
}

export function outcomeText({ end, winner, opponent }: DuelView): Outcome {
  const { name } = opponent;
  if (end === 'opponent-left') {
    return { title: `${name} a quitté le duel`, line: 'Pas de vainqueur cette fois. On remet ça bientôt ?' };
  }
  if (winner === 'you') return { title: 'Victoire !', line: 'Tes réponses ont fait mouche. Bravo !' };
  if (winner === 'opponent') {
    return { title: 'Pas encore !', line: `${name} remporte ce duel. Chaque question t’entraîne pour le prochain.` };
  }
  return { title: 'Égalité !', line: 'Vous avez fait jeu égal. Une revanche pour vous départager ?' };
}
