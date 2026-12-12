import { describe, expect, it } from 'vitest';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import type { Level } from '../../types.ts';
import { ST_CHAPTERS } from './index.ts';

const chapitre = ST_CHAPTERS.find((c) => c.id === 'pcm1-mouvement-energie')!;
const notion = chapitre.skills.find((s) => s.id === 'pcm1-mouvement')!;
const questions = (level: Level) => Array.from({ length: 300 }, (_, i) => notion.generate(createRng(i + 1), level));

/** « de 9 h 05 à 9 h 17 » → 12 (même heure au départ et à l'arrivée). */
const ecartHoraire = (texte: string) => {
  const [debut, fin] = [...texte.matchAll(/(\d+) h (\d\d)/g)];
  expect(fin![1], texte).toBe(debut![1]);
  expect(Number(fin![2]), texte).toBeLessThan(60);
  return Number(fin![2]) - Number(debut![2]);
};
const ecartTraits = (texte: string) => {
  const [debut, fin] = [...texte.matchAll(/trait (\d+) cm/g)].map((m) => Number(m[1]));
  return fin! - debut!;
};

describe('sciences CM1 : lot rp-st-cm1-02 (repasse)', () => {
  it('chaque notion du chapitre a un sens conforme et ne déclenche pas le détecteur', () => {
    for (const skill of chapitre.skills) {
      expect(skill.sens?.length, skill.id).toBeGreaterThan(0);
      expect(sensIssues(skill), skill.id).toEqual([]);
      const report = analyzeSkill(skill, chapitre);
      expect({ counts: report.counts, words: report.words }, skill.id).toEqual({ counts: {}, words: [] });
    }
  });
});

describe('sciences CM1 : mesurer un déplacement', () => {
  it('a un sens conforme et ne déclenche pas le détecteur', () => {
    expect(notion.sens?.length).toBeGreaterThan(0);
    expect(sensIssues(notion)).toEqual([]);
    const report = analyzeSkill(notion, chapitre);
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
  });

  it('cite le programme 2026 et laisse au CM2 les formes de mouvement et les conversions', () => {
    expect(notion.lesson.sources).toEqual(['cycle3-st-2026']);
    const textes: string[] = [notion.title, ...notion.lesson.memo];
    for (const level of [1, 2, 3, 4, 5] as const) {
      for (const q of questions(level)) textes.push(JSON.stringify(q));
    }
    expect(textes.join(' ')).not.toMatch(/rectiligne|circulaire|[Cc]onverti|par rapport|\d (?:km|mm|m)\b/);
  });

  it('les distances, durées et instants calculés sont justes', () => {
    let calculs = 0;
    for (const level of [3, 4, 5] as const) {
      for (const q of questions(level)) {
        if (q.answer.kind === 'match') {
          const { left, right, pairs } = q.answer;
          left.forEach((l, i) => expect(right[pairs[i]!], l).toBe(`${ecartHoraire(l)} min`));
          expect(new Set(right).size).toBe(5);
          calculs++;
          continue;
        }
        if (q.answer.kind !== 'number') continue;
        const distance = q.answer.unit === 'cm';
        let attendu: number;
        if (q.figure?.kind === 'document') {
          const [rouge, bleue] = [0, 1].map((i) => {
            const ligne = q.figure!.kind === 'document' ? q.figure.lines[2 * i + (distance ? 0 : 1)]! : '';
            return distance ? ecartTraits(ligne) : ecartHoraire(ligne);
          });
          attendu = Math.abs(rouge! - bleue!);
        } else if (q.prompt.includes('revient')) {
          const [a, loin, fin] = [...q.prompt.matchAll(/trait (\d+) cm/g)].map((m) => Number(m[1]));
          expect(fin).toBeLessThan(loin!);
          attendu = loin! - a! + (loin! - fin!);
        } else if (q.prompt.includes('au départ')) {
          const duree = Number(/pendant (\d+) minutes/.exec(q.prompt)![1]);
          attendu = Number(/\d+ h (\d\d)/.exec(q.prompt)![1]) - duree;
        } else attendu = distance ? ecartTraits(q.prompt) : ecartHoraire(q.prompt);
        expect(attendu).toBeGreaterThan(0);
        expect(q.answer.value, q.prompt).toEqual({ n: attendu, d: 1 });
        calculs++;
      }
    }
    expect(calculs).toBeGreaterThan(800);
  });
});
