import { useEffect, useRef } from 'react';
import { useReducedMotionConfig } from 'motion/react';
import { STREAK_CYCLE } from '@epicademie/shared';
import { drawEmbers, drawFire, type Ember, type FireColors, TRACK_Y, VIEW_HEIGHT } from './fire.ts';
import './fire.css';

/** Images par seconde au plus : le feu est lent, et la batterie d'un petit téléphone est ménagée. */
const FPS = 30;
/** Tolérance sur l'écart entre deux images (ms) : l'écran ne bat jamais tout à fait régulièrement. */
const SLACK_MS = 4;
/** Densité maximale du dessin. */
const MAX_DPR = 2;

/** Taille d'une unité du dessin, en `rem` : le feu grandit avec les pastilles. */
const UNIT_REM = 0.0375;
/** Le canvas déborde de la rangée de chaque côté (`rem`) ; les pastilles extrêmes sont à 1 rem du bord. */
const BLEED_REM = 0.5;
const FIRST_PILL = (BLEED_REM + 1) / UNIT_REM;

const STYLE = {
  left: `-${BLEED_REM}rem`,
  width: `calc(100% + ${2 * BLEED_REM}rem)`,
  top: `calc(50% - ${TRACK_Y * UNIT_REM}rem)`,
  height: `${VIEW_HEIGHT * UNIT_REM}rem`,
};

function readColors(el: Element): FireColors {
  const style = getComputedStyle(el);
  const color = (name: string) => style.getPropertyValue(`--fire-${name}`).trim();
  return { red: color('red'), orange: color('orange'), yellow: color('yellow'), spark: color('spark') };
}

/**
 * Anime le feu sur le canvas tant qu'il est à l'écran ; figé (une image, sans étincelle) avec les
 * animations réduites. Rend la fonction qui arrête tout.
 */
function burn(canvas: HTMLCanvasElement, days: number, still: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;
  const colors = readColors(canvas);
  let reached: number[] = [];
  let width = 0;
  let embers: Ember[] = [];
  let request = 0;
  let last = 0;

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, width, VIEW_HEIGHT);
    drawFire(ctx, still ? 0 : now / 1000, reached, colors);
    if (!still) embers = drawEmbers(ctx, dt, embers, reached, colors);
  };

  /** Netteté selon la densité de l'écran ; pastilles replacées selon la largeur. */
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    const scale = canvas.height / VIEW_HEIGHT;
    if (!scale) return;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    width = canvas.width / scale;
    const gap = (width - 2 * FIRST_PILL) / (STREAK_CYCLE - 1);
    reached = Array.from({ length: days }, (_, i) => FIRST_PILL + i * gap);
    embers = [];
    draw(performance.now());
  };

  const loop = (now: number) => {
    request = requestAnimationFrame(loop);
    if (now - last >= 1000 / FPS - SLACK_MS) draw(now);
  };
  const stop = () => {
    cancelAnimationFrame(request);
    request = 0;
  };

  resize();
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const screen = still
    ? null
    : new IntersectionObserver((entries) => {
        if (!entries.at(-1)?.isIntersecting) stop();
        else if (!request) request = requestAnimationFrame(loop);
      });
  screen?.observe(canvas);
  return () => {
    stop();
    sizes.disconnect();
    screen?.disconnect();
  };
}

/** Feu continu le long de la partie parcourue (`days` pastilles) ; décoratif (la liste dit tout). */
export function FireTrail({ days }: { readonly days: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotionConfig() ?? false;
  useEffect(() => (ref.current ? burn(ref.current, days, still) : undefined), [days, still]);
  return (
    <canvas
      ref={ref}
      aria-hidden
      data-testid="fire-trail"
      data-days={days}
      data-still={still}
      className="fire-trail pointer-events-none absolute z-20"
      style={STYLE}
    />
  );
}
