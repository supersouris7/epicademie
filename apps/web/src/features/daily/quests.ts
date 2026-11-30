import type { Quest, QuestId } from '@epicademie/shared';

/** Quêtes du jour en mots, et l'écran où chacune se joue. */
export const QUESTS: Readonly<Record<QuestId, { readonly label: string; readonly to: string }>> = {
  medaille: { label: 'Gagne une médaille nouvelle', to: '/jouer/entrainement' },
  seul: { label: 'Trouve 5 réponses seul du premier coup', to: '/jouer/entrainement' },
  boss: { label: 'Affronte un boss', to: '/jouer/boss' },
  decouverte: { label: 'Découvre une notion', to: '/jouer/entrainement' },
  serie: { label: 'Termine une série', to: '/jouer/entrainement' },
};

/** « 3/5 » pour une quête comptée, rien pour une quête en une fois. */
export const questCount = ({ count, target }: Quest): string | null => (target > 1 ? `${count}/${target}` : null);
