import { useEffect, useState } from 'react';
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
  /** Qui parle : la bulle se place au-dessus de lui (à gauche : le héros, à droite : le boss, au centre : Questy). */
  readonly side: 'left' | 'right' | 'center';
  /** Nom de celui qui parle : lu par les lecteurs d'écran, jamais affiché (c'est la position qui dit qui parle). */
  readonly name: string;
  readonly text: string;
  /** Distance du bas de la scène (valeur CSS) : juste au-dessus de la tête de celui qui parle. */
  readonly bottom: string;
  /** Incrémenté par un toucher : le texte s'écrit en entier. */
  readonly skip: number;
  /** Bulle ancienne : elle s'efface (une seule bulle à l'écran à la fois). */
  readonly old: boolean;
  /** Appelé quand le texte est entièrement écrit. */
  readonly onDone: () => void;
}

const ORIGIN = { left: '17%', right: '83%', center: '50%' } as const;
const PLACE = {
  left: 'left-[3%]',
  right: 'right-[3%]',
  center: 'left-1/2 -translate-x-1/2',
} as const;

/**
 * Bulle de bande dessinée, simple et nette : blanc cassé, contour noir épais, coins arrondis, ombre portée franche et
 * légère, texte foncé. Sans queue : elle est posée au-dessus du personnage qui parle. Elle jaillit (ressort), le texte
 * s'écrit lettre à lettre. Le texte entier est lu en une fois par les lecteurs d'écran.
 */
export function ComicBubble({ side, name, text, bottom, skip, old, onDone }: ComicBubbleProps) {
  const reduce = useReducedMotion() === true;
  const { shown, done } = useTypewriter(text, skip, reduce);
  useEffect(() => {
    if (done) onDone();
  }, [done, onDone]);
  return (
    <div className={`pointer-events-none absolute ${PLACE[side]}`} style={{ bottom, width: 'min(68%, 30rem)' }}>
      <motion.div
        role="status"
        aria-label={`${name} : ${text}`}
        data-bubble={side}
        className="text-[#1a1a1a] rounded-[1.6rem] border-[4px] border-black bg-[#fffaf0] px-4 py-3 text-[1.05rem] leading-snug font-bold shadow-[0_5px_0_rgb(0_0_0/0.3)] sm:px-5 sm:text-xl"
        style={{ originX: ORIGIN[side], originY: 1 }}
        initial={reduce ? false : { scale: 0.3, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: old ? 0 : 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 460, damping: 17 }}
      >
        {/* Le texte entier est réservé (invisible) pour que la bulle ne grandisse pas en s'écrivant. */}
        <span className="relative block">
          <span className="invisible block" aria-hidden>
            {text}
          </span>
          <span className="absolute inset-0 block" aria-hidden data-typed>
            {shown}
          </span>
        </span>
      </motion.div>
    </div>
  );
}
