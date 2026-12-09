import { useEffect, useRef, useState, type RefObject } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CHEST_RARITIES, ITEMS, ITEM_INFO, type Chest, type ChestRarity, HERO_NAMES } from '@epicademie/shared';
import { chestIcon, ITEM_ICONS } from '../../../design/items.ts';
import { playSound } from '../../lib/sound.ts';
import { BlinkText } from './BlinkText.tsx';
import { becomesName, rarityChestName } from './chestNames.ts';
import { GameButton } from './GameButton.tsx';
import { GameIcon } from './GameIcon.tsx';

const NO_CHEST = 'Complète un chapitre pour gagner son coffre !';
/** Coffre générique (icônes, notes) : le coffre d'argent. */
export const CHEST_ICON = 'rewards-chests-rare';
/** Lueur de la matière, accordée aux coffres (bronze cuivré, argent cyan, or, diamant cristal). */
const GLOW: Record<ChestRarity, string> = {
  commun: '#ff9b54',
  rare: '#4fd8ff',
  epique: '#ffc83d',
  legendaire: '#c58cff',
};
/** Nom d'un coffre : sa matière finale, la seule échelle de l'écran (docs/adr/0057). */
const chestName = ({ rarity }: Chest) => rarityChestName(rarity);

/** Butin d'un ou de plusieurs coffres (cumulé) : objets, pièces, diamant, Acad-Héros trouvés. */
function lootOf(chests: readonly Chest[]) {
  const total = (count: (c: Chest) => number) => chests.reduce((sum, c) => sum + count(c), 0);
  const items = ITEMS.map((i) => ({ i, n: total((c) => c.items[i] ?? 0) })).filter(({ n }) => n > 0);
  const diamonds = total((c) => c.diamonds);
  return [
    ...items.map(({ i, n }) => ({ id: i, icon: ITEM_ICONS[i], label: `${ITEM_INFO[i].name} +${n}` })),
    { id: 'coins', icon: 'icons-resources-coin', label: `+${total((c) => c.coins)} pièces` },
    ...(diamonds > 0
      ? [
          {
            id: 'diamonds',
            icon: 'icons-resources-gem',
            label: `+${diamonds} ${diamonds > 1 ? 'diamants' : 'diamant'}`,
          },
        ]
      : []),
    ...chests.flatMap(({ hero }, k) =>
      hero
        ? [
            {
              id: `hero-${k}`,
              icon: 'icons-navigation-team',
              label: hero.duplicate
                ? `${HERO_NAMES[hero.id]} est déjà dans ta collection : changé en pièces`
                : `Nouvel Acad-Héros : ${HERO_NAMES[hero.id]} !`,
            },
          ]
        : [],
    ),
  ];
}

/** Butin d'un ou de plusieurs coffres en une ligne (« +120 pièces · +1 diamant »), pour la pastille du bilan. */
export function LootDigest({ chests }: { readonly chests: readonly Chest[] }) {
  return lootOf(chests)
    .map((l) => l.label)
    .join(' · ');
}

/** Butin résumé, sans animation. */
function LootSummary({ chests }: { readonly chests: readonly Chest[] }) {
  return (
    <div className="flex flex-wrap justify-center gap-4">
      {lootOf(chests).map((l) => (
        <span key={l.id} className="flex items-center gap-1 font-bold text-white">
          <GameIcon id={l.icon} size={36} />
          {l.label}
        </span>
      ))}
    </div>
  );
}

/** Coffre ouvert, rangé dans le bilan. */
function OpenedChest({ chest }: { readonly chest: Chest }) {
  return (
    <section className="cartoon bevel bg-accent flex flex-col items-center gap-2 p-3 text-center">
      <h2 className="font-display text-toon flex items-center gap-2 text-xl">
        <GameIcon id={chestIcon(chest.rarity, true)} size={44} />
        {chestName(chest)}
      </h2>
      {chest.from && <p className="font-bold text-white">{chest.from}</p>}
      <LootSummary chests={[chest]} />
    </section>
  );
}

/** Cycle de l'attente du coffre fermé (s) : deux petits sauts discrets. */
const WAIT = 2.4;
/** Atterrissages dans le cycle (part de `WAIT`) : une onde part du coffre à chacun. */
const LANDINGS = [0.5, 0.86];

