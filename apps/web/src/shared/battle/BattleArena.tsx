import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { AnimatePresence, animate, motion, useAnimate, useReducedMotion, type TargetAndTransition } from 'motion/react';
import { HERO_NAMES, type HeroId } from '@epicademie/shared';
import { assetSrc, characterSrc, type AnimationState } from '../../design/assets.ts';
import { mustFlip } from '../../design/orientation.ts';
import { combatStrip, GESTURES, hasCombatSprites, type CombatAnim, type Gesture } from '../../design/combat-sprites.ts';
import { CharacterSprite } from '../ui/game/CharacterSprite.tsx';
import { CombatSprite } from '../ui/game/CombatSprite.tsx';
import { TimeScale } from '../ui/game/timeScale.ts';
import { Announce, ImpactBurst, ScreenFlash } from './ImpactFx.tsx';

export type EnemyState = 'idle' | 'attack' | 'hurt' | 'ko' | 'shield';

export interface ArenaEnemy {
  /** Clé d'affichage : change à chaque nouvel adversaire (entrée en scène). */
  readonly key: string;
  readonly name: string;
  readonly boss: boolean;
  /** Identifiant d'image (boss : sans suffixe d'état ; mob : image unique). */
  readonly image: string;
  readonly filter?: string;
  /** Image par état (boss : poses fixes du Sorcier π) ; sinon `${image}-${état}`. */
  readonly poses?: Partial<Record<EnemyState, string>>;
  /** Boss dessiné en bandes de combat (`assets:combat`) : identifiant de ses bandes. */
  readonly actor?: string;
}

/** Quel côté a donné le coup final (annonce « K.O. ! » et ralenti) ; null : pas de coup final. */
export type FinalBlow = 'hero' | 'enemy' | null;

interface BattleArenaProps {
  readonly hero: HeroId;
  readonly heroState: AnimationState;
  readonly enemy: ArenaEnemy | null;
  readonly enemyState: EnemyState;
  /** Change à chaque tir : un projectile part du héros vers l'adversaire. */
  readonly shot: number;
  /** Change à chaque riposte : une attaque part de l'adversaire vers le héros. */
  readonly riposte: number;
  readonly shield: boolean;
  /** Le héros entre en courant (par défaut comme `entrance`) ; false : il attend déjà en place. */
  readonly heroEntrance?: boolean;
  /** Durée de l'entrée en scène de l'adversaire (secondes). */
  readonly entranceSeconds?: number;
  /** Entrée en scène en courant (début du combat) ; non pour les scènes d'action en cours de combat. */
  readonly entrance?: boolean;
  /** Temps de vol d'un coup avant l'impact (secondes). */
  readonly hitSeconds?: number;
  /** Coup final en cours : éclair lourd, arrêt sur image plus long, « K.O. ! » et ralenti. */
  readonly finalBlow?: FinalBlow;
  /** Dialogue : geste (pose fixe) du héros / de l'adversaire qui parle. */
  readonly heroGesture?: Gesture | null;
  readonly enemyGesture?: Gesture | null;
  /** Hauteur du sol : « low » (dialogues, bulles au-dessus) ou « centered » (coups). */
  readonly ground?: 'low' | 'centered';
  /** Éléments posés dans la scène (bulles de dialogue) : ils voient les mêmes unités (`--ground`, `--hero`, `--boss`). */
  readonly children?: React.ReactNode;
}

/** Tailles des combattants (hauteur d'un personnage debout), en unités du cadre de la scène. */
const HERO_STAND = 'var(--hero)';
const BOSS_STAND = 'var(--boss)';
/** Arrêt sur image à l'impact (ms), et pour le coup final. */
const HITSTOP_MS = 100;
const HITSTOP_FINAL_MS = 170;
/** Durée du ralenti du coup final (ms). */
const SLOWMO_MS = 1500;
const SLOWMO_SCALE = 0.35;

const ENEMY_ANIM: Record<EnemyState, { anim: CombatAnim; once: boolean; fps: number }> = {
  idle: { anim: 'attente', once: false, fps: 8 },
  attack: { anim: 'attaque', once: true, fps: 14 },
  hurt: { anim: 'touche', once: true, fps: 9 },
  ko: { anim: 'ko', once: true, fps: 6 },
  shield: { anim: 'bouclier', once: true, fps: 10 },
};

