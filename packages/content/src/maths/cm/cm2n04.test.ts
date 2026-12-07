import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { auditSkill } from '../../couverture.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { fmt, toNumber } from '../../rational.ts';
import { sensIssues } from '../../sens.ts';
import { skillLevels, skillVersion, type Level, type Question } from '../../types.ts';
import { validateVariants } from '../../validate.ts';

/** Lot ma-cm2-n04 : « Égalités, suites et programmes » et « Longueurs, masses, contenances » du CM2 à 5 niveaux. */
const IDS = [
  'egalite-trous',
  'programme-calcul',
  'suites',
  'motifs',
  'conversions-longueur',
  'conversions-masse',
  'conversions-contenance',
  'unite-adaptee',
].map((x) => `mcm2-${x}`);
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const SEEDS = Array.from({ length: 300 }, (_, i) => i);
const all = (id: string): Question[] => LEVELS.flatMap((l) => SEEDS.map((seed) => generate(id, l, seed)));
const valeur = (s: string) => Number(s.replace(/\s/g, '').replace(',', '.'));
const nombres = (texte: string) =>
  Array.from(texte.replace(/(\d)\s(?=\d{3})/g, '$1').matchAll(/\d+(?:,\d+)?/g), (m) => valeur(m[0]));
const reponse = (q: Question) =>
  q.answer.kind === 'number'
    ? toNumber(q.answer.value)
    : q.answer.kind === 'choice'
      ? valeur(q.answer.options[q.answer.correct]!.replace(/[^\d,\s]/g, ''))
      : Number.NaN;

