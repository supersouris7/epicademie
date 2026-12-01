import { useEffect, useRef } from 'react';
import { useReducedMotionConfig } from 'motion/react';
import { STREAK_CYCLE } from '@epicademie/shared';
import { type Ember, type FireColors, noise, readColors } from './fire.ts';
import './fire.css';

/** Images par seconde au plus : le feu est lent, et la batterie d'un petit téléphone est ménagée. */
const FPS = 30;
const SLACK_MS = 4;
const MAX_DPR = 2;
/** Le feu monte du bas en cette durée (s). */
const RISE_S = 1.1;
/** Pas du bord des flammes (px) et nombre d'étincelles. */
const STEP = 5;
const EMBERS = 36;

interface Size {
  readonly w: number;
  readonly h: number;
}

const LAYERS = (c: FireColors) => [
  { k: 1, color: c.red },
  { k: 0.74, color: c.orange },
  { k: 0.46, color: c.yellow },
];
const ease = (x: number) => 1 - Math.pow(1 - x, 3);
const fbm = (x: number) => noise(x) * 0.65 + noise(x * 2.3 + 17) * 0.35;

/** Le feu du fond : trois couches, plus hautes avec les jours, un peu plus au centre. */
function draw(
  ctx: CanvasRenderingContext2D,
  size: Size,
  time: { t: number; rise: number },
  days: number,
  c: FireColors,
) {
  const { w, h } = size;
  const { t, rise } = time;
  const strength = 0.55 + 0.45 * (Math.min(days, STREAK_CYCLE) / STREAK_CYCLE);
  const top = h * (0.2 + 0.16 * strength) * ease(rise);
  LAYERS(c).forEach(({ k, color }, li) => {
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + STEP; x += STEP) {
      const n = fbm(x * 0.012 - t * 0.9 * (0.9 + li * 0.25) + li * 31);
      const flick = 0.85 + 0.3 * noise(x * 0.03 + t * 2.4 + li * 7);
      const mid = 1 + 0.35 * Math.exp(-Math.pow((x - w / 2) / (w * 0.28), 2));
      ctx.lineTo(x, h - top * k * (0.45 + Math.pow(n, 1.5) * 1.3) * flick * mid);
    }
    ctx.lineTo(w + STEP, h);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  });
}

function drawEmbers(
  ctx: CanvasRenderingContext2D,
  size: Size,
  time: { dt: number; rise: number },
  list: Ember[],
  c: FireColors,
) {
  const { w, h } = size;
  const { dt, rise } = time;
  const want = Math.round(EMBERS * ease(rise));
  while (list.length < want) {
    list.push({
      x: Math.random() * w,
      y: h - Math.random() * h * 0.22,
      vx: (Math.random() - 0.5) * 30,
      vy: -(60 + Math.random() * 120),
      r: 1.5 + Math.random() * 2.5,
      life: 0,
      max: 1.2 + Math.random() * 1.8,
    });
  }
  const alive = list.filter((e) => (e.life += dt) < e.max);
  for (const e of alive) {
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    const k = 1 - e.life / e.max;
    ctx.globalAlpha = Math.min(1, k * 1.4);
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r * k + 0.5, 0, Math.PI * 2);
    ctx.fillStyle = e.r > 3 ? c.yellow : c.spark;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return alive;
}

function burn(canvas: HTMLCanvasElement, days: number, still: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;
  const colors = readColors(canvas);
  const start = performance.now();
  let w = 0;
  let h = 0;
  let last = start;
  let embers: Ember[] = [];
  let request = 0;

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = (now - start) / 1000;
    const rise = still ? 1 : Math.min(1, t / RISE_S);
    ctx.clearRect(0, 0, w, h);
    draw(ctx, { w, h }, { t: still ? 3 : t, rise }, days, colors);
    if (!still) embers = drawEmbers(ctx, { w, h }, { dt, rise }, embers, colors);
  };
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    frame(performance.now());
  };
  const loop = (now: number) => {
    request = requestAnimationFrame(loop);
    if (now - last >= 1000 / FPS - SLACK_MS) frame(now);
  };
  resize();
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  if (!still) request = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(request);
    sizes.disconnect();
  };
}

/** Grand feu continu qui monte du bas de l'écran (même dessin et mêmes teintes que la barre de la série). */
export function OpeningFire({ days }: { readonly days: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotionConfig() ?? false;
  useEffect(() => (ref.current ? burn(ref.current, days, still) : undefined), [days, still]);
  return (
    <canvas
      ref={ref}
      aria-hidden
      data-testid="opening-fire"
      data-still={still}
      className="fire-screen pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
