import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { c } from '../../design/palette.ts';
import { Confetti } from './Confetti.tsx';

/** Effet de fête : confettis (réussite), feu d'artifice (parfait, record, boss vaincu), éclairs (combo, série). */
export type CelebrationEffect = 'confetti' | 'fireworks' | 'lightning';

const SPARK_COLORS = [c('gold-400'), c('orange-500'), c('pink-500'), c('cyan-500'), c('green-500'), c('violet-500')];
/** Gerbes du feu d'artifice : position (en % de l'écran) et retard (s). */
const BURSTS = [
  { x: 22, y: 24, delay: 0 },
  { x: 74, y: 18, delay: 0.5 },
  { x: 50, y: 34, delay: 1 },
  { x: 14, y: 46, delay: 1.5 },
  { x: 86, y: 42, delay: 1.9 },
];
const SPARKS_PER_BURST = 14;
const BOLT = '12,0 4,14 10,14 6,28 18,10 12,10 16,0';
/** Éclairs : côté de l'écran, hauteur, taille et retard (s). */
const BOLTS = [
  { x: 6, y: 18, size: 90, delay: 0, tilt: -12 },
  { x: 86, y: 26, size: 110, delay: 0.35, tilt: 10 },
  { x: 14, y: 58, size: 70, delay: 0.7, tilt: 8 },
  { x: 80, y: 62, size: 80, delay: 1.0, tilt: -8 },
];

const LAYER = 'pointer-events-none fixed inset-0 z-40 overflow-hidden';

/** Gerbes d'étincelles qui partent en étoile, deux fois. Fixes (points posés) avec « réduire les animations ». */
function Fireworks() {
  const reduce = useReducedMotion();
  return (
    <div className={LAYER} aria-hidden data-testid="fireworks">
      {BURSTS.map((b, k) => (
        <div key={k} className="absolute" style={{ left: `${b.x}%`, top: `${b.y}%` }}>
          {Array.from({ length: SPARKS_PER_BURST }, (_, i) => {
            const angle = (i / SPARKS_PER_BURST) * Math.PI * 2;
            const reach = 95 + (i % 2) * 40;
            const to = { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach };
            return (
              <motion.span
                key={i}
                className="absolute -top-1 -left-1 block h-4 w-4 rounded-full border-2 border-[#120a2e]"
                style={{ backgroundColor: SPARK_COLORS[(i + k) % SPARK_COLORS.length] }}
                initial={reduce ? { ...to, opacity: 0.8 } : { x: 0, y: 0, opacity: 0, scale: 0.4 }}
                animate={
                  reduce ? undefined : { x: to.x, y: to.y + 18, opacity: [0, 1, 1, 0], scale: [0.4, 1.2, 0.8, 0] }
                }
                transition={{ duration: 1.6, delay: b.delay, repeat: 1, repeatDelay: 1.4, ease: 'easeOut' }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** Éclairs qui jaillissent sur les bords, par à-coups ; fixes avec « réduire les animations ». */
function Lightning() {
  const reduce = useReducedMotion();
  return (
    <div className={LAYER} aria-hidden data-testid="lightning">
      {BOLTS.map((b) => (
        <motion.svg
          key={b.x + b.y}
          viewBox="0 0 22 28"
          className="absolute"
          style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.size, rotate: b.tilt }}
          initial={reduce ? { opacity: 0.8 } : { opacity: 0, scale: 0.5 }}
          animate={reduce ? undefined : { opacity: [0, 1, 0.2, 1, 0], scale: [0.5, 1.15, 1, 1.1, 0.9] }}
          transition={{ duration: 0.9, delay: b.delay, repeat: 2, repeatDelay: 1.2 }}
        >
          <polygon points={BOLT} fill={c('gold-400')} stroke="#120a2e" strokeWidth="1.6" strokeLinejoin="round" />
        </motion.svg>
      ))}
    </div>
  );
}

/** Fête de fin de partie : un ou plusieurs effets décoratifs, sans effet sur la lecture. */
export function Celebration({ effects }: { readonly effects: readonly CelebrationEffect[] }) {
  // Les effets sont tirés une fois : un rendu de plus ne relance pas la fête.
  const [shown] = useState(effects);
  return (
    <>
      {shown.includes('confetti') && <Confetti />}
      {shown.includes('fireworks') && <Fireworks />}
      {shown.includes('lightning') && <Lightning />}
    </>
  );
}
