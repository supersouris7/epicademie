import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { check } from '../../check.ts';
import { fmt, parseDecimal } from '../../rational.ts';
import type { Level, Question } from '../../types.ts';

/** Lot ma-6e-n05 : les réponses sont recalculées ici à partir de l’énoncé, sans le générateur. */
const NOTIONS = [
  'm6-milieu',
  'm6-cercle',
  'm6-mediatrice',
  'm6-nature-angle',
  'm6-somme-angles',
  'm6-triangles-particuliers',
  'm6-bissectrice',
];

const LEVELS = [1, 2, 3, 4, 5] as const;
const questions = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));
const nums = (text: string): number[] =>
  (text.match(/\d+(?:,\d+)?/g) ?? []).map((t) => parseDecimal(t)!).map((x) => x.n / x.d);

function shown(q: Question): string {
  const a = q.answer;
  if (a.kind === 'choice') return a.options[a.correct]!;
  if (a.kind === 'number') return fmt(a.value);
  if (a.kind === 'text') return a.accepted[0]!;
  throw new Error(`réponse inattendue : ${q.skillId}`);
}
const value = (q: Question) => nums(shown(q))[0]!;
const each = (id: string, level: Level, test: (q: Question, n: number[]) => void) => {
  for (const q of questions(id, level)) test(q, nums(q.prompt));
};
const expectValue = (q: Question, expected: number) => expect(value(q), q.prompt).toBeCloseTo(expected, 9);

const nature = (deg: number) => {
  if (deg === 0) return 'nul';
  if (deg === 90) return 'droit';
  if (deg === 180) return 'plat';
  if (deg === 360) return 'plein';
  return deg < 90 ? 'aigu' : 'obtus';
};

