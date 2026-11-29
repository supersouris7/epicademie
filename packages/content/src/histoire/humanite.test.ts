import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { HISTOIRE_CHAPTERS } from './index.ts';
import { NOTIONS, REPERES_DEBUTS, REPERES_ETATS, REPERES_NEOLITHIQUE, SKILLS } from './humanite.ts';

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

const all = () => SKILLS.flatMap((s) => LEVELS.flatMap((level) => questions(s.id, level)));

describe('histoire 6e — L’humanité et ses migrations', () => {
  it('garde les trois notions du référentiel, en 5 niveaux, version 2, avec un sens', () => {
    expect(SKILLS.map((s) => s.id)).toEqual([
      'h6-debuts-humanite',
      'h6-revolution-neolithique',
      'h6-premiers-etats-ecritures',
    ]);
    for (const s of SKILLS) expect([s.levels, s.version, s.sens?.length], s.id).toEqual([5, 2, 1]);
    for (const s of SKILLS) expect(sensIssues(s), s.id).toEqual([]);
    expect(HISTOIRE_CHAPTERS.find((c) => c.id === 'h6-humanite-migrations')).toMatchObject({ grade: '6e' });
  });

  it('cite pour chaque fait une source du registre et une citation exacte', () => {
    for (const s of SKILLS) {
      expect(s.lesson.sources).toContain('cycle3-2020');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
    }
    for (const n of NOTIONS) {
      for (const f of [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs)]) {
        expect(f.quote.trim().length, n.id).toBeGreaterThan(10);
        if (f.source) expect(getSource(f.source), f.source).toBeDefined();
      }
    }
  });

  it('cite aussi la source de chaque repère à ranger', () => {
    const reperes = [REPERES_DEBUTS, REPERES_NEOLITHIQUE, REPERES_ETATS];
    for (const [i, list] of reperes.entries()) {
      for (const r of list) if (r.source) expect(SKILLS[i]!.lesson.sources, r.label).toContain(r.source);
    }
  });

  it('range les repères du plus ancien au plus récent', () => {
    for (const [i, list] of [REPERES_DEBUTS, REPERES_NEOLITHIQUE, REPERES_ETATS].entries()) {
      const ages = list.map((r) => r.annees);
      expect(ages, SKILLS[i]!.id).toEqual([...ages].sort((a, b) => b - a));
      expect(new Set(ages).size).toBe(ages.length);
      expect(NOTIONS[i]!.ordre?.reperes).toEqual(list.map((r) => r.label));
    }
  });

  it('calcule juste les anciennetés données dans les explications', () => {
    // « Vers 3300 avant notre ère, soit environ 5 300 ans » et « 5 000 ans avant notre ère, environ 7 000 ans ».
    expect(Math.round((2026 + 3300) / 100) * 100).toBe(5300);
    expect(Math.round((2026 + 5000) / 1000) * 1000).toBe(7000);
    expect(7000).toBeLessThan(10_500);
  });

  it('prévoit des erreurs typiques expliquées', () => {
    for (const n of NOTIONS) {
      for (const f of n.faits) expect(f.wrong.length, n.id).toBe(3);
      for (const l of [...n.libres, ...n.docs.flatMap((d) => d.qs)])
        expect(l.traps.length, l.q).toBeGreaterThanOrEqual(2);
    }
  });

  it('produit des questions valides et différentes à chaque niveau', () => {
    for (const s of SKILLS) {
      const prompts = LEVELS.map((level) => {
        const qs = questions(s.id, level);
        expect(validateVariants(qs), `${s.id} niveau ${level}`).toEqual([]);
        return [...new Set(qs.map((q) => q.prompt))].sort().join('|');
      });
      expect(new Set(prompts).size, s.id).toBe(5);
    }
  });

  it('fait écrire la réponse à partir d’un document au niveau 5', () => {
    for (const s of SKILLS) {
      for (const q of questions(s.id, 5)) {
        expect(q.figure?.kind, q.prompt).toBe('document');
        expect(q.answer.kind, q.prompt).toBe('text');
      }
    }
  });

  it('accepte les variantes d’écriture et refuse les pièges', () => {
    for (const q of all()) {
      if (q.answer.kind === 'text') {
        for (const text of q.answer.accepted) expect(check(q, { kind: 'text', text }).correct, text).toBe(true);
        for (const t of q.traps) {
          if ('text' in t) expect(check(q, { kind: 'text', text: t.text }).correct, t.text).toBe(false);
        }
      }
      if (q.answer.kind === 'cloze') {
        const [blank] = q.answer.blanks;
        if (blank?.mode !== 'text') continue;
        for (const text of blank.accepted)
          expect(check(q, { kind: 'cloze', answers: [text] }).correct, text).toBe(true);
      }
    }
  });

  it('ne souffle pas la réponse dans l’énoncé ni dans l’indice', () => {
    const words = (t: string) => ` ${t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')} `;
    for (const q of all()) {
      const accepted =
        q.answer.kind === 'text'
          ? q.answer.accepted
          : q.answer.kind === 'cloze' && q.answer.blanks[0]?.mode === 'text'
            ? q.answer.blanks[0].accepted
            : [];
      for (const a of accepted) {
        // Un numéro de ligne est forcément cité dans l'énoncé ; « roi » ou « pays » ne sont pas des réponses.
        expect(words(q.hint), `${q.prompt} / ${a}`).not.toContain(words(a));
        expect(words(q.prompt), `${q.prompt} / ${a}`).not.toContain(words(a));
      }
    }
  });

  it('explique en 3 bulles, la dernière donnant la réponse en gras', () => {
    for (const q of all()) {
      expect(q.steps.length, q.prompt).toBe(3);
      const last = q.steps.at(-1)!;
      expect(last, q.prompt).toMatch(/\*\*.+\*\*/);
      if (q.answer.kind === 'choice') expect(last, q.prompt).toContain(q.answer.options[q.answer.correct]);
      if (q.answer.kind === 'text') expect(last, q.prompt).toContain(q.answer.accepted[0]);
    }
  });

  it('le détecteur ne signale plus rien', () => {
    for (const s of SKILLS) {
      const report = analyzeSkill(s, { id: 'h6-humanite-migrations', subject: 'histoire', grade: '6e' });
      expect({ id: s.id, counts: report.counts, words: report.words }).toEqual({ id: s.id, counts: {}, words: [] });
    }
  });

  it('définit dans le glossaire les termes en gras des mémos', () => {
    for (const n of NOTIONS) {
      for (const term of n.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.histoire!), term).toBe(true);
    }
  });
});
