import { useState } from 'react';
import type { DuelView } from '@epicademie/shared';

/**
 * Bonnes réponses d'affilée du joueur de cet appareil, lues dans les tirs reçus du serveur (pour le
 * décor seulement : les boucliers restent comptés par le serveur). Repart de zéro à chaque manche ;
 * un tir manqué à la lecture (coupure) interrompt la série.
 */
export interface Streak {
  /** Duel et manche suivis. */
  readonly round: string;
  /** Numéro du dernier tir lu. */
  readonly shot: number;
  readonly count: number;
}

const roundKey = (view: DuelView) => `${view.id}:${view.round}`;

export const startStreak = (view: DuelView): Streak => ({
  round: roundKey(view),
  shot: view.lastShot?.n ?? 0,
  count: 0,
});

/** Série après ce nouvel état du duel ; le même objet si rien n'a changé. */
export function followStreak(streak: Streak, view: DuelView): Streak {
  if (streak.round !== roundKey(view)) return startStreak(view);
  const last = view.lastShot;
  if (!last || last.n === streak.shot) return streak;
  const before = last.n === streak.shot + 1 ? streak.count : 0;
  if (last.by !== 'you') return { ...streak, shot: last.n, count: before };
  return { ...streak, shot: last.n, count: last.outcome === 'missed' ? 0 : before + 1 };
}

export function useStreak(view: DuelView) {
  const [streak, setStreak] = useState(() => startStreak(view));
  const next = followStreak(streak, view);
  if (next !== streak) setStreak(next);
  return next.count;
}
