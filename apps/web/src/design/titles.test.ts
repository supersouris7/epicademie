// @vitest-environment node
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { BOSS_MEDALS, SUBJECT_IDS } from '@epicademie/shared';
import {
  BELT_BOX,
  BELTS,
  beltFile,
  beltSrc,
  emblemFile,
  hasInsignia,
  insigniaFile,
  insigniaSrc,
  INSIGNIA_BOX,
} from './titles.ts';

const PUBLIC = fileURLToPath(new URL('../../public/assets/', import.meta.url));

describe('titres en ceinture', () => {
  it('cinq ceintures (base puis les paliers) et quatre emblèmes ; URLs versionnées', () => {
    expect(BELTS).toEqual(['base', 'bronze', 'argent', 'or', 'diamant']);
    expect(beltSrc('base')).toMatch(/^\/assets\/rewards\/titles\/ceinture-base\.webp\?v=/);
    expect(beltSrc('diamant')).toContain('ceinture-diamant.webp');
    expect(insigniaSrc('maths', 'or')).toContain('insigne-maths-or.webp');
    // Matière hors planche : insigne générique (toque).
    expect(hasInsignia('maths')).toBe(true);
    expect(insigniaFile('maths', 'bronze')).toBe('rewards/titles/insigne-maths-bronze.webp');
  });

  it('ceintures livrées dans le même cadre, emplacement rond sombre et opaque au centre', async () => {
    const { width, height, slot } = BELT_BOX;
    for (const belt of BELTS) {
      const file = `${PUBLIC}${beltFile(belt)}`;
      expect(existsSync(file), belt).toBe(true);
      const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      expect([info.width, info.height], belt).toEqual([width, height]);
      const pixel = (x: number, y: number) => data.subarray((y * width + x) * 4, (y * width + x) * 4 + 4);
      // Bords transparents.
      let edge = 0;
      for (let x = 0; x < width; x++) edge += (pixel(x, 0)[3] ?? 0) + (pixel(x, height - 1)[3] ?? 0);
      for (let y = 0; y < height; y++) edge += (pixel(0, y)[3] ?? 0) + (pixel(width - 1, y)[3] ?? 0);
      expect(edge, belt).toBe(0);
      // Au centre : le fond sombre et opaque de l'emplacement rond.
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
        expect(a, belt).toBeGreaterThanOrEqual(250);
        expect(Math.max(r, g, b), belt).toBeLessThan(110);
        expect(b, belt).toBeGreaterThan(g);
      }
    }
  });

  it('emblèmes et insignes livrés (28 insignes de matière + 4 génériques)', () => {
    for (const tier of BOSS_MEDALS) expect(existsSync(`${PUBLIC}${emblemFile(tier)}`), tier).toBe(true);
    for (const subject of SUBJECT_IDS) {
      for (const tier of BOSS_MEDALS)
        expect(existsSync(`${PUBLIC}${insigniaFile(subject, tier)}`), `${subject} ${tier}`).toBe(true);
    }
    for (const tier of BOSS_MEDALS)
      expect(existsSync(`${PUBLIC}rewards/titles/insigne-generic-${tier}.webp`), tier).toBe(true);
  });

  it('insignes carrés, dans le même cadre', async () => {
    for (const subject of SUBJECT_IDS) {
      for (const tier of BOSS_MEDALS) {
        const meta = await sharp(`${PUBLIC}${insigniaFile(subject, tier)}`).metadata();
        expect([meta.width, meta.height], `${subject} ${tier}`).toEqual([INSIGNIA_BOX, INSIGNIA_BOX]);
      }
    }
  });
});
