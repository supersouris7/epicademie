import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { PREUVES } from './empire-romain-sources.ts';
import { NOTIONS, REPERES_CHRETIENS, REPERES_ROMANISATION, REPERES_SOIE, SKILLS } from './empire-romain.ts';
import { HISTOIRE_CHAPTERS } from './index.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const REPERES = [REPERES_ROMANISATION, REPERES_CHRETIENS, REPERES_SOIE];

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

const ecrites = (n: (typeof NOTIONS)[number]) => [...n.libres, ...n.docs.flatMap((d) => d.qs)];
const mots = (text: string) => ` ${text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')} `;

describe('histoire 6e — L’empire romain dans le monde antique', () => {
  it('propose les trois notions du référentiel, en 5 niveaux, dans un chapitre de 6e', () => {
    expect(SKILLS.map((s) => s.id)).toEqual(['h6-romanisation', 'h6-chretiens-empire', 'h6-route-soie-han']);
    for (const s of SKILLS) expect([s.levels, s.version], s.id).toEqual([5, 2]);
    expect(HISTOIRE_CHAPTERS.find((c) => c.id === 'h6-empire-romain')).toMatchObject({ grade: '6e' });
  });

  it('cite pour chaque fait une source du registre, déclarée par la notion, et une citation', () => {
    for (const p of Object.values(PREUVES)) {
      expect(getSource(p.source), p.source).toBeDefined();
      expect(p.quote.trim().length, p.source).toBeGreaterThan(10);
    }
    NOTIONS.forEach((n, i) => {
      for (const p of [...n.faits, ...ecrites(n), ...REPERES[i]!]) {
        expect(SKILLS[i]!.lesson.sources, n.id).toContain(p.source);
      }
      expect(SKILLS[i]!.lesson.sources, n.id).toContain('cycle3-2020');
      expect(SKILLS[i]!.lesson.source).toContain('classe de sixième');
    });
  });

  it('prévoit des erreurs typiques expliquées', () => {
    for (const n of NOTIONS) {
      for (const f of n.faits) expect(f.wrong.length, f.q).toBe(3);
      for (const l of ecrites(n)) expect(l.traps.length, l.q).toBe(2);
    }
  });

  it('ne déclenche aucun indice du détecteur, avec 3 bulles et la réponse en gras', () => {
    const chapter = HISTOIRE_CHAPTERS.find((c) => c.id === 'h6-empire-romain')!;
    for (const s of SKILLS) {
      expect(analyzeSkill(s, chapter).counts, s.id).toEqual({});
      for (const level of LEVELS) {
        for (const q of questions(s.id, level)) {
          expect(q.steps.length, q.prompt).toBe(3);
          expect(q.steps[2], q.prompt).toContain('**');
        }
      }
    }
  });

  it('donne à chaque notion un « sens » conforme, appuyé sur une citation du chapitre', () => {
    const citations: string[] = Object.values(PREUVES).map((p) => p.quote);
    for (const s of SKILLS) {
      expect(s.sens, s.id).toHaveLength(1);
      expect(sensIssues(s), s.id).toEqual([]);
      expect(citations).toContain(s.sens![0]!.citation);
    }
  });

  it('range les repères dans l’ordre du temps, d’après les dates de leurs libellés', () => {
    for (const reperes of REPERES) {
      const annees = reperes.map((r) => r.annee);
      expect(annees).toEqual([...annees].sort((a, b) => a - b));
      expect(new Set(annees).size).toBe(annees.length);
      for (const r of reperes) {
        const date = /\((\d+)( av\. J\.-C\.)?\)$/.exec(r.label);
        if (date) expect(r.annee, r.label).toBe(date[2] ? -Number(date[1]) : Number(date[1]));
      }
    }
  });

  it('calcule juste les siècles demandés au niveau 5', () => {
    const siecle = (annee: number) => Math.ceil(annee / 100);
    const demandes = NOTIONS.flatMap((n) => n.docs.flatMap((d) => d.qs)).filter((q) =>
      q.q.startsWith('En quel siècle'),
    );
    expect(demandes).toHaveLength(2);
    const [edit, regne] = demandes;
    expect(siecle(212)).toBe(3);
    expect(edit!.accepted).toContain('IIIe siècle');
    expect(siecle(87)).toBe(1);
    expect(regne!.accepted).toContain('Ier siècle avant J.-C.');
  });

  it('fait écrire au niveau 5 une réponse que le document ne recopie pas', () => {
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
      for (const l of ecrites(n)) {
        for (const reponse of l.accepted) expect(mots(`${l.q} ${l.indice}`), l.q).not.toContain(mots(reponse));
      }
    }
  });

  it('ne demande pas d’écrire un nom donné par le titre de la notion', () => {
    for (const n of NOTIONS.filter((x) => x.id === 'h6-route-soie-han')) {
      for (const l of ecrites(n)) expect(mots(n.title), l.q).not.toContain(mots(l.accepted[0]!));
    }
  });

  it('produit des questions valides, variées et différentes à chaque niveau', () => {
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
      const cas = [
        ...n.libres.map((l) => ({ l, level: 4 as const, prompt: l.q })),
        ...n.docs.flatMap((d) => d.qs.map((l) => ({ l, level: 5 as const, prompt: `Lis le texte. ${l.q}` }))),
      ];
      for (const { l, level, prompt } of cas) {
        const question = questions(n.id, level, 300).find((x) => x.prompt === prompt)!;
        for (const text of l.accepted) expect(check(question, { kind: 'text', text }).correct, text).toBe(true);
        for (const x of l.traps) expect(check(question, { kind: 'text', text: x.text }).correct, x.text).toBe(false);
      }
    }
  });

  it('définit dans le glossaire les termes en gras des mémos', () => {
    for (const n of NOTIONS) {
      for (const term of n.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.histoire!), term).toBe(true);
    }
  });
});
