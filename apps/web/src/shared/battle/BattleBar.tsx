import { motion, useReducedMotion } from 'motion/react';
import { HERO_NAMES, type HeroId } from '@epicademie/shared';
import { characterSrc, type HeroExpression } from '../../design/assets.ts';
import { mustFlip } from '../../design/orientation.ts';
import { HeroFace } from './HeroFace.tsx';
import { HUD_FRAME, HudBar as LifeBar, HudPortrait as Portrait, LastLifeAnnouncer } from '../ui/game/Hud.tsx';
import { energyLevel } from '../ui/game/energy/level.ts';
import { fireLevel } from '../ui/game/fire/level.ts';

interface BattleBarProps {
  readonly hero: HeroId;
  readonly face: HeroExpression;
  readonly hearts: number;
  readonly maxHearts: number;
  readonly shield: boolean;
  /** Adversaire : nom, image (tête du boss ou mob entier), filtre de couleur. */
  readonly enemyName: string;
  readonly enemyImage: string;
  readonly enemyFilter?: string;
  readonly enemyKey: string;
  /** Vies du boss (null avant lui) ; avant lui, les mobs restants : une barre segmentée, comme des vies. */
  readonly bossLives: number | null;
  readonly bossMax: number;
  readonly mobsLeft: number;
  readonly mobsMax: number;
  /** Coups réussis d'affilée : la barre de vie du boss prend feu (braises à 2, feu doux à 3). */
  readonly streak: number;
  /** Change à chaque coup reçu par le héros / par l'adversaire : le portrait tremble. */
  readonly riposte: number;
  readonly shot: number;
}

/**
 * HUD de combat façon jeu de combat : portraits aux deux bouts, longues barres de vie inclinées
 * qui se vident vers le centre (avec la traînée blanche des dégâts), « VS » et manches au centre.
 * Pas de décor de l'arène dans le HUD : le décor reste derrière les personnages.
 */
export function BattleBar(p: BattleBarProps) {
  const reduce = useReducedMotion();
  // Une adresse (« / ») vient des visages de la planche d'un personnage à poses de combat.
  const fromCombat = p.enemyImage.startsWith('/');
  const enemySrc = fromCombat ? p.enemyImage : characterSrc(p.enemyImage);
  const onBoss = p.bossLives !== null;
  const lastLife = p.hearts === 1;
  const enemyValue = p.bossLives ?? p.mobsLeft;
  const enemyMax = onBoss ? p.bossMax : p.mobsMax;
  const shake = (key: number, dir: 1 | -1) => (key && !reduce ? { x: [0, 8 * dir, -8 * dir, 4 * dir, 0] } : undefined);
  return (
    <header
      className={`${HUD_FRAME} relative flex shrink-0 items-center gap-2 px-2 py-1.5 sm:gap-3 sm:px-3`}
      aria-label="Combat"
    >
      {/* Héros : portrait (tremble quand il est touché), nom, barre de vie, bouclier. */}
      <LastLifeAnnouncer danger={lastLife} />
      <motion.div
        key={`hero-${p.riposte}`}
        animate={shake(p.riposte, -1)}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="relative shrink-0"
      >
        <Portrait side="left" danger={lastLife}>
          <HeroFace hero={p.hero} expression={p.face} size={52} />
        </Portrait>
        {p.shield && (
          <span
            className="absolute inset-[-4px] rounded-xl border-4 border-cyan-300/80 shadow-[0_0_14px_rgba(103,232,249,0.8)]"
            aria-label="Bouclier levé"
          />
        )}
      </motion.div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="font-display text-toon relative z-1 truncate text-sm tracking-wide sm:text-base">
          {HERO_NAMES[p.hero]}
        </span>
        <LifeBar
          side="left"
          value={p.hearts}
          max={p.maxHearts}
          role="img"
          label={`${p.hearts} cœurs sur ${p.maxHearts}`}
          hit={p.riposte}
        />
      </div>

      {/* Centre : VS, puis les manches (mobs battus) et le boss. */}
      <div className="flex shrink-0 flex-col items-center gap-1" aria-hidden>
        <span className="font-display text-toon text-2xl leading-none text-[var(--gold)] italic sm:text-3xl">VS</span>
        <span className="flex items-center gap-0.5">
          {Array.from({ length: p.mobsMax }, (_, i) => (
            <span
              key={i}
              className={`h-2 w-2 rotate-45 border border-white/60 ${i < p.mobsMax - p.mobsLeft || onBoss ? 'bg-[var(--gold)]' : 'bg-black/40'}`}
            />
          ))}
          <span
            className={`ml-1 h-3 w-3 rotate-45 border border-white/70 ${onBoss ? 'animate-pulse bg-[var(--boss)]' : 'bg-black/40'}`}
          />
        </span>
      </div>

      {/* Adversaire : barre de vie en miroir, nom, portrait. */}
      <div className="flex min-w-0 flex-1 flex-col items-end gap-1">
        <span className="font-display text-toon relative z-1 max-w-full truncate text-sm tracking-wide sm:text-base">
          {p.enemyName}
        </span>
        <LifeBar
          side="right"
          value={enemyValue}
          max={enemyMax}
          role="progressbar"
          label={onBoss ? `Vies de ${p.enemyName}` : 'Mobs restants'}
          hit={p.shot}
          kind={onBoss ? 'boss' : 'life'}
          // Le dernier mob n'est pas un danger : l'alerte est réservée à la vie du joueur.
          alert={false}
          fire={onBoss ? energyLevel(p.streak, 'boss') : null}
          flame={onBoss ? fireLevel(p.streak, 'boss') : null}
        />
      </div>
      <motion.div
        key={`enemy-${p.enemyKey}-${p.shot}`}
        initial={p.shot ? false : { scale: 0.4, opacity: 0 }}
        animate={p.shot && !reduce ? shake(p.shot, 1) : { scale: 1, opacity: 1 }}
        transition={{ delay: p.shot ? 0.45 : 0, duration: 0.4 }}
        className="shrink-0"
      >
        <Portrait side="right">
          {enemySrc && (
            <img
              src={enemySrc}
              alt=""
              aria-hidden
              className="h-[52px] w-[52px] object-contain"
              // Posé à droite : le visage regarde vers le centre (donc le héros), à gauche.
              style={{
                filter: p.enemyFilter,
                transform: fromCombat || mustFlip(p.enemyImage, 'left') ? 'scaleX(-1)' : undefined,
              }}
            />
          )}
        </Portrait>
      </motion.div>
    </header>
  );
}
