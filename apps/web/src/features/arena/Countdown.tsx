import { useEffect, useState } from 'react';
import { AlertSymbol } from '../../shared/ui/game/AlertSymbol.tsx';

/** Compte à rebours en secondes jusqu'à `deadline` (horodatage ms) ; rouge sur la fin. */
export function Countdown({ deadline }: { readonly deadline: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, []);
  const left = Math.max(0, Math.ceil((deadline - now) / 1000));
  return (
    <span
      role="timer"
      className={`font-display flex items-center gap-1 rounded-full px-3 py-1 text-lg ${left <= 10 ? 'bg-danger text-white' : 'bg-surface-2'}`}
    >
      {left <= 10 && <AlertSymbol />}⏱ {left} s
    </span>
  );
}
