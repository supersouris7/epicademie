import { describe, expect, it } from 'vitest';
import { MODES } from '@epicademie/shared';
import { assetSrc } from '../../design/assets.ts';
import { SETUP_BUBBLE_MAX, setupBubble } from './modes.ts';

describe('icônes des modes (planche du client)', () => {
  it('chaque mode a son icône livrée en webp (haltère, silhouette, chronomètre, presse-papiers, cœur, épées, buzzer)', () => {
    for (const mode of MODES) {
      const src = assetSrc(`icons-modes-${mode.id}`);
      expect(src, mode.id).toMatch(new RegExp(`/assets/icons/modes/${mode.id}\\.webp(\\?v=.+)?$`));
    }
  });
});

describe('bulle de Questy au choix de la matière', () => {
  it('reste courte (≤ 90 caractères) pour chaque mode, sans coupe sur smartphone', () => {
    for (const mode of MODES) {
      const text = setupBubble(mode);
      expect(text.length, `${mode.id} : ${text}`).toBeLessThanOrEqual(SETUP_BUBBLE_MAX);
    }
  });

  it('Entraînement : 1 à 2 phrases, parle du coffre et invite à choisir', () => {
    const text = setupBubble({ id: 'entrainement', pitch: '' });
    expect(text).toMatch(/Complète un chapitre pour gagner son coffre/);
    expect(text).not.toMatch(/nouvelle médaille t’offre/i);
    expect(text).toMatch(/Choisis ta matière/);
    expect(text.split(/[.!?]/).filter(Boolean).length).toBeLessThanOrEqual(2);
  });
});
