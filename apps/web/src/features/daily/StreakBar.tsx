import { useReducedMotionConfig } from 'motion/react';
import { cyclePosition, ECONOMY } from '@epicademie/engine';
import { STREAK_CYCLE, type Streak, type StreakChestDays } from '@epicademie/shared';
import { assetSrc, versioned } from '../../design/assets.ts';
import { simpleChestIcon } from '../../design/items.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import './flame.css';

/** Une pastille par jour du cycle (lundi → dimanche). */
const STEPS = Array.from({ length: STREAK_CYCLE }, (_, i) => i + 1);
/** Lettre du jour sous chaque pastille (tablette et PC seulement). */
const DAY_LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as const;
/** Jours du cycle qui portent une récompense : mini-icône au-dessus de leur pastille. */
const PRIZE_DAYS = [2, 4, 7] as const;
/** Pièces de la récompense du 2e jour (valeur affichée sur tablette et PC). */
const COINS_PRIZE = 10;

/**
 * Trait : au milieu de la rangée des pastilles, du centre de la première à celui de la dernière.
 * Épaisseurs en `rem` (1 px d'un téléphone = 1/16 rem) : bordure 10, gris et jaune 6 ; pastille bordure 26, disque 22 (contour 2).
 */
const TRACK = 'absolute top-1/2 left-4 -translate-y-1/2';
/** Centré sur sa pastille (même centre que la pastille, dans sa case). */
const CENTER = 'pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2';
/** Au-dessus de la pastille, centré dessus. */
const ABOVE = 'pointer-events-none absolute top-0 left-1/2 z-30 -translate-x-1/2';
/** Sous la pastille, centré dessus (tablette et PC). */
const BELOW = 'pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 phone:hidden';
/** Léger relief : la bordure pose une ombre dessous ; le gris est creusé (ombre en haut, reflet en bas). */
const RAISED = { boxShadow: '0 0.125rem 0 rgba(0, 0, 0, 0.35)' };
const HOLLOW = {
  boxShadow: 'inset 0 0.125rem 0.125rem rgba(0, 0, 0, 0.3), inset 0 -0.0625rem 0 rgba(255, 255, 255, 0.45)',
};

/** Flamme plate fournie par le client, posée sur la barre. */
const FLAME_SRC = versioned('/assets/effects/flame/plate.webp');

const CHEST_NAMES: Record<StreakChestDays, string> = { 4: 'coffre d’argent', 7: 'coffre d’or' };

const daysLabel = (n: number) => `${n} ${n > 1 ? 'jours' : 'jour'}`;

type StreakChestState = Streak['chests'][number];

/**
 * Flamme plate centrée sur la pastille du dernier jour joué, petite oscillation / pulsation ;
 * figée avec « réduire les animations ». Décorative (la liste dit tout).
 */
function StreakFlame({ day }: { readonly day: number }) {
  const reduce = useReducedMotionConfig();
  return (
    <span
      aria-hidden
      data-testid="streak-flame"
      data-day={day}
      data-still={reduce ?? false}
      className={`${CENTER} z-30 flex h-[2.25rem] w-[2.25rem] items-center justify-center`}
    >
      <img
        decoding="async"
        src={FLAME_SRC}
        alt=""
        draggable={false}
        className={`h-full w-full max-w-none object-contain select-none ${reduce ? '' : 'flame-breathe'}`}
      />
    </span>
  );
}

/** Coche de la récompense gagnée (tablette et PC seulement). */
function WonCheck({ won }: { readonly won: boolean }) {
  if (!won) return null;
  return <GameIcon id="icons-navigation-check" size={12} className="phone:hidden" />;
}

/**
 * Récompense d'un jour, mini-icône centrée au-dessus de sa pastille (2e jour : pièces ; 4e et 7e :
 * coffre, en trois états comme avant). Tablette et PC : la valeur à côté (« 10 ») et une coche quand
 * elle est gagnée. Jamais cliquable : on ouvre un coffre depuis la récompense sous la barre.
 */