/** Étoile à quatre branches en aplat (contour sombre, cœur clair, liseré de la rareté). */
const STAR = 'M12 0 L15 9 L24 12 L15 15 L12 24 L9 15 L0 12 L9 9 Z';
const SPARKS = [
  { x: 6, y: 18, s: 30, d: 0 },
  { x: 84, y: 10, s: 22, d: 0.5 },
  { x: 90, y: 62, s: 34, d: 1.1 },
  { x: 2, y: 70, s: 24, d: 1.6 },
  { x: 70, y: 88, s: 18, d: 0.8 },
  { x: 22, y: 92, s: 20, d: 1.9 },
];

/**
 * Attente du coffre fermé, sans éclairs (décision client du 02/12) : rayons de la rareté qui tournent
 * lentement derrière lui, ondes en aplat à chaque atterrissage, étoiles qui scintillent autour.
 * « Réduire les animations » : rayons et étoiles fixes, pas d'onde.
 */
function ChestAura({ color }: { readonly color: string }) {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden data-testid="chest-aura" className="pointer-events-none absolute inset-0">
      {/* Rayons : mêmes que la lumière de l'ouverture, plus discrets et plus lents. */}
      <motion.div
        className="absolute top-1/2 left-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2"
        style={{
          background: `repeating-conic-gradient(from 0deg, ${color}55 0deg 9deg, transparent 9deg 22deg)`,
          maskImage: 'radial-gradient(circle, black 18%, transparent 60%)',
        }}
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
      />
      {/* Ondes : un anneau net (contour sombre et couleur) part du coffre à chaque atterrissage. */}
      {!reduce &&
        LANDINGS.map((at) => (
          <motion.span
            key={at}
            data-testid="chest-wave"
            className="absolute top-[58%] left-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ border: `6px solid ${color}`, boxShadow: '0 0 0 3px #120a2e, inset 0 0 0 3px #120a2e' }}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: [0.5, 0.5, 1.9], opacity: [0, 0.9, 0] }}
            transition={{
              duration: WAIT,
              times: [0, at, Math.min(1, at + 0.22)],
              repeat: Infinity,
              ease: 'easeOut',
            }}
          />
        ))}
      {/* Étoiles qui scintillent, chacune à son rythme. */}
      {SPARKS.map((p) => (
        <motion.svg
          key={`${p.x}-${p.y}`}
          viewBox="-2 -2 28 28"
          className="absolute"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s }}
          initial={reduce ? false : { scale: 0, rotate: 0 }}
          animate={reduce ? undefined : { scale: [0, 1.15, 0.9, 0], rotate: [0, 20, 45, 90] }}
          transition={{ duration: 1.4, delay: p.d, repeat: Infinity, repeatDelay: 0.9, ease: 'easeOut' }}
        >
          <path d={STAR} fill="#fffbe0" stroke="#120a2e" strokeWidth="3" strokeLinejoin="round" />
          <path d={STAR} fill="none" stroke={color} strokeWidth="1.4" transform="translate(3.6 3.6) scale(0.7)" />
        </motion.svg>
      ))}
    </div>
  );
}

/**
 * Le coffre fermé attend d'un mouvement discret (décision client du 02/12) : deux petits sauts de 4 et 10 px
 * avec une légère inclinaison, à peine écrasé à chaque atterrissage (aux mêmes instants que les ondes).
 */
const CHEST_WAIT = {
  y: [0, 0, -4, 0, 0, -10, 0, 0],
  rotate: [0, 0, -2, 0, 0, 3, -1, 0],
  scaleX: [1, 1, 0.985, 1.04, 1, 0.975, 1.05, 1],
  scaleY: [1, 1, 1.02, 0.96, 1, 1.03, 0.95, 1],
};
const CHEST_WAIT_TIMES = [0, 0.3, 0.4, 0.5, 0.62, 0.76, 0.86, 1];

/** Tremblement du coffre qui va changer de matière ou s'ouvrir. */
const CHEST_SHAKE = { rotate: [0, -9, 9, -6, 5, 0], scale: [1, 1.05, 1.08, 1, 1, 1] };
/** Montée (ms) : tremblement avant le 1er changement, durée d'un cran, tremblement avant l'ouverture. */
const RISE_FIRST = 650;
const RISE_STEP = 1550;
const RISE_LAST = 450;

