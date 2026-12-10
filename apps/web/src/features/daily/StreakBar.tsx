import { cyclePosition, ECONOMY } from '@epicademie/engine';
import { STREAK_CYCLE, type Streak, type StreakChestDays } from '@epicademie/shared';
import { assetSrc } from '../../design/assets.ts';
import { simpleChestIcon } from '../../design/items.ts';
import { FireTrail } from './FireTrail.tsx';

/** Une pastille par jour du cycle. */
const STEPS = Array.from({ length: STREAK_CYCLE }, (_, i) => i + 1);
/** Côtés en `rem` : les coffres grandissent avec les pastilles qu'ils cachent (grand écran). */
const CHEST_SIZE = '2.25rem';
/** Coffre du dernier jour, un peu plus gros : c'est le plus beau (demande client du 02/12). */
const LAST_CHEST_SIZE = '2.75rem';
/**
 * Épaisseurs de la barre en unités du repère du feu (1 unité = 1 px d'un téléphone = 1/16 rem), barre
 * « plus épaisse » de la démo (client, 01/12) : bordure 20, gris 12, pastilles bordure 30 / gris 22.
 * Le gris (12, 22) est exactement celui que le feu remplit (`TRAIL`) : aucune flamme hors du gris.
 */
export const STREAK_SIZES = { border: 20, grey: 12, pillBorder: 30, pillGrey: 22 } as const;
/** Unités du repère → `rem`. */
const rem = (units: number) => `${units / 16}rem`;
/** Centré sur sa pastille (même centre que la pastille). */
const boxOf = (days: number) => {
  const side = days === STREAK_CYCLE ? LAST_CHEST_SIZE : CHEST_SIZE;
  return { width: side, height: side };
};
/** Place où se pose la flamme de l'animation d'ouverture. */
const TARGET_SIZE = '2.75rem';
/**
 * Trait : au milieu de la rangée des pastilles, du centre de la première à celui de la dernière
 * (épaisseurs : `STREAK_SIZES`, bordure 20 / gris 12 en unités de 1/16 rem).
 */
const TRACK = 'absolute top-1/2 left-4 -translate-y-1/2';
const CENTER = 'pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2';
/** Léger relief : la bordure pose une ombre dessous ; le gris est creusé (ombre en haut, reflet en bas). */
const RAISED = { boxShadow: '0 0.125rem 0 rgba(0, 0, 0, 0.35)' };
const HOLLOW = {
  boxShadow: 'inset 0 0.125rem 0.125rem rgba(0, 0, 0, 0.3), inset 0 -0.0625rem 0 rgba(255, 255, 255, 0.45)',
};

const CHEST_NAMES: Record<StreakChestDays, string> = { 4: 'coffre d’argent', 7: 'coffre d’or' };

const daysLabel = (n: number) => `${n} ${n > 1 ? 'jours' : 'jour'}`;

type StreakChestState = Streak['chests'][number];

/**
 * Coffre posé sur la barre, par-dessus le feu, en trois états : pas encore gagné (assombri, immobile),
 * gagné à ouvrir (halo, balancement), ouvert. Jamais cliquable.
 */
function Chest({ chest: { days, granted, opened } }: { readonly chest: StreakChestState }) {
  const src = assetSrc(simpleChestIcon(ECONOMY.streakChests[days].floor, opened));
  if (!src) return null;
  const toOpen = granted && !opened;
  const state = opened ? 'opened' : toOpen ? 'ready' : 'locked';
  const img = (
    <img
      decoding="async"
      src={src}
      alt=""
      aria-hidden
      draggable={false}
      data-testid="streak-chest"
      data-granted={granted}
      data-state={state}
      className={`relative h-full w-full max-w-none object-contain select-none ${
        toOpen ? 'chest-ready' : granted ? '' : 'brightness-75 grayscale-50'
      }`}
    />
  );
  // Mini-coffre posé sur la barre, jamais cliquable : on l'ouvre depuis la récompense sous la barre (onglet Missions).
  return (
    <span aria-hidden className={`${CENTER} z-30 flex items-center justify-center`} style={boxOf(days)}>
      {toOpen && <span data-testid="chest-aura" className="chest-aura" />}
      {img}
    </span>
  );
}

/** Pastille d'un jour : bordure noire et disque gris ; le feu brûle dans le disque des jours atteints. */
function Pill({ reached }: { readonly reached: boolean }) {
  return (
    <>
      <span
        aria-hidden
        className="bg-outline absolute rounded-full"
        style={{ ...RAISED, width: rem(STREAK_SIZES.pillBorder), height: rem(STREAK_SIZES.pillBorder) }}
      />
      <span
        aria-hidden
        data-testid="fire-pill"
        data-reached={reached}
        className="bg-locked-text z-20 block rounded-full"
        style={{ ...HOLLOW, width: rem(STREAK_SIZES.pillGrey), height: rem(STREAK_SIZES.pillGrey) }}
      />
    </>
  );
}

function Step({ rank, position, chest }: { rank: number; position: number; chest: StreakChestState | undefined }) {
  const reached = rank <= position;
  const prize = chest
    ? `, ${CHEST_NAMES[chest.days]} ${chest.opened ? 'ouvert' : chest.granted ? 'gagné, à ouvrir' : 'à gagner'}`
    : '';
  // Dernier jour atteint ; aucun jour : la première pastille.
  const target = rank === Math.max(1, position);
  return (
    <li
      aria-label={`${daysLabel(rank)} : ${reached ? 'atteint' : 'pas encore'}${prize}`}
      className="relative flex h-13 w-8 items-center justify-center"
    >
      <Pill reached={reached} />
      {target && <span data-flame-target className={CENTER} style={{ width: TARGET_SIZE, height: TARGET_SIZE }} />}
      {chest && <Chest chest={chest} />}
    </li>
  );
}

/**
 * Série de feu en barre de progression : un trait et sept pastilles, une par jour joué d'affilée.
 * Un feu continu brûle dans le gris de la partie parcourue (trait et pastilles atteintes), sans toucher la
 * bordure noire. Les coffres sont posés sur la 4e et la 7e. Téléphone tenu droit : aucun texte. Une série
 * interrompue n'est jamais annoncée.
 */
export function StreakBar({ streak: { days, chests } }: { readonly streak: Streak }) {
  const position = cyclePosition(days);
  const count = `${daysLabel(days)} d’affilée`;
  return (
    // Marge haute réduite (client, 01/12) : juste la place des cendres, le feu ne monte plus au-dessus de la barre.
    // Marge droite : le dernier coffre dépasse de sa pastille de (2,75 − 1,875) / 2 rem ; on décale la fin de la barre
    // d'autant pour garder le même vide à gauche et à droite.
    <div className="pt-1 pr-[0.4375rem]">
      {/* Contour noir (z-0), gris (z-10), pastilles et feu (z-20), coffres (z-30). */}
      <div className="relative">
        <span
          aria-hidden
          className={`${TRACK} bg-outline right-4 rounded-full`}
          style={{ ...RAISED, height: rem(STREAK_SIZES.border) }}
        />
        <span
          aria-hidden
          className={`${TRACK} bg-locked-text right-4 z-10`}
          style={{ ...HOLLOW, height: rem(STREAK_SIZES.grey) }}
        />
        <ol aria-label={`Série quotidienne : ${count}`} className="flex justify-between">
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
