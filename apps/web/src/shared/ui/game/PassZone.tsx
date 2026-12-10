import { useEffect, useRef } from 'react';

/** Petit délai avant de pouvoir passer une étape (évite le double-toucher), en millisecondes. */
export const PASS_DELAY_MS = 600;

/**
 * Zone invisible plein écran : un toucher, un clic ou Entrée/Espace passe à la suite des dialogues
 * (aucun bouton visible). Elle prend le focus clavier et ignore les touchers des premiers instants
 * (au début seulement : ensuite, chaque toucher compte).
 */
export function PassZone({ onPass, className = 'absolute inset-0 z-10' }: { onPass: () => void; className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const ready = useRef(false);
  useEffect(() => {
    ref.current?.focus();
    ready.current = false;
    const t = window.setTimeout(() => {
      ready.current = true;
    }, PASS_DELAY_MS);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <button
      ref={ref}
      type="button"
      aria-label="Passer"
      onClick={() => ready.current && onPass()}
      className={`${className} cursor-pointer outline-none`}
    />
  );
}
