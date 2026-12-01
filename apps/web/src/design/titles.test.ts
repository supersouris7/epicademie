// @vitest-environment node
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { BELT_FRAME, BELTS, insigniaSrc, TITLE_IMAGES } from './titles.ts';

const PUBLIC = fileURLToPath(new URL('../../public/assets/', import.meta.url));
const pixels = (file: string) => sharp(`${PUBLIC}${file}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

describe('images des titres', () => {
  it('5 ceintures, 4 emblèmes de classe et 28 insignes, tous livrés', () => {
    expect(TITLE_IMAGES).toHaveLength(5 + 4 + 7 * 4);
    for (const file of TITLE_IMAGES) expect(existsSync(`${PUBLIC}${file}`), file).toBe(true);
  });

  it('une matière sans insigne n’a pas d’image (toque générique)', () => {
    expect(insigniaSrc('emc', 'or')).toBeNull();
    expect(insigniaSrc('maths', 'or')).toMatch(/^\/assets\/rewards\/titles\/matiere-maths-or\.webp\?v=/);
  });

  it('chaque image est entière : bord entièrement transparent', async () => {
    for (const file of TITLE_IMAGES) {
      const { data, info } = await pixels(file);
      const alpha = (x: number, y: number) => data[(y * info.width + x) * 4 + 3] ?? 0;
      let edge = 0;
      for (let x = 0; x < info.width; x++) edge += alpha(x, 0) + alpha(x, info.height - 1);
      for (let y = 0; y < info.height; y++) edge += alpha(0, y) + alpha(info.width - 1, y);
      expect(edge, file).toBe(0);
    }
  });

  it('ceintures : même cadre, emplacement rond au centre', async () => {
    const { width, height, slot } = BELT_FRAME;
    for (const belt of BELTS) {
      const { data, info } = await pixels(`rewards/titles/ceinture-${belt}.webp`);
      expect([info.width, info.height], belt).toEqual([width, height]);
      // Au centre et jusqu'aux trois quarts du rayon : le fond violet sombre et opaque.
      for (const [dx, dy] of [
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const x = Math.round(width / 2 + dx * slot * 0.375);
        const y = Math.round(height / 2 + dy * slot * 0.375);
        const [r = 0, g = 0, b = 0, a = 0] = data.subarray((y * width + x) * 4, (y * width + x) * 4 + 4);
        expect(a, belt).toBe(255);
        expect(Math.max(r, g, b), belt).toBeLessThan(110);
        expect(b, belt).toBeGreaterThan(g);
      }
    }
  });
});
