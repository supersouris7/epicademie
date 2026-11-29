import { describe, expect, it } from 'vitest';
import { generate, getAnySkill } from '../../catalog.ts';
import { auditSkill } from '../../couverture.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { fmt, toNumber } from '../../rational.ts';
import { sensIssues } from '../../sens.ts';
import { skillLevels, skillVersion, type Level, type Question } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { CM1, CM2 } from './index.ts';

/** Lot ma-cm1-n01 : « Les nombres entiers » et « Les fractions » du CM1 portés à 5 niveaux. */
const NOMBRES = ['lire-nombres', 'valeur-chiffre', 'comparer-entiers', 'demi-droite', 'multiples'];
const FRACTIONS = [
  'lire-fraction',
  'fraction-entier',
  'comparer-fractions',
  'additionner-fractions',
  'fraction-quantite',
];
const IDS = [...NOMBRES, ...FRACTIONS].map((x) => `mcm1-${x}`);
/** Notions dont des énoncés ou des propositions ont changé à la repasse. */
const REVUES = ['multiples', 'fraction-entier', 'comparer-fractions', 'additionner-fractions', 'fraction-quantite'].map(
  (x) => `mcm1-${x}`,
);
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const SEEDS = Array.from({ length: 200 }, (_, i) => i);
const all = (id: string): Question[] => LEVELS.flatMap((l) => SEEDS.map((seed) => generate(id, l, seed)));
const texts = (q: Question) => JSON.stringify([q.prompt, q.answer, q.steps, q.figure ?? null]);
const skill = (list: typeof CM1, id: string) => list.flatMap((c) => c.skills).find((s) => s.id === id)!;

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

describe('lot ma-cm1-n01', () => {
  it.each(IDS)('%s : 5 niveaux, version à jour, sourcée, glossaire complet', (id) => {
    const s = skill(CM1, id);
    expect(skillLevels(s)).toBe(5);
    expect(skillVersion(s)).toBe(REVUES.includes(id) ? 3 : 2);
    expect(s.lesson.sources).toEqual(['maths-cycle3-2025']);
    expect(auditSkill({ skill: s, chapter: { subject: 'maths' } })).toEqual([]);
  });

  it.each(IDS)('%s : 200 graines valides à chaque niveau, au moins deux pièges expliqués', (id) => {
    const questions = all(id);
    expect(validateVariants(questions)).toEqual([]);
    expect(questions.some((q) => q.traps.length >= 2)).toBe(true);
  });

  it.each(IDS)('%s (repasse) : rien au détecteur de lisibilité, un sens conforme', (id) => {
    const s = getAnySkill(id)!;
    const report = analyzeSkill(s, { id: 'mcm1', subject: 'maths', grade: 'cm1' });
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
    expect(s.sens?.length).toBeGreaterThan(0);
    expect(sensIssues(s)).toEqual([]);
  });

  it.each(IDS)('%s (repasse) : la dernière bulle donne la bonne réponse en gras', (id) => {
    for (const q of all(id)) {
      const bold = [...(q.steps.at(-1) ?? '').matchAll(/\*\*(.+?)\*\*/g)].map((m) => m[1]!).join(' ');
      for (const part of expected(q)) expect(bold, `${q.prompt} → ${q.steps.at(-1)}`).toContain(part);
    }
  });

  it.each(IDS)('%s (repasse) : les égalités écrites dans les explications sont justes', (id) => {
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

  it('additionner (repasse) : au niveau 2, aucune proposition n’a la valeur d’une autre', () => {
    for (const seed of SEEDS) {
      const q = generate('mcm1-additionner-fractions', 2, seed);
      if (q.answer.kind !== 'choice') throw new Error('choix attendu');
      const values = q.answer.options.map((o) => value(o));
      expect(new Set(values).size, q.answer.options.join(' ')).toBe(values.length);
    }
  });

  it('nombres entiers : jamais plus de six chiffres (borne du CM1)', () => {
    for (const id of NOMBRES) {
      for (const q of all(`mcm1-${id}`)) {
        // Les espaces des milliers sont retirées avant de chercher un nombre de 7 chiffres ou plus.
        const big = /\d{7,}/.exec(texts(q).replace(/(\d)\s(?=\d{3})/g, '$1'));
        // La droite graduée code ses sous-graduations en fraction d'unité : ce n'est pas un nombre montré.
        if (q.figure?.kind !== 'numberLine') expect(big, q.prompt).toBeNull();
        if (q.answer.kind === 'number') expect(toNumber(q.answer.value)).toBeLessThanOrEqual(999_999);
      }
    }
  });

  it('demi-droite : 10 intervalles exacts, point sur un trait, réponse relue sur la figure', () => {
    for (const q of all('mcm1-demi-droite')) {
      const f = q.figure;
      if (f?.kind !== 'numberLine') throw new Error('figure attendue');
      expect((f.max - f.min) * f.subdivisions).toBe(10);
      for (const p of f.points) expect(Number.isInteger((p.at - f.min) / ((f.max - f.min) / 10))).toBe(true);
      const [a, b] = f.points;
      if (q.answer.kind === 'number') expect(toNumber(q.answer.value)).toBe(b ? b.at - a!.at : a!.at);
    }
  });

  it('fractions : dénominateurs ≤ 20 (borne du CM1)', () => {
    for (const id of FRACTIONS) {
      for (const q of all(`mcm1-${id}`)) {
        // Les pièges des propositions peuvent doubler le dénominateur : seuls l'énoncé et la bonne réponse comptent.
        const asked = [...q.prompt.matchAll(/\{\d+\/(\d+)\}/g)].map((m) => Number(m[1]));
        if (q.answer.kind === 'fraction') asked.push(q.answer.value.d);
        expect(Math.max(0, ...asked), q.prompt).toBeLessThanOrEqual(20);
      }
    }
  });

  it('fraction d’une quantité : fractions unitaires seulement', () => {
    for (const q of all('mcm1-fraction-quantite')) {
      for (const m of q.prompt.matchAll(/\{(\d+)\/\d+\}/g)) expect(m[1]).toBe('1');
    }
  });

  it.each(['mcm1-comparer-entiers', 'mcm1-comparer-fractions'])(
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
      const q = generate('mcm1-comparer-fractions', 5, seed);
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

  it('le CM2 garde ses notions à 3 niveaux et le même ordre que le CM1', () => {
    for (const id of IDS) expect(skillLevels(skill(CM2, id.replace('cm1', 'cm2')))).toBe(3);
    expect(
      CM1.find((c) => c.id === 'mcm1-nombres')!
        .skills.slice(0, 5)
        .map((s) => s.id),
    ).toEqual(IDS.slice(0, 5));
    expect(
      CM1.find((c) => c.id === 'mcm1-fractions')!
        .skills.slice(0, 5)
        .map((s) => s.id),
    ).toEqual(IDS.slice(5));
  });
});
