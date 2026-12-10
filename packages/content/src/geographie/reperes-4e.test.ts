import { describe, expect, it } from 'vitest';
import { createRng } from '../rng.ts';
import { getSource } from '../sources.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { validateVariants } from '../validate.ts';
import type { Level } from '../types.ts';
import { GEOGRAPHIE_CHAPTERS } from './index.ts';
import { PROGRAMME_C4 } from './kit.ts';
import { NOTIONS, SKILLS } from './reperes-4e.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const questions = (id: string, level: Level) => {
  const skill = SKILLS.find((s) => s.id === id)!;
  return Array.from({ length: 80 }, (_, seed) => ({
    traps: [],
    targetSeconds: 20,
    ...skill.generate(createRng(seed), level),
    skillId: id,
    level,
    seed,
  }));
};

describe('géographie 4e — Repères de 4e', () => {
  it('publie les quatre notions du lot, à 5 niveaux', () => {
    expect(NOTIONS.map((n) => n.id)).toEqual([
      'g4-reperes-metropoles',
      'g4-reperes-flux-migratoires',
      'g4-reperes-routes-maritimes',
      'g4-reperes-vocabulaire',
    ]);
    for (const s of SKILLS) {
      expect(s.levels).toBe(5);
      expect(s.lesson.sources?.[0], s.id).toBe(PROGRAMME_C4);
      expect(s.lesson.source, s.id).toContain('quatrième');
    }
    const chapter = GEOGRAPHIE_CHAPTERS.find((c) => c.id === 'g4-reperes');
    expect(chapter?.grade).toBe('4e');
    expect(chapter?.skills).toEqual(SKILLS);
  });

  it('génère des questions valides à chaque niveau, sources et glossaire complets', () => {
    for (const skill of SKILLS) {
      expect(validateVariants(LEVELS.flatMap((l) => questions(skill.id, l))), skill.id).toEqual([]);
      expect(sourceIssues(skill), skill.id).toEqual([]);
      expect(glossaryIssues({ skill, chapter: { subject: 'geographie' } }), skill.id).toEqual([]);
    }
  });

  it('cite une source du registre et une citation pour chaque fait, avec des erreurs expliquées', () => {
    for (const n of NOTIONS) {
      for (const f of [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs)]) {
        expect(getSource(f.src!), `${n.id} ${f.src}`).toBeDefined();
        expect(f.quote.trim().length, n.id).toBeGreaterThan(15);
      }
      for (const f of n.faits) {
        expect(f.wrong.length, f.q).toBeGreaterThanOrEqual(3);
        // La réponse du texte à trous ne figure pas déjà dans la phrase.
        for (const a of f.gap[2]) expect(`${f.gap[0]} ${f.gap[1]}`.split(/\P{L}+/u), f.q).not.toContain(a);
      }
      for (const l of n.libres) expect(l.traps.length, l.q).toBeGreaterThanOrEqual(2);
      expect(n.paires3.length, n.id).toBe(3);
      expect(n.paires5.length, n.id).toBe(5);
      expect(n.docs.length, n.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('explique par étapes, sans rien déclencher au détecteur, et dit le sens de chaque notion', () => {
    for (const skill of SKILLS) {
      const report = analyzeSkill(skill, { id: 'g4-reperes', subject: 'geographie', grade: '4e' });
      expect(report.counts, skill.id).toEqual({});
      expect(skill.sens, skill.id).toHaveLength(1);
      expect(sensIssues(skill), skill.id).toEqual([]);
    }
  });

  it('interroge sur la carte les trois repères localisables : toucher en 3 et 4, textes seuls en 5', () => {
    for (const id of ['g4-reperes-metropoles', 'g4-reperes-flux-migratoires', 'g4-reperes-routes-maritimes']) {
      const cibles = (level: Level) =>
        new Set(
          questions(id, level)
            .filter((q) => q.answer.kind === 'zone')
            .map((q) => q.prompt.replace(/^.*?(touche( la zone qui permet de situer)?) /, '')),
        );
      expect(cibles(3).size, id).toBe(3);
      expect(cibles(4).size, id).toBe(3);
      expect([...cibles(4)].filter((c) => cibles(3).has(c))).toEqual([]);
      expect(
        questions(id, 5).every((q) => q.figure?.kind === 'document'),
        id,
      ).toBe(true);
    }
  });
});
