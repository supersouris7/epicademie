import { useReducedMotionConfig } from 'motion/react';
import { versioned } from '../../design/assets.ts';
import './flame.css';

/**
 * Flamme de la série de feu : la bande de 8 images fournie, dont on montre une image à la fois en la
 * faisant glisser par `transform` (calculé par la carte graphique : fluide sur un petit téléphone).
 * Animations réduites : la première image, figée.
 */

const SRC = versioned('/assets/effects/flame/strip.webp');

/** Flamme centrée dans un carré de côté `size` ; décorative (le texte est à côté). */
export function Flame({ size }: { readonly size: number | string }) {
  const reduce = useReducedMotionConfig();
  return (
    <span aria-hidden data-testid="flame" className="block overflow-hidden" style={{ width: size, height: size }}>
      <img
        src={SRC}
        alt=""
        draggable={false}
        className={`pointer-events-none block h-full w-[800%] max-w-none select-none ${reduce ? '' : 'flame-loop'}`}
      />
    </span>
  );
}
