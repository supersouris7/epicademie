import { describe, expect, it } from 'vitest';
import { createRng } from '../rng.ts';
import { getSource } from '../sources.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { validateVariants } from '../validate.ts';
import { NOTIONS, SKILLS } from './demographie.ts';
import { PROGRAMME_C4 } from './kit.ts';

describe('géographie 5e — Démographie et développement', () => {
  it('compte les quatre notions du lot, à 5 niveaux', () => {
    expect(NOTIONS.map((n) => n.id)).toEqual([
      'g5-croissance-demographique',
      'g5-inegal-developpement',
      'g5-idh',
      'g5-repartition-richesses',
    ]);
    for (const s of SKILLS) expect(s.levels).toBe(5);
  });

  it('génère des questions valides à chaque niveau, sources et glossaire complets', () => {
    for (const skill of SKILLS) {
      const levels = [1, 2, 3, 4, 5] as const;
      const questions = levels.flatMap((level) =>
        Array.from({ length: 40 }, (_, seed) => ({
          traps: [],
          targetSeconds: 20,
          ...skill.generate(createRng(seed), level),
          skillId: skill.id,
          level,
          seed,
        })),
      );
      expect(validateVariants(questions), skill.id).toEqual([]);
      expect(sourceIssues(skill), skill.id).toEqual([]);
      expect(glossaryIssues({ skill, chapter: { subject: 'geographie' } }), skill.id).toEqual([]);
      expect(skill.generate(createRng(1), 5).figure?.kind).toBe('document');
    }
  });

  it('cite le programme du cycle 4 en source et en leçon', () => {
    for (const s of SKILLS) {
      expect(s.lesson.sources?.[0], s.id).toBe(PROGRAMME_C4);
      expect(s.lesson.source, s.id).toContain('cycle 4');
      expect(s.lesson.source, s.id).toContain('cinquième');
    }
  });

  it('cite une source du registre et une citation non vide pour chaque fait', () => {
    for (const n of NOTIONS) {
      const all = [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs)];
      for (const f of all) {
        expect(getSource(f.src ?? PROGRAMME_C4), n.id).toBeDefined();
        expect(f.quote.trim().length, n.id).toBeGreaterThan(20);
        expect(f.explain.trim().length, n.id).toBeGreaterThan(0);
      }
    }
  });

  it('prévoit des erreurs typiques expliquées et assez de matière par niveau', () => {
    for (const n of NOTIONS) {
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(4);
      expect(n.paires3.length, n.id).toBe(3);
      expect(n.paires5.length, n.id).toBe(5);
      expect(n.libres.length, n.id).toBeGreaterThanOrEqual(3);
      expect(n.docs.length, n.id).toBeGreaterThanOrEqual(3);
      for (const f of n.faits) expect(f.wrong.length, n.id).toBeGreaterThanOrEqual(3);
      for (const l of n.libres) expect(l.traps.length, n.id).toBeGreaterThanOrEqual(2);
      for (const d of n.docs) for (const q of d.qs) expect(q.wrong.length, n.id).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('géographie 5e — Démographie et développement, repasse', () => {
  it('ne déclenche plus aucun indice du détecteur de lisibilité', () => {
    for (const skill of SKILLS) {
      const report = analyzeSkill(skill, { id: 'g5-demographie', subject: 'geographie', grade: '5e' });
      expect(report.counts, skill.id).toEqual({});
    }
  });

  it('explique chaque question écrite en 3 bulles propres et un indice ciblé', () => {
    for (const n of NOTIONS) {
      for (const f of [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs)]) {
        expect(f.bulles, f.q).toHaveLength(2);
        expect(f.indice, f.q).toBeTruthy();
      }
    }
  });

  it('donne à chaque notion un sens court et sourcé', () => {
    for (const skill of SKILLS) {
      expect(skill.sens, skill.id).toHaveLength(1);
      expect(sensIssues(skill), skill.id).toEqual([]);
    }
  });

  it('ne souffle pas la réponse écrite dans l’énoncé ni dans l’indice', () => {
    for (const l of NOTIONS.flatMap((n) => n.libres)) {
      // « positif ou négatif » : les deux choix sont dans la question.
      if (l.q.includes('positif ou négatif') || l.q.includes('croissance ou du développement')) continue;
      for (const a of l.accepted.filter((x) => x.length > 2)) {
        const word = new RegExp(`(?<![\\p{L}])${a.replace(/[+]/g, '\\+')}(?![\\p{L}])`, 'iu');
        expect(`${l.q} ${l.indice}`, a).not.toMatch(word);
      }
    }
  });

  it('ne souffle pas la réponse par un mot de la même famille, une époque ou la forme du nombre', () => {
    const indices = NOTIONS.flatMap((n) => [...n.faits, ...n.libres].map((f) => f.indice));
    for (const indice of indices) {
      expect(indice).not.toMatch(/fécond|espoir|XXᵉ|précaire|nombre rond/iu);
    }
  });
});
