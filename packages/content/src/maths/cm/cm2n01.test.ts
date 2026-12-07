import { describe, expect, it } from 'vitest';
import { generate, getAnySkill } from '../../catalog.ts';
import { auditSkill } from '../../couverture.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { fmt, toNumber } from '../../rational.ts';
import { sensIssues } from '../../sens.ts';
import { skillLevels, skillVersion, type Level, type Question } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { CM2 } from './index.ts';

/** Lot ma-cm2-n01 : « Les nombres entiers » et « Les fractions » du CM2 portés à 5 niveaux. */
const NOMBRES = ['lire-nombres', 'valeur-chiffre', 'comparer-entiers', 'demi-droite', 'multiples'];
const FRACTIONS = [
  'lire-fraction',
  'fraction-entier',
  'comparer-fractions',
  'additionner-fractions',
  'fraction-quantite',
  'entier-fois-fraction',
];
const IDS = [...NOMBRES, ...FRACTIONS].map((x) => `mcm2-${x}`);
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const SEEDS = Array.from({ length: 200 }, (_, i) => i);
const all = (id: string): Question[] => LEVELS.flatMap((l) => SEEDS.map((seed) => generate(id, l, seed)));
const texts = (q: Question) => JSON.stringify([q.prompt, q.answer, q.steps, q.figure ?? null]);
const skill = (list: typeof CM2, id: string) => list.flatMap((c) => c.skills).find((s) => s.id === id)!;

/** Ce que la dernière bulle doit montrer en gras pour une question. */
function expected(q: Question): string[] {
  const a = q.answer;
  if (a.kind === 'number') return [fmt(a.value)];
  // La correction garde la fraction non réduite : même valeur, vérifiée à part.
  if (a.kind === 'fraction') {
    const bold = /\*\*\{(\d+)\/(\d+)\}/.exec(q.steps.at(-1) ?? '');
    expect(Number(bold?.[1]) * a.value.d, q.prompt).toBe(Number(bold?.[2]) * a.value.n);
    return [];
  }
  if (a.kind === 'choice') return [a.options[a.correct]!];
  if (a.kind === 'order') {
    // La liste en gras donne les éléments dans le bon ordre.
    const bold = /\*\*(.+?)\*\*/.exec(q.steps.at(-1) ?? '')?.[1] ?? '';
    const given = bold.split(/ < | ; /).map((x) => x.replace(/ \(.*\)$/, ''));
    expect(given, q.prompt).toEqual(a.correct.map((i) => a.items[i]));
    return [];
  }
  if (a.kind === 'cloze') return a.blanks.map((x) => (x.mode === 'text' ? x.accepted.at(-1)! : x.options[x.correct]!));
  throw new Error(`forme non prévue : ${a.kind}`);
}

/** Terme d’une égalité : nombre entier (milliers espacés) ou fraction `{n/d}`. */
const TERME = String.raw`(?:\{\d+\/\d+\}|\d+(?:\s\d{3})*)(?:\s(?:L|m))?`;
const CALCUL = String.raw`${TERME}(?:\s[+−×÷]\s${TERME})*`;
const EGALITE = new RegExp(String.raw`(?<![\d}]\s?[+−×÷]\s)(?<![\d{/])(${CALCUL}) = (${CALCUL})`, 'g');
/** Valeur d’un calcul (× et ÷ avant + et −). */
function value(text: string): number {
  const term = (t: string) => {
    const f = /\{(\d+)\/(\d+)\}/.exec(t);
    return f ? Number(f[1]) / Number(f[2]) : Number(t.replace(/[^\d]/g, ''));
  };
  return text
    .split(/\s(?=[+−]\s)/)
    .map((part) => {
      const sign = part.startsWith('−') ? -1 : 1;
      const tokens = part.replace(/^[+−]\s/, '').split(/\s([×÷])\s/);
      let v = term(tokens[0]!);
      for (let i = 1; i < tokens.length; i += 2) {
        v = tokens[i] === '×' ? v * term(tokens[i + 1]!) : v / term(tokens[i + 1]!);
      }
      return sign * v;
    })
    .reduce((x, y) => x + y, 0);
}

