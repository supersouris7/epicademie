import { useEffect, useRef, type ReactNode } from 'react';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';

/** Fiche ou panneau du campus : feuille qui monte du bas (smartphone) ou fenêtre centrée ; Échap ou le fond la ferment. */
export function Sheet({
  title,
  onClose,
  children,
}: {
  readonly title: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center sm:p-4">
      <div aria-hidden className="absolute inset-0 bg-black/55" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="cartoon bg-surface relative flex max-h-[88dvh] w-full max-w-lg flex-col gap-3 overflow-y-auto rounded-b-none p-4 outline-none sm:rounded-b-[inherit]"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-toon text-2xl leading-tight">{title}</h2>
          <GameButton
            variant="surface"
            size="sm"
            iconOnly
            icon="icons-navigation-close"
            aria-label="Fermer"
            onClick={onClose}
          />
        </div>
        {children}
      </div>
    </div>
  );
}
