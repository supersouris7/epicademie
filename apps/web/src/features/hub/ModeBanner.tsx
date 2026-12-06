import { GameButton } from '../../shared/ui/game/GameButton.tsx';

/**
 * Bannière 3:1 (cadre cartoon, phrase en surimpression sur dégradé) des menus Mode Histoire et Entraînement.
 * Le bouton retour est incrusté en haut à gauche du cadre : la bannière reste tout en haut de l'écran.
 */
export function ModeBanner({
  src,
  tagline,
  onBack,
}: {
  readonly src: string;
  readonly tagline: string;
  readonly onBack?: () => void;
}) {
  return (
    <div className="cartoon relative overflow-hidden">
      <img decoding="async" src={src} alt="" aria-hidden className="block aspect-[3/1] w-full object-cover" />
      {onBack && (
        <div className="absolute top-2 left-2 z-10 sm:top-3 sm:left-3">
          <GameButton variant="accent" iconOnly icon="icons-navigation-back" onClick={onBack} aria-label="Retour" />
        </div>
      )}
      <p className="font-display text-toon pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pt-6 pb-2 text-xl tracking-wide sm:text-2xl">
        {tagline}
      </p>
    </div>
  );
}
