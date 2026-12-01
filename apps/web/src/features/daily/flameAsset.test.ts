// @vitest-environment node
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

const STRIP = fileURLToPath(new URL('../../../public/assets/effects/flame/strip.webp', import.meta.url));

describe('bande de la flamme', () => {
  it('8 images carrées, moins de 200 Ko', async () => {
    const { width, height, hasAlpha } = await sharp(STRIP).metadata();
    expect(width).toBe(8 * height);
    expect(hasAlpha).toBe(true);
    expect(statSync(STRIP).size).toBeLessThan(200 * 1024);
  });

  it('se joue en une seconde, une image à la fois, sur `transform` seulement', () => {
    const css = readFileSync(fileURLToPath(new URL('./flame.css', import.meta.url)), 'utf8');
    expect(css).toContain('animation: flame-loop 1s steps(8) infinite');
    expect(css).not.toMatch(/background|left:|top:/);
  });
});
