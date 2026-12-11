// @vitest-environment node
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { HEROES } from '@epicademie/shared';
import { HERO_EXPRESSIONS } from './catalog/heroes.ts';
import { BOSS_EXPRESSIONS } from './catalog/bosses.ts';
import { BOSS_GESTURE, GESTURES, HERO_GESTURE, combatHead, hasCombatPoses, poseImage } from './combat-poses.ts';
import { COMBAT_POSES, STAND_HEIGHT } from './combat-poses.generated.ts';

const POSES = ['attente', 'attaque', 'touche', 'bouclier', 'victoire', 'ko'] as const;
const file = (path: string) => fileURLToPath(new URL(`../../public/assets/${path}`, import.meta.url));

describe('poses de combat', () => {
  it('chaque héros et le Sorcier π ont leurs six poses et leurs huit gestes, les fichiers existent', () => {
    for (const actor of [...HEROES, 'sorcier-pi', 'savant', 'fiole']) {
      expect(hasCombatPoses(actor)).toBe(true);
      for (const pose of POSES) {
        expect(poseImage(actor, pose), `${actor}/${pose}`).not.toBeNull();
        expect(existsSync(file(`combat/${actor}/pose-${pose}.webp`)), `${actor}/${pose}`).toBe(true);
      }
      // Les huit premiers gestes sont livrés ; « explique » viendra avec les planches du client.
      for (const g of GESTURES.filter((x) => x !== 'explique')) {
        expect(existsSync(file(`combat/${actor}/geste-${g}.webp`)), `${actor}/${g}`).toBe(true);
      }
    }
  });

  it('toutes les poses d’un personnage partagent un même cadre, à l’échelle commune', () => {
    expect(STAND_HEIGHT).toBeGreaterThan(0);
    for (const actor of [...HEROES, 'sorcier-pi', 'savant', 'fiole']) {
      const { width, height } = COMBAT_POSES[actor]!;
      // Debout, le personnage fait STAND_HEIGHT de haut dans un cadre à peine plus grand.
      expect(height).toBeGreaterThanOrEqual(STAND_HEIGHT);
      expect(height).toBeLessThan(STAND_HEIGHT * 1.25);
      expect(poseImage(actor, 'attaque')).toMatchObject({ width, height });
    }
  });

  it('une pose manquante retombe sur l’attente ; un personnage sans poses n’en a pas', () => {
    expect(poseImage('alex', 'touche')?.src).toContain('pose-touche');
    expect(hasCombatPoses('empereur')).toBe(false);
    expect(poseImage('empereur', 'attente')).toBeNull();
  });

  it('chaque expression a un geste de dialogue livré', () => {
    for (const e of HERO_EXPRESSIONS) expect(GESTURES).toContain(HERO_GESTURE[e]);
    for (const e of BOSS_EXPRESSIONS) expect(GESTURES).toContain(BOSS_GESTURE[e]);
  });

  it('les visages livrés avec les poses existent (Pixel, Alex, Sorcier π), les autres personnages n’en ont pas encore', () => {
    for (const id of ['pixel', 'alex', 'sorcier-pi', 'savant', 'fiole'])
      for (const e of HERO_EXPRESSIONS) {
        expect(combatHead(id, e), `${id} ${e}`).not.toBeNull();
        expect(existsSync(file(`combat/${id}/head-${e}.webp`)), `${id} ${e}`).toBe(true);
      }
    expect(combatHead('lina', 'joie')).toBeNull();
  });
});
