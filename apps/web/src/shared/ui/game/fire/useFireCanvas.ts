import { useEffect, useRef } from 'react';
import type { FireColors } from './fire.ts';
import './fire.css';

/**
 * Boucle commune des canvas de feu : netteté selon l'écran, 30 images par seconde au plus, arrêt
 * hors écran, une seule image avec les animations réduites.
 */

/** Images par seconde au plus : le feu est lent, et la batterie d'un petit téléphone est ménagée. */
const FPS = 30;
/** Tolérance sur l'écart entre deux images (ms) : l'écran ne bat jamais tout à fait régulièrement. */
const SLACK_MS = 4;
/** Densité maximale du dessin. */
const MAX_DPR = 2;

/** Une image : `t` instant (s), `dt` secondes écoulées. */
type FireFrame = (ctx: CanvasRenderingContext2D, t: number, dt: number) => void;

/**
 * Prépare le dessin pour une largeur (en unités du repère) ; rappelée à chaque changement de taille.
 * `still` : image figée, sans étincelle.
 */
export type FireScene = (width: number, colors: FireColors, still: boolean) => FireFrame;

function readColors(el: Element): FireColors {
  const style = getComputedStyle(el);
  const color = (name: string) => style.getPropertyValue(`--fire-${name}`).trim();
  return { red: color('red'), orange: color('orange'), yellow: color('yellow'), spark: color('spark') };
}

/** Anime le feu sur le canvas tant qu'il est à l'écran. Rend la fonction qui arrête tout. */
function burn(canvas: HTMLCanvasElement, viewHeight: number, scene: FireScene, still: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;
  const colors = readColors(canvas);
  let frame: FireFrame | undefined;
  let width = 0;
  let request = 0;
  let last = 0;

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, width, viewHeight);
    frame?.(ctx, still ? 0 : now / 1000, dt);
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    const scale = canvas.height / viewHeight;
    if (!scale) return;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    width = canvas.width / scale;
    frame = scene(width, colors, still);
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

/** Canvas à animer avec `scene` (à garder stable d'un rendu à l'autre). */
export function useFireCanvas(viewHeight: number, scene: FireScene, still: boolean) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? burn(ref.current, viewHeight, scene, still) : undefined), [viewHeight, scene, still]);
  return ref;
}
