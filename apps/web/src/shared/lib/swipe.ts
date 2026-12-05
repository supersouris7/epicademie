import { useRef, type TouchEvent } from 'react';
import type { Grade } from '@epicademie/shared';

/** Distance horizontale minimale (px) d'un glissement volontaire. */
export const SWIPE_MIN_PX = 50;

/** Glissement horizontal net : assez long, et nettement plus horizontal que vertical (le défilement reste libre). */
export function swipeDirection(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dx) <= SWIPE_MIN_PX || Math.abs(dx) <= 2 * Math.abs(dy)) return 0;
  return dx < 0 ? 1 : -1;
}

export interface SwipeHandlers {
  readonly onTouchStart: (e: TouchEvent) => void;
  readonly onTouchEnd: (e: TouchEvent) => void;
  readonly onTouchCancel: () => void;
}

/** Détecte un glissement du pouce : gauche = 1 (suivant), droite = -1 (précédent). */
export function useSwipe(onSwipe: (direction: -1 | 1) => void): SwipeHandlers {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart: (e) => {
      const t = e.touches.length === 1 ? e.touches[0] : undefined;
      start.current = t ? { x: t.clientX, y: t.clientY } : null;
    },
    onTouchEnd: (e) => {
      const from = start.current;
      const t = e.changedTouches[0];
      start.current = null;
      if (!from || !t) return;
      const direction = swipeDirection(t.clientX - from.x, t.clientY - from.y);
      if (direction !== 0) onSwipe(direction);
    },
    onTouchCancel: () => {
      start.current = null;
    },
  };
}

/** Glisser = classe suivante / précédente, dans les bornes des classes disponibles. */
export function useGradeSwipe(grades: readonly Grade[], value: Grade, onChange: (g: Grade) => void): SwipeHandlers {
  return useSwipe((direction) => {
    const target = grades[grades.indexOf(value) + direction];
    if (target !== undefined) onChange(target);
  });
}
