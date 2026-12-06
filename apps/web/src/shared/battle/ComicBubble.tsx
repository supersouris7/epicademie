import { useEffect, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

/** Délai entre deux lettres qui s'écrivent (ms). */
const TYPE_MS = 20;

/**
 * Texte qui s'écrit lettre à lettre. `done` passe à vrai quand tout est écrit ; `skip` (changement de valeur)
 * écrit tout de suite le reste. Avec « réduire les animations » : texte entier d'emblée.
 */
function useTypewriter(
  text: string,
  skip: number,
  reduce: boolean,
): { readonly shown: string; readonly done: boolean } {
  const letters = Array.from(text);
  const [count, setCount] = useState(reduce ? letters.length : 0);
  const [seen, setSeen] = useState(skip);
  // Un toucher (skip) finit le texte sans attendre.
  if (seen !== skip) {
    setSeen(skip);
    setCount(letters.length);
  }
  const done = count >= letters.length;
  useEffect(() => {
    if (done) return;
    // Un seul minuteur qui compte les lettres (pas un par lettre).
    const id = window.setInterval(() => setCount((n) => n + 1), TYPE_MS);
    return () => window.clearInterval(id);
  }, [done]);
  return { shown: letters.slice(0, count).join(''), done };
}

export interface ComicBubbleProps {
  /** Côté du locuteur : la bulle s'aligne de son côté, la queue pointe vers lui. */
  readonly side: 'left' | 'right';
  /** Nom du locuteur (étiquette de la bulle). */
  readonly name: string;
  readonly text: string;
  /** Tête du locuteur, posée sur le coin de la bulle. */
  readonly head?: ReactNode;
  readonly tone?: 'hero' | 'villain' | 'friend';
  /** Incrémenté par un toucher : le texte s'écrit en entier. */
  readonly skip: number;
  /** Bulle ancienne : estompée. */
  readonly old: boolean;
  /** Appelé quand le texte est entièrement écrit. */
  readonly onDone: () => void;
}

const FILL = { hero: '#fff3dd', friend: '#e7f9ff', villain: '#ffe0e4' } as const;

/**
 * Bulle de bande dessinée : elle jaillit depuis son locuteur (ressort, léger dépassement), contour encre épais,
 * étiquette du nom, queue vers le locuteur, texte qui s'écrit. Lue à voix haute par les lecteurs d'écran en une fois.
 */
export function ComicBubble({ side, name, text, head, tone = 'hero', skip, old, onDone }: ComicBubbleProps) {
  const reduce = useReducedMotion() === true;
  const { shown, done } = useTypewriter(text, skip, reduce);
  useEffect(() => {
    if (done) onDone();
  }, [done, onDone]);
  const left = side === 'left';
  const fill = FILL[tone];
  return (
    <motion.div
      role="status"
      aria-label={`${name} : ${text}`}
      data-bubble={side}
      className={`relative flex w-full ${left ? 'justify-start' : 'justify-end'}`}
      // Elle jaillit du côté du locuteur, en bas (là où pointe la queue).
      style={{ originX: left ? 0.15 : 0.85, originY: 1 }}
      initial={reduce ? false : { scale: 0.15, rotate: left ? -7 : 7, opacity: 0, y: 24 }}
      animate={{ scale: 1, rotate: 0, opacity: old ? 0.45 : 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 460, damping: 17 }}
    >
      <div className={`relative max-w-[88%] sm:max-w-[70%] ${left ? 'pl-9' : 'pr-9'}`}>
        {head && (
          <span className={`absolute -top-4 z-1 ${left ? 'left-0' : 'right-0'}`} aria-hidden>
            {head}
          </span>
        )}
        <div
          className="text-on-light relative rounded-[1.4rem] border-[3.5px] border-[var(--outline)] px-4 pt-5 pb-3 text-[1.05rem] leading-snug font-bold shadow-[0_5px_0_var(--outline),0_12px_20px_rgb(0_0_0/0.3)] sm:text-xl"
          style={{ background: `linear-gradient(180deg, white -30%, ${fill} 45%)` }}
        >
          <span
            className={`font-display border-outline absolute -top-3 rounded-lg border-2 px-2 py-px text-xs tracking-wider uppercase ${left ? 'left-8 bg-[var(--gold)]' : 'right-8 bg-[var(--boss)] text-white'} ${left ? 'text-[#2a1650]' : ''}`}
          >
            {name}
          </span>
          {/* Le texte entier est réservé (invisible) pour que la bulle ne grandisse pas en s'écrivant. */}
          <span className="relative block">
            <span className="invisible block" aria-hidden>
              {text}
            </span>
            <span className="absolute inset-0 block" aria-hidden data-typed>
              {shown}
            </span>
          </span>
        </div>
        {/* Queue : pointe vers le bas, du côté du locuteur. */}
        <svg
          aria-hidden
          viewBox="0 0 40 34"
          className={`absolute -bottom-[26px] h-[34px] w-[40px] ${left ? 'left-12' : 'right-12 -scale-x-100'}`}
        >
          <path d="M3 0 L37 0 L9 32 Z" fill={fill} stroke="var(--outline)" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M5 -2 L35 -2 L35 2 L5 2 Z" fill={fill} />
        </svg>
      </div>
    </motion.div>
  );
}
