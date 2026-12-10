import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { check } from '../../check.ts';
import { toNumber } from '../../rational.ts';
import type { Level, Question } from '../../types.ts';

/** Lot ma-6e-n04 : les réponses sont recalculées ici à partir de l’énoncé, sans le générateur. */
const NOTIONS = [
  'm6-aire-rectangle',
  'm6-conversions-aire',
  'm6-aire-quadrillage',
  'm6-volume-cubes',
  'm6-comparer-volumes',
  'm6-convertir-durees',
  'm6-horaires',
  'm6-problemes-durees',
];

const LEVELS = [1, 2, 3, 4, 5] as const;
const questions = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));

const numbers = (text: string) =>
  (text.replace(/\^\d/g, '').match(/\d+(?:\s\d{3})*(?:,\d+)?/g) ?? []).map((n) =>
    Number(n.replace(/\s/g, '').replace(',', '.')),
  );

/** Valeur de la réponse attendue (saisie ou proposition). */
function expected(q: Question): number {
  const a = q.answer;
  if (a.kind === 'number') return toNumber(a.value);
  if (a.kind === 'choice') return numbers(a.options[a.correct]!)[0]!;
  throw new Error(`réponse non numérique : ${q.skillId}`);
}

const UNIT: Record<string, number> = { m: 10000, dm: 100, cm: 1 };
const clock = (text: string) => [...text.matchAll(/(\d+) h (\d\d)/g)].map((m) => Number(m[1]) * 60 + Number(m[2]));

/** Aire d’un polygone (formule du lacet), lue sur la figure. */
function polygonArea(q: Question): number {
  if (q.figure?.kind !== 'grid') throw new Error('quadrillage attendu');
  const p = q.figure.points;
  return Math.abs(p.reduce((s, a, i) => s + a.x * p[(i + 1) % p.length]!.y - p[(i + 1) % p.length]!.x * a.y, 0)) / 2;
}

