import { useCallback, useRef, useState } from 'react';

/** Horloge d'une partie : le temps du navigateur, figé pendant les pauses (qui ne comptent pas). */
export function useGameClock() {
  const pausedAt = useRef<number | null>(null);
  const pausedTotal = useRef(0);
  const [paused, setState] = useState(false);
  const now = useCallback(() => (pausedAt.current ?? performance.now()) - pausedTotal.current, []);
  const setPaused = useCallback((on: boolean) => {
    if (on) pausedAt.current ??= performance.now();
    else if (pausedAt.current !== null) {
      pausedTotal.current += performance.now() - pausedAt.current;
      pausedAt.current = null;
    }
    setState(on);
  }, []);
  return { now, paused, setPaused };
}
