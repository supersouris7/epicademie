import { describe, expect, it } from 'vitest';
import { allSkillEntries, generate } from './catalog.ts';
import { strongHint } from './strong-hint.ts';

describe('indice renforcé', () => {
  it('toutes les notions : un texte différent de l’indice gratuit, sans résultat en gras', () => {
    for (const { skill } of allSkillEntries()) {
      for (const seed of [1, 2]) {
        const q = generate(skill.id, 1, seed);
        const text = strongHint(q);
        expect(text.trim(), skill.id).not.toBe('');
        expect(text, skill.id).not.toBe(q.hint);
        if (text.startsWith('Pour commencer')) expect(text, skill.id).not.toContain('**');
      }
    }
  });

  it('première étape de la méthode si elle ne dit pas la réponse, sinon un coup de pouce', () => {
    const base = generate('m5-tables', 1, 1);
    const number = { kind: 'number', value: { n: 42, d: 1 } } as const;
    const q = { ...base, answer: number, steps: ['Décompose le calcul.', 'On trouve **42**.'] };
    expect(strongHint(q)).toBe('Pour commencer : Décompose le calcul.');
    expect(strongHint({ ...q, steps: ['Cela fait 42.', 'Fin.'] })).toBe('Ta réponse s’écrit avec 2 chiffres.');
    const choice = {
      ...q,
      steps: ['**oui**'],
      answer: { kind: 'choice', options: ['oui', 'non', 'peut-être'], correct: 0 },
    } as const;
    expect(strongHint(choice)).toMatch(/écarter ce choix : (non|peut-être)$/);
  });
});
