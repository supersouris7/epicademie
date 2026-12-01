import { cyclePosition, ECONOMY } from '@epicademie/engine';
import { STREAK_CYCLE, type Streak, type StreakChestDays } from '@epicademie/shared';
import { assetSrc } from '../../design/assets.ts';
import { chestIcon } from '../../design/items.ts';
import { FireTrail } from './FireTrail.tsx';

/** Une pastille par jour du cycle. */
const STEPS = Array.from({ length: STREAK_CYCLE }, (_, i) => i + 1);
/** Côtés en `rem` : les coffres grandissent avec les pastilles qu'ils cachent (grand écran). */
const CHEST_SIZE = '2.25rem';
/** Place où se pose la flamme de l'animation d'ouverture. */
const TARGET_SIZE = '2.75rem';
/** Trait : au milieu de la rangée des pastilles, du centre de la première à celui de la dernière. */
const TRACK = 'absolute top-1/2 left-4 -translate-y-1/2';
const CENTER = 'pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2';

const CHEST_NAMES: Record<StreakChestDays, string> = { 4: 'petit coffre', 7: 'coffre d’or' };

const daysLabel = (n: number) => `${n} ${n > 1 ? 'jours' : 'jour'}`;

type StreakChestState = Streak['chests'][number];

/** Coffre posé sur la barre, par-dessus le feu : assombri tant qu'il n'est pas gagné, ouvert ensuite. */
function Chest({ chest: { days, granted } }: { readonly chest: StreakChestState }) {
  const src = assetSrc(chestIcon(ECONOMY.streakChests[days].rarity, granted));
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      draggable={false}
      data-testid="streak-chest"
      data-granted={granted}
      className={`${CENTER} z-30 max-w-none object-contain select-none ${granted ? '' : 'brightness-75 grayscale-50'}`}
      // Remonté : le coffre repose sur la barre au lieu d'être centré dessus.
      style={{ width: CHEST_SIZE, height: CHEST_SIZE, marginTop: '-0.6rem' }}
    />
  );
}

/** Pastille d'un jour pas encore atteint (les jours atteints sont dans le feu). */
function Pill() {
  return (
    <>
      <span aria-hidden className="bg-outline absolute h-6 w-6 rounded-full" />
      <span aria-hidden data-testid="fire-pill" className="bg-locked-text z-20 block h-4.5 w-4.5 rounded-full" />
    </>
  );
}

function Step({ rank, position, chest }: { rank: number; position: number; chest: StreakChestState | undefined }) {
  const reached = rank <= position;
  const prize = chest ? `, ${CHEST_NAMES[chest.days]} ${chest.granted ? 'gagné' : 'à gagner'}` : '';
  // Dernier jour atteint ; aucun jour : la première pastille.
  const target = rank === Math.max(1, position);
  return (
    <li
      aria-label={`${daysLabel(rank)} : ${reached ? 'atteint' : 'pas encore'}${prize}`}
      className="relative flex h-13 w-8 items-center justify-center"
    >
      {/* Le coffre remplace la pastille ; le feu, celles des jours atteints. */}
      {!reached && !chest && <Pill />}
      {target && <span data-flame-target className={CENTER} style={{ width: TARGET_SIZE, height: TARGET_SIZE }} />}
      {chest && <Chest chest={chest} />}
    </li>
  );
}

/**
 * Série de feu en barre de progression : un trait fin et sept pastilles, une par jour joué d'affilée.
 * Un feu continu brûle le long de la partie parcourue et cache les pastilles atteintes. Les coffres
 * sont posés sur la 4e et la 7e. Téléphone tenu droit : aucun texte. Une série interrompue n'est
 * jamais annoncée.
 */
export function StreakBar({ streak: { days, chests } }: { readonly streak: Streak }) {
  const position = cyclePosition(days);
  const count = `${daysLabel(days)} d’affilée`;
  return (
    // Marge haute : la place des flammes.
    <div className="pt-10">
      {/* Contour noir (z-0), traits (z-10), pastilles et feu (z-20), coffres (z-30). */}
      <div className="relative">
        <span aria-hidden className={`${TRACK} bg-outline right-4 h-3 rounded-full`} />
        <span aria-hidden className={`${TRACK} bg-locked-text right-4 z-10 h-1.5`} />
        {position > 1 && (
          <span
            aria-hidden
            data-testid="fire-fill"
            className={`${TRACK} bg-gold z-10 h-1.5`}
            style={{ width: `calc((100% - 2rem) * ${position - 1} / ${STREAK_CYCLE - 1})` }}
          />
        )}
        <ol aria-label={`Série de feu : ${count}`} className="flex justify-between">
          {STEPS.map((rank) => (
            <Step key={rank} rank={rank} position={position} chest={chests.find((c) => c.days === rank)} />
          ))}
        </ol>
        {position > 0 && <FireTrail days={position} />}
      </div>
      {/* Doublon visuel du nom de la liste : masqué aux lecteurs d'écran. */}
      <p aria-hidden className="phone:hidden text-muted text-center text-sm leading-5 font-bold">
        {count}
      </p>
    </div>
  );
}
