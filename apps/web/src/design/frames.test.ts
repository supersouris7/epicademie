// @vitest-environment node
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { FRAME_BOX, frameFile, FRAMES, frameSrc } from './frames.ts';

const PUBLIC = fileURLToPath(new URL('../../public/assets/', import.meta.url));

describe('contours d’avatar', () => {
  it('cinq contours ; sans titre : celui de base', () => {
    expect(FRAMES).toEqual(['base', 'bronze', 'argent', 'or', 'diamant']);
    expect(frameSrc(null)).toMatch(/^\/assets\/rewards\/frames\/base\.webp\?v=/);
    expect(frameSrc('or')).toContain('frames/or.webp');
  });

  it('livrés, même cadre, bords transparents, emplacement rond au centre', async () => {
    const { width, height, slot } = FRAME_BOX;
    for (const frame of FRAMES) {
      const file = `${PUBLIC}${frameFile(frame)}`;
      expect(existsSync(file), frame).toBe(true);
      const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      expect([info.width, info.height], frame).toEqual([width, height]);
      const pixel = (x: number, y: number) => data.subarray((y * width + x) * 4, (y * width + x) * 4 + 4);
      let edge = 0;
      for (let x = 0; x < width; x++) edge += (pixel(x, 0)[3] ?? 0) + (pixel(x, height - 1)[3] ?? 0);
      for (let y = 0; y < height; y++) edge += (pixel(0, y)[3] ?? 0) + (pixel(width - 1, y)[3] ?? 0);
      expect(edge, frame).toBe(0);
      // Au centre et jusqu'aux trois quarts du rayon : le fond violet sombre et opaque.
      for (const [dx, dy] of [
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const [r = 0, g = 0, b = 0, a = 0] = pixel(
          Math.round(width / 2 + dx * slot * 0.375),
          Math.round(height / 2 + dy * slot * 0.375),
        );
        expect(a, frame).toBe(255);
        expect(Math.max(r, g, b), frame).toBeLessThan(110);
        expect(b, frame).toBeGreaterThan(g);
      }
    }
  });
});
