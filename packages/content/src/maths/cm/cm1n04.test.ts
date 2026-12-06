import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { auditSkill } from '../../couverture.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { fmt, toNumber } from '../../rational.ts';
import { sensIssues } from '../../sens.ts';
import { skillLevels, skillVersion, type Level, type Question } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { CM1, CM2 } from './index.ts';

/** Lot ma-cm1-n04 : « Égalités, suites et programmes » et « Longueurs, masses, contenances » du CM1 à 5 niveaux. */
const ALGEBRE = ['egalite-trous', 'programme-calcul', 'suites', 'motifs'];
const MESURES = ['conversions-longueur', 'conversions-masse', 'conversions-contenance', 'unite-adaptee'];
const IDS = [...ALGEBRE, ...MESURES].map((x) => `mcm1-${x}`);
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const SEEDS = Array.from({ length: 300 }, (_, i) => i);
const all = (id: string): Question[] => LEVELS.flatMap((l) => SEEDS.map((seed) => generate(id, l, seed)));
const skill = (list: typeof CM1, id: string) => list.flatMap((c) => c.skills).find((s) => s.id === id)!;
const valeur = (s: string) => Number(s.replace(/\s/g, '').replace(',', '.'));
const nombres = (texte: string) =>
  Array.from(texte.replace(/(\d)\s(?=\d{3})/g, '$1').matchAll(/\d+(?:,\d+)?/g), (m) => valeur(m[0]));

describe('lot ma-cm1-n04', () => {
  it.each(IDS)('%s : 5 niveaux, sourcée, glossaire complet', (id) => {
    const s = skill(CM1, id);
    expect(skillLevels(s)).toBe(5);
    expect(skillVersion(s)).toBe(2);
    expect(s.lesson.sources).toEqual(['maths-cycle3-2025']);
    expect(auditSkill({ skill: s, chapter: { subject: 'maths' } })).toEqual([]);
  });

  it.each(IDS)('%s : 300 graines valides, niveaux distincts, au moins deux pièges expliqués', (id) => {
    const questions = all(id);
    expect(validateVariants(questions)).toEqual([]);
    expect(questions.some((q) => q.traps.length >= 2)).toBe(true);
    const parNiveau = LEVELS.map((l) =>
      questions
        .filter((q) => q.level === l)
        .map((q) => q.prompt)
        .join('|'),
    );
    expect(new Set(parNiveau).size).toBe(5);
  });

  it.each(IDS)('%s : la solution clôt la correction en 3 ou 4 bulles, nombres ≤ 999 999, centièmes au plus', (id) => {
    for (const q of all(id)) {
      expect(q.steps.at(-1), q.prompt).toMatch(/\*\*[^*]+\*\*/);
      expect(q.steps.length, q.prompt).toBeGreaterThanOrEqual(3);
      expect(q.steps.length, q.prompt).toBeLessThanOrEqual(4);
      expect(q.prompt, q.prompt).not.toMatch(/\d,\d{3}/);
      if (q.answer.kind === 'number') {
        const v = toNumber(q.answer.value);
        expect(v).toBeGreaterThan(0);
        expect(v).toBeLessThanOrEqual(999_999);
        expect(100 % q.answer.value.d, q.prompt).toBe(0);
      }
      if (q.answer.kind === 'choice') {
        expect(q.answer.options.length, q.prompt).toBe(q.level === 1 ? 3 : 4);
      }
    }
  });

  it('le CM2 garde ses notions à 3 niveaux ; les chapitres gardent leur ordre', () => {
    for (const id of IDS) expect(skillLevels(skill(CM2, id.replace('cm1', 'cm2')))).toBe(3);
    for (const [chapter, ids] of [
      ['mcm1-algebre', ALGEBRE],
      ['mcm1-mesures', MESURES],
    ] as const) {
      expect(
        CM1.find((c) => c.id === chapter)!
          .skills.slice(0, 4)
          .map((s) => s.id),
      ).toEqual(ids.map((x) => `mcm1-${x}`));
    }
  });
});

