import type { ReactNode } from 'react';
import { subjectLabel, type Grade, type SubjectInfo } from '@epicademie/shared';
import { LockBadge, LOCKED_IMAGE_FILTER } from './LockBadge.tsx';
import { ProgressBar } from './ProgressBar.tsx';
import { SoonBadge } from './SoonBadge.tsx';
import { SubjectIcon } from './SubjectIcon.tsx';

/** Barre de progression d'une tuile de matière (la mesure est choisie par le mode). */
export interface TileProgress {
  readonly value: number;
  readonly max: number;
  readonly color: string;
  readonly label: string;
}

/**
 * Grille des tuiles de matière, la même dans tous les modes : 2 colonnes (3 dès `xl`, comme les listes du jeu).
 * Les éléments enfants sont des `<li>` ; les tuiles ont toutes la même hauteur.
 */
export function SubjectGrid({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <ul aria-label={label} className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
      {children}
    </ul>
  );
}

/**
 * Tuile de matière (style de l'Arène d'évaluation) : relique, nom, puis une rangée de pied de hauteur fixe qui reçoit,
 * selon le mode, une barre de progression ou une pastille (record) ; vide, elle garde la place : toutes les tuiles
 * ont la même hauteur. Matière à venir : tuile grisée (`aria-disabled`, le toucher explique « arrive bientôt »), pastille « À venir ».
 */
export function SubjectTile({
  subject,
  grade,
  relic = { won: 0, max: 0 },
  progress,
  footer,
  locked = false,
  badge,
  onClick,
  ariaLabel,
  describedBy,
  extra,
}: {
  readonly subject: SubjectInfo;
  readonly grade: Grade;
  /** Éclats de la relique (reliques grises au départ). */
  readonly relic?: { readonly won: number; readonly max: number };
  readonly progress?: TileProgress;
  /** Contenu libre du pied (à la place de la barre). */
  readonly footer?: ReactNode;
  /** Matière verrouillée : relique grisée avec cadenas (la tuile reste cliquable pour expliquer). */
  readonly locked?: boolean;
  /** Pastille posée sur un coin de la relique (ex. trophée de la matière), positionnée par le composant. */
  readonly badge?: ReactNode;
  readonly onClick?: () => void;
  readonly ariaLabel?: string;
  readonly describedBy?: string;
  /** Texte réservé aux lecteurs d'écran, référencé par `describedBy`. */
  readonly extra?: ReactNode;
}) {
  const label = subjectLabel(subject.id, grade);
  const soon = !subject.available;
  return (
    <div className="relative h-full">
      <button
        type="button"
        // Matière à venir : le toucher explique (« arrive bientôt »), la tuile reste grisée.
        onClick={onClick}
        {...(soon ? { 'aria-disabled': true } : {})}
        aria-label={soon ? `${subject.name}, à venir` : (ariaLabel ?? label)}
        aria-describedby={soon ? undefined : describedBy}
        className={`cartoon bevel gloss relative flex h-44 w-full flex-col items-center justify-center gap-1.5 p-3 ${
          soon ? 'cursor-not-allowed opacity-60 grayscale' : 'cartoon-press hover:brightness-110'
        }`}
        style={{ backgroundColor: `var(--subject-${subject.color})` }}
      >
        <span className="relative flex shrink-0">
          <span className="flex" style={locked ? { filter: LOCKED_IMAGE_FILTER } : undefined}>
            <SubjectIcon subject={subject.id} name={label} {...(soon ? { won: 0, max: 0 } : relic)} size={72} />
          </span>
          {locked && <LockBadge />}
          {badge}
        </span>
        <span className="font-display text-toon text-xl tracking-wide sm:text-2xl">{label}</span>
        <span className="flex h-7 w-full items-center justify-center">
          {progress ? (
            <ProgressBar
              className="w-full"
              value={progress.value}
              max={progress.max}
              color={progress.color}
              label={progress.label}
              size="sm"
            />
          ) : (
            footer
          )}
        </span>
      </button>
      {extra}
      {soon && <SoonBadge />}
    </div>
  );
}
