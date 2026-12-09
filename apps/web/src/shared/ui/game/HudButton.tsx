import { useMenuClose } from './gameMenu.tsx';

/**
 * Bouton discret de la dernière ligne du HUD (Pause, signalement) : petite pastille sombre de 32 px
 * dans une cible tactile de 44 px. Dans le menu du téléphone (voir `gameMenu`), un vrai bouton avec son nom.
 */
export function HudButton({
  label,
  shortLabel,
  onClick,
  closeMenu = false,
  children,
}: {
  readonly label: string;
  /** Nom court affiché dans le menu du téléphone (le nom complet reste celui des lecteurs d'écran). */
  readonly shortLabel?: string;
  readonly onClick: () => void;
  /** Dans le menu : le toucher le referme (pas le signalement, dont la fenêtre vit dans le menu). */
  readonly closeMenu?: boolean;
  readonly children: React.ReactNode;
}) {
  const close = useMenuClose();
  if (close)
    return (
      <button
        type="button"
        onClick={() => {
          onClick();
          if (closeMenu) close();
        }}
        aria-label={label}
        className="cartoon cartoon-press bg-surface-2 font-display flex min-h-12 w-full items-center gap-3 px-3 text-left text-base whitespace-nowrap"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden>
          {children}
        </svg>
        {shortLabel ?? label}
      </button>
    );
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      // Au-dessus des mises en scène (z-40) ; posé sur le bouton seul pour ne pas enfermer sa fenêtre.
      className="group relative z-40 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-4 focus-visible:outline-offset-0"
    >
      {/* Icône seule, sans contour ni fond (demande client) : une ombre la garde lisible sur tous les décors. */}
      <span className="flex h-8 w-8 items-center justify-center text-white opacity-90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] group-hover:opacity-100">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
          {children}
        </svg>
      </span>
    </button>
  );
}
