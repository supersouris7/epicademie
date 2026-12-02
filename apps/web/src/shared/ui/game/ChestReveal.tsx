import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  CHEST_RARITIES,
  ChestSchema,
  ITEMS,
  ITEM_INFO,
  type Chest,
  type ChestRarity,
  HERO_NAMES,
} from '@epicademie/shared';
import { chestIcon, ITEM_ICONS } from '../../../design/items.ts';
import { playSound } from '../../lib/sound.ts';
import { BlinkText } from './BlinkText.tsx';
import { MEDAL_CHESTS } from './chestNames.ts';
import { GameButton } from './GameButton.tsx';
import { GameIcon } from './GameIcon.tsx';

const NO_CHEST = 'Complète un chapitre pour gagner son coffre !';
/** Coffre générique (icônes, notes) : le coffre rare. */
export const CHEST_ICON = 'rewards-chests-rare';
const RARITY: Record<ChestRarity, { readonly name: string; readonly glow: string }> = {
  // Lueur de la rareté, accordée aux coffres (cuivre, cyan, or, cristal).
  commun: { name: 'Coffre commun', glow: '#ff9b54' },
  rare: { name: 'Coffre rare', glow: '#4fd8ff' },
  epique: { name: 'Coffre épique', glow: '#ffc83d' },
  legendaire: { name: 'Coffre légendaire', glow: '#c58cff' },
};
/** Nom d'un coffre : son palier (grand coffre : matière ; méga coffre : classe), sinon sa rareté. */
const chestName = ({ medal, grand, mega, rarity }: Chest) => {
  if (!medal) return RARITY[rarity].name;
  const size = mega ? 'Méga' : grand && 'Grand';
  return size ? `${size} ${MEDAL_CHESTS[medal].toLowerCase()}` : MEDAL_CHESTS[medal];
};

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

/** Cycle de l'attente du coffre fermé (s) : il respire, fait un petit saut, puis un grand. */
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

/** Le coffre fermé respire, fait un petit saut puis un grand (écrasé à chaque atterrissage) : il veut s'ouvrir. */
const CHEST_WAIT = {
  y: [0, 0, -14, 0, 0, -34, 0, 0],
  rotate: [0, 0, -4, 0, 0, 6, -3, 0],
  scaleX: [1, 1.02, 0.96, 1.1, 1, 0.94, 1.12, 1],
  scaleY: [1, 0.98, 1.05, 0.9, 1, 1.07, 0.88, 1],
};
const CHEST_WAIT_TIMES = [0, 0.3, 0.4, 0.5, 0.62, 0.76, 0.86, 1];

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

/**
 * Coffre d'équipement (palier de chapitre ou de matière, record de défi, boss), en plein écran :
 * le coffre de sa rareté saute d'impatience au milieu de rayons, d'ondes et d'étoiles ; un toucher n'importe où l'ouvre dans un flash,
 * la lumière jaillit du coffre et le butin sort objet par objet ; un nouveau toucher continue
 * (Entrée et Espace aussi : un bouton invisible couvre l'écran).
 * Pas de coffre cette fois : un mot pour dire comment en gagner un. `rank` : place dans une série de
 * coffres (« Coffre 2 sur 4 »). `onOpenAll` : bouton « Tout ouvrir » pour ne pas les voir un à un.
 */
