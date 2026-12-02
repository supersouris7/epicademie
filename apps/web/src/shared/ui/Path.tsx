import type { ReactNode } from 'react';
import { motion, type Variants } from 'motion/react';
import { useEntrance } from '../lib/entrance.ts';
import { GameButton, type GameButtonProps } from './game/GameButton.tsx';

/** Parcours en étapes (Entraînement, Mode Histoire) : une liste ordonnée qui mène à un but, en bas. */

/** Étape d'un chemin (notion, chapitre, matière, récompense) : un trait centré mène à la suivante. */
/**
 * Apparition : chaque étape (trait compris) arrive en fondu, de haut en bas, l'une après l'autre,
 * sans rebond ; uniquement à la première visite de la page (et jamais avec « réduire les animations »).
 */
const LIST: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const STEP: Variants = {
  hidden: { opacity: 0, y: -10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' } },
};

/** Liste ordonnée d'un parcours. */
export function PathList({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  const enter = useEntrance();
  return (
    <motion.ol
      aria-label={label}
      className="flex flex-col gap-4"
      variants={LIST}
      initial={enter ? 'hidden' : false}
      animate="show"
    >
      {children}
    </motion.ol>
  );
}

export function PathStep({ last = false, children }: { readonly last?: boolean; readonly children: ReactNode }) {
  return (
    <motion.li variants={STEP} className="relative flex flex-col">
      {!last && (
        <span
          aria-hidden
          className="bg-outline/60 absolute top-full left-1/2 h-4 w-1.5 -translate-x-1/2 rounded-full"
        />
      )}
      {children}
    </motion.li>
  );
}

/**
 * Bouton de lancement d'une tuile de chemin (combat de boss, Entraînement) : pleine largeur sous la
 * tuile sur téléphone, à droite sur la même ligne au-delà (tuile en `flex flex-wrap`).
 */
export function PathPlayButton({ className = '', ...props }: GameButtonProps) {
  return (
    <GameButton
      variant="danger"
      size="sm"
      icon="icons-navigation-play"
      className={`w-full sm:w-auto ${className}`}
      {...props}
    />
  );
}

/** Carte d'une étape de récompense en bas d'un chemin. */
export function RewardStep({
  icon,
  title,
  detail,
  trailing,
}: {
  readonly icon: ReactNode;
  readonly title: string;
  readonly detail?: string;
  readonly trailing?: ReactNode;
}) {
  return (
    <div className="cartoon bg-surface-2 flex items-center gap-3 p-4">
      {icon}
      <p className="flex min-w-0 flex-1 flex-col">
        <span className="font-display text-xl tracking-wide">{title}</span>
        {detail && <span className="text-muted font-bold">{detail}</span>}
      </p>
      {trailing}
    </div>
  );
}
