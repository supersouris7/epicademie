import { ECONOMY } from '@epicademie/engine';
import { STREAK_CYCLE, type Streak, type StreakChestDays } from '@epicademie/shared';
import { assetSrc } from '../../design/assets.ts';
import { simpleChestIcon } from '../../design/items.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { Flame } from './Flame.tsx';

/** Une pastille par jour joué possible dans la semaine (1 à 7). */
const STEPS = Array.from({ length: STREAK_CYCLE }, (_, i) => i + 1);
/** Pièces de la récompense du 2e jour (valeur affichée sur tablette et PC). */
const COINS_PRIZE = 10;
/** Côtés en `rem` : les coffres grandissent avec les pastilles qu'ils cachent (grand écran). */
const CHEST_SIZE = '2.25rem';
/** Coffre du dernier jour, un peu plus gros : c'est le plus beau (demande client du 02/12). */
const LAST_CHEST_SIZE = '2.75rem';
/** Côté de la flamme d'une pastille atteinte : elle couvre entièrement la pastille (1,875 rem). */
const FLAME_SIZE = '2.1rem';
/**
 * Épaisseurs de la barre en unités du repère (1 unité = 1 px d'un téléphone = 1/16 rem), barre
 * « plus épaisse » de la démo (client, 01/12) : bordure 20, gris 12, pastilles bordure 30 / gris 22.
 */
export const STREAK_SIZES = { border: 20, grey: 12, pillBorder: 30, pillGrey: 22 } as const;
/** Unités du repère → `rem`. */
const rem = (units: number) => `${units / 16}rem`;
/** Centré sur sa pastille (même centre que la pastille). */
const boxOf = (days: number) => {
  const side = days === STREAK_CYCLE ? LAST_CHEST_SIZE : CHEST_SIZE;
  return { width: side, height: side };
};
/**
 * Trait : au milieu de la rangée des pastilles, du centre de la première à celui de la dernière
 * (épaisseurs : `STREAK_SIZES`, bordure 20 / gris 12 en unités de 1/16 rem).
 */
const TRACK = 'absolute top-1/2 left-4 -translate-y-1/2';
const CENTER = 'pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2';
/** Au-dessus de la pastille, centré dessus. */
const ABOVE = 'pointer-events-none absolute top-0 left-1/2 z-30 -translate-x-1/2';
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
  // Coffre posé sur la barre, jamais cliquable : on l'ouvre depuis la récompense sous la barre (onglet Missions).
  return (
    <span aria-hidden className={`${CENTER} z-30 flex items-center justify-center`} style={boxOf(days)}>
      {toOpen && <span data-testid="chest-aura" className="chest-aura" />}
      {img}
    </span>
  );
}

/** Coche de la récompense gagnée (tablette et PC seulement). */
function WonCheck({ won }: { readonly won: boolean }) {
  if (!won) return null;
  return <GameIcon id="icons-navigation-check" size={12} className="phone:hidden" />;
}

/**
 * Récompense du 2e jour : pièces, mini-icône centrée au-dessus de la pastille 2. Tablette et PC :
 * la valeur à côté (« 10 ») et une coche quand elle est gagnée. Jamais cliquable.
 */
function CoinsPrize({ won }: { readonly won: boolean }) {
  return (
    <span
      aria-hidden
      data-testid="streak-prize"
      data-day={2}
      data-won={won}
      className={`${ABOVE} flex items-center gap-0.5`}
    >
      <GameIcon id="icons-resources-coin" size={14} />
      <span className="phone:hidden text-xs font-bold">{COINS_PRIZE}</span>
      <WonCheck won={won} />
    </span>
  );
}

/** Pastille d'un jour : bordure noire et disque gris, jaune dès que le rang est atteint. */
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
        className={`z-20 block rounded-full ${reached ? 'bg-gold' : 'bg-locked-text'}`}
        style={{ ...HOLLOW, width: rem(STREAK_SIZES.pillGrey), height: rem(STREAK_SIZES.pillGrey) }}
      />
    </>
  );
}

