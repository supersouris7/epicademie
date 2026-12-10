// @vitest-environment node
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { CUP_IMAGES, cupSrc } from './cups.ts';

const PUBLIC = fileURLToPath(new URL('../../public/assets/', import.meta.url));

describe('images des coupes (une par palier)', () => {
  it('bronze, argent, or et diamant, versionnées pour le cache', () => {
    expect(CUP_IMAGES.map((c) => c.tier)).toEqual(['bronze', 'argent', 'or', 'diamant']);
    expect(cupSrc('diamant')).toMatch(/^\/assets\/rewards\/cups\/diamant\.webp\?v=/);
  });

  it('webp transparent, léger, même canevas et coupe entière (bords vides)', async () => {
    for (const { file } of CUP_IMAGES) {
      const { data, info } = await sharp(`${PUBLIC}${file}`).raw().toBuffer({ resolveWithObject: true });
      expect([info.width, info.height, info.channels, info.format], file).toEqual([256, 256, 4, 'raw']);
      const alpha = (x: number, y: number) => data[(y * info.width + x) * 4 + 3] ?? 0;
      for (let i = 0; i < info.width; i++) {
        expect(alpha(i, 0) + alpha(i, info.height - 1), file).toBe(0);
        expect(alpha(0, i) + alpha(info.width - 1, i), file).toBe(0);
      }
      expect((await sharp(`${PUBLIC}${file}`).metadata()).format, file).toBe('webp');
      expect((await sharp(`${PUBLIC}${file}`).toBuffer()).length, file).toBeLessThan(60_000);
    }
  });
});