/**
 * Lumière qui SORT du coffre ouvert : origine à l'ouverture du couvercle, un faisceau jaillit vers
 * le haut, puis les rayons s'étendent en tournant. Avec prefers-reduced-motion : l'état final, fixe.
 */
function ChestLight({ color }: { readonly color: string }) {
  const reduce = useReducedMotion();
  return (
    <div
      data-testid="chest-light"
      aria-hidden
      className="pointer-events-none absolute top-[30%] left-1/2 -z-10 h-0 w-0"
    >
      {/* Faisceau qui monte de l'ouverture. */}
      <motion.div
        className="absolute bottom-0 left-1/2 h-[260px] w-24 origin-bottom -translate-x-1/2 mix-blend-screen blur-md"
        style={{ background: `linear-gradient(to top, #fff 0%, ${color} 40%, transparent 100%)` }}
        initial={reduce ? false : { scaleY: 0, scaleX: 0.4, opacity: 0 }}
        animate={reduce ? { opacity: 0.7 } : { scaleY: [0, 1, 0.7], scaleX: [0.4, 1, 1.3], opacity: [0, 1, 0.7] }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
      />
      {/* Rayons qui s'étendent depuis l'ouverture, puis tournent. */}
      <motion.div
        className="absolute top-1/2 left-1/2 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2"
        initial={reduce ? false : { scale: 0.05, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.1, ease: 'easeOut' }}
      >
        <motion.div
          className="h-full w-full"
          style={{
            background: `repeating-conic-gradient(from 0deg, ${color}66 0deg 10deg, transparent 10deg 24deg)`,
            maskImage: 'radial-gradient(circle, black 10%, transparent 62%)',
          }}
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
        />
      </motion.div>
      {/* Éclat au cœur de l'ouverture. */}
      <motion.span
        className="absolute top-1/2 left-1/2 h-24 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen blur-md"
        style={{ background: `radial-gradient(ellipse, #fff 0%, ${color} 45%, transparent 75%)` }}
        animate={reduce ? { opacity: 0.9 } : { opacity: [0.6, 1, 0.6], scale: [0.9, 1.15, 0.9] }}
        transition={{ duration: 1.8, repeat: reduce ? 0 : Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

/** Étapes d'un coffre : fermé, en train de monter ou de trembler, ouvert, rangé dans le bilan. */
type Stage = 'closed' | 'rising' | 'open' | 'done';

/**
 * Déroulé d'un coffre : un toucher le fait trembler, puis à chaque cran gagné un flash change son image
 * de matière, enfin il s'ouvre. « Réduire les animations » : la matière finale, ouverte d'emblée.
 */
function useChestSteps(start: ChestRarity, final: ChestRarity, reduce: boolean | null) {
  const [stage, setStage] = useState<Stage>('closed');
  /** Matière montrée : celle de départ, puis chaque cran gagné. */
  const [shown, setShown] = useState<ChestRarity>(start);
  /** Nombre de flashs de changement de matière (une clé pour rejouer l'animation). */
  const [flashes, setFlashes] = useState(0);
  useEffect(() => {
    if (stage !== 'rising') return;
    const steps = CHEST_RARITIES.slice(CHEST_RARITIES.indexOf(start) + 1, CHEST_RARITIES.indexOf(final) + 1);
    const timers = steps.map((rarity, k) =>
      setTimeout(
        () => {
          setShown(rarity);
          setFlashes((n) => n + 1);
        },
        RISE_FIRST + k * RISE_STEP,
      ),
    );
    const open = () => {
      setStage('open');
      playSound('chest');
    };
    timers.push(setTimeout(open, steps.length * RISE_STEP + RISE_LAST));
    return () => timers.forEach(clearTimeout);
  }, [stage, start, final]);
  const touch = () => {
    if (stage !== 'closed') return;
    if (reduce) {
      setShown(final);
      setStage('open');
      playSound('chest');
    } else setStage('rising');
  };
  return { stage, setStage, shown, flashes, touch };
}

/** « N coffres à ouvrir » sous le coffre, avec un léger scintillement. */
function LeftToOpen({ count }: { readonly count: number }) {
  return (
    <p
      data-testid="chest-left"
      aria-live="polite"
      className="chest-twinkle font-display pointer-events-none relative z-10 text-xl font-bold"
    >
      <b className="text-2xl">{count}</b> {count > 1 ? 'coffres' : 'coffre'} à ouvrir
    </p>
  );
}

/** Flash blanc plein écran (un changement de matière, l'ouverture). */
function Flash({ from, duration }: { readonly from: number; readonly duration: number }) {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-0 bg-white"
      initial={{ opacity: from }}
      animate={{ opacity: 0 }}
      transition={{ duration }}
    />
  );
}

/**
 * Le coffre fermé, qui EST le bouton : il saute discrètement en attendant, tremble quand il va changer de
 * matière ou s'ouvrir, et chaque nouvelle matière arrive d'un petit bond avec un flash.
 */
function ClosedChest({
  shown,
  rising,
  flashes,
  name,
  glow,
  reduce,
  target,
  onTouch,
}: {
  readonly shown: ChestRarity;
  readonly rising: boolean;
  readonly flashes: number;
  readonly name: string;
  readonly glow: string;
  readonly reduce: boolean | null;
  readonly target: RefObject<HTMLButtonElement | null>;
  readonly onTouch: () => void;
}) {
  const changed = !reduce && flashes > 0;
  const move = rising
    ? { duration: 0.45, repeat: Infinity, repeatDelay: (RISE_STEP - 450) / 1000, ease: 'easeInOut' as const }
    : { duration: WAIT, times: CHEST_WAIT_TIMES, repeat: Infinity, ease: 'easeInOut' as const };
  return (
    <>
      <ChestAura color={glow} />
      <button
        type="button"
        ref={target}
        onClick={onTouch}
        disabled={rising}
        aria-label={`Ouvrir le ${name.toLowerCase()}`}
        className="pointer-events-auto relative z-10 cursor-pointer rounded-3xl p-5 focus-visible:outline-4 focus-visible:outline-white disabled:cursor-default"
      >
        <motion.div
          animate={reduce ? undefined : rising ? CHEST_SHAKE : CHEST_WAIT}
          transition={move}
          className="relative z-10 flex origin-bottom flex-col items-center gap-2"
        >
          <motion.div
            key={shown}
            initial={changed ? { scale: 0.6 } : false}
            animate={changed ? { scale: [0.6, 1.25, 1] } : undefined}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            style={{ filter: `drop-shadow(0 0 28px ${glow})` }}
          >
            <GameIcon id={chestIcon(shown)} size={190} />
          </motion.div>
        </motion.div>
      </button>
      {changed && <Flash key={flashes} from={0.9} duration={0.5} />}
    </>
  );
}

/** Le coffre ouvert qui bondit dans la lumière qui jaillit de son ouverture. */
function OpenedLight({ rarity, glow, reduce }: { rarity: ChestRarity; glow: string; reduce: boolean | null }) {
  return (
    <>
      <motion.div
        initial={reduce ? false : { scale: 0.4, rotate: -10 }}
        animate={reduce ? undefined : { scale: [0.4, 1.25, 1], rotate: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative isolate"
      >
        {/* La lumière sort de l'ouverture du coffre, derrière lui. */}
        <ChestLight color={glow} />
        <div style={{ filter: `drop-shadow(0 0 30px ${glow})` }}>
          <GameIcon id={chestIcon(rarity, true)} size={190} />
        </div>
      </motion.div>
      {!reduce && <Flash from={0.95} duration={0.6} />}
    </>
  );
}

/** Butin qui sort du coffre ouvert, objet par objet, puis l'invitation à continuer. */
function LootReveal({
  chest,
  left,
  reduce,
}: {
  readonly chest: Chest;
  readonly left: number;
  readonly reduce: boolean | null;
}) {
  const loot = lootOf([chest]);
  const hasItems = ITEMS.some((i) => (chest.items[i] ?? 0) > 0);
  return (
    <>
      <div
        className="pointer-events-none relative z-10 flex flex-wrap items-end justify-center gap-5"
        aria-live="polite"
      >
        {loot.map((l, k) => (
          <motion.span
            key={l.id}
            initial={reduce ? false : { y: -120, scale: 0.2, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            transition={{ delay: 0.45 + 0.3 * k, type: 'spring', stiffness: 260, damping: 12 }}
            className="flex flex-col items-center gap-1 font-bold text-white"
          >
            <GameIcon id={l.icon} size={72} />
            {l.label}
          </motion.span>
        ))}
      </div>
      <motion.div
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 + 0.3 * loot.length }}
        className="pointer-events-none relative z-10 flex flex-col items-center gap-2"
      >
        {left > 0 && <LeftToOpen count={left} />}
        {hasItems && <p className="font-bold text-white">Ton équipement t’attend pour les combats de boss !</p>}
        <BlinkText delay={0} className="text-sm font-bold text-white/70">
          Touche l’écran pour continuer
        </BlinkText>
      </motion.div>
    </>
  );
}

/** Titre du coffre, ce qu'il récompense et, fermé, la phrase qui scintille (« Touche le coffre ! »). */
function RevealTexts({
  open,
  title,
  from,
  say,
  reduce,
}: {
  readonly open: boolean;
  readonly title: string;
  readonly from?: string;
  readonly say: string;
  readonly reduce: boolean | null;
}) {
  return (
    <>
      <motion.h2
        key={open ? 'open' : 'closed'}
        initial={reduce ? false : { y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="font-display text-toon pointer-events-none relative z-10 text-4xl tracking-wide text-balance sm:text-5xl"
      >
        {title}
      </motion.h2>
      {from && <p className="pointer-events-none relative z-10 text-xl font-bold text-white">{from}</p>}
      {!open && (
        <p
          aria-live="polite"
          data-testid="chest-say"
          className="chest-twinkle font-display pointer-events-none relative z-10 min-h-[1.5em] text-2xl font-bold"
        >
          {say}
        </p>
      )}
    </>
  );
}

/**
 * Coffre d'équipement (palier de chapitre, de matière ou de classe, boss, coffre du jour…), en plein écran :
 * un seul coffre à la fois, de sa matière de départ, qui attend d'un petit saut discret au milieu de rayons,
 * d'ondes et d'étoiles. On TOUCHE LE COFFRE (Entrée et Espace aussi) : il tremble, un flash change son image
 * de matière cran par cran (« Il devient un coffre d'OR ! ») s'il monte, puis il s'ouvre, la lumière jaillit
 * et le butin sort objet par objet ; un nouveau toucher continue. Aucun bouton « Ouvrir ».
 * Pas de coffre cette fois : un mot pour dire comment en gagner un. `toOpen` : coffres encore à ouvrir
 * dans la série, celui-ci compris (affiché sous le coffre). `onOpenAll` : bouton « Tout ouvrir ».
 * « Réduire les animations » : ni saut, ni scintillement, ni flash ; la matière finale s'affiche d'emblée.
 */
export function ChestReveal({ chest, ...rest }: RevealProps) {
  if (!chest) {
    return (
      <p className="cartoon bg-surface-2 flex items-center justify-center gap-2 p-3 text-center font-bold">
        <GameIcon id={chestIcon('commun')} size="sm" className="grayscale" />
        {NO_CHEST}
      </p>
    );
  }
  return <OneChest chest={chest} {...rest} />;
}

interface RevealProps {
  readonly chest: Chest | null;
  readonly toOpen?: number;
  /** Butin vu : le coffre est refermé (le suivant peut s'ouvrir). */
  readonly onDone?: () => void;
  readonly onOpenAll?: () => void;
}

function OneChest({ chest, toOpen, onDone, onOpenAll }: RevealProps & { readonly chest: Chest }) {
  const reduce = useReducedMotion();
  const start = chest.startRarity ?? chest.rarity;
  const final = chest.rarity;
  const { stage, setStage, shown, flashes, touch } = useChestSteps(start, final, reduce);
  const target = useRef<HTMLButtonElement>(null);
  // Entrée et Espace marchent dès l'affichage, puis à chaque étape : le bouton courant prend le focus.
  useEffect(() => {
    target.current?.focus();
  }, [chest, stage]);
  // Après la révélation : le butin reste résumé dans le bilan.
  if (stage === 'done') return <OpenedChest chest={chest} />;
  const open = stage === 'open';
  const glow = GLOW[open ? final : shown];
  const startName = rarityChestName(start);
  // Un coffre s'annonce par sa matière de départ.
  const title = `Un ${startName.toLowerCase()} !`;
  const left = Math.max(0, (toOpen ?? 0) - (open ? 1 : 0));
  const say =
    stage === 'closed' ? 'Touche le coffre !' : shown !== start ? `Il devient un coffre ${becomesName(shown)} !` : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={open ? chestName(chest) : title}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#3b1d6e_0%,#160b2e_60%,#08040f_100%)] px-4 text-center"
    >
      {open && (
        // Ouvert : un toucher n'importe où continue.
        <button
          type="button"
          ref={target}
          onClick={() => {
            setStage('done');
            onDone?.();
          }}
          aria-label="Continuer"
          className="absolute inset-0 z-0 cursor-pointer"
        />
      )}
      {onOpenAll && !open && (
        <div className="absolute top-3 right-3 z-20">
          <GameButton variant="surface" size="sm" onClick={onOpenAll}>
            Tout ouvrir
          </GameButton>
        </div>
      )}
      <RevealTexts open={open} title={open ? chestName(chest) : title} from={chest.from} say={say} reduce={reduce} />

      <div className="pointer-events-none relative z-10 flex h-[min(52vw,300px)] w-[min(80vw,420px)] items-center justify-center">
        {open ? (
          <OpenedLight rarity={final} glow={glow} reduce={reduce} />
        ) : (
          <ClosedChest
            shown={shown}
            rising={stage === 'rising'}
            flashes={flashes}
            name={startName}
            glow={glow}
            reduce={reduce}
            target={target}
            onTouch={touch}
          />
        )}
      </div>

      {open ? <LootReveal chest={chest} left={left} reduce={reduce} /> : left > 0 && <LeftToOpen count={left} />}
    </div>
  );
}

/** Au-delà, seuls les plus beaux coffres s'ouvrent en détail. */
const MAX_DETAILED = 5;
const BEST_SHOWN = 3;

/** Beauté d'un coffre : sa matière finale. */
const beauty = ({ rarity }: Chest) => CHEST_RARITIES.indexOf(rarity);

/**
 * Plusieurs coffres gagnés d'un coup (paliers franchis ensemble) : ils s'ouvrent à la suite sur le
 * même écran, un seul à la fois (le nombre de coffres à ouvrir s'affiche sous le coffre), le butin de
 * chacun reste résumé. Au-delà de 5 (rattrapage), seuls les 3 plus beaux s'ouvrent en détail, le plus
 * beau en dernier. Les autres, comme ceux que « Tout ouvrir » (dès le 2e) fait sauter, sont réunis
 * dans un récapitulatif unique au butin cumulé.
 */
export function ChestCascade({
  chests,
  onFinish,
}: {
  readonly chests: readonly Chest[];
  /** Tout est vu : au dernier coffre refermé s'il n'y a pas de récapitulatif, sinon par le bouton « Continuer ». */
  readonly onFinish?: () => void;
}) {
  const [shown, setShown] = useState(1);
  /** « Tout ouvrir » touché : nombre de coffres vus en détail avant. */
  const [skippedAt, setSkippedAt] = useState<number | null>(null);
  const many = chests.length > MAX_DETAILED;
  const detailed = many ? [...chests].sort((a, b) => beauty(a) - beauty(b)).slice(-BEST_SHOWN) : chests;
  const others = many ? chests.filter((c) => !detailed.includes(c)) : [];
  const done = skippedAt ?? detailed.length;
  const recap = skippedAt !== null || shown > detailed.length ? [...detailed.slice(done), ...others] : ([] as Chest[]);
  return (
    <>
      {detailed.slice(0, Math.min(shown, done)).map((chest, i) => (
        <ChestReveal
          key={i}
          chest={chest}
          toOpen={detailed.length > 1 ? detailed.length - i : undefined}
          onDone={() => {
            setShown(i + 2);
            if (i === detailed.length - 1 && others.length === 0) onFinish?.();
          }}
          onOpenAll={
            i > 0
              ? () => {
                  setSkippedAt(i);
                  playSound('chest');
                }
              : undefined
          }
        />
      ))}
      {recap.length > 0 && (
        <section className="cartoon bevel bg-accent flex flex-col items-center gap-2 p-3 text-center">
          <h2 className="font-display text-toon flex items-center gap-2 text-xl">
            <GameIcon id={CHEST_ICON} size={44} />+ {recap.length}{' '}
            {recap.length > 1 ? 'autres coffres' : 'autre coffre'}
          </h2>
          <LootSummary chests={recap} />
        </section>
      )}
      {onFinish && recap.length > 0 && (
        <GameButton size="lg" className="self-center" onClick={onFinish}>
          Continuer
        </GameButton>
      )}
    </>
  );
}
