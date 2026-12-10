const LOCK =
  'M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1Zm2 0h6V7a3 3 0 0 0-6 0v3Z';

/** Cadenas gris sur rond noir (couleurs explicites, indépendantes de tout filtre du parent). */
export const LOCK_GRAY = '#7d7d7d';
export const LOCK_DISC = '#080808';

/**
 * Cadenas des éléments verrouillés : en bas à droite de l'image (~28 % de sa largeur). À placer dans un
 * parent `relative` qui épouse l'image ; l'image elle-même est grisée par le parent, pas par ce composant.
 * Décoratif : le texte voisin dit déjà « verrouillé ».
 */
export function LockBadge({ className = '' }: { readonly className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-testid="lock-badge"
      className={`pointer-events-none absolute right-[2%] bottom-[4%] grid aspect-square w-[28%] place-items-center rounded-full ${className}`}
      style={{ background: LOCK_DISC }}
    >
      <svg viewBox="0 0 24 24" className="h-3/5 w-3/5">
        <path fill={LOCK_GRAY} d={LOCK} />
      </svg>
    </span>
  );
}

/** Même cadenas, en ligne (sans image à coiffer) : bouton ou pastille verrouillés. */
export function LockIcon({ size }: { readonly size: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-grid shrink-0 place-items-center rounded-full"
      style={{ width: size, height: size, background: LOCK_DISC }}
    >
      <svg viewBox="0 0 24 24" style={{ width: size * 0.6, height: size * 0.6 }}>
        <path fill={LOCK_GRAY} d={LOCK} />
      </svg>
    </span>
  );
}

/** Image grisée du même gris que dans « Mes titres ». */
export const LOCKED_IMAGE_FILTER = 'grayscale(1) brightness(0.6)';
