import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { playSound } from '../../shared/lib/sound.ts';
import { BlinkText } from '../../shared/ui/game/BlinkText.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import type { DefiId } from './rules.ts';

const MODES: Record<
  DefiId,
  { readonly title: string; readonly pitch: string; readonly icon: string; readonly glow: string }
> = {
  chrono: {
    title: 'Contre-la-montre',
    pitch: 'Le plus de points avant la fin du temps !',
    icon: 'icons-modes-chrono',
    glow: 'var(--af-orange-500)',
  },
  survie: {
    title: 'Survie',
    pitch: 'Tiens le plus longtemps possible !',
    icon: 'icons-modes-survie',
    glow: 'var(--af-blue-500)',
  },
};

/** Règles en pastilles : une icône, un chiffre fort, quelques mots. */
const RULES: Record<DefiId, readonly { icon: string; big: string; text: string }[]> = {
  chrono: [
    { icon: 'icons-modes-chrono', big: '60 s', text: 'au départ' },
    { icon: 'icons-status-correct', big: '+10 s', text: 'max par bonne réponse' },
    { icon: 'icons-resources-energy', big: '−5 s', text: 'si c’est faux' },
  ],
  survie: [
    { icon: 'icons-resources-life', big: '3 cœurs', text: 'un de moins si c’est faux' },
    { icon: 'icons-resources-progression', big: 'Toutes les 5', text: 'bonnes réponses : plus dur' },
    { icon: 'icons-resources-energy', big: 'Sans fin', text: 'jusqu’au dernier cœur' },
  ],
};

const countPoints = (n: number) => `${n} ${n === 1 ? 'point' : 'points'}`;

/**
 * Écran d'avant-partie des défis : bandeau du mode (icône qui flotte sur son décor), record à battre en vedette,
 * règles en pastilles et gros bouton qui pulse. Le départ passe par un compte à rebours 3-2-1 plein écran
 * (immédiat avec « réduire les animations »).
 */
