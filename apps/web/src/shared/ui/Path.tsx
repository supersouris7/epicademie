import type { ReactNode } from 'react';

/** Parcours en étapes (Entraînement, Mode Histoire) : une liste ordonnée qui mène à un but, en bas. */

/** Étape d'un chemin (notion, chapitre, matière, récompense) : un trait centré mène à la suivante. */
export function PathStep({ last = false, children }: { readonly last?: boolean; readonly children: ReactNode }) {
  return (
    <li className="relative flex flex-col">
      {!last && (
        <span
          aria-hidden
          className="bg-outline/60 absolute top-full left-1/2 h-4 w-1.5 -translate-x-1/2 rounded-full"
        />
      )}
      {children}
    </li>
  );
}

/** Carte d'une étape de récompense en bas d'un chemin. */
export function RewardStep({
  icon,
  title,
  detail,
}: {
  readonly icon: ReactNode;
  readonly title: string;
  readonly detail?: string;
}) {
  return (
    <div className="cartoon bg-surface-2 flex items-center gap-3 p-4">
      {icon}
      <p className="flex min-w-0 flex-1 flex-col">
        <span className="font-display text-xl tracking-wide">{title}</span>
        {detail && <span className="text-muted font-bold">{detail}</span>}
      </p>
    </div>
  );
}
