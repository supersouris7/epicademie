import { useReducedMotionConfig } from 'motion/react';
import { versioned } from '../../design/assets.ts';
import './flame.css';

/**
 * Flamme de l'animation d'ouverture : la première image de la bande fournie, droite, qui vacille
 * depuis sa base (étirement seul, calculé par la carte graphique : fluide sur un petit téléphone).
 * Animations réduites : figée.
 */

const SRC = versioned('/assets/effects/flame/strip.webp');

/** Flamme centrée dans un carré de côté `size` ; décorative (le texte est à côté). */
export function Flame({ size }: { readonly size: number | string }) {
  const reduce = useReducedMotionConfig();
  return (
    <span aria-hidden data-testid="flame" className="block overflow-hidden" style={{ width: size, height: size }}>
      <span className={`block h-full w-full ${reduce ? '' : 'flame-flicker'}`}>
        <img
          decoding="async"
          src={SRC}
          alt=""
          draggable={false}
          className="pointer-events-none block h-full w-[800%] max-w-none select-none"
        />
      </span>
    </span>
  );
}