export function ChestReveal({
  chest,
  rank,
  onDone,
  onOpenAll,
}: {
  readonly chest: Chest | null;
  readonly rank?: string;
  /** Butin vu : le coffre est refermé (le suivant peut s'ouvrir). */
  readonly onDone?: () => void;
  readonly onOpenAll?: () => void;
}) {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState<'closed' | 'open' | 'done'>('closed');
  const target = useRef<HTMLButtonElement>(null);
  // Entrée et Espace marchent dès l'affichage : le bouton plein écran prend le focus.
  useEffect(() => {
    target.current?.focus();
  }, [chest]);
  if (!chest) {
    return (
      <p className="cartoon bg-surface-2 flex items-center justify-center gap-2 p-3 text-center font-bold">
        <GameIcon id={chestIcon('commun')} size="sm" className="grayscale" />
        {NO_CHEST}
      </p>
    );
  }
  const r = RARITY[chest.rarity];
  // Un coffre de palier s'annonce par son nom.
  const title = chest.medal ? `Un ${chestName(chest).toLowerCase()} !` : 'Un coffre d’équipement !';
  const loot = lootOf([chest]);
  const hasItems = ITEMS.some((i) => (chest.items[i] ?? 0) > 0);
  // Après la révélation : le butin reste résumé dans le bilan.
  if (stage === 'done') return <OpenedChest chest={chest} />;

  const advance = () => {
    if (stage === 'closed') {
      setStage('open');
      playSound('chest');
    } else {
      setStage('done');
      onDone?.();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={stage === 'closed' ? title : chestName(chest)}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#3b1d6e_0%,#160b2e_60%,#08040f_100%)] px-4 text-center"
    >
      {/* Cible de tout l'écran : toucher, clic, Entrée ou Espace font avancer. */}
      <button
        type="button"
        ref={target}
        onClick={advance}
        aria-label={stage === 'closed' ? 'Ouvrir le coffre' : 'Continuer'}
        className="absolute inset-0 z-0 cursor-pointer"
      />
      {onOpenAll && (
        <div className="absolute top-3 right-3 z-20">
          <GameButton variant="surface" size="sm" onClick={onOpenAll}>
            Tout ouvrir
          </GameButton>
        </div>
      )}
      <motion.h2
        key={stage}
        initial={reduce ? false : { y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="font-display text-toon pointer-events-none relative z-10 text-4xl tracking-wide text-balance sm:text-5xl"
      >
        {stage === 'closed' ? title : chestName(chest)}
      </motion.h2>

      {(chest.from ?? rank) && (
        <p className="pointer-events-none relative z-10 text-xl font-bold text-white">
          {[chest.from, rank].filter(Boolean).join(' · ')}
        </p>
      )}

      <div className="pointer-events-none relative z-10 flex h-[min(52vw,300px)] w-[min(80vw,420px)] items-center justify-center">
        {stage === 'closed' ? (
          <>
            <ChestAura color={r.glow} />
            <motion.div
              animate={reduce ? undefined : CHEST_WAIT}
              transition={{ duration: WAIT, times: CHEST_WAIT_TIMES, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-10 flex origin-bottom flex-col items-center gap-2"
              style={{ filter: `drop-shadow(0 0 28px ${r.glow})` }}
            >
              <GameIcon id={chestIcon(chest.rarity)} size={190} />
            </motion.div>
          </>
        ) : (
          <>
            <motion.div
              initial={reduce ? false : { scale: 0.4, rotate: -10 }}
              animate={reduce ? undefined : { scale: [0.4, 1.25, 1], rotate: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="relative isolate"
            >
              {/* La lumière sort de l'ouverture du coffre, derrière lui. */}
              <ChestLight color={r.glow} />
              {/* Le même coffre, ouvert, qui bondit dans la lumière. */}
              <div style={{ filter: `drop-shadow(0 0 30px ${r.glow})` }}>
                <GameIcon id={chestIcon(chest.rarity, true)} size={190} />
              </div>
            </motion.div>
            {/* Flash blanc de l'ouverture. */}
            {!reduce && (
              <motion.div
                aria-hidden
                className="pointer-events-none fixed inset-0 bg-white"
                initial={{ opacity: 0.95 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
              />
            )}
          </>
        )}
      </div>

      {stage === 'closed' ? (
        <motion.p
          animate={reduce ? undefined : { opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          className="font-display text-toon pointer-events-none relative z-10 text-2xl"
        >
          Touche le coffre pour l’ouvrir !
        </motion.p>
      ) : (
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
            {hasItems && <p className="font-bold text-white">Ton équipement t’attend pour les combats de boss !</p>}
            <BlinkText delay={0} className="text-sm font-bold text-white/70">
              Touche l’écran pour continuer
            </BlinkText>
          </motion.div>
        </>
      )}
    </div>
  );
}

/** Au-delà, seuls les plus beaux coffres s'ouvrent en détail. */
const MAX_DETAILED = 5;
const BEST_SHOWN = 3;

/** Beauté d'un coffre : méga coffre d'abord, puis rareté, grand coffre et palier. */
const MEDALS = ChestSchema.shape.medal.unwrap().options;
const beauty = ({ rarity, grand, mega, medal }: Chest) =>
  (mega ? 1000 : 0) + CHEST_RARITIES.indexOf(rarity) * 100 + (grand ? 10 : 0) + (medal ? MEDALS.indexOf(medal) + 1 : 0);

/**
 * Plusieurs coffres gagnés d'un coup (paliers franchis ensemble) : ils s'ouvrent à la suite sur le
 * même écran, le butin de chacun reste résumé. Au-delà de 5 (rattrapage), seuls les 3 plus beaux
 * s'ouvrent en détail, le plus beau en dernier. Les autres, comme ceux que « Tout ouvrir » (dès le
 * 2e) fait sauter, sont réunis dans un récapitulatif unique au butin cumulé.
 */
export function ChestCascade({ chests }: { readonly chests: readonly Chest[] }) {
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
          rank={detailed.length > 1 ? `Coffre ${i + 1} sur ${detailed.length}` : undefined}
          onDone={() => setShown(i + 2)}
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
    </>
  );
}
