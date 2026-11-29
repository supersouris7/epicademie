import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../../glossaires.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import type { Level, Question } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { FAITS_NUTRITION_6E } from './donnees-6e-nutrition.ts';
import { ST_CHAPTERS } from './index.ts';

const chapitre = ST_CHAPTERS.find((c) => c.id === 'v6-nutrition');
const notions = chapitre?.skills ?? [];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];

const tirages = (id: string, level: Level, n = 300): Question[] => {
  const s = notions.find((x) => x.id === id);
  if (!s) throw new Error(id);
  return Array.from({ length: n }, (_, seed) => ({
    traps: [],
    targetSeconds: 30,
    ...s.generate(createRng(seed), level),
    skillId: s.id,
    level,
    seed,
  }));
};

const doc = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines.join(' ') : '');
const nombres = (texte: string, motif: RegExp) => [...texte.matchAll(motif)].map((m) => Number(m[1]));

/** Résultat attendu, recalculé depuis les seules lignes du document. */
function recalcul(q: Question): number {
  const d = doc(q);
  if (q.skillId === 'v6-besoins-vegetaux') {
    const depart = nombres(d, /masse de (\d+) g/g)[0] ?? 0;
    const [a = 0, b = 0] = nombres(d, /trois semaines : (\d+) g/g);
    return q.prompt.includes('de plus que la plante B') ? a - b : a - depart;
  }
  if (q.skillId === 'v6-origine-matiere') {
    const [debut = 0, fin = 0] = nombres(d, /pèse (\d+) g/g);
    return fin - debut;
  }
  if (q.skillId === 'v6-transformation-aliments') {
    const depart = nombres(d, /pâtes de (\d+) mL/g)[0] ?? 0;
    const [froid = 0, chaud = 0] = nombres(d, /: (\d+) mL\./g);
    return q.prompt.includes('entre la pâte 2 et la pâte 1') ? chaud - froid : chaud - depart;
  }
  if (q.answer.kind === 'number' && q.answer.unit === '°C') {
    const temperatures = nombres(d, /: \+ (\d+) °C\./g);
    const limite = nombres(d, /soit \+ (\d+) °C/g)[0] ?? 0;
    return Math.max(...temperatures) - limite;
  }
  const [a = 0, b = 0] = nombres(d, /: (\d+) colonies/g);
  return b - a;
}

describe('sciences 6e : « Nutrition »', () => {
  it('porte les quatre notions, en SVT 6e, à 5 niveaux', () => {
    expect(chapitre?.grade).toBe('6e');
    expect(chapitre?.domain).toBe('svt');
    expect(notions.map((s) => s.id)).toEqual([
      'v6-besoins-vegetaux',
      'v6-origine-matiere',
      'v6-transformation-aliments',
      'v6-micro-organismes',
    ]);
    for (const s of notions) expect(s.levels, s.id).toBe(5);
  });

  it('chaque source citée existe et porte un fait ; sens et mots en gras conformes', () => {
    expect(new Set(FAITS_NUTRITION_6E.map((f) => f.id)).size).toBe(FAITS_NUTRITION_6E.length);
    for (const s of notions) {
      for (const id of s.lesson.sources ?? []) {
        expect(getSource(id), id).toBeDefined();
        expect(
          FAITS_NUTRITION_6E.some((f) => f.source === id),
          `${s.id} ${id}`,
        ).toBe(true);
      }
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
      for (const t of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(t, SUBJECT_GLOSSARIES.sciences ?? []), t).toBe(true);
    }
  });

  it('questions valides, progressives, variées, avec étapes conclues et au moins deux pièges', () => {
    for (const s of notions) {
      const prompts = LEVELS.map((level) => {
        const qs = tirages(s.id, level);
        expect(validateVariants(qs), `${s.id} ${level}`).toEqual([]);
        for (const q of qs) expect(q.steps.at(-1), q.prompt).toContain('**');
        return qs.map((q) => q.prompt).join('|');
      });
      expect(new Set(prompts).size, s.id).toBe(5);
      const pieges = new Set(LEVELS.flatMap((l) => tirages(s.id, l).flatMap((q) => q.traps.map((t) => t.why))));
      expect(pieges.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('le détecteur de lisibilité ne signale rien', () => {
    for (const s of notions) {
      const rapport = analyzeSkill(s, { id: 'v6-nutrition', subject: 'sciences', grade: '6e' });
      expect({ id: s.id, counts: rapport.counts, words: rapport.words }).toEqual({ id: s.id, counts: {}, words: [] });
    }
  });

  it('chaque résultat numérique se recalcule depuis le document', () => {
    for (const s of notions) {
      let vus = 0;
      for (const q of tirages(s.id, 5)) {
        if (q.answer.kind !== 'number') continue;
        expect(check(q, { kind: 'number', text: String(recalcul(q)) }).correct, `${q.prompt} ${doc(q)}`).toBe(true);
        vus += 1;
      }
      expect(vus, s.id).toBeGreaterThan(0);
    }
  });
});