describe('lot ma-6e-n04', () => {
  it.each(NOTIONS)('%s : 5 niveaux, version 2, source du programme, sens', (id) => {
    const s = getSkill(id)!;
    expect([s.levels, s.version, s.lesson.sources]).toEqual([5, 2, ['maths-cycle3-2025']]);
    expect(s.sens?.length).toBeGreaterThan(0);
  });

  it.each(NOTIONS)('%s : QCM à 3 puis 4 propositions, 3 ou 4 bulles, deux pièges', (id) => {
    let withTwoTraps = 0;
    for (const level of LEVELS) {
      for (const q of questions(id, level)) {
        const a = q.answer;
        if (level === 1 && a.kind === 'choice') expect(a.options.length, q.prompt).toBe(3);
        if (level === 2 && a.kind === 'choice') expect(a.options.length, q.prompt).toBe(4);
        expect(q.steps.length).toBeGreaterThanOrEqual(3);
        if (q.traps.length >= 2) withTwoTraps++;
      }
    }
    expect(withTwoTraps).toBeGreaterThan(0);
  });

  it('aires : formules recalculées', () => {
    for (const level of [2, 3] as const) {
      for (const q of questions('m6-aire-rectangle', level)) {
        const [a, b] = numbers(q.prompt);
        expect(expected(q), q.prompt).toBe(a! * (b ?? a!));
      }
    }
    for (const q of questions('m6-aire-rectangle', 4)) {
      const [a, b] = numbers(q.prompt);
      expect(expected(q), q.prompt).toBeCloseTo(q.prompt.startsWith('Un rectangle') ? a! / b! : a! * b!, 9);
    }
    for (const q of questions('m6-aire-rectangle', 5)) {
      const [a, b, c] = numbers(q.prompt);
      const want = c === undefined ? a! * 100 * b! : q.prompt.includes('tapis') ? a! * b! - c * c : a! * b! + c * c;
      expect(expected(q), q.prompt).toBeCloseTo(want, 9);
    }
  });

  it('conversions d’aire : facteur 100 entre unités voisines', () => {
    for (const level of [1, 2, 3, 4] as const) {
      for (const q of questions('m6-conversions-aire', level)) {
        const units = [...q.prompt.matchAll(/(dm|cm|m)\^2/g)].map((m) => m[1]!);
        const a = q.answer;
        const to = units[1] ?? (a.kind === 'choice' ? /(dm|cm|m)\^2/.exec(a.options[a.correct]!)![1]! : '');
        expect(expected(q), q.prompt).toBeCloseTo((numbers(q.prompt)[0]! * UNIT[units[0]!]!) / UNIT[to]!, 9);
      }
    }
    for (const q of questions('m6-conversions-aire', 5)) {
      const [a, b] = numbers(q.prompt);
      const want = q.prompt.includes('carrés de papier')
        ? a! * 100
        : a! * 100 + (q.prompt.includes('peindre') ? -b! : b!);
      expect(expected(q), q.prompt).toBeCloseTo(want, 9);
    }
  });

  it('quadrillage : l’aire est celle du polygone dessiné', () => {
    for (const level of LEVELS) {
      for (const q of questions('m6-aire-quadrillage', level)) {
        const price = level === 5 ? numbers(q.prompt.replace(/m\^2/g, 'm'))[1]! : 1;
        expect(expected(q), q.prompt).toBeCloseTo(polygonArea(q) * price, 9);
      }
    }
  });

  it('volumes : cubes recomptés', () => {
    for (const q of questions('m6-volume-cubes', 3)) {
      const [, a, b, c] = numbers(q.prompt);
      expect(expected(q), q.prompt).toBe(a! * b! * c!);
    }
    for (const q of questions('m6-volume-cubes', 4)) {
      const n = numbers(q.prompt);
      const want = q.prompt.includes('perdu') ? n[0]! * n[1]! * n[2]! - n[4]! : n[0]! / n[1]!;
      expect(expected(q), q.prompt).toBe(want);
    }
    for (const q of questions('m6-volume-cubes', 5)) {
      const n = numbers(q.prompt);
      const want = q.prompt.includes('restants') ? n[0]! - n[2]! * n[3]! * n[4]! : Math.floor(n[0]! / (n[1]! * n[2]!));
      expect(expected(q), q.prompt).toBe(want);
    }
  });

  it('comparaisons de volumes : l’ordre suit le nombre de cubes', () => {
    for (const level of [3, 5] as const) {
      for (const q of questions('m6-comparer-volumes', level)) {
        const a = q.answer;
        if (a.kind !== 'order') throw new Error('remise en ordre attendue');
        const volume = (name: string) => {
          const text = level === 3 ? name : q.prompt.split(`${name} : `)[1]!.split(/[;.]/)[0]!;
          const [x, y, z, d = 0] = numbers(text);
          return x! * y! * z! + (text.includes('moins') ? -d : d);
        };
        const values = a.correct.map((i) => volume(a.items[i]!));
        expect(values, q.prompt).toEqual([...values].sort((x, y) => x - y));
        expect(new Set(values).size).toBe(values.length);
      }
    }
    for (const q of questions('m6-comparer-volumes', 4)) {
      const [a, b, c, , d, e, f] = numbers(q.prompt);
      expect(expected(q), q.prompt).toBe(Math.abs(a! * b! * c! - d! * e! * f!));
    }
  });

  it('durées : conversions par 60', () => {
    for (const level of [4, 5] as const) {
      for (const q of questions('m6-convertir-durees', level)) {
        const a = q.answer;
        if (a.kind !== 'cloze') continue;
        const answers = a.blanks.map((b) => (b.mode === 'text' ? b.accepted[0]! : ''));
        const [big, small] = answers.map(Number);
        const n = numbers(q.prompt);
        expect(big! * 60 + small!, q.prompt).toBe(level === 4 ? n[0] : n[0]! * (n[1]! * 60 + n[2]!));
        expect(small).toBeLessThan(60);
        expect(check(q, { kind: 'cloze', answers }).correct).toBe(true);
      }
    }
    for (const q of questions('m6-convertir-durees', 3)) {
      const [a, b] = numbers(q.prompt);
      expect(expected(q), q.prompt).toBe(a! * 60 + b!);
    }
  });

  it('horaires : début, fin et durée cohérents, écritures usuelles acceptées', () => {
    for (const level of LEVELS) {
      for (const q of questions('m6-horaires', level)) {
        const times = clock(q.prompt);
        const a = q.answer;
        const n = numbers(q.prompt);
        if (a.kind === 'number') {
          expect(toNumber(a.value), q.prompt).toBe(times[1]! - times[0]!);
          continue;
        }
        const text = a.kind === 'choice' ? a.options[a.correct]! : a.kind === 'text' ? a.accepted[0]! : '';
        const got = clock(text)[0]!;
        let want: number;
        if (level <= 2) want = times[0]! + n.at(-1)!;
        else if (level === 3) want = times[0]! + n[2]! * 60 + n[3]!;
        else if (level === 4) want = times[1]! - times[0]!;
        else want = times[0]! - n[2]! - n[3]!;
        expect(got, q.prompt).toBe(want);
        if (a.kind === 'text') {
          expect(check(q, { kind: 'text', text: text.replace(' h ', 'h') }).correct).toBe(true);
          expect(q.traps.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('jours, années, siècles : calculs refaits', () => {
    for (const q of questions('m6-problemes-durees', 5)) {
      const n = numbers(q.prompt);
      let want: number;
      if (q.prompt.includes('date de')) want = Math.floor((2026 - n[0]!) / 100);
      else if (q.prompt.includes('chaque jour')) want = n[0]! * (q.prompt.includes('non bissextile') ? 365 : 366);
      else want = n[0]! * 1000 + n[1]! * 100;
      expect(expected(q), q.prompt).toBe(want);
    }
  });
});
