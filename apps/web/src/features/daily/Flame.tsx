import { useReducedMotionConfig } from 'motion/react';
import { versioned } from '../../design/assets.ts';
import './flame.css';

/**
 * Flamme en sprites : la bande de 8 images fournie par le client, découpée par `assets:flame`,
 * défilée en boucle à 8 images/s par `flame-sprites` (voir flame.css). Animations réduites :
 * première image figée.
 */

const SRC = versioned('/assets/effects/flame/strip.webp');

/** Flamme centrée dans un carré de côté `size` ; décorative (le texte est à côté). */
export function Flame({ size }: { readonly size: number | string }) {
  const reduce = useReducedMotionConfig();
  return (
    <span
      aria-hidden
      data-testid="flame"
      data-still={reduce ? 'true' : 'false'}
      className="block overflow-hidden"
      style={{ width: size, height: size }}
    >
      <img
        decoding="async"
        src={SRC}
        alt=""
        draggable={false}
        className={`pointer-events-none block h-full w-[800%] max-w-none select-none ${reduce ? '' : 'flame-sprites'}`}
      />
    </span>
  );
}
