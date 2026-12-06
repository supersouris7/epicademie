import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

/**
 * Effets d'impact façon jeu de combat d'arcade 2D : éclair blanc, étincelles, annonces en grosses lettres.
 * Aucun mot de bruitage (ni « Pow », ni « Boum ») : seulement de la lumière et du mouvement.
 * Avec « réduire les animations » : aucun éclair ni étincelle ; les annonces restent à l'écran, fixes.
 */

const SPARK_COUNT = 10;

/** Éclair blanc au point d'impact et étincelles qui jaillissent ; `at` : position dans l'arène (valeurs CSS). */
export function ImpactBurst({
  at,
  delay,
  heavy = false,
}: {
  readonly at: { readonly left: string; readonly bottom: string };
  /** Secondes avant l'impact (temps de vol du tir). */
  readonly delay: number;
  /** Coup final : éclair plus long et plus large. */
  readonly heavy?: boolean;
}) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div
      aria-hidden
      data-impact
      className="pointer-events-none absolute z-20"
      style={{ left: at.left, bottom: at.bottom, width: 0, height: 0 }}
    >
      {/* Éclair : disque blanc qui claque puis s'efface. */}
      <motion.span
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
        style={{
          width: heavy ? 260 : 170,
          height: heavy ? 260 : 170,
          boxShadow: '0 0 60px 30px rgba(255,255,255,0.8)',
        }}
        initial={{ scale: 0.2, opacity: 0 }}
        animate={{ scale: [0.2, 1, 1.15], opacity: [0, 1, 0] }}
        transition={{ delay, duration: heavy ? 0.32 : 0.2, times: [0, 0.35, 1], ease: 'easeOut' }}
      />
      {/* Étincelles : traits courts dorés qui partent dans toutes les directions. */}
      {Array.from({ length: SPARK_COUNT }, (_, i) => {
        const angle = (360 / SPARK_COUNT) * i + (i % 2 ? 9 : -6);
        return (
          <motion.span
            key={i}
            className="absolute top-0 left-0 h-[5px] w-9 origin-left rounded-full"
            style={{
              rotate: angle,
              background: i % 3 === 0 ? '#fff' : 'linear-gradient(90deg, #ffd23f, #ff8a1f)',
              boxShadow: '0 0 8px #ffd23f',
            }}
            initial={{ x: 0, scaleX: 0.2, opacity: 0 }}
            animate={{
              x: [0, (heavy ? 110 : 80) * Math.cos((angle * Math.PI) / 180) * 0.6],
              y: [0, (heavy ? 110 : 80) * Math.sin((angle * Math.PI) / 180) * 0.6],
              scaleX: [0.2, 1.2, 0.3],
              opacity: [0, 1, 0],
            }}
            transition={{ delay, duration: heavy ? 0.55 : 0.4, ease: 'easeOut' }}
          />
        );
      })}
    </div>
  );
}

/** Voile blanc sur tout l'écran (une image), pour les coups lourds. */
export function ScreenFlash({ delay }: { readonly delay: number }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-30 bg-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 0.75, 0] }}
      transition={{ delay, duration: 0.18, times: [0, 0.3, 1] }}
    />
  );
}

/**
 * Grosse annonce qui « claque » au centre de l'écran (En garde !, K.O. !) : arrive en grand et retombe à sa taille,
 * puis s'efface. Annoncée aux lecteurs d'écran.
 */
export function Announce({
  show,
  children,
  tone = 'gold',
}: {
  readonly show: boolean;
  readonly children: string;
  readonly tone?: 'gold' | 'red';
}) {
  const reduce = useReducedMotion();
  const color = tone === 'red' ? '#ff4a3d' : '#ffd23f';
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key={children}
          role="status"
          data-announce={children}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0, scale: 1.25, transition: { duration: 0.25 } }}
        >
          <motion.span
            className="font-display text-center leading-none tracking-wide whitespace-nowrap uppercase italic"
            style={{
              fontSize: 'clamp(3.2rem, 17vw, 9rem)',
              color,
              WebkitTextStroke: '0.06em #1d1238',
              paintOrder: 'stroke fill',
              textShadow: '0 0.08em 0 #1d1238, 0 0.16em 0.3em rgb(0 0 0 / 0.55)',
              transform: 'skewX(-8deg)',
            }}
            initial={reduce ? false : { scale: 3.2, opacity: 0, rotate: -10 }}
            animate={reduce ? undefined : { scale: [3.2, 0.9, 1], opacity: [0, 1, 1], rotate: [-10, 2, 0] }}
            transition={{ duration: 0.45, times: [0, 0.55, 1], ease: 'easeOut' }}
          >
            {children}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