/**
 * Scène du combat, plein écran, vue de côté : héros à gauche, adversaire à droite, sur le fond du combat (le parent
 * pose le fond). Remplit son parent (qui doit être en `position: relative`). Les personnages de combat sont des bandes
 * dessinées image par image ; les autres adversaires gardent leurs images fixes animées en code (respiration, recul,
 * clignement blanc). Impact : éclair blanc, étincelles, arrêt sur image, léger tremblement, recul du touché.
 */
export function BattleArena(props: BattleArenaProps) {
  const { hero, heroState, enemy, enemyState, shot, riposte, shield } = props;
  const run = props.entrance !== false;
  const heroRun = props.heroEntrance ?? run;
  const hitSeconds = props.hitSeconds ?? 0.45;
  const reduce = useReducedMotion();
  const final = props.finalBlow ?? null;
  const fx = useImpactEffects({ shot, riposte, final, hitSeconds, reduce: reduce === true });
  const { scope, heroRecoil, enemyRecoil, frozen, slow, ko } = fx;

  const foe = enemy?.boss ? BOSS_STAND : HERO_STAND;
  // Sol : bas de l'écran pour les dialogues (place pour les bulles) ; centré pendant les coups (écran haut du téléphone).
  const ground = props.ground === 'low' ? '11cqh' : 'max(11cqh, calc(50cqh - var(--boss) * 0.62))';
  const vars = {
    '--hero': 'min(44cqh, 42cqw)',
    '--boss': 'min(54cqh, 48cqw)',
    '--foe': foe,
    '--ground': ground,
  } as CSSProperties;
  return (
    <TimeScale.Provider value={slow ? SLOWMO_SCALE : 1}>
      <div
        ref={scope}
        data-frozen={frozen}
        className="absolute inset-0"
        style={{ containerType: 'size', ...vars }}
        role="img"
        aria-label={`${HERO_NAMES[hero]} contre ${enemy?.name ?? '…'}`}
      >
        {/* Sol : une bande sombre et sa ligne d'horizon, sur toute la largeur de l'écran. */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-1/2 w-screen -translate-x-1/2 border-t-[3px] border-[#ff8a1f]/70 bg-black/35"
          style={{ height: 'var(--ground)' }}
        />
        {/* Héros : il arrive en courant depuis la gauche. */}
        <motion.div
          className="absolute flex items-end justify-center"
          style={{
            height: HERO_STAND,
            width: HERO_STAND,
            bottom: 'var(--ground)',
            left: 'calc(100cqw / 6 - var(--hero) / 2)',
          }}
          initial={reduce || !heroRun ? false : { x: '-140%' }}
          animate={{ x: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        >
          <Shadow />
          <div ref={heroRecoil} className="relative flex h-full w-full items-end justify-center">
            <HeroFigure hero={hero} state={heroState} gesture={props.heroGesture ?? null} />
            <ShieldBubble shield={shield} />
          </div>
        </motion.div>

        <div
          className="absolute flex items-end justify-center"
          style={{ height: foe, width: foe, bottom: 'var(--ground)', right: 'calc(100cqw / 6 - var(--foe) / 2)' }}
        >
          <EnemySlot
            enemy={enemy}
            state={enemyState}
            run={run}
            seconds={props.entranceSeconds ?? 0.9}
            gesture={props.enemyGesture ?? null}
            recoil={enemyRecoil}
            reduce={reduce === true}
          />
        </div>

        <Projectiles hero={hero} shot={shot} riposte={riposte} reduce={reduce === true} delay={hitSeconds} />
        <Hits shot={shot} riposte={riposte} final={final} delay={hitSeconds} />
        {props.children}
      </div>
      <Announce show={ko} tone="red">
        K.O. !
      </Announce>
    </TimeScale.Provider>
  );
}

/** L'adversaire du moment : il entre en courant, un mob vaincu s'envole, le boss disparaît en fondu. */
function EnemySlot({
  enemy,
  state,
  run,
  seconds,
  gesture,
  recoil,
  reduce,
}: {
  readonly enemy: ArenaEnemy | null;
  readonly state: EnemyState;
  readonly run: boolean;
  readonly seconds: number;
  readonly gesture: Gesture | null;
  readonly recoil: RefObject<HTMLDivElement | null>;
  readonly reduce: boolean;
}) {
  return (
    <AnimatePresence mode="wait">
      {enemy && (
        <motion.div
          key={enemy.key}
          className="relative flex h-full w-full items-end justify-center"
          initial={reduce || !run ? false : { x: '140%', opacity: 1 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: seconds, ease: 'easeOut' }}
          exit={
            reduce
              ? undefined
              : enemy.boss
                ? { opacity: 0, transition: { duration: 0.5 } }
                : { scale: 0.2, opacity: 0, rotate: 20, transition: { duration: 0.35 } }
          }
        >
          <Shadow />
          <div ref={recoil} className="relative flex h-full w-full items-end justify-center">
            <EnemyFigure enemy={enemy} state={state} entering={run} seconds={seconds} gesture={gesture} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Éclairs et étincelles des coups portés : sur l'adversaire (tir), sur le héros (riposte) ; éclair d'écran au coup final. */
function Hits({
  shot,
  riposte,
  final,
  delay,
}: {
  readonly shot: number;
  readonly riposte: number;
  readonly final: FinalBlow;
  readonly delay: number;
}) {
  return (
    <>
      {shot > 0 && (
        <ImpactBurst
          key={`burst-shot-${shot}`}
          at={{ left: 'calc(100cqw * 5 / 6)', bottom: 'calc(var(--ground) + var(--foe) * 0.5)' }}
          delay={delay}
          heavy={final === 'enemy'}
        />
      )}
      {riposte > 0 && (
        <ImpactBurst
          key={`burst-riposte-${riposte}`}
          at={{ left: 'calc(100cqw / 6)', bottom: 'calc(var(--ground) + var(--hero) * 0.5)' }}
          delay={delay}
          heavy={final === 'hero'}
        />
      )}
      {final && <ScreenFlash key={`flash-${shot}-${riposte}`} delay={delay} />}
    </>
  );
}

/**
 * Coup porté : à l'impact, arrêt sur image, tremblement de la scène, recul et clignement blanc du touché ; au coup
 * final, ralenti et « K.O. ! ». Rien avec « réduire les animations ».
 */
function useImpactEffects({
  shot,
  riposte,
  final,
  hitSeconds,
  reduce,
}: {
  readonly shot: number;
  readonly riposte: number;
  readonly final: FinalBlow;
  readonly hitSeconds: number;
  readonly reduce: boolean;
}) {
  const [frozen, setFrozen] = useState(false);
  const [slow, setSlow] = useState(false);
  const [ko, setKo] = useState(false);
  const [scope, animateScope] = useAnimate<HTMLDivElement>();
  const heroRecoil = useRef<HTMLDivElement>(null);
  const enemyRecoil = useRef<HTMLDivElement>(null);
  const target = shot > 0 ? enemyRecoil : heroRecoil;
  useEffect(() => {
    if (shot + riposte === 0 || reduce) return;
    const timers: number[] = [];
    const heavy = final !== null;
    const stop = (heavy ? HITSTOP_FINAL_MS : HITSTOP_MS) / 1000;
    timers.push(
      window.setTimeout(() => {
        setFrozen(true);
        timers.push(window.setTimeout(() => setFrozen(false), stop * 1000));
        void animateScope(
          scope.current,
          { x: [0, -7, 6, -4, 2, 0], y: [0, 4, -3, 2, 0, 0] },
          { duration: heavy ? 0.45 : 0.3, delay: stop },
        );
        if (target.current) {
          void animate(
            target.current,
            {
              x: [0, target === enemyRecoil ? 28 : -28, 0],
              filter: ['brightness(1)', 'brightness(3)', 'brightness(1)'],
            },
            { duration: 0.4, delay: stop },
          );
        }
        if (heavy) {
          setSlow(true);
          setKo(true);
          timers.push(window.setTimeout(() => setSlow(false), SLOWMO_MS));
          timers.push(window.setTimeout(() => setKo(false), SLOWMO_MS + 300));
        }
      }, hitSeconds * 1000),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [shot, riposte, reduce, final, hitSeconds, scope, animateScope, target, enemyRecoil]);
  return { scope, heroRecoil, enemyRecoil, frozen, slow, ko };
}

/** Ombre au sol sous un combattant. */
function Shadow() {
  return (
    <span
      aria-hidden
      className="absolute bottom-[-1%] left-1/2 h-[5%] w-[62%] -translate-x-1/2 rounded-[50%] bg-black/45 blur-[3px]"
    />
  );
}

/** Bouclier levé autour du héros. */
function ShieldBubble({ shield }: { readonly shield: boolean }) {
  return (
    <AnimatePresence>
      {shield && (
        <motion.div
          key="shield"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.4, opacity: 0 }}
          className="absolute inset-x-[8%] inset-y-[2%] rounded-full border-4 border-cyan-300/80 bg-cyan-300/15 shadow-[0_0_24px_rgba(103,232,249,0.7)]"
          aria-label="Bouclier levé"
        />
      )}
    </AnimatePresence>
  );
}

/** Projectile de chaque héros : une orbe de plasma, une boule d'énergie, un shuriken qui tourne. */
function HeroShot({ hero }: { readonly hero: HeroId }) {
  if (hero === 'pixel') {
    return (
      <motion.svg
        viewBox="-50 -50 100 100"
        className="h-full w-full"
        data-shot="normal"
        aria-hidden
        animate={{ rotate: 720 }}
        transition={{ duration: 0.45, ease: 'linear' }}
        style={{ filter: 'drop-shadow(0 0 8px #c45cff)' }}
      >
        <path
          d="M0 -46 L11 -11 L46 0 L11 11 L0 46 L-11 11 L-46 0 L-11 -11 Z"
          fill="#e8d5ff"
          stroke="#7c4dff"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <circle r="8" fill="#7c4dff" />
      </motion.svg>
    );
  }
  return <PlasmaShot color={hero === 'lina' ? '#ffd23f' : '#c45cff'} />;
}

/** Tir du héros (vers la droite) et riposte de l'adversaire (vers la gauche) ; chaque incrément rejoue l'effet. */
function Projectiles({
  hero,
  shot,
  riposte,
  reduce,
  delay,
}: {
  readonly hero: HeroId;
  readonly shot: number;
  readonly riposte: number;
  readonly reduce: boolean;
  readonly delay: number;
}) {
  // Le projectile part au moment du geste (un peu après le début de l'animation) et arrive à l'impact.
  const launch = Math.min(0.2, delay * 0.45);
  const flight = Math.max(0.05, delay - launch);
  return (
    <>
      <AnimatePresence>
        {shot > 0 && (
          <div
            key={`shot-${shot}`}
            className="pointer-events-none absolute"
            style={{
              left: 'calc(100cqw / 6 + var(--hero) * 0.35)',
              bottom: 'calc(var(--ground) + var(--hero) * 0.52)',
              width: 'calc(100cqw * 4 / 6 - var(--hero) * 0.35 - var(--foe) * 0.3)',
              height: 0,
            }}
          >
            <motion.div
              className="absolute"
              style={{ width: 'calc(var(--hero) * 0.2)', height: 'calc(var(--hero) * 0.2)', translate: '-50% 50%' }}
              initial={{ left: '0%', opacity: 0, scale: 0.6 }}
              animate={{ left: '100%', opacity: [0, 1, 1, 0], scale: [0.6, 1, 1, 1.3] }}
              transition={{ delay: reduce ? 0 : launch, duration: reduce ? 0.01 : flight, ease: 'easeIn' }}
            >
              <HeroShot hero={hero} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {riposte > 0 && (
          <div
            key={`riposte-${riposte}`}
            className="pointer-events-none absolute"
            style={{
              left: 'calc(100cqw / 6 + var(--hero) * 0.15)',
              bottom: 'calc(var(--ground) + var(--foe) * 0.45)',
              width: 'calc(100cqw * 4 / 6 - var(--hero) * 0.15 - var(--foe) * 0.3)',
              height: 0,
            }}
          >
            <motion.div
              className="absolute"
              style={{ width: 'calc(var(--foe) * 0.18)', height: 'calc(var(--foe) * 0.18)', translate: '-50% 50%' }}
              initial={{ left: '100%', opacity: 0, scale: 0.6 }}
              animate={{ left: '0%', opacity: [0, 1, 1, 0], scale: [0.6, 1, 1, 1.3] }}
              transition={{ delay: reduce ? 0 : launch, duration: reduce ? 0.01 : flight, ease: 'easeIn' }}
            >
              <PlasmaShot color="#ff5a28" />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Tir du canon à plasma : boule d'énergie et sa traînée, en code. */
export function PlasmaShot({ color = '#c45cff' }: { readonly color?: string }) {
  return (
    <div className="relative w-full" style={{ aspectRatio: '1' }} data-shot="normal" aria-hidden>
      <div
        className="absolute top-1/2 right-1/2 h-1/2 w-[160%] -translate-y-1/2 rounded-full"
        style={{ background: `linear-gradient(90deg, transparent, ${color})`, opacity: 0.6 }}
      />
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle at 40% 40%, white, ${color} 45%, color-mix(in srgb, ${color} 55%, black))`,
          boxShadow: `0 0 18px ${color}, 0 0 40px ${color}`,
        }}
      />
    </div>
  );
}

function HeroFigure({
  hero,
  state,
  gesture,
}: {
  readonly hero: HeroId;
  readonly state: AnimationState;
  readonly gesture: Gesture | null;
}) {
  return (
    <div className="flex h-full w-full items-end justify-center" data-hero-state={state}>
      {gesture && hasCombatSprites(hero) ? (
        <CombatSprite actor={hero} anim="gestes" frame={GESTURES[gesture]} stand={HERO_STAND} />
      ) : (
        <CharacterSprite hero={hero} state={state} height={HERO_STAND} />
      )}
    </div>
  );
}

/** Poses fixes : seulement une secousse aux impacts (élan de l'attaque, coup reçu). */
const ENEMY_MOTION: Record<EnemyState, TargetAndTransition> = {
  idle: {},
  attack: { x: [0, -30, 0], transition: { duration: 0.4 } },
  hurt: { x: [0, 16, -6, 0], transition: { duration: 0.45 } },
  ko: {},
  shield: {},
};

/** Respiration : l'adversaire en pose fixe respire sur place. */
const BREATH: TargetAndTransition = {
  scaleY: [1, 1.025, 1],
  transition: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' },
};

function EnemyFigure({
  enemy,
  state,
  entering,
  seconds,
  gesture,
}: {
  readonly enemy: ArenaEnemy;
  readonly state: EnemyState;
  readonly entering: boolean;
  readonly seconds: number;
  readonly gesture: Gesture | null;
}) {
  const strip = enemy.actor ? combatStrip(enemy.actor, 'attente') : null;
  if (enemy.actor && strip)
    return <CombatEnemy actor={enemy.actor} state={state} entering={entering} seconds={seconds} gesture={gesture} />;
  return <ImageEnemy enemy={enemy} state={state} />;
}

/** Adversaire dessiné en bandes de combat (tourné vers la droite : retourné pour regarder le héros). */
function CombatEnemy({
  actor,
  state,
  entering,
  seconds,
  gesture,
}: {
  readonly actor: string;
  readonly state: EnemyState;
  readonly entering: boolean;
  readonly seconds: number;
  readonly gesture: Gesture | null;
}) {
  const [running, setRunning] = useState(entering);
  useEffect(() => {
    if (!entering) return;
    const t = window.setTimeout(() => setRunning(false), seconds * 1000);
    return () => window.clearTimeout(t);
  }, [entering, seconds]);
  // En entrant il court ; ensuite son animation suit son état.
  const c = running && state === 'idle' ? { anim: 'course' as const, once: false, fps: 12 } : ENEMY_ANIM[state];
  return (
    <div className="flex h-full w-full items-end justify-center" data-enemy-state={state}>
      {gesture ? (
        <CombatSprite actor={actor} anim="gestes" frame={GESTURES[gesture]} stand={BOSS_STAND} flip />
      ) : (
        <CombatSprite actor={actor} anim={c.anim} once={c.once} fps={c.fps} stand={BOSS_STAND} flip />
      )}
    </div>
  );
}

/** Adversaire en images fixes (mobs, autres boss) : animé en code. */
function ImageEnemy({ enemy, state }: { readonly enemy: ArenaEnemy; readonly state: EnemyState }) {
  const reduce = useReducedMotion();
  // Une image par état quand elle est livrée ; sinon l'image d'attente, animée selon l'état.
  const stateId = enemy.poses?.[state] ?? `${enemy.image}-${state}`;
  const shownId = state !== 'idle' && assetSrc(stateId) ? stateId : (enemy.poses?.idle ?? enemy.image);
  const src = characterSrc(shownId);
  return (
    <motion.div
      key={state}
      className="relative flex h-full w-full items-end justify-center"
      style={{ originX: 0.5, originY: 1 }}
      animate={reduce ? undefined : state === 'idle' ? BREATH : ENEMY_MOTION[state]}
    >
      {src && (
        <img
          src={src}
          alt=""
          aria-hidden
          draggable={false}
          className="h-full w-full object-contain"
          // L'adversaire regarde toujours le héros (à gauche).
          style={{ filter: enemy.filter, transform: mustFlip(shownId, 'left') ? 'scaleX(-1)' : undefined }}
        />
      )}
    </motion.div>
  );
}
