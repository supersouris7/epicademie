/** Raccourci « Révisions du jour » (d'une matière ou de toutes). */
export function ReviewButton({ count, onClick }: { readonly count: number; readonly onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cartoon cartoon-press bg-accent flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
    >
      <span className="flex flex-col">
        <span className="text-sm font-bold text-white">Avant d’oublier · {count} notion(s)</span>
        <span className="font-display text-toon text-2xl tracking-wide">Révisions du jour</span>
      </span>
      <span className="font-display text-toon text-3xl" aria-hidden>
        ▶
      </span>
    </button>
  );
}
