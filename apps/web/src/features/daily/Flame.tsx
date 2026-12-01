import { motion, useReducedMotionConfig, type TargetAndTransition } from 'motion/react';
import { versioned } from '../../design/assets.ts';
import { flameLook } from './flameLook.ts';

/**
 * Flamme du feu de la semaine : les quatre couches fournies (grande flamme, flamme intérieure, volute,
 * étincelles) bougent en décalé. Seuls `transform` et `opacity` sont animés (calculés par la carte
 * graphique : fluide sur un petit téléphone). Animations réduites : la flamme complète, figée.
 */

const src = (layer: string) => versioned(`/assets/effects/flame/${layer}.webp`);

interface Layer {
  readonly id: string;
  /** Place dans le carré de la flamme. */
  readonly place: string;
  readonly frames: TargetAndTransition;
  /** Durée et départ, en parts de la durée d'ondulation : jamais deux couches au même rythme. */
  readonly pace: number;
  readonly delay: number;
}

const rising = (from: number, to: number): TargetAndTransition => ({
  transform: [
    `translateY(${from}%) scale(0.8)`,
    `translateY(${(from + to) / 2}%) scale(1)`,
    `translateY(${to}%) scale(0.7)`,
  ],
  opacity: [0, 1, 0],
});

const LAYERS: readonly Layer[] = [
  {
    id: 'grande',
    place: 'inset-x-0 bottom-0 h-full w-full',
    frames: {
      transform: [
        'skewX(0deg) scale(1, 1)',
        'skewX(2.5deg) scale(0.97, 1.05)',
        'skewX(-2deg) scale(1.02, 0.97)',
        'skewX(0deg) scale(1, 1)',
      ],
    },
    pace: 1,
    delay: 0,
  },
  {
    id: 'coeur',
    place: 'bottom-[2%] left-[24%] h-[56%] w-[52%]',
    frames: {
      transform: [
        'skewX(0deg) scale(1, 1)',
        'skewX(-4deg) scale(1.04, 0.92)',
        'skewX(3deg) scale(0.95, 1.1)',
        'skewX(0deg) scale(1, 1)',
      ],
    },
    pace: 0.7,
    delay: 0.2,
  },
  { id: 'volute', place: 'bottom-[55%] left-[58%] h-[40%] w-[22%]', frames: rising(10, -60), pace: 1.4, delay: 0.5 },
  { id: 'etincelles', place: 'bottom-[50%] left-[12%] h-[55%] w-[60%]', frames: rising(20, -55), pace: 1.2, delay: 0 },
  {
    id: 'etincelles',
    place: 'bottom-[45%] left-[34%] h-[45%] w-[50%]',
    frames: rising(20, -65),
    pace: 1.2,
    delay: 0.6,
  },
];

const IMAGE = 'pointer-events-none absolute max-w-none object-contain object-bottom select-none';

/** Flamme dans un carré de `size` pixels, posée sur son bord bas ; décorative (le texte est à côté). */
export function Flame({ size, days }: { readonly size: number; readonly days: number }) {
  const reduce = useReducedMotionConfig();
  const { period } = flameLook(days);
  return (
    <span aria-hidden data-testid="flame" className="relative block" style={{ width: size, height: size }}>
      {reduce ? (
        <img src={src('complete')} alt="" draggable={false} className={`${IMAGE} inset-0 h-full w-full`} />
      ) : (
        LAYERS.map(({ id, place, frames, pace, delay }, i) => (
          <motion.img
            key={i}
            src={src(id)}
            alt=""
            draggable={false}
            className={`${IMAGE} origin-bottom will-change-transform ${place}`}
            initial={{ opacity: frames.opacity ? 0 : 1 }}
            animate={frames}
            transition={{ duration: period * pace, delay: period * delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))
      )}
    </span>
  );
}
