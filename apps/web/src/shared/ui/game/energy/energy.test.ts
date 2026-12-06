import { describe, expect, it, vi } from 'vitest';
import { type Box, bolt, createEnergy, LOOKS, makeRandom, MARGIN, strike } from './energy.ts';

const box: Box = { x: MARGIN, y: MARGIN, w: 200, h: 16, radius: 8 };
const colors = { core: '#fff', cyan: '#3fe0ff', violet: '#a46bff' };

/** Contexte enregistreur : chaque appel et chaque affectation est consigné. */
function recorder() {
  const calls: string[] = [];
  const ctx = new Proxy(
    {},
    {
      get:
        (_t, name: string) =>
        (...args: unknown[]) =>
          void calls.push(`${name}(${args.join(',')})`),
      set: (_t, name: string) => {
        calls.push(`set ${name}`);
        return true;
      },
    },
  ) as unknown as CanvasRenderingContext2D;
  return { ctx, calls };
}

describe('arcs électriques', () => {
  it('hasard à graine : reproductible', () => {
    const a = makeRandom(5);
    const b = makeRandom(5);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('un éclair relie ses deux bouts et reste entre les bornes', () => {
    const points = bolt(makeRandom(1), { x0: 10, x1: 90 }, { y: 20, amp: 50 }, { lo: 15, hi: 25 });
    expect(points[0]?.x).toBe(10);
    expect(points.at(-1)?.x).toBe(90);
    for (const p of points) {
      expect(p.y).toBeGreaterThanOrEqual(15);
      expect(p.y).toBeLessThanOrEqual(25);
    }
  });

  it.each(['arcs', 'dense', 'overload'] as const)('niveau %s : arcs dans la barre, débordement mesuré', (level) => {
    const look = LOOKS[level];
    const rand = makeRandom(9);
    for (let i = 0; i < 50; i++) {
      const shot = strike(rand, box, look);
      expect(shot.lines).toHaveLength(look.arcs);
      for (const p of shot.lines.flat()) {
        expect(p.x).toBeGreaterThanOrEqual(box.x);
        expect(p.x).toBeLessThanOrEqual(box.x + box.w);
        expect(p.y).toBeGreaterThan(box.y);
        expect(p.y).toBeLessThan(box.y + box.h);
      }
      expect(shot.outs).toHaveLength(look.bolts);
      for (const p of shot.outs.flat()) {
        expect(p.y).toBeGreaterThanOrEqual(0);
        expect(p.y).toBeLessThanOrEqual(box.y + box.h + MARGIN);
      }
    }
  });

  it('l’intensité croît par paliers', () => {
    const [a, d, o] = [LOOKS.arcs, LOOKS.dense, LOOKS.overload];
    expect(a.arcs).toBeLessThan(d.arcs);
    expect(d.arcs).toBeLessThan(o.arcs);
    expect(a.sparks).toBe(0);
    expect(d.sparks).toBeGreaterThan(0);
    expect(d.bolts).toBe(0);
    expect(o.bolts).toBeGreaterThan(0);
    expect(o.step).toBeLessThan(d.step);
    expect(o.flicker).toBeGreaterThan(d.flicker);
    expect(a.flash).toBe(0);
    expect(o.flash).toBeGreaterThan(d.flash);
    // Re-tirage toutes les 2 à 3 images à 60 images/s.
    for (const look of [a, d, o]) expect(look.step).toBeLessThanOrEqual(50);
  });

  it('dessin découpé à la capsule, sans flou ni ombre', () => {
    const { ctx, calls } = recorder();
    createEnergy(box, 'overload', colors, false)(ctx, 0, 0.033);
    expect(calls).toContain(`roundRect(${box.x},${box.y},${box.w},${box.h},${box.radius})`);
    expect(calls).toContain('clip()');
    expect(calls.some((c) => /shadow|filter|blur/i.test(c))).toBe(false);
  });

  it('figé : même image à tout instant', () => {
    const { ctx, calls } = recorder();
    const frame = createEnergy(box, 'dense', colors, true);
    frame(ctx, 0, 0.033);
    const first = calls.join('|');
    calls.length = 0;
    frame(ctx, 5000, 0.033);
    expect(calls.join('|')).toBe(first);
  });

  it('barre trop étroite : rien à dessiner', () => {
    const fn = vi.fn();
    const ctx = new Proxy({}, { get: () => fn }) as unknown as CanvasRenderingContext2D;
    createEnergy({ ...box, w: 2 }, 'dense', colors, false)(ctx, 0, 0.03);
    expect(fn).not.toHaveBeenCalled();
  });
});