describe('lot ma-cm2-n04', () => {
  it.each(IDS)('%s : 5 niveaux, sourcée, détecteur muet, sens écrit', (id) => {
    const s = getSkill(id)!;
    expect(skillLevels(s)).toBe(5);
    expect(skillVersion(s)).toBe(2);
    expect(s.lesson.sources).toEqual(['maths-cycle3-2025']);
    expect(auditSkill({ skill: s, chapter: { subject: 'maths' } })).toEqual([]);
    const report = analyzeSkill(s, { id: 'c', subject: 'maths', grade: 'cm2' });
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
    expect(sensIssues(s)).toEqual([]);
    expect(s.sens?.length).toBeGreaterThan(0);
  });

  it.each(IDS)('%s : 300 graines valides, niveaux distincts, pièges, correction en 3 ou 4 bulles', (id) => {
    const questions = all(id);
    expect(validateVariants(questions)).toEqual([]);
    expect(questions.some((q) => q.traps.length >= 2)).toBe(true);
    expect(
      new Set(
        LEVELS.map((l) =>
          questions
            .filter((q) => q.level === l)
            .map((q) => q.prompt)
            .join('|'),
        ),
      ).size,
    ).toBe(5);
    for (const q of questions) {
      expect(q.steps.length, q.prompt).toBeGreaterThanOrEqual(3);
      expect(q.steps.length, q.prompt).toBeLessThanOrEqual(4);
      const a = q.answer;
      if (a.kind === 'number') {
        expect(toNumber(a.value), q.prompt).toBeGreaterThan(0);
        expect(1000 % a.value.d, q.prompt).toBe(0);
      }
      if (a.kind === 'choice') expect(a.options.length, q.prompt).toBe(q.level === 1 ? 3 : 4);
      const gras = /\*\*([^*]+)\*\*/.exec(q.steps.at(-1)!)![1]!.replace(/\s/g, '');
      const attendu =
        a.kind === 'choice'
          ? a.options[a.correct]!
          : a.kind === 'number'
            ? fmt(a.value)
            : a.kind === 'text'
              ? a.accepted[0]!
              : '';
      expect(gras, q.prompt).toContain(attendu.replace(/\s/g, ''));
    }
  });

  const verifier = (id: string, levels: readonly Level[], calcul: (n: number[], prompt: string) => number) => {
    for (const q of all(`mcm2-${id}`)) {
      if (!levels.includes(q.level)) continue;
      expect(reponse(q), q.prompt).toBeCloseTo(calcul(nombres(q.prompt), q.prompt), 8);
    }
  };

  it('égalités et programmes : réponses recalculées depuis l’énoncé', () => {
    verifier('egalite-trous', [1], (n) => n[1]! / n[0]!);
    verifier('egalite-trous', [2], (n) => n[1]! + n[2]! - n[0]!);
    verifier('egalite-trous', [3], (n, p) => (/: \d+ −/.test(p) ? n[0]! - n[1]! * n[2]! : n[2]! - n[0]! * n[1]!));
    verifier('egalite-trous', [4], (n, p) => (p.includes('×') ? (n[1]! + n[2]!) / n[0]! : n[1]! - n[0]!));
    verifier('egalite-trous', [5], (n) => {
      const [fois, plus, total] = n.slice(-3) as [number, number, number];
      return (total - plus) / fois;
    });
    verifier('programme-calcul', [1], (n) => n[0]! * n[1]! + n[2]!);
    verifier('programme-calcul', [2], (n) => (n[0]! + n[1]!) * n[2]! - n[3]!);
    verifier('programme-calcul', [3], (n) => n[0]! * n[1]! + n[2]!);
    verifier('programme-calcul', [4], (n) => (n[2]! - n[1]!) / n[0]!);
  });

  it('programme à ranger : l’ordre attendu est le seul qui donne le résultat', () => {
    const permutations = [
      [0, 1, 2],
      [0, 2, 1],
      [1, 0, 2],
      [1, 2, 0],
      [2, 0, 1],
      [2, 1, 0],
    ];
    for (const seed of SEEDS) {
      const q = generate('mcm2-programme-calcul', 5, seed);
      if (q.answer.kind !== 'order') throw new Error('ordre attendu');
      const { items, correct } = q.answer;
      const [depart, but] = nombres(q.prompt) as [number, number];
      const applique = (ordre: readonly number[]) =>
        ordre.reduce((v, i) => {
          const [k] = nombres(items[i]!) as [number];
          return items[i]!.startsWith('ajouter') ? v + k : items[i]!.startsWith('enlever') ? v - k : v * k;
        }, depart);
      expect(permutations.filter((o) => applique(o) === but)).toEqual([[...correct]]);
      // Aucun ordre essayé ne passe sous zéro : les nombres négatifs ne sont pas au programme du CM2.
      const enleve = nombres(items.find((i) => i.startsWith('enlever'))!)[0]!;
      expect(depart, q.prompt).toBeGreaterThan(enleve);
    }
  });

  it('suites et motifs : réponses recalculées depuis l’énoncé', () => {
    verifier('suites', [2], (n) => (n[3]! * n[1]!) / n[0]!);
    verifier('suites', [3], (n) => 2 * n[4]! - n[3]!);
    verifier('suites', [4], (n) => {
      const [a, b, c, d] = n as [number, number, number, number];
      const k = (c - b) / (b - a);
      return d * k + (b - a * k);
    });
    verifier('suites', [5], (n) => {
      const [a, b] = n as [number, number];
      const rang = n[4]!;
      return a + (rang - 1) * (b - a);
    });
    // Étapes 1 à 3 : n = [1, c1, 2, c2, 3, c3, rang ou total]
    verifier('motifs', [2, 3, 4], (n) => n[1]! + (n[6]! - 1) * (n[3]! - n[1]!));
    verifier('motifs', [5], (n) => (n[6]! - n[1]!) / (n[3]! - n[1]!) + 1);
  });

  it('conversions : la réponse respecte les relations entre unités', () => {
    const e: Record<string, number> = {
      mm: -3,
      cm: -2,
      dm: -1,
      m: 0,
      km: 3,
      mg: -3,
      g: 0,
      kg: 3,
      t: 6,
      mL: -3,
      cL: -2,
      dL: -1,
      L: 0,
      hL: 2,
    };
    for (const id of ['mcm2-conversions-longueur', 'mcm2-conversions-masse', 'mcm2-conversions-contenance']) {
      for (const q of all(id)) {
        if (q.level === 5) continue;
        const [, gauche, vers] = /: (.+) = … (\S+)$/.exec(q.prompt)!;
        const attendu = [...gauche!.replace(/(\d)\s(?=\d{3})/g, '$1').matchAll(/([\d,]+) ([a-zA-Z]+)/g)].reduce(
          (s, m) => s + valeur(m[1]!) * 10 ** (e[m[2]!]! - e[vers!]!),
          0,
        );
        expect(reponse(q), q.prompt).toBeCloseTo(attendu, 8);
      }
    }
  });

  it('problèmes de conversion (niveau 5) : réponses recalculées', () => {
    verifier('conversions-longueur', [5], (n, p) =>
      p.includes('tours')
        ? (n[0]! * n[1]!) / 1000
        : p.includes('ruban')
          ? n[0]! * 100 - n[1]! * n[2]!
          : n[0]! + n[1]! / 1000,
    );
    verifier('conversions-masse', [5], (n, p) =>
      p.includes('carton')
        ? (n[0]! * n[1]!) / 1000
        : p.includes('camion')
          ? n[0]! * 1000 - n[1]!
          : (n[0]! * 1000) / n[1]!,
    );
    verifier('conversions-contenance', [5], (n, p) =>
      p.includes('verres')
        ? (n[0]! * n[1]!) / 100
        : p.includes('bidon')
          ? (n[0]! * 100) / n[1]!
          : n[0]! * 100 - n[1]! * n[2]!,
    );
  });
});
