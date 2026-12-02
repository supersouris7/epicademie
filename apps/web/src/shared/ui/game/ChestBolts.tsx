import { useEffect, useRef, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  DRAW,
  FADE,
  drawBolt,
  drawImpact,
  forksOf,
  makeBolt,
  nextGap,
  random,
  strikePhase,
  type Bolt,
  type BoltRarity,
} from './lightning.ts';

/** Densité maximale du dessin et images par seconde : un petit téléphone reste fluide. */
const MAX_DPR = 1.5;
const FPS = 30;
const IMPACT_FADE = 0.3;

type Strike = { readonly bolt: Bolt; readonly start: number };

/**
 * Éclairs en aplat qui traversent l'écran jusqu'au coffre fermé. Canvas plein écran sans flou ni
 * ombre portée ; à chaque impact : flash léger, éclat, secousse du coffre (`shake`, déplacé sans
 * repasser par React). Avec animations réduites : un dessin fixe, sans flash ni secousse.
 */
export function ChestBolts({
  color,
  rarity,
  children,
}: {
  readonly color: string;
  readonly rarity: BoltRarity;
  /** Le coffre : son cadre est secoué à chaque impact. */
  readonly children: ReactNode;
}) {
  const reduce = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const shake = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return undefined;
    let width = 0;
    let height = 0;
    const target = () => {
      const r = shake.current?.getBoundingClientRect();
      return r?.width ? { x: r.left + r.width / 2, y: r.top + r.height * 0.45 } : { x: width / 2, y: height / 2 };
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = el.clientWidth;
      height = el.clientHeight;
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    // Traits plus épais sur grand écran.
    const scale = Math.max(1, Math.min(width, height) / 500);

    if (reduce) {
      // Dessin statique : deux éclairs fixes, sans mouvement.
      const at = target();
      for (const seed of [7, 31])
        drawBolt(ctx, makeBolt(seed, width, height, at, forksOf(rarity)), { color, drawn: 1, alpha: 1, scale });
      return undefined;
    }

    const rnd = random(Math.floor(Math.random() * 2 ** 31));
    const power = rarity === 'epique' || rarity === 'legendaire' ? 1.5 : 1;
    const wrapper = shake.current;
    let strikes: Strike[] = [];
    let nextAt = 0.25;
    let seed = Math.floor(rnd() * 1e6);
    let last = 0;
    let first = 0;
    let request = 0;

    const frame = (now: number) => {
      request = requestAnimationFrame(frame);
      if (now - last < 1000 / FPS - 4) return;
      last = now;
      first ||= now;
      const t = (now - first) / 1000;
      if (t >= nextAt) {
        const count = rarity === 'legendaire' && rnd() < 0.4 ? 2 : 1;
        for (let k = 0; k < count; k++) {
          strikes.push({ bolt: makeBolt(seed++, width, height, target(), forksOf(rarity)), start: t + k * 0.07 });
        }
        nextAt = t + nextGap(rarity, rnd);
      }
      strikes = strikes.filter((s) => t - s.start < FADE);
      ctx.clearRect(0, 0, width, height);
      let flash = 0;
      let jolt = 0;
      for (const s of strikes) {
        const age = t - s.start;
        if (age < 0) continue;
        const { drawn, alpha } = strikePhase(age);
        drawBolt(ctx, s.bolt, { color, drawn, alpha, scale });
        const hit = age - DRAW;
        if (hit >= 0 && hit < IMPACT_FADE) {
          const strength = 1 - hit / IMPACT_FADE;
          const end = s.bolt.main.at(-1);
          if (end) drawImpact(ctx, end, color, strength, scale);
          flash = Math.max(flash, strength * 0.2 * power);
          jolt = Math.max(jolt, strength);
        }
      }
      if (flash > 0) {
        ctx.fillStyle = `rgba(255,255,255,${flash})`;
        ctx.fillRect(0, 0, width, height);
      }
      if (wrapper) {
        const sign = Math.floor(t * 40) % 2 ? 1 : -1;
        const move = jolt * 12 * power * sign;
        wrapper.style.transform = jolt
          ? `translate(${move.toFixed(1)}px, ${(-move * 0.4).toFixed(1)}px) rotate(${(jolt * 6 * sign).toFixed(1)}deg)`
          : '';
      }
    };
    request = requestAnimationFrame(frame);
    const sizes = new ResizeObserver(resize);
    sizes.observe(el);
    return () => {
      cancelAnimationFrame(request);
      sizes.disconnect();
      if (wrapper) wrapper.style.transform = '';
    };
  }, [color, rarity, reduce]);

  return (
    <>
      <div ref={shake} className="relative z-10">
        {children}
      </div>
      <canvas
        ref={canvas}
        data-testid="chest-bolts"
        data-still={reduce ? 'true' : undefined}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[15] h-full w-full"
      />
    </>
  );
}
