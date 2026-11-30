/**
 * Bouton discret de la dernière ligne du HUD (Pause, signalement) : petite pastille sombre de 32 px
 * dans une cible tactile de 44 px.
 */
export function HudButton({
  label,
  onClick,
  children,
}: {
  readonly label: string;
  readonly onClick: () => void;
  readonly children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      // Au-dessus des mises en scène (z-40) ; posé sur le bouton seul pour ne pas enfermer sa fenêtre.
      className="group relative z-40 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-4 focus-visible:outline-offset-0"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1b0f33]/70 text-white ring-1 ring-white/40 group-hover:bg-[#1b0f33]">
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
          {children}
        </svg>
      </span>
    </button>
  );
}
