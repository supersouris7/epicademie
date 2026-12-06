// @vitest-environment node
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { HEROES } from '@epicademie/shared';
import { HERO_EXPRESSIONS } from './catalog/heroes.ts';
import { BOSS_EXPRESSIONS } from './catalog/bosses.ts';
import {
  BOSS_GESTURE,
  combatBossHead,
  combatStrip,
  GESTURES,
  HERO_GESTURE,
  hasCombatSprites,
} from './combat-sprites.ts';
import { COMBAT_STRIPS, STAND_HEIGHT } from './combat-sprites.generated.ts';

const ANIMS = ['attente', 'course', 'attaque', 'bouclier', 'ko', 'victoire', 'gestes'] as const;

describe('sprites de combat', () => {
  it('chaque héros et le Sorcier π ont toutes leurs animations, de 8 images', () => {
    for (const actor of [...HEROES, 'sorcier-pi']) {
      expect(hasCombatSprites(actor)).toBe(true);
      for (const anim of ANIMS) expect(combatStrip(actor, anim)?.frames, `${actor}/${anim}`).toBe(8);
    }
  });

  it('les fichiers des bandes et des têtes existent, à l’échelle commune (personnage debout = STAND_HEIGHT)', () => {
    expect(STAND_HEIGHT).toBeGreaterThan(0);
    for (const key of Object.keys(COMBAT_STRIPS)) {
      expect(existsSync(fileURLToPath(new URL(`../../public/assets/combat/${key}.webp`, import.meta.url))), key).toBe(
        true,
      );
    }
    for (const e of HERO_EXPRESSIONS) {
      expect(
        existsSync(fileURLToPath(new URL(`../../public/assets/combat/pixel/head-${e}.webp`, import.meta.url))),
        e,
      ).toBe(true);
    }
    // Debout, l'image d'attente fait à peu près STAND_HEIGHT de haut (le cadre ajoute une marge).
    for (const actor of [...HEROES, 'sorcier-pi']) {
      const h = combatStrip(actor, 'attente')?.height ?? 0;
      expect(h).toBeGreaterThanOrEqual(STAND_HEIGHT);
      expect(h).toBeLessThan(STAND_HEIGHT * 1.2);
    }
  });

  it('« touché » : la planche dédiée si elle existe (Lina, Pixel), sinon le début de la planche K.-O. (Alex, Sorcier π)', () => {
    expect(combatStrip('lina', 'touche')).toMatchObject({ count: 8, first: 0 });
    expect(combatStrip('pixel', 'touche')).toMatchObject({ count: 8 });
    for (const actor of ['alex', 'sorcier-pi']) {
      const hurt = combatStrip(actor, 'touche');
      expect(hurt?.src).toBe(combatStrip(actor, 'ko')?.src);
      expect(hurt).toMatchObject({ first: 0, count: 3 });
    }
  });

  it('un personnage sans bandes n’en a pas (repli sur ses images fixes)', () => {
    expect(hasCombatSprites('empereur')).toBe(false);
    expect(combatStrip('empereur', 'attente')).toBeNull();
    expect(combatBossHead('empereur', 'menace')).toBeNull();
  });

  it('chaque expression a un geste de dialogue qui existe, et chaque tête de boss un fichier', () => {
    for (const e of HERO_EXPRESSIONS) expect(GESTURES[HERO_GESTURE[e]]).toBeLessThan(8);
    for (const e of BOSS_EXPRESSIONS) {
      expect(GESTURES[BOSS_GESTURE[e]]).toBeLessThan(8);
      const head = combatBossHead('sorcier-pi', e)?.split('?')[0]?.replace('/assets/', '') ?? '';
      expect(existsSync(fileURLToPath(new URL(`../../public/assets/${head}`, import.meta.url))), e).toBe(true);
    }
  });
});
