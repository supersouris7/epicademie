import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { check } from '../../check.ts';
import { add, fmt, mul, parseDecimal, r, sub, type Rational } from '../../rational.ts';
import type { Level, Question } from '../../types.ts';

/** Lot ma-6e-n03 : les réponses sont recalculées ici à partir de l’énoncé, sans le générateur. */
const NOTIONS = [
  'm6-pourcentage-sens',
  'm6-appliquer-pourcentage',
  'm6-egalites-trous',
  'm6-problemes-algebriques',
  'm6-motifs',
  'm6-conversions-longueur',
  'm6-perimetre-rectangle',
  'm6-perimetre-disque',
  'm6-perimetre-compose',
];

const LEVELS = [1, 2, 3, 4, 5] as const;
const questions = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));

const NUMBER = /\d+(?:\s\d{3})*(?:,\d+)?/g;
const numbers = (text: string): Rational[] => (text.match(NUMBER) ?? []).map((t) => parseDecimal(t)!);
const ints = (text: string): number[] => numbers(text).map((x) => x.n / x.d);
const PI = r(314, 100);
const METRES: Record<string, Rational> = {
  km: r(1000),
  hm: r(100),
  dam: r(10),
  m: r(1),
  dm: r(1, 10),
  cm: r(1, 100),
  mm: r(1, 1000),
};

/** Texte de la bonne réponse (proposition choisie, nombre ou fraction écrite). */
function shown(q: Question): string {
  const a = q.answer;
  if (a.kind === 'choice') return a.options[a.correct]!;
  if (a.kind === 'number') return fmt(a.value);
  if (a.kind === 'fraction') return `{${a.value.n}/${a.value.d}}`;
  throw new Error(`réponse inattendue : ${q.skillId}`);
}
const value = (q: Question): Rational => numbers(shown(q))[0]!;
const expectValue = (q: Question, expected: Rational | number) =>
  expect(value(q), q.prompt).toEqual(typeof expected === 'number' ? r(expected) : expected);

