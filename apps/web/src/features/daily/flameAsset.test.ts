// @vitest-environment node
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

const DIR = '../../../public/assets/effects/flame/';
const STRIP = fileURLToPath(new URL(`${DIR}strip.webp`, import.meta.url));
const PLATE = fileURLToPath(new URL(`${DIR}plate.webp`, import.meta.url));
const PLATE_ORIGINAL = fileURLToPath(
  new URL('../../../assets-src/originals/effects/flame/flamme-plate.png', import.meta.url),
);
const CSS = () => readFileSync(fileURLToPath(new URL('./flame.css', import.meta.url)), 'utf8');

describe('bande de la flamme', () => {
  it('8 images carrées, moins de 200 Ko', async () => {
    const { width, height, hasAlpha } = await sharp(STRIP).metadata();
    expect(width).toBe(8 * height);
    expect(hasAlpha).toBe(true);
    expect(statSync(STRIP).size).toBeLessThan(200 * 1024);
  });

  it('vacille sans balancer : étirement depuis la base, transform seulement', () => {
    const css = CSS();
    const flicker = css.slice(css.indexOf('.flame-flicker'), css.indexOf('@keyframes flame-breathe'));
    expect(flicker).toContain('animation: flame-flicker 1.6s ease-in-out infinite');
    expect(flicker).not.toMatch(/rotate|skew|translateX/);
    expect(flicker).not.toMatch(/background|left:|top:/);
  });
});

describe('flamme plate de la barre', () => {
  it('l’original fourni est dans assets-src/originals', () => {
    expect(statSync(PLATE_ORIGINAL).size).toBeGreaterThan(0);
  });

  it('carrée, transparente, moins de 100 Ko', async () => {
    const { width, height, hasAlpha } = await sharp(PLATE).metadata();
    expect(width).toBe(height);
    expect(hasAlpha).toBe(true);
    expect(statSync(PLATE).size).toBeLessThan(100 * 1024);
  });

  it('petite oscillation / pulsation, transform seulement', () => {
    const css = CSS();
    const breathe = css.slice(css.indexOf('@keyframes flame-breathe'));
    expect(breathe).toContain('animation: flame-breathe 2.4s ease-in-out infinite');
    expect(breathe).toMatch(/transform: scale\([^)]*\) rotate\(/);
    expect(breathe).not.toMatch(/translate|skew/);
  });
});
