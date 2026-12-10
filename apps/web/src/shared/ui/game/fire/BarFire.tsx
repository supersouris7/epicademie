import { useCallback, useEffect, useState } from 'react';
import { useReducedMotionConfig } from 'motion/react';
import { drawEmbers, drawFillFire, drawFlames, type BarFill as BarFillShape, type Ember } from './fire.ts';
import type { FireLevel } from './level.ts';
import { type FireScene, useFireCanvas } from './useFireCanvas.ts';

/** Durée de l'extinction (ms), égale à la transition ci-dessous. */
export const FIRE_OUT_MS = 500;

/** Hauteur du repère (unités) et du feu (`rem`) d'un bloc sans barre : bornée, il ne sort jamais de son bandeau. */
const VIEW_HEIGHT = 32;
const HEIGHT = '2rem';
/** Base visible (feu sans barre devant lui) : arrondie, remontée d'autant. */
const BASE = 5;
/** Une unité du repère = 1/16 rem (1 px au corps par défaut). */
const UNIT_REM = 1 / 16;
/** Place des cendres au-dessus d'une barre (`rem`) : la hauteur du feu est bornée, il ne monte jamais par-dessus la question. */
const ASH_REM = 0.75;

/** Allure de chaque intensité : hauteur, vitesse et rugosité des langues (bloc sans barre), puissance dans la barre, nombre de cendres. */
const LOOKS = {
  embers: { height: 14, speed: 0.6, power: 0.5, rough: 0.35, sparks: 3 },
  flames: { height: 23, speed: 1, power: 1, rough: 0.5, sparks: 6 },
} as const;

/** Forme de la barre qui porte le feu, en `rem` ; `skew` en degrés, `round` pour une barre en capsule. */
interface BarShape {
  readonly height: number;
  readonly border: number;
  readonly round?: boolean;
  readonly skew?: number;
}

/** Partie remplie : de quel bord elle part, et sa part de la barre (0 à 1). */
interface BarFill {
  readonly from: 'left' | 'right';
  readonly ratio: number;
}

interface FlamesProps {
  readonly level: FireLevel;
  readonly still: boolean;
  readonly bar: BarShape | undefined;
}

function Flames({ level, still, bar }: FlamesProps) {
  const view = bar ? (bar.height + ASH_REM) / UNIT_REM : VIEW_HEIGHT;
  const scene = useCallback<FireScene>(
    (width, colors, frozen) => {
      const look = LOOKS[level];
      let embers: Ember[] = [];
      if (bar) {
        // Feu dans la partie remplie : l'intérieur de la barre est en bas du canvas, les cendres montent au-dessus.
        const top = (ASH_REM + bar.border) / UNIT_REM;
        const bottom = view - bar.border / UNIT_REM;
        const fill: BarFillShape = { width, top, bottom, radius: bar.round ? (bottom - top) / 2 : 1 };
        const source = { from: 4, to: Math.max(4, width - 4), y: top, count: look.sparks, scale: 0.5 };
        return (ctx, t, dt) => {
          drawFillFire(ctx, t, fill, colors, { speed: look.speed, power: look.power });
          if (!frozen) embers = drawEmbers(ctx, dt, embers, source, colors);
        };
      }
      const shape = {
        from: 0,
        to: width,
        bottom: VIEW_HEIGHT - BASE,
        lip: BASE,
        belly: BASE,
        edge: 10,
        speed: look.speed,
        rough: look.rough,
        height: () => look.height,
      };
      const source = { from: 4, to: width - 4, y: VIEW_HEIGHT - look.height * 0.6, count: look.sparks, scale: 0.5 };
      return (ctx, t, dt) => {
        drawFlames(ctx, t, shape, colors);
        if (!frozen) embers = drawEmbers(ctx, dt, embers, source, colors);
      };
    },
    [level, bar, view],
  );
  const ref = useFireCanvas(view, scene, still);
  const skew = bar?.skew
    ? { transform: `skewX(${bar.skew}deg)`, transformOrigin: `50% calc(100% - ${bar.height / 2}rem)` }
    : undefined;
  return <canvas ref={ref} className="fire-canvas block h-full w-full" style={skew} />;
}

/**
 * Feu d'une barre du HUD (version basse du feu continu de la série), brûlant DANS sa partie remplie
 * (`bar` : forme de la barre, `fill` : partie remplie) : la bordure reste visible, seules quelques
 * cendres sortent par le haut. À poser après la barre, dans le même bloc positionné.
 * Sans `bar` : feu derrière un bloc sans barre (score des Défis), base arrondie ; les chiffres restent
 * lisibles devant les flammes (contour `text-toon` posé par l'appelant).
 * Sans feu (`level` nul), il s'éteint en douceur (~0,5 s) puis disparaît, sans message ni son ; avec
 * les animations réduites, image figée et extinction immédiate. Décoratif : aucun texte, hors de la
 * mise en page.
 */
export function BarFire({
  level,
  bar,
  fill,
  style,
}: {
  readonly level: FireLevel | null;
  readonly bar?: BarShape;
  readonly fill?: BarFill;
  readonly style?: React.CSSProperties;
}) {
  const still = useReducedMotionConfig() ?? false;
  // Dernière intensité allumée : gardée le temps de l'extinction.
  const [lit, setLit] = useState(level);
  if (level ? level !== lit : still && lit) setLit(level);
  useEffect(() => {
    if (level || !lit) return;
    const t = window.setTimeout(() => setLit(null), FIRE_OUT_MS);
    return () => window.clearTimeout(t);
  }, [level, lit]);
  if (!lit) return null;
  const place: React.CSSProperties =
    bar && fill
      ? {
          [fill.from === 'left' ? 'left' : 'right']: `${bar.border}rem`,
          [fill.from === 'left' ? 'right' : 'left']: 'auto',
          bottom: 0,
          width: `calc((100% - ${2 * bar.border}rem) * ${fill.ratio})`,
          height: `${bar.height + ASH_REM}rem`,
        }
      : { left: 0, right: 0, bottom: '55%', height: HEIGHT };
  return (
    <span
      aria-hidden
      data-testid="bar-fire"
      data-level={level ?? 'out'}
      data-still={still}
      className={`pointer-events-none absolute origin-bottom transition-[opacity,scale] duration-500 ${level ? '' : 'scale-y-50 opacity-0'}`}
      style={{ ...place, ...style }}
    >
      <Flames level={lit} still={still} bar={bar} />
    </span>
  );
}
