import { motion } from 'motion/react';

/**
 * Effet d'invocation dessiné en code : cercle runique violet qui s'ouvre au sol, éclat, fumée qui monte.
 * Posé dans le cadre du mob (carré, pieds en bas). Rien avec « réduire les animations ».
 */

/** Durée de la matérialisation du mob (secondes), après l'ouverture du cercle (0,5 s). */
export const SUMMON_APPEAR_S = 1.2;

const RUNES = ['ᚠ', 'ᚱ', 'ᛟ', 'ᛉ', 'ᛞ', 'ᚨ', 'ᛊ', 'ᛏ'];
const PUFFS = [-30, -10, 12, 32, 0, 20];

export function SummonFx({ reduce }: { readonly reduce: boolean }) {
  if (reduce) return null;
  return (
    <div aria-hidden data-summon-fx className="pointer-events-none absolute inset-0">
      {/* Cercle runique couché au sol. */}
      <motion.div
        className="absolute bottom-[-6%] left-[-8%] h-[22%] w-[116%]"
        initial={{ opacity: 0, scaleX: 0.2, scaleY: 0.2 }}
        animate={{ opacity: [0, 1, 1, 0], scaleX: 1, scaleY: 1 }}
        transition={{ duration: 2, times: [0, 0.2, 0.75, 1], ease: 'easeOut' }}
      >
        <motion.div
          className="absolute inset-0 rounded-[50%] border-[3px] border-[#d8b8ff]"
          style={{
            boxShadow: '0 0 18px 4px #9b5cff, inset 0 0 16px 2px #7c4dff',
            background: 'rgb(124 77 255 / 0.28)',
          }}
        />
        <div className="absolute inset-[18%] rounded-[50%] border-2 border-dashed border-[#d8b8ff]/80" />
        {RUNES.map((r, i) => {
          const a = (i / RUNES.length) * 2 * Math.PI;
          return (
            <span
              key={r}
              className="absolute text-[0.9rem] leading-none font-bold text-[#f0e0ff]"
              style={{
                left: `${50 + 40 * Math.cos(a)}%`,
                top: `${50 + 36 * Math.sin(a)}%`,
                transform: 'translate(-50%, -50%)',
                textShadow: '0 0 8px #b57cff',
              }}
            >
              {r}
            </span>
          );
        })}
      </motion.div>
      {/* Éclat au moment où le mob surgit. */}
      <motion.span
        className="absolute bottom-[10%] left-1/2 h-[70%] w-[70%] -translate-x-1/2 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgb(235 215 255 / 0.9), rgb(155 92 255 / 0.4) 50%, transparent 70%)',
        }}
        initial={{ opacity: 0, scale: 0.3 }}
        animate={{ opacity: [0, 0.9, 0], scale: [0.3, 1.1, 1.4] }}
        transition={{ delay: 0.5, duration: 1, ease: 'easeOut' }}
      />
      {/* Fumée violette qui monte. */}
      {PUFFS.map((x, i) => (
        <motion.span
          key={i}
          className="absolute bottom-[4%] h-[26%] w-[26%] rounded-full blur-[6px]"
          style={{ left: `${37 + x}%`, background: 'rgb(140 80 230 / 0.55)' }}
          initial={{ opacity: 0, y: 0, scale: 0.4 }}
          animate={{ opacity: [0, 0.7, 0], y: [0, -60 - i * 12], scale: [0.4, 1.3] }}
          transition={{ delay: 0.15 + i * 0.12, duration: 1.4, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}
