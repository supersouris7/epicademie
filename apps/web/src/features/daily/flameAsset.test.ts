// @vitest-environment node
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

const DIR = '../../../public/assets/effects/flame';
const LAYERS = ['couche-rouge', 'couche-jaune', 'couche-volute', 'couche-etincelles'] as const;
const file = (name: string) => fileURLToPath(new URL(`${DIR}/${name}.webp`, import.meta.url));

describe('couches de la flamme (découpées par assets:flame)', () => {
  it('quatre couches carrées, même taille, transparentes, légères — plus l’image complète', async () => {
    const sizes: [number, number][] = [];
    for (const name of [...LAYERS, 'complete']) {
      const meta = await sharp(file(name)).metadata();
      expect(meta.hasAlpha).toBe(true);
      sizes.push([meta.width, meta.height]);
      expect(statSync(file(name)).size).toBeLessThan(60 * 1024);
    }
    // Les quatre couches se superposent telles quelles : même repère carré.
    for (const [w, h] of sizes.slice(0, 4)) {
      expect([w, h]).toEqual(sizes[0]);
      expect(w).toBe(h);
    }
  });

  it('l’animation ne touche que transform et opacity (fluide sur un petit téléphone)', () => {
    const src = readFileSync(fileURLToPath(new URL('./Flame.tsx', import.meta.url)), 'utf8');
    // Jamais de rotation ni d'inclinaison.
    expect(src).not.toMatch(/rotate|skew/);
    // Motion : les blocs `animate` ne cités que scale/x/y/opacity.
    const allowed = new Set(['scale', 'scaleX', 'scaleY', 'x', 'y', 'opacity']);
    const blocks = src.match(/animate=\{[\s\S]*?\}\}/g) ?? [];
    expect(blocks.length).toBe(4);
    for (const block of blocks) {
      for (const key of [...block.matchAll(/(\w+)\s*:/g)].map((m) => m[1]!)) {
        expect(allowed.has(key), `clé d’animation ${key}`).toBe(true);
      }
    }
    expect(src).toContain('repeat: Infinity');
    // Animations réduites : l’image complète, figée.
    expect(src).toContain('useReducedMotionConfig');
    expect(src).toContain('complete.webp');
  });
});