function Prize({
  rank,
  position,
  chest,
}: {
  readonly rank: number;
  readonly position: number;
  readonly chest?: StreakChestState;
}) {
  const won = chest ? chest.granted : rank <= position;
  if (chest) {
    const src = assetSrc(simpleChestIcon(ECONOMY.streakChests[chest.days].floor, chest.opened));
    if (!src) return null;
    const toOpen = chest.granted && !chest.opened;
    const state = chest.opened ? 'opened' : toOpen ? 'ready' : 'locked';
    return (
      <span aria-hidden data-testid="streak-prize" data-day={rank} className={`${ABOVE} flex items-center gap-0.5`}>
        <span className="relative flex items-center justify-center">
          {toOpen && <span data-testid="chest-aura" className="chest-aura" />}
          <img
            decoding="async"
            src={src}
            alt=""
            draggable={false}
            data-testid="streak-chest"
            data-granted={chest.granted}
            data-state={state}
            className={`h-[0.875rem] w-[0.875rem] max-w-none object-contain select-none ${
              toOpen ? 'chest-ready' : chest.granted ? '' : 'brightness-75 grayscale-50'
            }`}
          />
        </span>
        <WonCheck won={won} />
      </span>
    );
  }
  return (
    <span
      aria-hidden
      data-testid="streak-prize"
      data-day={rank}
      data-won={won}
      className={`${ABOVE} flex items-center gap-0.5`}
    >
      <GameIcon id="icons-resources-coin" size={14} />
      <span className="phone:hidden text-xs font-bold">{COINS_PRIZE}</span>
      <WonCheck won={won} />
    </span>
  );
}

/** Pastille d'un jour : bordure noire et disque gris vide, jaune dès que le jour est atteint. */
function Pill({ reached }: { readonly reached: boolean }) {
  return (
    <>
      <span aria-hidden className="bg-outline absolute h-[1.625rem] w-[1.625rem] rounded-full" style={RAISED} />
      <span
        aria-hidden
        data-testid="fire-pill"
        data-reached={reached}
        className={`z-20 block h-[1.375rem] w-[1.375rem] rounded-full ${reached ? 'bg-gold' : 'bg-locked-text'}`}
        style={HOLLOW}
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
      {rank === position && position > 0 && <StreakFlame day={position} />}
      {(PRIZE_DAYS as readonly number[]).includes(rank) && <Prize rank={rank} position={position} chest={chest} />}
      <span aria-hidden className={`${BELOW} text-muted text-xs font-bold`}>
        {DAY_LETTERS[rank - 1]}
      </span>
    </li>
  );
}

/**
 * Série de feu en barre de progression façon XP, sur toute la largeur de l'encadré : un trait fin et
 * sept pastilles (une par jour, lundi → dimanche), gris vide, rempli en jaune jusqu'au dernier jour
 * joué ; le trait est parfaitement centré verticalement sur les pastilles. La flamme plate est centrée
 * sur la pastille du dernier jour joué. Les récompenses (2e jour : pièces, 4e et 7e : coffre) sont de
 * petites icônes centrées au-dessus de leurs pastilles. Téléphone tenu droit : aucune lettre ni texte.
 * Une série interrompue n'est jamais annoncée.
 */
export function StreakBar({ streak: { days, chests } }: { readonly streak: Streak }) {
  const position = cyclePosition(days);
  const count = `${daysLabel(days)} d’affilée`;
  // Remplissage jaune : du centre de la première pastille à celui de la dernière atteinte.
  const fill = `calc(${(position - 1) / (STREAK_CYCLE - 1)} * (100% - 2rem))`;
  return (
    <div className="pt-3">
      {/* Contour noir (z-0), gris (z-10), remplissage jaune (z-10), pastilles (z-20), flamme et récompenses par-dessus (z-30). */}
      <div className="relative">
        <span aria-hidden className={`${TRACK} right-4 h-[0.625rem] rounded-full bg-outline`} style={RAISED} />
        <span aria-hidden className={`${TRACK} right-4 z-10 h-[0.375rem] bg-locked-text`} style={HOLLOW} />
        <span
          aria-hidden
          data-testid="fire-fill"
          data-days={position}
          className={`${TRACK} z-10 h-[0.375rem] rounded-full bg-gold`}
          style={{ width: position === 0 ? 0 : fill }}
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
