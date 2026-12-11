import { useEffect, useState } from 'react';
import { useReducedMotionConfig } from 'motion/react';
import { MARGIN } from './energy.ts';
import type { EnergyLevel } from './level.ts';
import { useEnergyCanvas } from './useEnergyCanvas.ts';

/** Durée de l'extinction (ms), égale à la transition ci-dessous. */
export const ENERGY_OUT_MS = 500;

/** Forme de la barre qui porte l'énergie, en `rem` ; `skew` en degrés, `round` pour une barre en capsule. */
export interface BarShape {
  readonly height: number;
  readonly border: number;
  readonly round?: boolean;
  readonly skew?: number;
}

/** Partie remplie : de quel bord elle part, et sa part de la barre (0 à 1). */
export interface BarFill {
  readonly from: 'left' | 'right';
  readonly ratio: number;
}

function Arcs({ level, still, bar }: { readonly level: EnergyLevel; readonly still: boolean; readonly bar: BarShape }) {
  const ref = useEnergyCanvas(level, bar.round ?? false, still);
  const skew = bar.skew ? { transform: `skewX(${bar.skew}deg)` } : undefined;
  return <canvas ref={ref} className="energy-canvas block h-full w-full" style={skew} />;
}

/**
 * Énergie électrique d'une barre du HUD : arcs qui crépitent DANS sa partie remplie (`bar` : forme de la
 * barre, `fill` : partie remplie), découpés à sa forme ; la bordure reste visible, seules des étincelles
 * sortent un peu. À poser après la barre, dans le même bloc positionné. Sans niveau (`level` nul), elle
 * s'éteint en douceur puis disparaît ; avec les animations réduites, image figée et extinction
 * immédiate. Décorative : aucun texte, aucun son, hors de la mise en page.
 */
export function BarEnergy({
  level,
  bar,
  fill,
}: {
  readonly level: EnergyLevel | null;
  readonly bar: BarShape;
  readonly fill: BarFill;
}) {
  const still = useReducedMotionConfig() ?? false;
  // Dernier niveau allumé : gardé le temps de l'extinction.
  const [lit, setLit] = useState(level);
  if (level ? level !== lit : still && lit) setLit(level);
  useEffect(() => {
    if (level || !lit) return;
    const t = window.setTimeout(() => setLit(null), ENERGY_OUT_MS);
    return () => window.clearTimeout(t);
  }, [level, lit]);
  if (!lit) return null;
  const side = fill.from === 'left' ? 'left' : 'right';
  const other = fill.from === 'left' ? 'right' : 'left';
  const place: React.CSSProperties = {
    // Le canvas dépasse la partie remplie de `MARGIN` px de chaque côté : place des étincelles.
    [side]: `calc(${bar.border}rem - ${MARGIN}px)`,
    [other]: 'auto',
    bottom: `calc(${bar.border}rem - ${MARGIN}px)`,
    width: `calc((100% - ${2 * bar.border}rem) * ${fill.ratio} + ${2 * MARGIN}px)`,
    height: `calc(${bar.height - 2 * bar.border}rem + ${2 * MARGIN}px)`,
  };
  return (
    <span
      aria-hidden
      data-testid="bar-energy"
      data-level={level ?? 'out'}
      data-still={still}
      className={`pointer-events-none absolute transition-opacity duration-500 ${level ? '' : 'opacity-0'}`}
      style={place}
    >
      <Arcs level={lit} still={still} bar={bar} />
    </span>
  );
}
