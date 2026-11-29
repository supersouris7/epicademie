import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { NOTIONS, SKILLS, SOURCE } from './republique-repensee.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];

const questions = (id: string, level: Level, count = 150): Question[] => {
  const s = SKILLS.find((x) => x.id === id)!;
  return Array.from({ length: count }, (_, seed) => ({
    traps: [],
    targetSeconds: 30,
    ...s.generate(createRng(seed), level),
    skillId: id,
    level,
    seed,
  }));
};

const written = (n: (typeof NOTIONS)[number]) => [...n.libres, ...n.docs.flatMap((d) => d.qs)];
const preuves = (n: (typeof NOTIONS)[number]) => [...n.faits, ...written(n)];

describe('histoire 3e — Une République repensée', () => {
  it('propose les trois notions du référentiel, en 5 niveaux, avec un sens', () => {
    expect(SKILLS.map((s) => s.id)).toEqual(['h3-refonder-republique', 'h3-ve-republique', 'h3-femmes-hommes']);
    for (const s of SKILLS) {
      expect([s.levels, s.version, s.sens?.length], s.id).toEqual([5, 1, 1]);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('cite pour chaque fait une source du registre, déclarée par la notion, et une citation', () => {
    NOTIONS.forEach((n, i) => {
      expect(SKILLS[i]!.lesson.sources, n.id).toContain(SOURCE);
      for (const p of preuves(n)) {
        expect(getSource(p.source!), p.source).toBeDefined();
        expect(SKILLS[i]!.lesson.sources, n.id).toContain(p.source);
        expect(p.quote.trim().length, n.id).toBeGreaterThan(10);
      }
    });
  });

  it('prévoit des erreurs typiques expliquées et assez de matière', () => {
    for (const n of NOTIONS) {
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(8);
      expect([n.paires3.length, n.paires5.length], n.id).toEqual([3, 5]);
      expect(n.libres.length, n.id).toBeGreaterThanOrEqual(5);
      expect(n.docs.flatMap((d) => d.qs).length, n.id).toBeGreaterThanOrEqual(6);
      for (const f of n.faits) expect(f.wrong.length, n.id).toBeGreaterThanOrEqual(3);
      for (const l of written(n)) expect(l.traps.length, n.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('produit des questions valides et différentes à chaque niveau', () => {
    for (const s of SKILLS) {
      const prompts = LEVELS.map((level) => {
        const qs = questions(s.id, level);
        expect(validateVariants(qs), `${s.id} niveau ${level}`).toEqual([]);
        for (const q of qs) expect(q.steps.at(-1), `${s.id} N${level}`).toContain('**');
        return [...new Set(qs.map((q) => q.prompt))].sort().join('|');
      });
      expect(new Set(prompts).size, s.id).toBe(5);
    }
  });

  it('accepte les réponses écrites justes et refuse leurs pièges', () => {
    for (const [i, n] of NOTIONS.entries()) {
      const all = [...questions(SKILLS[i]!.id, 4, 300), ...questions(SKILLS[i]!.id, 5, 300)];
      for (const l of written(n)) {
        const question = all.find((q) => q.prompt === l.q || q.prompt === `Lis le texte. ${l.q}`)!;
        expect(question, l.q).toBeDefined();
        for (const text of l.accepted) expect(check(question, { kind: 'text', text }).correct, text).toBe(true);
        for (const trap of l.traps) {
          expect(check(question, { kind: 'text', text: trap.text }).correct, trap.text).toBe(false);
        }
      }
    }
  });

  it('ne donne la réponse ni dans la consigne, ni dans l’indice, ni dans le texte à lire', () => {
    const has = (shown: string, answer: string) =>
      new RegExp(`(?<!\\p{L})${answer.toLowerCase().replace(/[.()]/g, '\\$&')}(?!\\p{L})`, 'u').test(
        shown.toLowerCase(),
      );
    for (const n of NOTIONS) {
      const cases = [
        ...n.faits.map((f) => ({ shown: `${f.gap[0]} ${f.gap[1]} ${f.indice}`, accepted: f.gap[2] })),
        ...n.libres.map((l) => ({ shown: `${l.q} ${l.indice}`, accepted: l.accepted })),
        ...n.docs.flatMap((d) =>
          d.qs.map((q) => ({ shown: [d.title, ...d.lines, q.q, q.indice].join(' '), accepted: q.accepted })),
        ),
      ];
      for (const c of cases) {
        // Les chiffres isolés (« 4 », « V ») sont des écritures courtes d'un numéro, pas des mots à repérer.
        for (const answer of c.accepted.filter((a) => a.length > 2)) {
          expect(has(c.shown, answer), `${n.id} : ${answer} dans « ${c.shown} »`).toBe(false);
        }
      }
    }
  });

  it('date l’ordre des repères comme les faits', () => {
    // La frise de chaque notion est rangée : les années des paires du niveau 4 croissent.
    for (const n of NOTIONS) {
      const years = n.paires5.map(([date]) => Number(/\d{4}/.exec(date)![0]));
      expect(
        [...years].sort((a, b) => a - b),
        n.id,
      ).toEqual(years);
    }
  });

  it('ne déclenche aucun signalement du détecteur de lisibilité', () => {
    for (const s of SKILLS) {
      const report = analyzeSkill(s, { id: 'h3-republique-repensee', subject: 'histoire', grade: '3e' });
      expect({ id: s.id, counts: report.counts, words: report.words }).toEqual({ id: s.id, counts: {}, words: [] });
    }
  });

  it('définit au glossaire chaque terme en gras des mémos', () => {
    for (const n of NOTIONS) {
      for (const term of n.memo.flatMap(boldTerms)) {
        expect(isDefined(term, SUBJECT_GLOSSARIES.histoire!), term).toBe(true);
      }
    }
  });
});
