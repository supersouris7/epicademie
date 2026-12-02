import { useLayoutEffect, useRef, type ReactNode } from 'react';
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

/**
 * Liste ordonnée d'un parcours. Téléphone : une colonne. À partir de la tablette (`md`) : deux colonnes en serpentin
 * (gauche → droite, puis droite → gauche), la dernière étape (le but) sur toute la largeur, en dessous. La case de
 * chaque étape est calculée sur les étapes réellement affichées (un composant peut en rendre plusieurs).
 */
export function PathList({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  const enter = useEntrance();
  const list = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => {
    const steps = [...(list.current?.children ?? [])].filter((el): el is HTMLElement => el instanceof HTMLElement);
    steps.forEach((step, index) => {
      const { row, col, link } = snake(index, steps.length);
      step.style.setProperty('--row', String(row));
      step.style.setProperty('--col', col);
      step.dataset.link = link;
    });
  });
  return (
    <motion.ol
      ref={list}
      aria-label={label}
      className="flex flex-col gap-6 md:grid md:grid-cols-2"
      variants={LIST}
      initial={enter ? 'hidden' : false}
      animate="show"
    >
      {children}
    </motion.ol>
  );
}

/** Case d'une étape en serpentin (tablette, lignes et colonnes de la grille) et sens du trait vers la suivante. */
function snake(index: number, count: number): { row: number; col: string; link: 'down' | 'right' | 'left' | 'none' } {
  const lastIndex = count - 1;
  const cell = (i: number) => {
    const row = Math.floor(i / 2);
    return { row, col: row % 2 === 0 ? i % 2 : 1 - (i % 2) };
  };
  // Le but : sa propre ligne, toute la largeur.
  if (index === lastIndex) return { row: Math.floor((lastIndex - 1) / 2) + 2, col: '1 / -1', link: 'none' };
  const here = cell(index);
  const next = cell(index + 1);
  const link = index + 1 === lastIndex || next.row !== here.row ? 'down' : next.col > here.col ? 'right' : 'left';
  return { row: here.row + 1, col: String(here.col + 1), link };
}

/** Relief du trait, comme la barre « Ma série » : bordure posée (ombre dessous), gris creusé. */
const RAISED = { boxShadow: '0 0.125rem 0 rgba(0, 0, 0, 0.35)' };
const HOLLOW = {
  boxShadow: 'inset 0 0.125rem 0.125rem rgba(0, 0, 0, 0.3), inset 0 -0.0625rem 0 rgba(255, 255, 255, 0.45)',
};

/**
 * Étape d'un chemin. `done` : étape atteinte, le trait qui mène à la suivante est rempli (sinon creux).
 * Le trait occupe l'intervalle entre deux tuiles, en retrait, et mord de 2 px sous chacune : aucun jour.
 */
export function PathStep({
  last = false,
  done = false,
  children,
}: {
  readonly last?: boolean;
  readonly done?: boolean;
  readonly children: ReactNode;
}) {
  return (
    <motion.li
      variants={STEP}
      className="group/step relative isolate flex flex-col md:[grid-column:var(--col)] md:[grid-row:var(--row)]"
    >
      {!last && (
        <span
          aria-hidden
          data-testid="path-link"
          data-done={done}
          className="bg-outline absolute top-[calc(100%-0.125rem)] left-1/2 -z-10 flex h-[calc(1.5rem+0.25rem)] w-2.5 -translate-x-1/2 justify-center rounded-full md:group-data-[link=left]/step:hidden md:group-data-[link=right]/step:hidden"
          style={RAISED}
        >
          <span className={`my-1 w-1.5 rounded-full ${done ? 'bg-success' : 'bg-locked-text'}`} style={HOLLOW} />
        </span>
      )}
      {!last && (
        // Tablette : trait horizontal vers la tuile voisine de la même ligne (à droite ou à gauche).
        <span
          aria-hidden
          className="bg-outline absolute top-1/2 -z-10 hidden h-2.5 w-[calc(1.5rem+0.25rem)] -translate-y-1/2 items-center rounded-full md:group-data-[link=left]/step:right-[calc(100%-0.125rem)] md:group-data-[link=left]/step:flex md:group-data-[link=right]/step:left-[calc(100%-0.125rem)] md:group-data-[link=right]/step:flex"
          style={RAISED}
        >
          <span className={`mx-1 h-1.5 flex-1 rounded-full ${done ? 'bg-success' : 'bg-locked-text'}`} style={HOLLOW} />
        </span>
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
