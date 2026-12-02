import type { ReactNode } from 'react';

/**
 * Bannière 3:1 (cadre cartoon, phrase en surimpression sur dégradé) des menus de modes : Mode Histoire, Entraînement,
 * Défis. `badge` : image posée à droite de la bannière (icône du mode pour les défis).
 */
export function ModeBanner({
  src,
  tagline,
  badge,
}: {
  readonly src: string;
  readonly tagline: string;
  readonly badge?: ReactNode;
}) {
  return (
    <div className="cartoon relative overflow-hidden">
      <img src={src} alt="" aria-hidden className="block aspect-[3/1] w-full object-cover" />
      {badge && (
        <span
          aria-hidden
          className="absolute top-1/2 right-[4%] flex -translate-y-[60%] drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)]"
        >
          {badge}
        </span>
      )}
      <p
        className={`font-display text-toon absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pt-6 pb-2 text-xl tracking-wide text-balance sm:text-2xl ${badge ? 'pr-[30%]' : ''}`}
      >
        {tagline}
      </p>
    </div>
  );
}
