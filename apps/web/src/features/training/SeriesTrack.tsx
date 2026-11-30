import { MEDAL_LABELS, type Medal } from '@epicademie/engine';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import type { Mark } from './state.ts';

/** Chaque case se lit par son signe et sa couleur ; son nom est dit aux lecteurs d'écran. */
const CASES: Record<Mark, { readonly sign: string; readonly name: string; readonly color: string }> = {
  seul: { sign: '★', name: 'trouvée seul', color: 'bg-success text-white' },
  indice: { sign: '✓', name: 'trouvée avec un Indice', color: 'bg-success text-white' },
  rattrape: { sign: '↻', name: 'rattrapée', color: 'bg-primary text-white' },
  rate: { sign: '…', name: 'pas encore trouvée', color: 'bg-surface-2 text-ink' },
  repondue: { sign: '•', name: 'répondue', color: 'bg-accent text-white' },
};

/**
 * En haut d'une série : une case par question prévue et, sur la série d'une notion, la médaille
 * visée (forme et nom, annoncée quand elle change).
 */
export function SeriesTrack({
  marks,
  done,
  length,
  target,
}: {
  readonly marks: readonly Mark[];
  /** Questions prévues déjà répondues. */
  readonly done: number;
  readonly length: number;
  /** Absente : pas de médaille visée (Épreuve, plusieurs notions). */
  readonly target?: Medal;
}) {
  const told = marks.map((m, i) => `question ${i + 1} ${CASES[m].name}`);
  return (
    // Tablette et grand écran : la place de la bulle du héros reste libre à gauche.
    <div className="flex min-w-0 flex-1 flex-col gap-1 sm:pl-80">
      <div
        role="progressbar"
        aria-label="Progression de la série"
        aria-valuemin={0}
        aria-valuemax={length}
        aria-valuenow={done}
        aria-valuetext={[`${done} sur ${length}`, ...told].join(', ')}
        className="flex w-full max-w-xl gap-1"
      >
        {Array.from({ length }, (_, i) => {
          const mark = marks[i];
          return (
            <span
              key={i}
              data-mark={mark ?? 'attente'}
              className={`border-outline font-display flex h-6 min-w-0 flex-1 items-center justify-center rounded-md border-2 text-base leading-none ${mark ? CASES[mark].color : 'bg-track'}`}
            >
              {mark && CASES[mark].sign}
            </span>
          );
        })}
      </div>
      {target && (
        // Zone toujours présente : seul son texte change, il est alors annoncé.
        <p aria-live="polite" aria-atomic="true" className="flex min-h-7 items-center gap-1.5 text-sm font-bold">
          {target !== 'aucune' && (
            <>
              <MedalBadge medal={target} size={28} label="" />
              <span>Médaille visée : {MEDAL_LABELS[target]}</span>
            </>
          )}
        </p>
      )}
    </div>
  );
}
