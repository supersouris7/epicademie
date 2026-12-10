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

  it('boucle à 8 images/s en 8 pas, translateX seul', () => {
    const css = readFileSync(fileURLToPath(new URL('./flame.css', import.meta.url)), 'utf8');
    expect(css).toContain('animation: flame-sprites 1s steps(8) infinite');
    // Le défilement n'utilise que translateX : composé par la carte graphique, fluide sur téléphone.
    const keyframes = css.slice(css.indexOf('@keyframes flame-sprites'), css.indexOf('.flame-sprites'));
    expect(keyframes).toContain('translateX(0)');
    // La huitième image est atteinte : -87,5 % de la largeur de l'image (800 % du cadre).
    expect(keyframes).toContain('translateX(-87.5%)');
    expect(keyframes).not.toMatch(/rotate|skew|scale\(|background|left:|top:|margin/);
  });
});
