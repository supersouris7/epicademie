import { describe, expect, it } from 'vitest';
import { GRADES, QUIZ_TEAM_INFO } from '@epicademie/shared';
import { announceText, ANSWER_STYLES, gradeName, LETTERS, ordinal, SHAPES, turnText } from './common.ts';

/** Luminance relative et contraste WCAG de deux couleurs `#rrggbb`. */
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
};
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

describe('Quiz TV : éléments communs', () => {
  it('les quatre réponses portent une lettre, une forme et une couleur distinctes (jamais la couleur seule)', () => {
    expect(new Set(LETTERS).size).toBe(4);
    expect(new Set(SHAPES).size).toBe(4);
    expect(new Set(ANSWER_STYLES).size).toBe(4);
  });

  it('contrastes AA (4,5 : 1) du texte sur chaque réponse et sur les équipes', () => {
    for (const style of ANSWER_STYLES) {
      const background = /bg-\[(#[0-9a-f]{6})\]/.exec(style)?.[1] ?? '';
      const text = /text-\[(#[0-9a-f]{6})\]/.exec(style)?.[1] ?? '#ffffff';
      expect(contrast(background, text), style).toBeGreaterThanOrEqual(4.5);
    }
    // Texte encre sur les couleurs d'équipe (fonds des étiquettes).
    for (const team of Object.values(QUIZ_TEAM_INFO)) {
      expect(contrast(team.color, '#1d1238'), team.name).toBeGreaterThanOrEqual(4.5);
    }
    // Encre sur crème (énoncé, saisie) et sur le jaune/orange des boutons.
    for (const background of ['#fffaf0', '#ffd23f', '#ff8a1f', '#ffa63d']) {
      expect(contrast(background, '#1d1238'), background).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('niveaux annoncés : « Aux CM2 de jouer ! », « Aux adultes de jouer ! », « C’est au tour des 5e ! »', () => {
    expect(announceText('cm2')).toBe('Aux CM2 de jouer !');
    expect(announceText('5e')).toBe('Aux 5e de jouer !');
    expect(announceText('adulte')).toBe('Aux adultes de jouer !');
    expect(turnText('cm1')).toBe('C’est au tour des CM1 !');
    expect(turnText('adulte')).toBe('C’est au tour des adultes !');
    expect(GRADES.map(gradeName)).toEqual(['CM1', 'CM2', '6e', '5e', '4e', '3e', 'Adulte']);
  });

  it('places : 1er / 1re, 2e…', () => {
    expect([ordinal(1), ordinal(1, true), ordinal(2), ordinal(10)]).toEqual(['1er', '1re', '2e', '10e']);
  });
});
