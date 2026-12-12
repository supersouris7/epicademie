import { motion, useReducedMotionConfig } from 'motion/react';
import { versioned } from '../../design/assets.ts';
import { flameScale } from './flameLook.ts';

/**
 * Flamme du feu de la semaine : les quatre couches de la planche du client, découpées par
 * `assets:flame` dans un même repère et superposées ici. Chacune est animée en décalé avec Motion,
 * sur `transform` et `opacity` seulement (fluide sur un petit téléphone) : la grande flamme ondule,
 * la jaune au rythme décalé, la volute se détache et monte, les étincelles s'élèvent. Taille et
 * vivacité suivent les jours joués de la semaine. Animations réduites : l'image complète, figée.
 */

const ROUGE = versioned('/assets/effects/flame/couche-rouge.webp');
const JAUNE = versioned('/assets/effects/flame/couche-jaune.webp');
const VOLUTE = versioned('/assets/effects/flame/couche-volute.webp');
const ETINCELLES = versioned('/assets/effects/flame/couche-etincelles.webp');
const COMPLETE = versioned('/assets/effects/flame/complete.webp');

const IMG = 'pointer-events-none absolute inset-0 h-full w-full select-none';

/**
 * Flamme centrée dans un carré de côté `size` ; `days` = jours joués cette semaine (taille et
 * vivacité). Décorative (les textes sont à côté).
 */
export function Flame({ size, days = 0 }: { readonly size: number | string; readonly days?: number }) {
  const reduce = useReducedMotionConfig();
  if (reduce) {
    return (
      <span
        aria-hidden
        data-testid="flame"
        data-still="true"
        className="block overflow-hidden"
        style={{ width: size, height: size, transform: `scale(${flameScale(days)})` }}
      >
        <img decoding="async" src={COMPLETE} alt="" draggable={false} className="block h-full w-full select-none" />
      </span>
    );
  }
  // Vivacité : amplitude de l'ondulation, de calme (0 jour) à vive (7 jours).
  const amp = 0.015 + 0.055 * (Math.min(7, Math.max(0, days)) / 7);
  return (
    <span
      aria-hidden
      data-testid="flame"
      data-days={days}
      className="relative block"
      style={{ width: size, height: size, transform: `scale(${flameScale(days)})` }}
    >
      {/* Grande flamme rouge : ondulation depuis la base. */}
      <motion.img
        decoding="async"
        src={ROUGE}
        alt=""
        draggable={false}
        className={IMG}
        style={{ transformOrigin: '50% 92%' }}
        animate={{
          scaleX: [1, 1 + amp, 1 - amp * 0.7, 1 + amp * 0.4, 1],
          scaleY: [1, 1 - amp, 1 + amp * 1.3, 1 - amp * 0.5, 1],
        }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Flamme jaune intérieure : même ondulation, au rythme décalé. */}
      <motion.img
        decoding="async"
        src={JAUNE}
        alt=""
        draggable={false}
        className={IMG}
        style={{ transformOrigin: '50% 92%' }}
        animate={{ scaleX: [1, 1 - amp * 0.8, 1 + amp, 1], scaleY: [1, 1 + amp * 1.2, 1 - amp, 1] }}
        transition={{ duration: 1.1, delay: 0.3, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Volute : se détache et monte. */}
      <motion.img
        decoding="async"
        src={VOLUTE}
        alt=""
        draggable={false}
        className={IMG}
        animate={{ y: ['0%', '-5%', '-11%'], opacity: [0.95, 0.85, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
      />
      {/* Étincelles : s'élèvent et s'éteignent. */}
      <motion.img
        decoding="async"
        src={ETINCELLES}
        alt=""
        draggable={false}
        className={IMG}
        animate={{ y: ['0%', '-14%', '-30%'], opacity: [1, 0.75, 0] }}
        transition={{ duration: 1.7, delay: 0.55, repeat: Infinity, ease: 'easeOut' }}
      />
    </span>
  );
}
