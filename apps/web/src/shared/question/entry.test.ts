import { describe, expect, it } from 'vitest';
import {
  allSkillEntries,
  CE2_CHAPTERS,
  check,
  generate,
  generateCe2,
  maxLevelOf,
  skillLevels,
  type Level,
  type Question,
} from '@epicademie/content';
import { MAX_TEXT, padSeparator, usesPad } from './entry.ts';
import { applyKey } from './numpad.ts';

const SEEDS = 40;

/** Ce que tape un clavier d'appareil sans manœuvre rare : lettres, chiffres, ponctuation courante. */
const DEVICE_KEYS = /^[\p{Script=Latin}\d '’\-.,;:!?¿¡()/%+]+$/u;

/** Saisie obtenue en touchant au pavé les caractères d'une réponse (les espaces n'ont pas de touche). */
function onPad(answer: string, separator: string): string | null {
  const keys = Array.from(answer.replace(/\s/g, ''));
  if (!keys.every((k) => /\d/.test(k) || k === separator)) return null;
  return keys.reduce((value, k) => applyKey(value, k), '');
}

/** Réponses écrites d'une question (champ libre ou trous à écrire), avec la correction de chacune. */
function written(q: Question) {
  const a = q.answer;
  if (a.kind === 'text')
    return [{ accepted: a.accepted, right: (text: string) => check(q, { kind: 'text', text }).correct }];
  if (a.kind !== 'cloze') return [];
  return a.blanks.flatMap((b, i) =>
    b.mode === 'text'
      ? [
          {
            accepted: b.accepted,
            right: (text: string) => {
              const answers = a.blanks.map((_, k) => (k === i ? text : '?'));
              return check(q, { kind: 'cloze', answers }).parts?.[i] ?? check(q, { kind: 'cloze', answers }).correct;
            },
          },
        ]
      : [],
  );
}

/** Problème de saisie d'une question, ou null : la réponse attendue se produit avec la saisie proposée. */
function problem(q: Question): string | null {
  for (const { accepted, right } of written(q)) {
    const separator = padSeparator(accepted);
    if (separator) {
      const typed = onPad(accepted[0] ?? '', separator);
      if (typed === null || !right(typed)) return `pavé : « ${accepted[0]} »`;
    } else {
      const missing = accepted.filter((t) => DEVICE_KEYS.test(t) && t.length <= MAX_TEXT && right(t));
      if (missing.length === 0) return `clavier : « ${accepted.join(' | ')} »`;
    }
  }
  const a = q.answer;
  if (a.kind === 'number' && a.value.d === 1 && Math.abs(a.value.n).toString().length > 12) return 'nombre trop long';
  return null;
}

describe('saisie des réponses écrites', () => {
  it('choisit le pavé pour les chiffres, le clavier de l’appareil pour le reste', () => {
    expect(padSeparator(['300', '300 av. J.-C.'])).toBe(',');
    expect(padSeparator(['19,9', '19.9'])).toBe(',');
    expect(padSeparator(['3.60', '£3.60'])).toBe('.');
    expect(padSeparator(['14 h 05', '14h05'])).toBe('h');
    expect(padSeparator(['1:30', '1.30'])).toBe(':');
    expect(padSeparator(['75 22 34', '752234'])).toBe(',');
    expect(padSeparator(['quinze', '15'])).toBeNull();
    expect(padSeparator(['2B'])).toBeNull();
    expect(padSeparator(['Henry VIII'])).toBeNull();
    expect(usesPad({ kind: 'text', accepted: ['oubli'] })).toBe(false);
  });

  it('chaque générateur : la réponse attendue est saisissable avec la saisie proposée', () => {
    const sources = [
      ...allSkillEntries().map(({ skill }) => ({ id: skill.id, levels: maxLevelOf(skill.id), make: generate })),
      ...CE2_CHAPTERS.flatMap((c) => c.skills).map((s) => ({ id: s.id, levels: skillLevels(s), make: generateCe2 })),
    ];
    const problems: string[] = [];
    for (const { id, levels, make } of sources) {
      for (let level = 1; level <= levels; level++) {
        for (let seed = 1; seed <= SEEDS; seed++) {
          const found = problem(make(id, level as Level, seed));
          if (found) problems.push(`${id} niveau ${level} graine ${seed} — ${found}`);
        }
      }
    }
    expect(problems.slice(0, 20)).toEqual([]);
  }, 180_000);
});