describe('lot ma-6e-n05', () => {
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
        if (a.kind === 'text') expect(check(q, { kind: 'text', text: `Un angle ${a.accepted[0]}` }).correct).toBe(true);
        expect(q.traps.length, q.prompt).toBeGreaterThanOrEqual(2);
        expect(q.steps.at(-1), q.prompt).toContain('**');
      }
    }
  });

  it('milieu', () => {
    each('m6-milieu', 1, (q, n) => expectValue(q, n[0]! / 2));
    each('m6-milieu', 2, (q, n) => {
      const on = !q.prompt.includes('n’est pas sur');
      const equal = n[0] === n[1];
      expect(shown(q).includes('est le milieu de')).toBe(on && equal);
      expect(shown(q).includes('sans être son milieu')).toBe(on && !equal);
      expect(shown(q).includes('ni sur')).toBe(!on && !equal);
    });
    each('m6-milieu', 3, (q, n) => expectValue(q, q.prompt.includes('segment entier') ? n[0]! * 2 : n[0]! / 2));
    each('m6-milieu', 4, (q, n) => expectValue(q, (n[0]! + n[1]!) / 2));
    each('m6-milieu', 5, (q, n) => expectValue(q, n[0]! * 1.5));
  });

  it('cercle', () => {
    each('m6-cercle', 1, (q) => {
      const rayon = q.prompt.includes('joint le centre');
      const diametre = q.prompt.includes('et passe par le centre');
      expect(shown(q)).toBe(rayon ? 'Un rayon' : diametre ? 'Un diamètre' : 'Une corde');
    });
    each('m6-cercle', 2, (q, [rad, d]) => {
      expect(shown(q).endsWith('et dans le disque')).toBe(d === rad);
      expect(shown(q).endsWith('pas sur le cercle')).toBe(d! < rad!);
      expect(shown(q).endsWith('est hors du disque')).toBe(d! > rad!);
    });
    each('m6-cercle', 3, (q, n) => expectValue(q, q.prompt.includes('un rayon de') ? n[0]! * 2 : n[0]! / 2));
    each('m6-cercle', 4, (q, n) => expectValue(q, n[0]! + n[1]!));
    each('m6-cercle', 5, (q, [d, ...dists]) => {
      expect(dists).toHaveLength(4);
      expectValue(q, dists.filter((x) => x <= d! / 2).length);
    });
  });

  it('médiatrice', () => {
    each('m6-mediatrice', 1, (q, n) => expectValue(q, n[1]!));
    each('m6-mediatrice', 2, (q, [angle, length, ai]) => {
      const perp = angle === 90;
      const mid = ai === length! / 2;
      expect(shown(q).startsWith('Oui')).toBe(perp && mid);
      expect(shown(q).includes('milieu')).toBe(perp && !mid);
      expect(shown(q).includes('perpendiculaire')).toBe(!perp && mid);
    });
    each('m6-mediatrice', 3, (q, [ab, ma]) => expectValue(q, ab! + 2 * ma!));
    each('m6-mediatrice', 4, (q) => {
      const pairs = [...q.prompt.matchAll(/[WXYZ] : (\d+) et (\d+)/g)];
      expect(pairs).toHaveLength(4);
      expectValue(q, pairs.filter((p) => p[1] === p[2]).length);
    });
    each('m6-mediatrice', 5, (q, [base, total]) => expectValue(q, (total! - base!) / 2));
  });

  it('nature des angles', () => {
    for (const level of [1, 2, 3] as const)
      each('m6-nature-angle', level, (q, n) => expect(shown(q).toLowerCase()).toBe(nature(n[0]!)));
    each('m6-nature-angle', 4, (q, [a, b]) => expect(shown(q)).toBe(nature(a! + b!)));
    each('m6-nature-angle', 5, (q, n) => {
      if (q.prompt.includes('h pile')) {
        const h = n[0]! % 12;
        expect(shown(q), q.prompt).toBe(nature(Math.min(h, 12 - h) * 30));
      } else expect(shown(q), q.prompt).toBe(nature((360 / n[0]!) * n[1]!));
    });
  });

  it('somme des angles', () => {
    each('m6-somme-angles', 1, (q, [a, b]) => expectValue(q, 180 - a! - b!));
    each('m6-somme-angles', 2, (q) => {
      if (q.answer.kind !== 'choice') throw new Error('QCM attendu');
      const sums = q.answer.options.map((o) => nums(o).reduce((s, x) => s + x, 0));
      expect(sums.filter((s) => s === 180)).toHaveLength(1);
      expect(sums[q.answer.correct]).toBe(180);
    });
    each('m6-somme-angles', 3, (q, [a, b]) => expectValue(q, 180 - a! - b!));
    each('m6-somme-angles', 4, (q, [a, ext]) => expectValue(q, ext! - a!));
    each('m6-somme-angles', 5, (q, [a, b]) => expectValue(q, (180 - a! - b!) / 2));
  });

  it('triangles particuliers', () => {
    each('m6-triangles-particuliers', 1, (q, n) => expectValue(q, q.prompt.includes('équilatéral') ? 60 : n[0]!));
    each('m6-triangles-particuliers', 2, (q, [a]) => expectValue(q, 90 - a!));
    each('m6-triangles-particuliers', 3, (q, [a]) =>
      expectValue(q, /Calcule l’angle [ADGKRU]\./.test(q.prompt) ? 180 - 2 * a! : (180 - a!) / 2),
    );
    each('m6-triangles-particuliers', 4, (q, [t]) => expectValue(q, (180 - t!) / 2));
    each('m6-triangles-particuliers', 5, (q, [outside]) => expectValue(q, 180 - 2 * (180 - outside!)));
  });

  it('bissectrice', () => {
    each('m6-bissectrice', 1, (q, [a]) => expectValue(q, a! / 2));
    each('m6-bissectrice', 2, (q, [a]) => expect(nums(shown(q))).toEqual([a! / 2, a! / 2]));
    each('m6-bissectrice', 3, (q, [a]) => expectValue(q, q.prompt.includes('qui mesure') ? a! / 2 : a! * 2));
    each('m6-bissectrice', 4, (q, [a]) => expectValue(q, (180 - a!) / 2));
    each('m6-bissectrice', 5, (q, [a]) => expectValue(q, q.prompt.includes('parts égales') ? 180 / a! : a! / 4));
  });
});
