import { useEffect, useRef } from 'react';
import { type Box, createEnergy, type EnergyColors, type EnergyFrame, MARGIN } from './energy.ts';
import type { EnergyLevel } from './level.ts';
import './energy.css';

/**
 * Boucle du canvas d'énergie : taille = celle de la barre × densité de l'écran (2 au plus), 30 images par
 * seconde au plus, arrêt hors écran et onglet caché, une seule image avec les animations réduites.
 */

/** Images par seconde au plus : le crépitement n'a pas besoin de plus, et la batterie d'un téléphone est ménagée. */
const FPS = 30;
/** Tolérance sur l'écart entre deux images (ms). */
const SLACK_MS = 4;
const MAX_DPR = 2;

function readColors(el: Element): EnergyColors {
  const style = getComputedStyle(el);
  const color = (name: string) => style.getPropertyValue(`--energy-${name}`).trim();
  return { core: color('core'), cyan: color('cyan'), violet: color('violet') };
}

function run(canvas: HTMLCanvasElement, level: EnergyLevel, round: boolean, still: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;
  const colors = readColors(canvas);
  let frame: EnergyFrame | undefined;
  let width = 0;
  let height = 0;
  let request = 0;
  let last = 0;
  let onScreen = false;

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, width, height);
    frame?.(ctx, now, dt);
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (!canvas.width || !canvas.height) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const box: Box = {
      x: MARGIN,
      y: MARGIN,
      w: width - 2 * MARGIN,
      h: height - 2 * MARGIN,
      radius: round ? (height - 2 * MARGIN) / 2 : 1,
    };
    frame = createEnergy(box, level, colors, still);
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
  const sync = () => {
    if (onScreen && !document.hidden) {
      if (!request) request = requestAnimationFrame(loop);
    } else stop();
  };

  resize();
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const screen = still
    ? null
    : new IntersectionObserver((entries) => {
        onScreen = !!entries.at(-1)?.isIntersecting;
        sync();
      });
  screen?.observe(canvas);
  if (!still) document.addEventListener('visibilitychange', sync);
  return () => {
    stop();
    sizes.disconnect();
    screen?.disconnect();
    document.removeEventListener('visibilitychange', sync);
  };
}

/** Canvas animé de l'énergie du niveau `level`, dans une partie remplie arrondie ou non (`round`). */
export function useEnergyCanvas(level: EnergyLevel, round: boolean, still: boolean) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? run(ref.current, level, round, still) : undefined), [level, round, still]);
  return ref;
}