describe('lot ma-6e-n03', () => {
  it.each(NOTIONS)('%s : 5 niveaux, version 2, source du programme, sens', (id) => {
    const s = getSkill(id)!;
    expect([s.levels, s.version, s.lesson.sources]).toEqual([5, 2, ['maths-cycle3-2025']]);
    expect(s.sens?.length).toBeGreaterThan(0);
  });

  it.each(NOTIONS)('%s : 3 puis 4 propositions, réponse acceptée, au moins deux pièges', (id) => {
    for (const level of LEVELS) {
      for (const q of questions(id, level)) {
        const a = q.answer;
        if (a.kind === 'choice') expect(a.options.length, q.prompt).toBe(level === 1 ? 3 : 4);
        if (a.kind === 'number') expect(check(q, { kind: 'number', text: fmt(a.value) }).correct).toBe(true);
        expect(q.traps.length, q.prompt).toBeGreaterThanOrEqual(2);
        expect(q.steps.at(-1), q.prompt).toContain('**');
      }
    }
  });

  it('pourcentages : sens', () => {
    for (const level of LEVELS) {
      for (const q of questions('m6-pourcentage-sens', level)) {
        const n = numbers(q.prompt);
        if (level === 1) expect(shown(q)).toBe(`{${ints(q.prompt)[0]}/100}`);
        else if (level === 2 || q.prompt.includes('à virgule')) expectValue(q, mul(n[0]!, r(1, 100)));
        else if (level === 3) expectValue(q, mul(n[0]!, r(100)));
        else if (level === 4) expectValue(q, r(ints(q.prompt)[0]! * 100, ints(q.prompt)[1]));
        else expectValue(q, sub(r(100), add(n[0]!, n[1]!)));
      }
    }
  });

  it('pourcentages : appliquer', () => {
    for (const level of LEVELS) {
      for (const q of questions('m6-appliquer-pourcentage', level)) {
        const [x, y] = ints(q.prompt) as [number, number];
        if (level < 5) expectValue(q, r(x * y, 100));
        else expectValue(q, r(x * (/en plus|de plus/.test(q.prompt) ? 100 + y : 100 - y), 100));
      }
    }
  });

  it('égalités à trous : l’égalité est vraie avec la réponse', () => {
    for (const level of LEVELS) {
      for (const q of questions('m6-egalites-trous', level)) {
        const equality = q.prompt.slice(q.prompt.lastIndexOf(':') + 1);
        const [a, b, c] = ints(equality) as [number, number, number];
        if (level === 4) expect(q.answer).toEqual({ kind: 'fraction', value: r(b, a) });
        else if (level === 5) expectValue(q, r(b * c, a));
        else expectValue(q, r(b, a));
      }
    }
  });

  it('problèmes en barres', () => {
    for (const level of LEVELS) {
      for (const q of questions('m6-problemes-algebriques', level)) {
        const n = ints(q.prompt);
        if (level === 1) expectValue(q, r(n[1]!, n[0]));
        else if (level === 2) expect(shown(q)).toBe(`(${n[2]} − ${n[1]}) ÷ ${n[0]}`);
        else if (level === 3) expectValue(q, r(n[2]! - n[1]!, n[0]));
        else if (level === 4) {
          expectValue(q, q.prompt.includes('fois plus') ? r(n[1]!, n[0]! + 1) : r(n[1]! - n[0]!, 2));
        } else expectValue(q, r(n[2]! - n[0]!, 4));
      }
    }
  });

  it('aucun second calcul juste parmi les propositions', () => {
    for (const q of questions('m6-problemes-algebriques', 2)) {
      const [n, bag, total] = ints(q.prompt) as [number, number, number];
      expect(total - bag * n, q.prompt).not.toBe((total - bag) / n);
    }
    for (const q of questions('m6-perimetre-disque', 2)) expect(ints(q.prompt)[0], q.prompt).not.toBe(2);
  });

  it('conversions : l’erreur « rapport 100 » vise bien un résultat à un rang près', () => {
    for (const level of [1, 2] as const) {
      for (const q of questions('m6-conversions-longueur', level)) {
        const a = q.answer;
        if (a.kind !== 'choice') throw new Error('QCM attendu');
        const good = numbers(a.options[a.correct]!)[0]!;
        const near = [fmt(mul(good, r(10))), fmt(mul(good, r(1, 10)))];
        const hundred = q.traps.filter((trap) => trap.why.includes('pas 100'));
        for (const trap of hundred) {
          if (!('option' in trap)) throw new Error('piège de QCM attendu');
          expect(near, q.prompt).toContain(fmt(numbers(a.options[trap.option]!)[0]!));
        }
      }
    }
  });

  it('motifs : la figure et la réponse suivent la même régularité', () => {
    for (const level of LEVELS) {
      for (const q of questions('m6-motifs', level)) {
        if (q.figure?.kind === 'pattern') {
          const [one, two, three] = q.figure.steps.map((s) => new Set(s.map(String)).size);
          expect([one, two, three], q.prompt).toEqual(q.figure.steps.map((s) => s.length));
          expect(q.prompt).toContain(`Étape 1 : ${one} carreaux. Étape 2 : ${two}. Étape 3 : ${three}.`);
        }
        const n = ints(q.prompt);
        // Les nombres de carreaux sont ceux qui suivent chaque « étape k ».
        const [u1, u2] = [n[1]!, n[3]!];
        const d = u2 - u1;
        const at = (k: number) => u1 + d * (k - 1);
        if (level === 1) expectValue(q, at(4));
        else if (level === 2) expect(shown(q)).toBe(`${u1} + ${n.at(-1)! - 1} × ${d}`);
        else if (level <= 4) expectValue(q, at(n.at(-1)!));
        else expectValue(q, r(n.at(-1)! - u1 + d, d));
      }
    }
  });

  it('conversions de longueurs', () => {
    const LENGTH = /(\d[\d\s]*(?:,\d+)?) (km|hm|dam|dm|cm|mm|m)(?![a-zé])/g;
    const lengths = (text: string) => [...text.matchAll(LENGTH)].map((m) => mul(parseDecimal(m[1]!)!, METRES[m[2]!]!));
    const inUnit = (x: Rational, unit: string) => mul(x, r(METRES[unit]!.d, METRES[unit]!.n));
    for (const level of LEVELS) {
      for (const q of questions('m6-conversions-longueur', level)) {
        if (level <= 2) {
          expect(lengths(shown(q))[0], q.prompt).toEqual(lengths(q.prompt)[0]);
        } else if (level <= 4) {
          expectValue(q, inUnit(lengths(q.prompt)[0]!, q.prompt.split('… ')[1]!));
        } else {
          const [a, b] = lengths(q.prompt);
          if (q.prompt.includes('roule')) expectValue(q, inUnit(add(a!, b!), 'm'));
          else if (q.prompt.includes('coupe')) expectValue(q, inUnit(sub(a!, b!), 'cm'));
          else expectValue(q, r(ints(q.prompt)[0]! * ints(q.prompt)[1]!, 10));
        }
      }
    }
  });

  it('périmètre du carré et du rectangle', () => {
    for (const level of LEVELS) {
      for (const q of questions('m6-perimetre-rectangle', level)) {
        const [a, b] = numbers(q.prompt) as [Rational, Rational];
        if (level === 1) expectValue(q, mul(a, r(4)));
        else if (level <= 3) expectValue(q, mul(add(a, b), r(2)));
        else if (level === 4 && q.prompt.includes('carré')) expectValue(q, mul(a, r(1, 4)));
        else if (level === 4) expectValue(q, sub(mul(a, r(1, 2)), b));
        else expectValue(q, mul(add(mul(a, r(100)), b), r(2)));
      }
    }
  });

  it('périmètre d’un cercle', () => {
    for (const level of LEVELS) {
      for (const q of questions('m6-perimetre-disque', level)) {
        const [v, extra] = numbers(q.prompt) as [Rational, Rational];
        if (level === 1) expect(shown(q)).toBe(`π × ${fmt(v)}`);
        else if (level === 2) expect(shown(q)).toBe(`2 × π × ${fmt(v)}`);
        else if (level === 3) expectValue(q, mul(v, PI));
        else if (level === 4) expectValue(q, mul(mul(v, r(2)), PI));
        else expectValue(q, add(mul(v, PI), extra));
      }
    }
  });

  it('périmètre de figures composées', () => {
    for (const level of LEVELS) {
      for (const q of questions('m6-perimetre-compose', level)) {
        const [a, b] = ints(q.prompt) as [number, number];
        if (level === 1) expectValue(q, 5 * a);
        else if (level <= 4) expectValue(q, 2 * (a + b));
        else expectValue(q, add(r(2 * a + b), mul(r(b, 2), PI)));
      }
    }
  });
});
