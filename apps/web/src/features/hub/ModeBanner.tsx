/** Bannière 3:1 (cadre cartoon, phrase en surimpression sur dégradé) des menus Mode Histoire et Entraînement. */
export function ModeBanner({ src, tagline }: { readonly src: string; readonly tagline: string }) {
  return (
    <div className="cartoon relative overflow-hidden">
      <img src={src} alt="" aria-hidden className="block aspect-[3/1] w-full object-cover" />
      <p className="font-display text-toon absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pt-6 pb-2 text-xl tracking-wide sm:text-2xl">
        {tagline}
      </p>
    </div>
  );
}
