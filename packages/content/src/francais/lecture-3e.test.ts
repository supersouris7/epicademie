import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level } from '../types.ts';
import { COMPREHENSION, FAITS_3E, INTERPRETATION, LANGUE, PROCEDES } from './lecture-3e.donnees.ts';
import { F3_LECTURE, NOTIONS_LECTURE_3E } from './lecture-3e.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 150 }, (_, seed) => generate(id, level, seed));
const sansAccents = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const BANQUES = [COMPREHENSION, INTERPRETATION, PROCEDES, LANGUE];

describe('francais 3e — lire et comprendre (type brevet)', () => {
  it('les quatre notions, à 5 niveaux', () => {
    expect(F3_LECTURE.map((s) => s.id)).toEqual([
      'f3-questions-comprehension',
      'f3-interpretation',
      'f3-procedes-ecriture',
      'f3-langue-sens',
    ]);
    for (const s of F3_LECTURE) expect(s.levels).toBe(5);
  });

  it('sources du registre, faits cités, sens et termes en gras définis', () => {
    for (const s of F3_LECTURE) {
      expect(s.lesson.sources, s.id).toContain('francais-cycle4-2026');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      expect(sensIssues(s), s.id).toEqual([]);
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
    const ids = Object.values(FAITS_3E).map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const f of Object.values(FAITS_3E)) expect(getSource(f.source), f.source).toBeDefined();
    expect(NOTIONS_LECTURE_3E).toHaveLength(4);
  });

  it.each(F3_LECTURE.map((s) => [s.id, s] as const))(
    '%s : questions valides, variées, avec pièges, sans signalement de lisibilité',
    (id, s) => {
      for (const level of LEVELS) {
        const qs = tirages(id, level);
        expect(validateVariants(qs), `${id} N${level}`).toEqual([]);
        expect(
          new Set(qs.map((q) => JSON.stringify([q.prompt, q.figure, q.answer]))).size,
          `${id} N${level}`,
        ).toBeGreaterThanOrEqual(6);
        if (level < 5)
          expect(
            qs.every((q) => q.traps.length >= 2),
            `${id} N${level}`,
          ).toBe(true);
        for (const q of qs) expect(check(q, bonne(q)).correct, `${id} N${level}`).toBe(true);
      }
      const report = analyzeSkill(s, { id: 'f3-lecture', subject: 'francais', grade: '3e' });
      expect(report.counts).toEqual({});
    },
  );
});

function bonne(q: ReturnType<typeof generate>): Parameters<typeof check>[1] {
  const a = q.answer;
  if (a.kind === 'choice') return { kind: 'choice', index: a.correct };
  if (a.kind === 'text') return { kind: 'text', text: a.accepted[0] ?? '' };
  if (a.kind !== 'cloze') throw new Error(`forme inattendue : ${a.kind}`);
  return {
    kind: 'cloze',
    answers: a.blanks.map((b) => (b.mode === 'list' ? (b.options[b.correct] ?? '') : (b.accepted[0] ?? ''))),
  };
}

describe('banques : lire et comprendre (3e)', () => {
  it('les mots à relever figurent dans le texte', () => {
    // Niveau 3 des procédés : on écrit le nom du procédé, absent du texte.
    for (const banque of [COMPREHENSION, INTERPRETATION, LANGUE]) {
      for (const s of [...banque.n3, ...banque.n4]) {
        const texte = sansAccents(s.lignes.join(' '));
        expect(
          s.accepted.some((a) => texte.includes(sansAccents(a))),
          `${s.titre} : ${s.accepted[0] ?? ''}`,
        ).toBe(true);
      }
    }
  });

  it('au niveau 5, chaque liste a quatre propositions distinctes', () => {
    for (const s of BANQUES.flatMap((b) => b.n5))
      for (const l of s.listes) expect(new Set([l.bon, ...l.faux]).size, `${s.titre} ${l.etiquette}`).toBe(4);
  });

  it('au niveau 5, chaque réponse relevée se lit dans le texte (hors noms de procédés et nombres)', () => {
    for (const s of [...COMPREHENSION.n5, ...INTERPRETATION.n5, ...LANGUE.n5]) {
      const texte = sansAccents(s.lignes.join(' '));
      for (const e of s.ecrits)
        expect(
          e.accepted.some((a) => texte.includes(sansAccents(a))),
          `${s.titre} : ${e.accepted[0] ?? ''}`,
        ).toBe(true);
    }
  });
});
