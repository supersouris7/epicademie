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

  it('réponse composée : un seul élément, jamais la correction entière', () => {
    const base = { ...generate('m5-tables', 1, 1), steps: ['a, b, c', 'Fin.'] };
    const order = { kind: 'order', items: ['c', 'a', 'b'], correct: [1, 2, 0] } as const;
    expect(strongHint({ ...base, answer: order })).toBe('Place en premier : a');
    const match = { kind: 'match', left: ['I', 'He', 'We'], right: ['is', 'are', 'am'], pairs: [2, 0, 1] } as const;
    expect(strongHint({ ...base, answer: match })).toBe('Voici une paire : I → am');
    const cloze = { kind: 'cloze', parts: ['', ''], blanks: [{ mode: 'text', accepted: ['a'] }] } as const;
    expect(strongHint({ ...base, answer: cloze })).toMatch(/^Repère/);
  });

  it('mot très court ou autre réponse acceptée dans l’étape : rien n’est dévoilé', () => {
    const base = generate('m5-tables', 1, 1);
    const short = {
      ...base,
      steps: ['Ici, on écrit is.', 'Fin.'],
      answer: { kind: 'text', accepted: ['is'] },
    } as const;
    expect(strongHint(short)).toMatch(/^Repère/);
    const other = {
      ...base,
      steps: ['Pense à color.', 'Fin.'],
      answer: { kind: 'text', accepted: ['colour', 'color'] },
    } as const;
    expect(strongHint(other)).toBe('La réponse commence par « c ».');
  });
});
