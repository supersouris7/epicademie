import type { ReactNode } from 'react';
import { motion, type Variants } from 'motion/react';
import { useEntrance } from '../lib/entrance.ts';
import { GameButton, type GameButtonProps } from './game/GameButton.tsx';
import { GameIcon } from './game/GameIcon.tsx';

/**
 * Menus en tuiles (Entraînement, Mode Histoire, chapitres, notions) : refonte du 02/12, plus de chemin ni de traits de
 * liaison. Téléphone : une liste ; tablette : une grille de 2 colonnes (3 sur grand écran). Les récompenses du bout
 * (coffres, titre, coupe, relique, Empereur) sont regroupées en bas, chacune sur toute la largeur.
 */

/**
 * Apparition : chaque tuile arrive en fondu, l'une après l'autre, sans rebond ; uniquement à la première visite de la
 * page (et jamais avec « réduire les animations »).
 */
const LIST: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } };
const STEP: Variants = {
  hidden: { opacity: 0, y: -10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' } },
};

/**
 * Liste des tuiles d'un menu (ordonnée : l'ordre du programme). `wide` : tuiles larges (titre et bouton « Jouer »),
 * jamais plus de deux colonnes ; deux colonnes dès la tablette (`md`), comme les autres menus.
 */
export function PathList({
  label,
  wide = false,
  compact = false,
  children,
}: {
  readonly label: string;
  readonly wide?: boolean;
  /** Tuiles courtes (matières) : deux colonnes dès les petites tablettes (`sm`). */
  readonly compact?: boolean;
  readonly children: ReactNode;
}) {
  const enter = useEntrance();
  return (
    <motion.ol
      aria-label={label}
      className={`grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 ${compact ? 'sm:grid-cols-2' : ''} ${wide ? '' : 'xl:grid-cols-3'}`}
      variants={LIST}
      initial={enter ? 'hidden' : false}
      animate="show"
    >
      {children}
    </motion.ol>
  );
}

/**
 * Tuile d'un menu. `reward` ou `last` : élément du bout (récompense, boss final), après le titre de sa section. Téléphone : pleine largeur ; tablette : les récompenses côte à côte (une seule : pleine
 * largeur). (`done` est gardé pour les appelants ; il n'a plus d'effet visuel depuis la suppression des traits.)
 */
export function PathStep({
  last = false,
  reward = false,
  children,
}: {
  readonly last?: boolean;
  readonly reward?: boolean;
  readonly done?: boolean;
  readonly children: ReactNode;
}) {
  const prize = last || reward;
  return (
    <motion.li
      variants={STEP}
      className={`flex flex-col ${prize ? `col-span-full ${reward ? 'md:col-span-1 md:col-start-1' : 'md:[.reward-step+&]:col-span-1'} reward-step` : ''}`}
    >
      {children}
    </motion.li>
  );
}

/**
 * Titre de la section du bout d'un menu, entre deux lignes dorées : « Récompenses » (trophée) par défaut ; le Mode
 * Histoire y met « Boss final » (le boss n'est pas une récompense).
 */
export function RewardsHeading({
  label = 'Récompenses',
  icon = 'rewards-collectibles-trophy',
}: {
  readonly label?: string;
  readonly icon?: string;
}) {
  return (
    <motion.li variants={STEP} aria-hidden className="col-span-full mt-3">
      <RewardsLine label={label} icon={icon} />
    </motion.li>
  );
}

/** Même ligne dorée « Récompenses », hors d'une liste (bas d'un encadré, onglet Missions). */
export function RewardsLine({
  label = 'Récompenses',
  icon = 'rewards-collectibles-trophy',
}: {
  readonly label?: string;
  readonly icon?: string;
}) {
  return (
    <div aria-hidden className="flex items-center gap-3">
      <span className="h-0.5 flex-1 rounded-full bg-[var(--gold)]/50" />
      <span className="font-display text-toon flex items-center gap-2 text-lg tracking-wide text-[var(--gold)]">
        <GameIcon id={icon} size={26} />
        {label}
      </span>
      <span className="h-0.5 flex-1 rounded-full bg-[var(--gold)]/50" />
    </div>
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
      className={`w-full lg:w-auto ${className}`}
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