export function DefiIntro(p: {
  readonly kind: DefiId;
  readonly subjectName: string;
  readonly best: number;
  readonly unlocked: boolean;
  readonly loading: boolean;
  readonly locked: ReactNode;
  readonly onStart: () => void;
}) {
  const reduce = useReducedMotion();
  const [counting, setCounting] = useState(false);
  const mode = MODES[p.kind];
  // Sur smartphone, l'écran occupe toute la hauteur : le bouton descend en bas, à portée de pouce.
  return (
    <div className="flex min-h-[calc(100dvh-9rem)] flex-col gap-4 sm:min-h-0">
      <section
        aria-labelledby="defi-titre"
        className="cartoon bg-surface relative isolate flex items-center gap-3 overflow-hidden p-4 sm:gap-5 sm:p-5"
      >
        <motion.span
          aria-hidden
          className="shrink-0"
          style={{ filter: `drop-shadow(0 0 16px ${mode.glow})` }}
          animate={reduce ? undefined : { y: [0, -6, 0], rotate: [-4, 4, -4] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <GameIcon id={mode.icon} size={96} />
        </motion.span>
        <div className="flex min-w-0 flex-col gap-1">
          <BlinkText
            as="h2"
            id="defi-titre"
            delay={0}
            className="font-display text-toon text-2xl leading-tight tracking-wide sm:text-4xl"
          >
            {mode.title}
          </BlinkText>
          <p className="font-display text-lg tracking-wide text-[var(--gold)]">{p.subjectName}</p>
          <p className="text-sm font-bold text-white/90 sm:text-base">{mode.pitch}</p>
        </div>
      </section>

      {p.unlocked && !p.loading && <Record best={p.best} reduce={reduce} />}

      <ul aria-label="Règles" className="grid list-none grid-cols-3 gap-2 sm:gap-3">
        {RULES[p.kind].map((r, i) => (
          <motion.li
            key={r.big}
            initial={reduce ? false : { y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15 + i * 0.1, type: 'spring', stiffness: 300, damping: 20 }}
            className="cartoon bg-surface flex flex-col items-center gap-1 p-2 text-center sm:p-3"
          >
            <GameIcon id={r.icon} size={36} />
            <span className="font-display text-xl leading-tight tracking-wide sm:text-2xl">{r.big}</span>
            <span className="text-muted text-xs leading-tight font-bold sm:text-sm">{r.text}</span>
          </motion.li>
        ))}
      </ul>

      {p.loading ? (
        <p>Chargement…</p>
      ) : p.unlocked ? (
        <div className="relative isolate mt-auto mb-2 self-center pt-6 sm:mt-8 sm:mb-0 sm:pt-0">
          {/* Halo qui pulse derrière le bouton (le bouton reste immobile : facile à toucher). */}
          <motion.span
            aria-hidden
            className="absolute -inset-2 -z-10 rounded-full"
            style={{ background: mode.glow, filter: 'blur(14px)' }}
            animate={reduce ? { opacity: 0.5 } : { opacity: [0.25, 0.8, 0.25], scale: [0.95, 1.08, 0.95] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <GameButton
            size="lg"
            icon="icons-navigation-play"
            onClick={() => (reduce ? p.onStart() : setCounting(true))}
            disabled={counting}
          >
            C’est parti !
          </GameButton>
        </div>
      ) : (
        p.locked
      )}
      {counting && <Countdown onDone={p.onStart} />}
    </div>
  );
}

/** Record à battre en vedette ; sans record, l'invitation à en poser un. */
function Record({ best, reduce }: { readonly best: number; readonly reduce: boolean | null }) {
  return (
    <motion.div
      initial={reduce ? false : { scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}
      className="cartoon gloss flex items-center justify-center gap-3 self-center bg-[var(--gold)] px-5 py-2 text-[#2a1650]"
    >
      <motion.span
        aria-hidden
        animate={reduce ? undefined : { rotate: [0, -10, 10, 0] }}
        transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 1.6 }}
      >
        <GameIcon id="rewards-collectibles-record" size={48} />
      </motion.span>
      {best > 0 ? (
        <p className="flex flex-col leading-tight">
          <span className="text-sm font-bold tracking-wide uppercase">Record à battre</span>
          <span className="font-display text-3xl tracking-wide">{countPoints(best)}</span>
        </p>
      ) : (
        <p className="font-display text-xl leading-tight tracking-wide">Pose ton premier record !</p>
      )}
    </motion.div>
  );
}

/** Lettres or du blason : dégradé métallique, contour sombre. */
const GOLD_TEXT = {
  backgroundImage: 'linear-gradient(180deg, #fff6c8 0%, #ffd23f 45%, #f5a300 70%, #ffe27a 100%)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  WebkitTextStroke: '4px #2a1650',
  paintOrder: 'stroke fill',
} as const;

/** 3, 2, 1, GO ! en plein écran, aux couleurs du blason (lettres or, reflet), rapide et nerveux, puis la partie démarre. */
function Countdown({ onDone }: { readonly onDone: () => void }) {
  const [step, setStep] = useState(0);
  const steps = ['3', '2', '1', 'GO !'];
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);
  useEffect(() => {
    playSound(step < 3 ? 'click' : 'correct', 0.6);
    const t = window.setTimeout(() => (step < 3 ? setStep(step + 1) : done.current()), step < 3 ? 420 : 380);
    return () => window.clearTimeout(t);
  }, [step]);
  return (
    <div
      data-testid="compte-a-rebours"
      role="status"
      aria-live="assertive"
      className="fixed inset-0 z-50 grid place-items-center bg-[#120a2e]/85 backdrop-blur-sm"
    >
      <AnimatePresence mode="popLayout">
        <motion.span
          key={step}
          // Coup de poing : arrive de très près, claque en place avec un petit tremblement, s'envole en sortant.
          initial={{ scale: 3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, x: [0, -6, 6, -3, 0], rotate: step === 3 ? [0, -4, 4, 0] : 0 }}
          exit={{ scale: 1.8, opacity: 0, transition: { duration: 0.12 } }}
          transition={{
            scale: { type: 'spring', stiffness: 900, damping: 24 },
            opacity: { duration: 0.08 },
            x: { duration: 0.18, delay: 0.08 },
            rotate: { duration: 0.2, delay: 0.08 },
          }}
          className="font-display relative text-[11rem] sm:text-[14rem] leading-none tracking-wide whitespace-nowrap drop-shadow-[0_8px_18px_rgba(0,0,0,0.5)]"
          style={GOLD_TEXT}
        >
          {steps[step]}
          {/* Reflet qui traverse les lettres, comme sur le blason. */}
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              ...GOLD_TEXT,
              WebkitTextStroke: '0',
              backgroundImage:
                'linear-gradient(105deg, transparent 38%, rgba(255,255,255,0.95) 48%, rgba(255,246,200,0.95) 52%, transparent 62%)',
              backgroundSize: '250% 100%',
            }}
            initial={{ backgroundPosition: '120% 0' }}
            animate={{ backgroundPosition: '-20% 0' }}
            transition={{ duration: 0.28, delay: 0.06, ease: 'easeOut' }}
          >
            {steps[step]}
          </motion.span>
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