function Step({
  rank,
  position,
  chest,
}: {
  readonly rank: number;
  readonly position: number;
  readonly chest?: StreakChestState;
}) {
  const reached = rank <= position;
  const prize = chest
    ? `, ${CHEST_NAMES[chest.days]} ${chest.opened ? 'ouvert' : chest.granted ? 'gagné, à ouvrir' : 'à gagner'}`
    : rank === 2
      ? `, ${COINS_PRIZE} pièces ${reached ? 'gagnées' : 'à gagner'}`
      : '';
  return (
    <li
      aria-label={`${daysLabel(rank)} : ${reached ? 'atteint' : 'pas encore'}${prize}`}
      className="relative flex h-20 w-8 items-center justify-center"
    >
      <Pill reached={reached} />
      {/* La flamme en sprites remplace la pastille de chaque jour atteint : elle la cache entièrement (les coffres posent par-dessus). */}
      {reached && !chest && (
        <span aria-hidden data-testid="streak-flame" data-day={rank} className={`${CENTER} z-20`}>
          <Flame size={FLAME_SIZE} />
        </span>
      )}
      {chest && <Chest chest={chest} />}
      {rank === 2 && <CoinsPrize won={reached} />}
    </li>
  );
}

/**
 * Feu de la semaine en barre de progression façon XP, sur toute la largeur de l'encadré : un trait
 * et sept pastilles (une par jour joué possible dans la semaine), grises vides, remplies en jaune selon
 * le nombre de jours joués cette semaine (`weekDays`, 0 à 7) ; le trait est parfaitement centré
 * verticalement sur les pastilles et son remplissage jaune s'arrête au centre de la dernière pastille
 * atteinte. La flamme animée (sprites, 8 images/s) recouvre chaque pastille atteinte (sauf sous un
 * coffre). Les coffres sont posés sur les 4e et 7e pastilles, par-dessus ; la récompense du 2e jour
 * (pièces) est une petite icône centrée au-dessus de la pastille 2. Sous la barre, en petit sur
 * tablette et PC : « N jours cette semaine » ; téléphone tenu droit : aucun texte. Une série
 * interrompue n'est jamais annoncée.
 */
export function StreakBar({ weekDays, chests }: { readonly weekDays: number; readonly chests: Streak['chests'] }) {
  const position = Math.min(Math.max(weekDays, 0), STREAK_CYCLE);
  const count = `${daysLabel(position)} cette semaine`;
  // Remplissage jaune : du centre de la première pastille à celui de la dernière atteinte.
  const fill = `calc(${(position - 1) / (STREAK_CYCLE - 1)} * (100% - 2rem))`;
  return (
    // Marge haute : la récompense du 2e jour monte au-dessus de la barre. Marge droite : le dernier
    // coffre dépasse de sa pastille de (2,75 − 1,875) / 2 rem ; on décale la fin de la barre d'autant
    // pour garder le même vide à gauche et à droite.
    <div className="pt-3 pr-[0.4375rem]">
      {/* Contour noir (z-0), gris (z-10), remplissage jaune (z-10), pastilles (z-20), flamme (z-20, après dans le DOM), récompense et coffres par-dessus (z-30). */}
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
        <span
          aria-hidden
          data-testid="fire-fill"
          data-days={position}
          className={`${TRACK} z-10 rounded-full bg-gold`}
          style={{ height: rem(STREAK_SIZES.grey), width: position === 0 ? 0 : fill }}
        />
        <ol aria-label={`Série quotidienne : ${count}`} className="flex justify-between">
          {STEPS.map((rank) => (
            <Step key={rank} rank={rank} position={position} chest={chests.find((c) => c.days === rank)} />
          ))}
        </ol>
      </div>
      {/* Doublon visuel du nom de la liste : masqué aux lecteurs d'écran. */}
      <p aria-hidden className="phone:hidden text-muted text-center text-sm leading-5 font-bold">
        {count}
      </p>
    </div>
  );
}
