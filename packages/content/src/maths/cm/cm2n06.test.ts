import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { auditSkill } from '../../couverture.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { toNumber } from '../../rational.ts';
import { sensIssues } from '../../sens.ts';
import { skillLevels, skillVersion, type Level, type Question } from '../../types.ts';
import { validateVariants } from '../../validate.ts';

/** Lot ma-cm2-n06 : angles, tableaux et diagrammes, hasard, proportionnalité à 5 niveaux. */
const IDS = [
  'angles',
  'mesure-angles',
  'lire-donnees',
  'probleme-donnees',
  'issues',
  'chances',
  'comparer-chances',
  'propor-identifier',
  'propor-fois-plus',
  'propor-additivite',
].map((x) => `mcm2-${x}`);
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const SEEDS = Array.from({ length: 300 }, (_, i) => i);
const all = (id: string): Question[] => LEVELS.flatMap((l) => SEEDS.map((seed) => generate(id, l, seed)));
const du = (id: string, level: Level) => SEEDS.map((seed) => generate(`mcm2-${id}`, level, seed));
describe('lot ma-cm2-n06', () => {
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

  it.each(IDS)('%s : 300 graines valides, niveaux distincts, pièges, 3 bulles', (id) => {
    const questions = all(id);
    expect(validateVariants(questions)).toEqual([]);
    expect(questions.some((q) => q.traps.length >= 2)).toBe(true);
    const prompts = LEVELS.map((l) =>
      questions
        .filter((q) => q.level === l)
        .map((q) => JSON.stringify([q.prompt, q.figure]))
        .join('|'),
    );
    expect(new Set(prompts).size).toBe(5);
    for (const q of questions) {
      expect(q.steps.length, q.prompt).toBeGreaterThanOrEqual(3);
      expect(q.steps.at(-1), q.prompt).toMatch(/\*\*[^*]+\*\*/);
      if (q.answer.kind === 'number') expect(toNumber(q.answer.value), q.prompt).toBeGreaterThan(0);
    }
  });

  const nombres = (t: string) => Array.from(t.matchAll(/\d+/g), (m) => Number(m[0]));
  const valeur = (q: Question) => {
    if (q.answer.kind === 'number') return toNumber(q.answer.value);
    if (q.answer.kind === 'choice') return nombres(q.answer.options[q.answer.correct]!)[0]!;
    throw new Error('nombre attendu');
  };
  const trous = (q: Question) => {
    if (q.answer.kind !== 'cloze') throw new Error('trous attendus');
    return q.answer.blanks.map((b) => (b.mode === 'text' ? Number(b.accepted[0]) : Number.NaN));
  };
  const suite = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const evenement = (t: string) => (x: number) => {
    const grand = /plus grand que (\d+)/.exec(t);
    const petit = /plus petit que (\d+)/.exec(t);
    const moins = /au moins (\d+)/.exec(t);
    const mult = /multiple de (\d+)/.exec(t);
    return (
      (!t.includes('impair') || x % 2 === 1) &&
      (!t.includes('nombre pair') || x % 2 === 0) &&
      (!grand || x > +grand[1]!) &&
      (!petit || x < +petit[1]!) &&
      (!moins || x >= +moins[1]!) &&
      (!mult || x % Number(mult[1]) === 0)
    );
  };
  const entre = (q: Question) => /«\s([^»]+)\s»/.exec(q.prompt)![1]!;

  it('angles et degrés : réponses recalculées', () => {
    for (const q of du('mesure-angles', 3)) {
      const [a, b] = nombres(q.prompt);
      expect(valeur(q), q.prompt).toBe(a! + b!);
      expect(valeur(q), q.prompt).toBeLessThan(180);
    }
    for (const q of du('mesure-angles', 4)) expect(valeur(q), q.prompt).toBe(90 - nombres(q.prompt)[0]!);
    for (const q of du('mesure-angles', 5)) {
      const [n, k] = nombres(q.prompt);
      expect(valeur(q), q.prompt).toBe((90 / n!) * k!);
      expect(valeur(q), q.prompt).toBeLessThan(180);
    }
    for (const q of du('angles', 5)) {
      const [n, a, b] = nombres(q.prompt);
      expect(valeur(q), q.prompt).toBe(n! - a! - b!);
    }
  });

  it('diagramme circulaire : les parts font le disque entier, réponses recalculées', () => {
    const parts: Record<string, number> = { 'la moitié': 2, 'un quart': 4, 'un huitième': 8 };
    for (const [id, level] of [
      ['lire-donnees', 4],
      ['probleme-donnees', 5],
    ] as const) {
      for (const q of du(id, level)) {
        if (q.figure?.kind !== 'document') throw new Error('document attendu');
        const [total, ...lignes] = q.figure.lines;
        const n = nombres(total!)[0]!;
        const part = (l: string) => parts[/: (.+) du disque/.exec(l)![1]!]!;
        expect(lignes.reduce((a, l) => a + 1 / part(l), 0)).toBe(1);
        const visee = n / part(lignes.find((l) => l.includes(`« ${entre(q)} »`))!);
        expect(valeur(q), q.prompt).toBe(level === 4 ? visee : n - visee);
      }
    }
  });

  it('issues : réponses recalculées', () => {
    for (const level of [3, 4, 5] as const) {
      for (const q of du('issues', level)) {
        const bornes = /(?:de|vont de) (\d+) à (\d+)/.exec(q.prompt)!;
        const t = level === 5 ? /avec (.+)\. Combien/.exec(q.prompt)![1]! : entre(q);
        expect(valeur(q), q.prompt).toBe(suite(+bornes[1]!, +bornes[2]!).filter(evenement(t)).length);
      }
    }
  });

  it('a chances sur b : réponses recalculées, écriture unique', () => {
    for (const q of du('chances', 2)) expect(valeur(q), q.prompt).toBe(suite(1, 6).filter(evenement(entre(q))).length);
    for (const q of du('chances', 4)) {
      const [x, y, z] = nombres(q.prompt);
      expect(trous(q), q.prompt).toEqual([y! + z!, x! + y! + z!]);
    }
    for (const q of du('chances', 5)) {
      const b = +/de 1 à (\d+)/.exec(q.prompt)![1]!;
      expect(trous(q), q.prompt).toEqual([suite(1, b).filter(evenement(entre(q))).length, b]);
    }
  });

  it('comparer des chances : le sac choisi a bien la plus grande part', () => {
    for (const q of du('comparer-chances', 5)) {
      const [a, b, c, d] = nombres(q.prompt);
      const attendu = a! * Number(d) === c! * b! ? 'C’est pareil' : a! * d! > c! * b! ? 'Le sac A' : 'Le sac B';
      if (q.answer.kind !== 'choice') throw new Error('choix attendu');
      expect(q.answer.options[q.answer.correct], q.prompt).toBe(attendu);
    }
  });

  it('courbe, niveau 5 : une seule phrase vraie', () => {
    for (const q of du('lire-donnees', 5)) {
      if (q.figure?.kind !== 'chart' || q.answer.kind !== 'choice') throw new Error('courbe et choix attendus');
      const y = new Map(q.figure.points.map((p) => [p.x, p.y]));
      const justes = q.answer.options.filter((o) => {
        const [x, z, d] = nombres(o);
        const variation = y.get(z!)! - y.get(x!)!;
        return variation === (o.includes('monte') ? d! : -d!);
      });
      expect(justes, q.prompt).toEqual([q.answer.options[q.answer.correct]]);
    }
  });

  it('stands : jamais deux fois le même prix', () => {
    for (const q of du('propor-identifier', 5)) {
      if (q.answer.kind !== 'choice') throw new Error('choix attendu');
      expect(new Set(q.answer.options.map((o) => o.replace(/^Stand . : /, ''))).size, q.prompt).toBe(3);
    }
  });

  it('proportionnalité : réponses recalculées', () => {
    for (const level of [1, 2, 4] as const) {
      for (const q of du('propor-additivite', level)) {
        const [a, va, b, , n] = nombres(q.prompt);
        expect(n, q.prompt).toBe(level === 4 ? 2 * a! + b! : a! + b!);
        expect(valeur(q), q.prompt).toBe((va! / a!) * n!);
      }
    }
    for (const q of du('propor-additivite', 3)) {
      const [t, vt, a, , b] = nombres(q.prompt);
      expect(b, q.prompt).toBe(t! - a!);
      expect(valeur(q), q.prompt).toBe((vt! / t!) * b!);
    }
    for (const q of du('propor-additivite', 5)) {
      const [base, v, n] = nombres(q.prompt);
      expect(valeur(q), q.prompt).toBe((v! * n!) / base!);
    }
    for (const q of du('propor-fois-plus', 5)) {
      const [a, p, n, billet] = nombres(q.prompt);
      expect(valeur(q), q.prompt).toBe(billet! - (p! * n!) / a!);
    }
    for (const q of du('propor-identifier', 5)) {
      if (q.answer.kind !== 'choice') throw new Error('choix attendu');
      const justes = q.answer.options.filter((o) => {
        const [a, p, b, v] = nombres(o);
        return a! * Number(v) === b! * p!;
      });
      expect(justes, q.prompt).toEqual([q.answer.options[q.answer.correct]]);
    }
  });
});