describe('repasse du lot ma-cm1-n04', () => {
  it.each(IDS)('%s : le détecteur ne signale plus rien, le sens est écrit', (id) => {
    const s = getSkill(id)!;
    const report = analyzeSkill(s, { id: 'c', subject: 'maths', grade: 'cm1' });
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
    expect(s.sens?.length).toBeGreaterThan(0);
    expect(sensIssues(s)).toEqual([]);
  });

  it.each(IDS)('%s : la dernière bulle donne la réponse attendue en gras', (id) => {
    for (const q of all(id)) {
      const gras = /\*\*([^*]+)\*\*/.exec(q.steps.at(-1)!)![1]!.replace(/\s/g, '');
      const a = q.answer;
      const attendu =
        a.kind === 'choice'
          ? [a.options[a.correct]!]
          : a.kind === 'number'
            ? [fmt(a.value)]
            : a.kind === 'text'
              ? [a.accepted[0]!]
              : [];
      for (const x of attendu) expect(gras, q.prompt).toContain(x.replace(/\s/g, ''));
    }
  });

  it('calculs : réponses recalculées depuis l’énoncé', () => {
    const verifier = (id: string, levels: readonly Level[], calcul: (n: number[], prompt: string) => number | null) => {
      let controles = 0;
      for (const q of all(id)) {
        if (!levels.includes(q.level)) continue;
        const a = q.answer;
        if (a.kind !== 'number' && a.kind !== 'choice') continue;
        const attendu = calcul(nombres(q.prompt), q.prompt);
        if (attendu === null) continue;
        const reponse = a.kind === 'number' ? toNumber(a.value) : valeur(a.options[a.correct]!);
        expect(reponse, q.prompt).toBeCloseTo(attendu, 8);
        controles++;
      }
      expect(controles, id).toBeGreaterThan(0);
    };
    // Égalités à trous
    verifier('mcm1-egalite-trous', [1], (n) => n[1]! - n[0]!);
    verifier('mcm1-egalite-trous', [3], (n, p) =>
      /^Complète : \d+ −/.test(p) ? n[0]! - n[1]! * n[2]! : n[2]! - n[0]! * n[1]!,
    );
    // Programme de calcul
    verifier('mcm1-programme-calcul', [1], (n) => n[0]! * n[1]! + n[2]!);
    verifier('mcm1-programme-calcul', [2], (n) => (n[0]! + n[1]!) * n[2]!);
    verifier('mcm1-programme-calcul', [3], (n) => (n[0]! + n[1]!) * n[2]! - n[3]!);
    // Suites de nombres : écart constant ou doublement (niveau 3)
    verifier('mcm1-suites', [3], (n) => (n[1] === 2 * (n[0] ?? 0) ? 2 * n[4]! : n[4]! + n[1]! - n[0]!));
    // Suites de motifs : étapes 1 à 3 dans l’énoncé
    verifier('mcm1-motifs', [3], (n) => n[1]! + 5 * (n[3]! - n[1]!));
    verifier('mcm1-motifs', [5], (n) => 5 * n[1]! + 10 * (n[3]! - n[1]!));
  });

  it('conversions : la réponse respecte la relation entre unités', () => {
    const exposants: Record<string, number> = {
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
    let controles = 0;
    for (const id of ['mcm1-conversions-longueur', 'mcm1-conversions-masse', 'mcm1-conversions-contenance']) {
      for (const q of all(id)) {
        if (q.level < 2 || q.level > 4 || q.answer.kind === 'choice') {
          if (q.level === 2 && q.answer.kind === 'choice') {
            const [, x, de, vers] = /(\d+) (\S+) = … (\S+)/.exec(q.prompt)!;
            const attendu = Number(x) * 10 ** (exposants[de!]! - exposants[vers!]!);
            expect(valeur(q.answer.options[q.answer.correct]!.split(' ')[0]!), q.prompt).toBe(attendu);
            controles++;
          }
          continue;
        }
        if (q.answer.kind !== 'number') continue;
        const [, x, de, vers] = /: ([\d  ,]+) (\S+) = … (\S+)/.exec(q.prompt)!;
        const attendu = valeur(x!) * 10 ** (exposants[de!]! - exposants[vers!]!);
        expect(toNumber(q.answer.value), q.prompt).toBeCloseTo(attendu, 8);
        expect(q.answer.unit, q.prompt).toBe(vers);
        controles++;
      }
    }
    expect(controles).toBeGreaterThan(500);
  });

  it('unité adaptée : le niveau 3 accepte le symbole et le nom de l’unité', () => {
    const accepts = all('mcm1-unite-adaptee')
      .filter((q) => q.level === 3)
      .map((q) => (q.answer.kind === 'text' ? q.answer.accepted : []));
    expect(accepts.every((a) => a.length >= 3)).toBe(true);
  });
});
