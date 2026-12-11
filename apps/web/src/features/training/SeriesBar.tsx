import { BarEnergy, type BarShape } from '../../shared/ui/game/energy/BarEnergy.tsx';
import { energyLevel } from '../../shared/ui/game/energy/level.ts';
import { BarFire } from '../../shared/ui/game/fire/BarFire.tsx';
import { fireLevel } from '../../shared/ui/game/fire/level.ts';
import type { TrainingScreen } from './state.ts';

/** Forme de la barre de la série : celle des barres du combat (h-5, bordure de 2 px, inclinée en diagonale). */
const SERIES_SHAPE: BarShape = { height: 1.25, border: 0.125, skew: -12 };

type Issue = TrainingScreen['marks'][number];

/** Une question trouvée (seul, avec un Indice ou au 2e essai) est juste ; sinon fausse. */
const isRight = (m: Issue) => m !== 'rate';

/** Case d'une question jouée : verte du premier coup (ou avec un Indice), orange au 2e essai, rouge si ratée. */
const stateOf = (m: Issue) => (m === 'rate' ? 'wrong' : m === 'rattrape' ? 'retry' : 'right');

/** Relief léger d'une case jouée : reflet clair en haut, ombre en bas (couleur seule, sans signe : client, 06/12). */
const RELIEF = 'shadow-[inset_0_2px_0_rgba(255,255,255,0.4),inset_0_-2px_0_rgba(0,0,0,0.3)]';

/**
 * Progression de la série en cases : une par question prévue, grise tant qu'elle n'est pas jouée,
 * verte si juste, orange si trouvée au 2e essai, rouge si fausse (couleur seule, léger relief) ; la case en cours est soulignée. Les cases se partagent la
 * largeur (elles rétrécissent quand la série est longue). La partie jouée prend feu avec les bonnes
 * réponses d'affilée (braises à 4, feu doux à 5 d'affilée).
 */
export function SeriesBar(p: { readonly marks: readonly Issue[]; readonly total: number; readonly streak: number }) {
  const played = Math.min(p.marks.length, p.total);
  const right = p.marks.filter(isRight).length;
  const ratio = p.total > 0 ? played / p.total : 0;
  return (
    <div className="relative flex-1">
      <div
        // Même barre que le combat (client, 06/12) : rectangle incliné, cases séparées par des traits.
        className="flex h-5 -skew-x-12 items-stretch overflow-hidden rounded-sm border-2 border-black/70 bg-black/60"
        role="progressbar"
        aria-label="Progression de la série"
        aria-valuemin={0}
        aria-valuemax={p.total}
        aria-valuenow={played}
        aria-valuetext={`${played} sur ${p.total}, dont ${right} juste${right > 1 ? 's' : ''}`}
      >
        {Array.from({ length: p.total }, (_, i) => {
          const m = p.marks[i];
          const state = m === undefined ? (i === played ? 'current' : 'todo') : stateOf(m);
          const look =
            state === 'right'
              ? 'bg-success'
              : state === 'retry'
                ? 'bg-[var(--af-orange-500)]'
                : state === 'wrong'
                  ? 'bg-danger'
                  : state === 'current'
                    ? 'bg-white/30 shadow-[inset_0_0_0_2px_white]'
                    : 'bg-transparent';
          return (
            <span
              key={i}
              data-state={state}
              className={`min-w-0 flex-1 border-r-2 border-black/50 last:border-r-0 ${look} ${state === 'todo' || state === 'current' ? '' : RELIEF}`}
            ></span>
          );
        })}
      </div>
      <BarEnergy
        level={ratio > 0 ? energyLevel(p.streak, 'training') : null}
        bar={SERIES_SHAPE}
        fill={{ from: 'left', ratio }}
      />
      <BarFire
        level={ratio > 0 ? fireLevel(p.streak, 'training') : null}
        bar={SERIES_SHAPE}
        fill={{ from: 'left', ratio }}
      />
    </div>
  );
}