describe('lot ma-cm2-n01', () => {
  it.each(IDS)('%s : 5 niveaux, version à jour, sourcée, glossaire complet', (id) => {
    const s = skill(CM2, id);
    expect(skillLevels(s)).toBe(5);
    expect(skillVersion(s)).toBe(2);
    expect(s.lesson.sources).toEqual(['maths-cycle3-2025']);
    expect(auditSkill({ skill: s, chapter: { subject: 'maths' } })).toEqual([]);
  });

  it.each(IDS)('%s : 200 graines valides à chaque niveau, au moins deux pièges expliqués', (id) => {
    const questions = all(id);
    expect(validateVariants(questions)).toEqual([]);
    expect(questions.some((q) => q.traps.length >= 2)).toBe(true);
  });

  it.each(IDS)('%s rien au détecteur de lisibilité, un sens conforme', (id) => {
    const s = getAnySkill(id)!;
    const report = analyzeSkill(s, { id: 'mcm2', subject: 'maths', grade: 'cm2' });
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
    expect(s.sens?.length).toBeGreaterThan(0);
    expect(sensIssues(s)).toEqual([]);
  });

  it.each(IDS)('%s la dernière bulle donne la bonne réponse en gras', (id) => {
    for (const q of all(id)) {
      const bold = [...(q.steps.at(-1) ?? '').matchAll(/\*\*(.+?)\*\*/g)].map((m) => m[1]!).join(' ');
      for (const part of expected(q)) expect(bold, `${q.prompt} → ${q.steps.at(-1)}`).toContain(part);
    }
  });

  it.each(IDS)('%s les égalités écrites dans les explications sont justes', (id) => {
    for (const q of all(id)) {
      for (const text of [...q.steps, q.hint]) {
        for (const [whole, left, right] of text.replace(/\*\*/g, '').matchAll(EGALITE)) {
          expect(value(left!), `${whole} (${text})`).toBeCloseTo(value(right!), 9);
        }
      }
    }
  });

  it('le contrôle des égalités lit bien les calculs et les fractions', () => {
    const read = (t: string) => [...t.matchAll(EGALITE)].map((m) => [value(m[1]!), value(m[2]!)]);
    expect(read('Calcule : 12 000 + 3 × 100 = 12 300.')).toEqual([[12_300, 12_300]]);
    expect(read('Écris : {7/4} = 1 + {3/4}.')).toEqual([[1.75, 1.75]]);
    expect(read('Calcule : 6 × 7 = 41.')).toEqual([[42, 41]]);
  });

  it('additionner au niveau 2, aucune proposition n’a la valeur d’une autre', () => {
    for (const seed of SEEDS) {
      const q = generate('mcm2-additionner-fractions', 2, seed);
      if (q.answer.kind !== 'choice') throw new Error('choix attendu');
      const values = q.answer.options.map((o) => value(o));
      expect(new Set(values).size, q.answer.options.join(' ')).toBe(values.length);
    }
  });

  it('nombres entiers : jamais plus de neuf chiffres (borne du CM2), les millions sont bien travaillés', () => {
    let millions = 0;
    for (const id of NOMBRES) {
      for (const q of all(`mcm2-${id}`)) {
        // Les espaces des milliers sont retirées avant de chercher un nombre de 10 chiffres ou plus.
        const big = /\d{10,}/.exec(texts(q).replace(/(\d)\s(?=\d{3})/g, '$1'));
        // La droite graduée code ses sous-graduations en fraction d'unité : ce n'est pas un nombre montré.
        if (q.figure?.kind !== 'numberLine') expect(big, q.prompt).toBeNull();
        if (q.answer.kind === 'number') {
          expect(toNumber(q.answer.value)).toBeLessThanOrEqual(999_999_999);
          if (toNumber(q.answer.value) >= 1_000_000) millions++;
        }
      }
    }
    expect(millions).toBeGreaterThan(500);
  });

  it('demi-droite : 10 intervalles exacts, point sur un trait, réponse relue sur la figure', () => {
    for (const q of all('mcm2-demi-droite')) {
      const f = q.figure;
      if (f?.kind !== 'numberLine') throw new Error('figure attendue');
      expect((f.max - f.min) * f.subdivisions).toBeCloseTo(10, 9);
      for (const p of f.points) expect(Number.isInteger((p.at - f.min) / ((f.max - f.min) / 10))).toBe(true);
      const [a, b] = f.points;
      if (q.answer.kind === 'number') expect(toNumber(q.answer.value)).toBe(b ? b.at - a!.at : a!.at);
    }
  });

  it('fractions : dénominateurs ≤ 60 (borne du CM2)', () => {
    for (const id of FRACTIONS) {
      for (const q of all(`mcm2-${id}`)) {
        // Les pièges des propositions peuvent doubler le dénominateur : seuls l'énoncé et la bonne réponse comptent.
        const asked = [...q.prompt.matchAll(/\{\d+\/(\d+)\}/g)].map((m) => Number(m[1]));
        if (q.answer.kind === 'fraction') asked.push(q.answer.value.d);
        expect(Math.max(0, ...asked), q.prompt).toBeLessThanOrEqual(60);
      }
    }
  });

  it('fraction d’une quantité : le résultat est bien la fraction de la quantité', () => {
    for (const q of all('mcm2-fraction-quantite')) {
      const m = /(\d+)\/(\d+)\}[^\d{]*de ([\d ]+)/.exec(q.prompt);
      if (!m || q.answer.kind !== 'number') continue;
      expect(toNumber(q.answer.value), q.prompt).toBe((Number(m[1]) * Number(m[3]!.replace(/\s/g, ''))) / Number(m[2]));
    }
  });

  it('entier × fraction : la bonne réponse est bien le produit', () => {
    for (const level of [1, 2, 3] as const) {
      for (const seed of SEEDS) {
        const q = generate('mcm2-entier-fois-fraction', level, seed);
        const m = /(\d+) × \{(\d+)\/(\d+)\}/.exec(q.prompt)!;
        const attendu = (Number(m[1]) * Number(m[2])) / Number(m[3]);
        const a = q.answer;
        const v =
          a.kind === 'fraction' ? a.value.n / a.value.d : value(a.kind === 'choice' ? a.options[a.correct]! : '0');
        expect(v, q.prompt).toBeCloseTo(attendu, 9);
      }
    }
  });

  it('multiples : plus petit multiple commun et nombre de diviseurs vérifiés', () => {
    const pgcd = (a: number, b: number): number => (b === 0 ? a : pgcd(b, a % b));
    for (const seed of SEEDS) {
      const q4 = generate('mcm2-multiples', 4, seed);
      const [a, b] = (q4.prompt.match(/\d+/g) ?? []).map(Number);
      if (q4.answer.kind !== 'number') throw new Error('nombre attendu');
      expect(toNumber(q4.answer.value)).toBe((a! * b!) / pgcd(a!, b!));
      expect(a).toBeLessThan(15);
      expect(b).toBeLessThan(15);
      const q3 = generate('mcm2-multiples', 3, seed);
      const n = Number(/nombre (\d+)/.exec(q3.prompt)![1]);
      if (q3.answer.kind !== 'number') throw new Error('nombre attendu');
      expect(n).toBeLessThanOrEqual(30);
      expect(toNumber(q3.answer.value)).toBe(
        Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0).length,
      );
    }
  });

  it('comparer-fractions niveau 4 : dénominateur commun multiple de l’autre, ordre juste', () => {
    for (const seed of SEEDS) {
      const q = generate('mcm2-comparer-fractions', 4, seed);
      if (q.answer.kind !== 'order') throw new Error('rangement attendu');
      const vals = q.answer.items.map((x) => value(x));
      expect(new Set(vals).size).toBe(4);
      expect(q.answer.correct.map((i) => vals[i]!)).toEqual([...vals].sort((x, y) => x - y));
      const dens = [...new Set(q.answer.items.map((x) => Number(/\/(\d+)\}/.exec(x)![1])))].sort((x, y) => x - y);
      expect(dens).toHaveLength(2);
      expect(dens[1]! % dens[0]!).toBe(0);
    }
  });

  it('additionner niveaux 4 et 5 : le résultat est juste', () => {
    for (const seed of SEEDS) {
      const q = generate('mcm2-additionner-fractions', 4, seed);
      const [a, b] = [...q.prompt.matchAll(/\{(\d+)\/(\d+)\}/g)].map((m) => Number(m[1]) / Number(m[2]));
      const minus = q.prompt.includes('−');
      if (q.answer.kind !== 'fraction') throw new Error('fraction attendue');
      expect(q.answer.value.n / q.answer.value.d).toBeCloseTo(minus ? a! - b! : a! + b!, 9);
      const q5 = generate('mcm2-additionner-fractions', 5, seed);
      const [c, d] = [...q5.prompt.matchAll(/\{(\d+)\/(\d+)\}/g)].map((m) => Number(m[1]) / Number(m[2]));
      if (q5.answer.kind !== 'fraction') throw new Error('fraction attendue');
      expect(q5.answer.value.n / q5.answer.value.d).toBeCloseTo(1 - c! - d!, 9);
    }
  });

  it.each(['mcm2-comparer-entiers', 'mcm2-comparer-fractions'])(
    '%s niveau 1 : signes dans un ordre fixe, position de la bonne réponse variable',
    (id) => {
      const positions = new Set<number>();
      for (const seed of SEEDS) {
        const q = generate(id, 1, seed);
        if (q.answer.kind !== 'choice') throw new Error('choix attendu');
        expect(q.answer.options).toEqual(['<', '=', '>']);
        expect(q.traps.map((x) => ('option' in x ? x.option : -1)).sort()).toEqual(
          [0, 1, 2].filter((i) => i !== (q.answer as { correct: number }).correct),
        );
        positions.add(q.answer.correct);
      }
      expect([...positions].sort()).toEqual([0, 2]);
    },
  );

  it('comparer-fractions niveau 5 : quatre parts a/e < a/d < b/d < 1, rangées de la plus grande à la plus petite', () => {
    for (const seed of SEEDS) {
      const q = generate('mcm2-comparer-fractions', 5, seed);
      if (q.answer.kind !== 'order') throw new Error('rangement attendu');
      const fr = [...q.prompt.matchAll(/\{(\d+)\/(\d+)\}/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
      expect(fr).toHaveLength(3);
      const [x, y, z] = [...fr].sort((p, r) => p[0] / p[1] - r[0] / r[1]);
      expect(x![0]).toBe(y![0]);
      expect(x![1]).toBeGreaterThan(y![1]);
      expect(y![1]).toBe(z![1]);
      expect(y![0]).toBeLessThan(z![0]);
      expect(z![0]).toBeLessThan(z![1]);
      // Valeur mangée par chaque enfant, relue dans l'énoncé.
      const eaten = q.answer.items.map((name) => {
        const m = new RegExp(`${name} mange (toute|\\{(\\d+)/(\\d+)\\})`).exec(q.prompt)!;
        return m[1] === 'toute' ? 1 : Number(m[2]) / Number(m[3]);
      });
      const ordered = q.answer.correct.map((i) => eaten[i]!);
      expect(ordered).toEqual([...eaten].sort((p, r) => r - p));
      expect(new Set(eaten).size).toBe(4);
      expect(q.answer.correct).not.toEqual([0, 1, 2, 3]);
    }
  });

  it('l’ordre des notions du CM2 est conservé, les notions de l’audit suivent', () => {
    expect(
      CM2.find((c) => c.id === 'mcm2-nombres')!
        .skills.slice(0, 5)
        .map((s) => s.id),
    ).toEqual(IDS.slice(0, 5));
    expect(
      CM2.find((c) => c.id === 'mcm2-fractions')!
        .skills.slice(0, 6)
        .map((s) => s.id),
    ).toEqual(IDS.slice(5));
  });
});
