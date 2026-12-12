import type { Quest, QuestId } from '@epicademie/shared';

/**
 * Missions du jour : mot court et icône de chacune, et l'écran où elle se joue. Toucher la pastille
 * mène au jeu qui la remplit.
 */
export const QUESTS: Readonly<Record<QuestId, { readonly label: string; readonly icon: string; readonly to: string }>> =
  {
    medaille: { label: 'Médaille', icon: 'rewards-medals-or', to: '/jouer/entrainement' },
    seul: { label: 'Seul', icon: 'icons-navigation-target', to: '/jouer/entrainement' },
    boss: { label: 'Boss', icon: 'icons-modes-boss', to: '/jouer/boss' },
    decouverte: { label: 'Découverte', icon: 'icons-navigation-lesson', to: '/jouer/entrainement' },
    serie: { label: 'Série', icon: 'icons-resources-streak', to: '/jouer/entrainement' },
  };

/** Avancement compté (« 3/5 »), pour l'anneau de progression ; rien pour une mission en une fois. */
export const questCount = ({ count, target }: Quest): number | null => (target > 1 ? count / target : null);
