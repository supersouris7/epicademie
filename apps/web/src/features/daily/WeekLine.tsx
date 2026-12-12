import { ECONOMY } from '@epicademie/engine';
import type { FireStep, WeekFire } from '@epicademie/shared';
import { chestIcon, ITEM_ICONS } from '../../design/items.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { Flame } from './Flame.tsx';

/**
 * Feu de la semaine en « plan de métro » : une ligne à sept stations (L M M J V S D), un jour joué
 * allume sa station, et la flamme est posée sur le dernier jour joué. Sous la ligne, les trois
 * objectifs de la semaine (2 jours → 10 pièces, 4 → coffre de flamme, 7 → objet bonus), cochés
 * quand le serveur les a attribués. Aucun texte d'explication.
 */

/** Lettres des stations, du lundi au dimanche. */
const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as const;

/** Jours des étapes affichées sous la ligne (index des stations 2, 4 et 7). */
const GOAL_SLOTS = new Set([2, 4, 7]);

/** Nom du jour en français (« lundi 30 »), pour les lecteurs d'écran. */
const dayName = (day: string) =>
  new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${day}T12:00:00Z`),
  );

const CENTER = 'pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2';

/** Taille de la flamme posée sur la dernière station jouée. */
const FLAME_SIZE = '2.75rem';

function Station({
  index,
  day,
  played,
  flaming,
  logs,
}: {
  index: number;
  day: string;
  played: boolean;
  flaming: boolean;
  logs: number;
}) {
  return (
    <li
      aria-label={`${dayName(day)} : ${played ? 'joué' : 'pas encore'}`}
      className="relative flex h-12 w-8 flex-col items-center justify-center"
    >
      {/* Cercle de la station, posé sur la ligne : allumé (or) quand le jour est joué. */}
      <span
        aria-hidden
        data-testid="week-station"
        data-played={played}
        className={`z-10 block h-4 w-4 rounded-full border-2 ${
          played
            ? 'border-outline bg-[var(--gold)] shadow-[0_0_8px_rgb(255_210_63/0.8)]'
            : 'border-outline bg-locked-text'
        }`}
      />
      <span
        aria-hidden
        className={`mt-0.5 text-[0.65rem] font-bold leading-none ${played ? 'text-[var(--gold)]' : 'text-muted'}`}
      >
        {LETTERS[index]}
      </span>
      {flaming && (
        <span data-flame-target className={`${CENTER} z-20 -top-3`} style={{ width: FLAME_SIZE, height: FLAME_SIZE }}>
          <Flame size={FLAME_SIZE} days={logs} />
        </span>
      )}
    </li>
  );
}

/** Objectif d'une étape sous la ligne : icône assombrie tant que le serveur ne l'a pas attribuée. */
function Goal({
  step,
  interactive,
  onOpenChest,
}: {
  readonly step: FireStep;
  readonly interactive: boolean;
  readonly onOpenChest?: () => void;
}) {
  if (step.days === 2) {
    return (
      <span
        aria-hidden
        data-testid="fire-goal-2"
        data-granted={step.granted}
        className={`flex h-7 w-8 items-center justify-center ${step.granted ? '' : 'brightness-50 grayscale-75'}`}
      >
        <GameIcon id="icons-resources-coin" size={22} />
      </span>
    );
  }
  if (step.days === 4) {
    const state = step.opened ? 'claimed' : step.granted ? 'ready' : 'locked';
    const label = step.opened
      ? 'Coffre de flamme : ouvert'
      : step.granted
        ? 'Coffre de flamme : à ouvrir'
        : 'Coffre de flamme : 4 jours joués cette semaine';
    const icon = (
      <GameIcon
        id={chestIcon(ECONOMY.fireChest.floor, step.opened)}
        size={28}
        className={step.opened || step.granted ? '' : 'brightness-50 grayscale-75'}
      />
    );
    if (!interactive || !step.granted || step.opened) {
      return (
        <span
          aria-label={interactive ? label : undefined}
          aria-hidden={interactive ? undefined : true}
          data-testid="coffre-flamme"
          data-granted={step.granted}
          data-state={state}
          className="flex h-7 w-8 items-center justify-center"
        >
          {icon}
        </span>
      );
    }
    return (
      <button
        type="button"
        aria-label={label}
        data-testid="coffre-flamme"
        data-granted={step.granted}
        data-state={state}
        onClick={() => onOpenChest?.()}
        className="focus-visible:outline-gold flex h-7 w-8 cursor-pointer items-center justify-center hover:brightness-110 focus-visible:outline-4 active:scale-[0.98]"
      >
        {icon}
      </button>
    );
  }
  // Étape 7 : l'objet bonus reçu, sinon un cadeau assombri.
  const icon = step.item ? ITEM_ICONS[step.item] : 'rewards-chests-cadeau';
  return (
    <span
      aria-hidden
      data-testid="fire-goal-7"
      data-granted={step.granted}
      className={`flex h-7 w-8 items-center justify-center ${step.granted ? '' : 'brightness-50 grayscale-75'}`}
    >
      <GameIcon id={icon} size={22} />
    </span>
  );
}

export function WeekLine({
  fire,
  interactive = true,
  onOpenChest,
}: {
  readonly fire: WeekFire;
  /** `false` dans l'animation d'ouverture : aucun bouton, la ligne n'est que le décor. */
  readonly interactive?: boolean;
  readonly onOpenChest?: () => void;
}) {
  const { days, logs, steps } = fire;
  // Dernière station jouée : la flamme s'y pose.
  let last = -1;
  days.forEach((d, i) => {
    if (d.played) last = i;
  });
  const count = `${logs} ${logs > 1 ? 'jours joués' : 'jour joué'}`;
  const stepOf = (n: number) => steps.find((s) => s.days === n);
  return (
    <div>
      <div className="relative">
        {/* La ligne, derrière les stations. */}
        <span aria-hidden className="bg-outline absolute top-6 left-4 right-4 h-1.5 rounded-full" />
        <ol aria-label={`Feu de la semaine : ${count}`} className="relative flex justify-between">
          {days.map((d, i) => (
            <Station key={d.day} index={i} day={d.day} played={d.played} flaming={i === last} logs={logs} />
          ))}
        </ol>
      </div>
      {/* Objectifs sous la ligne, aux stations des étapes 2, 4 et 7. */}
      <div className="mt-1 flex justify-between">
        {days.map((d, i) => {
          const rank = i + 1;
          if (!GOAL_SLOTS.has(rank)) return <div key={d.day} className="h-7 w-8" />;
          const step = stepOf(rank);
          return (
            <div key={d.day} className="flex h-7 w-8 items-center justify-center">
              {step && <Goal step={step} interactive={interactive} onOpenChest={onOpenChest} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
