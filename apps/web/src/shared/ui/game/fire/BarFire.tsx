import { useCallback, useEffect, useState } from 'react';
import { useReducedMotionConfig } from 'motion/react';
import { drawEmbers, drawFlames, type Ember } from './fire.ts';
import type { FireLevel } from './level.ts';
import { type FireScene, useFireCanvas } from './useFireCanvas.ts';

/** Durée de l'extinction (ms), égale à la transition ci-dessous. */
export const FIRE_OUT_MS = 500;

/** Hauteur du repère (unités) et du feu (`rem`) : bornée, il ne sort jamais de son bandeau. */
const VIEW_HEIGHT = 26;
const HEIGHT = '1.625rem';

/** Version basse du « feu doux » : hauteur, vitesse, rugosité et étincelles de chaque intensité. */
const LOOKS = {
  embers: { height: 12, speed: 0.6, rough: 0.35, sparks: 4 },
  flames: { height: 18, speed: 0.9, rough: 0.55, sparks: 10 },
} as const;

function Flames({ level, still }: { readonly level: FireLevel; readonly still: boolean }) {
  const scene = useCallback<FireScene>(
    (width, colors, frozen) => {
      const look = LOOKS[level];
      const shape = {
        from: 0,
        to: width,
        bottom: VIEW_HEIGHT,
        lip: 0,
        belly: 0,
        edge: 10,
        speed: look.speed,
        rough: look.rough,
        height: () => look.height,
      };
      const source = { from: 4, to: width - 4, y: VIEW_HEIGHT - look.height * 0.6, count: look.sparks, scale: 0.5 };
      let embers: Ember[] = [];
      return (ctx, t, dt) => {
        drawFlames(ctx, t, shape, colors);
        if (!frozen) embers = drawEmbers(ctx, dt, embers, source, colors);
      };
    },
    [level],
  );
  const ref = useFireCanvas(VIEW_HEIGHT, scene, still);
  return <canvas ref={ref} className="fire-canvas block h-full w-full" />;
}

/**
 * Feu posé derrière une barre du HUD, sur la partie que `style` délimite : sa base est au milieu de
 * la barre (ou à la position donnée), seules les flammes dépassent. Sans feu (`level` nul), il
 * s'éteint en douceur puis disparaît ; avec les animations réduites, image figée et extinction
 * immédiate. Décoratif : aucun texte, aucun son, hors de la mise en page.
 */
export function BarFire({ level, style }: { readonly level: FireLevel | null; readonly style?: React.CSSProperties }) {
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
  return (
    <span
      aria-hidden
      data-testid="bar-fire"
      data-level={level ?? 'out'}
      data-still={still}
      className={`pointer-events-none absolute origin-bottom transition-[opacity,scale] duration-500 ${level ? '' : 'scale-y-50 opacity-0'}`}
      style={{ left: 0, right: 0, bottom: '50%', height: HEIGHT, ...style }}
    >
      <Flames level={lit} still={still} />
    </span>
  );
}
