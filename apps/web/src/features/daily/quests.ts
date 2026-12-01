import type { Quest, QuestId } from '@epicademie/shared';

/** Missions du jour : mot court affiché, phrase complète lue, icône, et l'écran où chacune se joue. */
export const QUESTS: Readonly<
  Record<QuestId, { readonly word: string; readonly label: string; readonly icon: string; readonly to: string }>
> = {
  medaille: {
    word: 'Médaille',
    label: 'Gagne une médaille nouvelle',
    icon: 'rewards-medals-or',
    to: '/jouer/entrainement',
  },
  seul: {
    word: 'Sans aide',
    label: 'Trouve 5 réponses seul du premier coup',
    icon: 'icons-navigation-target',
    to: '/jouer/entrainement',
  },
  boss: { word: 'Boss', label: 'Affronte un boss', icon: 'icons-modes-boss', to: '/jouer/boss' },
  decouverte: {
    word: 'Nouveau',
    label: 'Découvre une notion',
    icon: 'icons-navigation-lesson',
    to: '/jouer/entrainement',
  },
  serie: { word: 'Série', label: 'Termine une série', icon: 'icons-modes-entrainement', to: '/jouer/entrainement' },
};

/** « 3/5 » pour une mission comptée, rien pour une mission en une fois. */
export const questCount = ({ count, target }: Quest): string | null => (target > 1 ? `${count}/${target}` : null);
