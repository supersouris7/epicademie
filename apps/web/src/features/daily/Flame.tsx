import { motion, useReducedMotionConfig } from 'motion/react';
import { versioned } from '../../design/assets.ts';
import { flameLook } from './flameLook.ts';

/**
 * Flamme du feu de la semaine : l'image plate fournie, qui oscille et pulse légèrement autour de son
 * centre. Seul `transform` est animé (calculé par la carte graphique : fluide sur un petit téléphone).
 * Animations réduites : la flamme figée.
 */

const SRC = versioned('/assets/effects/flame/plate.webp');
const IMAGE = 'pointer-events-none block h-full w-full object-contain select-none';
const SWAY = [
  'rotate(0deg) scale(1)',
  'rotate(-3deg) scale(1.06)',
  'rotate(0deg) scale(0.97)',
  'rotate(3deg) scale(1.04)',
  'rotate(0deg) scale(1)',
];

/** Flamme centrée dans un carré de côté `size` ; décorative (le texte est à côté). */
export function Flame({ size, days }: { readonly size: number | string; readonly days: number }) {
  const reduce = useReducedMotionConfig();
  const { period } = flameLook(days);
  return (
    <span aria-hidden data-testid="flame" className="block" style={{ width: size, height: size }}>
      {reduce ? (
        <img src={SRC} alt="" draggable={false} className={IMAGE} />
      ) : (
        <motion.img
          src={SRC}
          alt=""
          draggable={false}
          className={`${IMAGE} will-change-transform`}
          animate={{ transform: SWAY }}
          transition={{ duration: period, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
    </span>
  );
}
