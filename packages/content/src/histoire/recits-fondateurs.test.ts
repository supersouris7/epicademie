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
import { PREUVES } from './recits-fondateurs-sources.ts';
import {
  NOTIONS,
  REPERES_CITES,
  REPERES_CITOYENNETE,
  REPERES_MONOTHEISME,
  REPERES_ROME,
  SKILLS,
} from './recits-fondateurs.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];

const questions = (id: string, level: Level, count = 100): Question[] => {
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

describe('histoire 6e — Récits fondateurs et citoyenneté', () => {
  it('propose les quatre notions du référentiel, en 5 niveaux, dans un chapitre de 6e', () => {
    expect(SKILLS.map((s) => s.id)).toEqual([
      'h6-cites-grecques',
      'h6-rome-mythe-histoire',
      'h6-monotheisme-juif',
      'h6-citoyennete-athenes',
    ]);
    for (const s of SKILLS) expect(s.levels, s.id).toBe(5);
    expect(HISTOIRE_CHAPTERS.find((c) => c.id === 'h6-recits-fondateurs')).toMatchObject({ grade: '6e' });
  });

  it('cite pour chaque fait une source du registre et une citation exacte', () => {
    for (const s of SKILLS) {
      expect(s.lesson.sources).toContain('cycle3-2020');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
    }
    const reperes = [REPERES_CITES, REPERES_ROME, REPERES_MONOTHEISME, REPERES_CITOYENNETE];
    NOTIONS.forEach((n, i) => {
      for (const f of [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs), ...reperes[i]!]) {
        expect(f.quote.trim().length, n.id).toBeGreaterThan(10);
        if (f.source) expect(SKILLS[i]!.lesson.sources, n.id).toContain(f.source);
      }
    });
  });

  it('prévoit des erreurs typiques expliquées', () => {
    for (const n of NOTIONS) {
      for (const f of n.faits) expect(f.wrong.length, n.id).toBe(3);
      for (const l of [...n.libres, ...n.docs.flatMap((d) => d.qs)]) expect(l.traps.length, l.q).toBe(2);
    }
  });

  it('ne déclenche plus aucun indice du détecteur, avec 3 bulles et la réponse en gras', () => {
    const chapter = HISTOIRE_CHAPTERS.find((c) => c.id === 'h6-recits-fondateurs')!;
    for (const s of SKILLS) {
      expect(analyzeSkill(s, chapter).counts, s.id).toEqual({});
      expect(s.version, s.id).toBe(2);
      for (const level of LEVELS) {
        for (const q of questions(s.id, level)) {
          expect(q.steps.length, q.prompt).toBe(3);
          expect(q.steps[2], q.prompt).toContain('**');
        }
      }
    }
  });

  it('donne à chaque notion un « sens » conforme, repris mot pour mot de sa preuve', () => {
    const citations: string[] = Object.values(PREUVES).map((p) => p.quote);
    for (const s of SKILLS) {
      expect(s.sens, s.id).toHaveLength(1);
      expect(sensIssues(s), s.id).toEqual([]);
      expect(citations).toContain(s.sens![0]!.citation);
    }
  });

  it('range les repères dans l’ordre du temps', () => {
    for (const reperes of [REPERES_CITES, REPERES_ROME, REPERES_MONOTHEISME, REPERES_CITOYENNETE]) {
      const annees = reperes.map((r) => r.annee);
      expect(annees).toEqual([...annees].sort((a, b) => a - b));
      expect(new Set(annees).size).toBe(annees.length);
    }
  });

  it('calcule juste la durée entre la prise de Jérusalem et le retour', () => {
    const [, prise, retour] = REPERES_MONOTHEISME;
    const question = NOTIONS.flatMap((n) => n.docs.flatMap((d) => d.qs)).find((q) => q.q.startsWith('Combien'))!;
    expect(question.accepted[0]).toBe(String(retour!.annee - prise!.annee));
  });

  it('fait écrire au niveau 5 une réponse que le document ne recopie pas', () => {
    const mots = (text: string) => ` ${text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')} `;
    for (const n of NOTIONS) {
      for (const d of n.docs) {
        for (const q of d.qs) {
          for (const reponse of q.accepted) expect(mots(d.lines.join(' ')), q.q).not.toContain(mots(reponse));
        }
      }
    }
  });

  it('ne souffle la réponse ni dans l’énoncé ni dans l’indice des saisies', () => {
    for (const n of NOTIONS) {
      for (const l of [...n.libres, ...n.docs.flatMap((d) => d.qs)]) {
        const visible = `${l.q} ${l.indice}`.toLowerCase();
        expect(visible, l.q).not.toContain(l.accepted[0]!.toLowerCase().padStart(4, ' '));
      }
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

  it('accepte les variantes d’écriture des réponses libres et refuse les pièges', () => {
    for (const n of NOTIONS) {
      const ecrites = [
        ...n.libres.map((l) => ({ l, level: 4 as const, prompt: l.q })),
        ...n.docs.flatMap((d) => d.qs.map((l) => ({ l, level: 5 as const, prompt: `Lis le texte. ${l.q}` }))),
      ];
      for (const { l, level, prompt } of ecrites) {
        const question = questions(n.id, level, 300).find((x) => x.prompt === prompt)!;
        for (const text of l.accepted) expect(check(question, { kind: 'text', text }).correct, text).toBe(true);
        for (const x of l.traps) expect(check(question, { kind: 'text', text: x.text }).correct, x.text).toBe(false);
      }
    }
  });

  it('centre la citoyenneté sur Athènes, sans les institutions de la République romaine', () => {
    const texte = JSON.stringify(NOTIONS.find((n) => n.id === 'h6-citoyennete-athenes'));
    expect(texte).not.toMatch(/consul|sénat|plèbe|plébéien|patricien|tribuns?\b|comices|Caracalla|\bRome\b|romain/i);
  });

  it('traite à chaque niveau les conditions de la naissance de la démocratie à Athènes', () => {
    for (const level of LEVELS) {
      const texte = JSON.stringify(questions('h6-citoyennete-athenes', level));
      expect(texte, `niveau ${level}`).toMatch(/Solon|Clisthène|tyrannie|Salamine/);
    }
  });

  it('définit dans le glossaire les termes en gras des mémos', () => {
    for (const n of NOTIONS) {
      for (const term of n.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.histoire!), term).toBe(true);
    }
  });
});
