import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Téléphone tenu droit (même requête que la variante CSS `phone` d'index.css). */
const PHONE_PORTRAIT = '(orientation: portrait) and (max-width: 640px)';

/**
 * Téléphone tenu droit : toucher le dessin l'agrandit à partir de sa place, sur la zone de réponse ;
 * l'énoncé, au-dessus, reste visible. « Réduire » le remet en place. Les fenêtres du jeu (Pause…)
 * passent devant.
 */
export function useFigureZoom(zoomed: ReactNode) {
  /** Haut de la figure à l'écran (rien d'agrandi : null). */
  const [top, setTop] = useState<number | null>(null);
  const open = (element: Element) => {
    if (window.matchMedia(PHONE_PORTRAIT).matches) setTop(element.getBoundingClientRect().top);
  };
  const close = () => setTop(null);
  const dialog =
    top !== null &&
    createPortal(
      <div
        role="dialog"
        aria-label="Figure agrandie"
        className="bg-bg fixed inset-x-0 bottom-0 z-45 flex flex-col gap-2 p-2"
        style={{ top }}
      >
        <button
          type="button"
          onClick={close}
          className="cartoon cartoon-press bg-accent min-h-11 shrink-0 self-end px-4 text-base font-bold text-white"
        >
          Réduire la figure
        </button>
        <div className="min-h-0 flex-1 overflow-auto">{zoomed}</div>
      </div>,
      document.body,
    );
  return { open, dialog };
}
