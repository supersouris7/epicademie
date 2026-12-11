import type { Quest, QuestId } from '@epicademie/shared';

/** Missions du jour : libellé court de chacune, et l'écran où elle se joue. */
export const QUESTS: Readonly<Record<QuestId, { readonly label: string; readonly to: string }>> = {
  medaille: { label: 'Gagne une nouvelle médaille', to: '/jouer/entrainement' },
  seul: { label: '5 réponses seul du premier coup', to: '/jouer/entrainement' },
  boss: { label: 'Affronte un boss', to: '/jouer/boss' },
  decouverte: { label: 'Découvre une notion', to: '/jouer/entrainement' },
  serie: { label: 'Termine une série', to: '/jouer/entrainement' },
};

/** « 3/5 » pour une mission comptée, rien pour une mission en une fois. */
export const questCount = ({ count, target }: Quest): string | null => (target > 1 ? `${count}/${target}` : null);
