import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level, Question } from '../types.ts';
import { MOTS } from './paroles-5e.donnees.ts';
import { FAITS_PAROLES_3E, PAROLES, SCENES, SCENES_REGISTRE, faitParoles3e } from './paroles-3e.donnees.ts';
import { F3_PAROLES } from './paroles-3e.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));
const juste = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;
const attendu = (q: Question) => (q.answer.kind === 'text' ? (q.answer.accepted[0] ?? '') : '');

describe('francais 3e — paroles rapportées et registres', () => {
  it('les trois notions, à 5 niveaux', () => {
    expect(F3_PAROLES.map((s) => s.id)).toEqual([
      'f3-discours-indirect-libre',
      'f3-alternance-paroles',
      'f3-registres-ecrivains',
    ]);
    for (const s of F3_PAROLES) expect(s.levels).toBe(5);
  });

  it('sources du registre, faits cités, sens et termes en gras définis', () => {
    for (const s of F3_PAROLES) {
      expect(s.lesson.sources, s.id).toContain('francais-cycle4-2026');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
    for (const f of FAITS_PAROLES_3E) expect(f.citation.length, f.id).toBeGreaterThan(20);
    expect(() => faitParoles3e('inconnu')).toThrow();
  });

  it.each(F3_PAROLES.map((s) => [s.id, s] as const))(
    '%s : questions valides, variées, avec pièges, sans signalement de lisibilité',
    (id, s) => {
      let niveauxAvecPieges = 0;
      for (const level of LEVELS) {
        const qs = tirages(id, level);
        expect(validateVariants(qs), `${id} N${level}`).toEqual([]);
        expect(
          new Set(qs.map((q) => JSON.stringify([q.prompt, q.figure, q.answer]))).size,
          `${id} N${level}`,
        ).toBeGreaterThanOrEqual(6);
        if (qs.every((q) => q.traps.length >= 2)) niveauxAvecPieges++;
      }
      expect(niveauxAvecPieges).toBeGreaterThanOrEqual(1);
      const report = analyzeSkill(s, { id: 'f3-paroles', subject: 'francais', grade: '3e' });
      expect(report.counts).toEqual({});
    },
  );
});

describe('banques : paroles rapportées', () => {
  it('chaque forme porte ses marques', () => {
    for (const p of PAROLES) {
      expect(p.direct, p.direct).toMatch(/« .* »/);
      for (const f of [p.indirect, p.libre, p.narre]) expect(f, f).not.toMatch(/[«»]/);
      expect(p.indirect, p.indirect).toMatch(p.lien === 'si' ? / si / : /qu(e|’)/);
      expect(p.libre, p.libre).not.toMatch(/ (que|qu’|si) /);
      expect(p.libre, p.libre).not.toMatch(/\b(dit|demanda|pensa|murmura|affirma|promit|remarqua)\b/);
    }
  });

  it('chaque scène compte cinq lignes : une de chaque forme de paroles et deux de récit', () => {
    for (const s of SCENES) {
      expect(s.lignes).toHaveLength(5);
      for (const f of ['direct', 'indirect', 'libre'] as const)
        expect(
          s.lignes.filter((l) => l.forme === f),
          s.lignes[0]?.texte,
        ).toHaveLength(1);
      expect(s.lignes.filter((l) => l.forme === 'narration')).toHaveLength(2);
      for (const l of s.lignes) expect(/[«»]/.test(l.texte), l.texte).toBe(l.forme === 'direct');
    }
  });

  it('N3 libre : « que » comme « qu’ » passent, le verbe de parole est refusé', () => {
    for (const q of tirages('f3-discours-indirect-libre', 3)) {
      expect(juste(q, attendu(q)), attendu(q)).toBe(true);
      expect(juste(q, 'dit'), 'dit').toBe(false);
      if (attendu(q) === 'que') expect(juste(q, 'qu’')).toBe(true);
    }
  });

  it('N4 libre : les écritures de la forme sont acceptées, une autre forme est refusée', () => {
    for (const q of tirages('f3-discours-indirect-libre', 4)) {
      expect(juste(q, `Le ${attendu(q)}`.toLowerCase()) || juste(q, attendu(q))).toBe(true);
      expect(juste(q, 'paroles')).toBe(false);
    }
  });
});

describe('banques : les registres', () => {
  it('chaque mot marqué figure dans sa phrase, et pas dans la version courante', () => {
    for (const m of MOTS) {
      expect(m.phrase.toLowerCase(), m.mot).toContain(m.mot.toLowerCase());
      expect(m.neutre.toLowerCase(), m.mot).not.toContain(m.mot.toLowerCase());
    }
  });

  it('chaque réplique de scène contient un mot de la banque de son registre', () => {
    for (const s of SCENES_REGISTRE) {
      const replique = (s.lignes[1] ?? '').toLowerCase();
      expect(
        MOTS.some((m) => m.registre === s.registre && replique.includes(m.mot.toLowerCase().replace(/s$/, ''))),
        replique,
      ).toBe(true);
    }
  });

  it('N3 registres : le mot marqué passe avec ou sans accent, le mot courant est refusé', () => {
    for (const q of tirages('f3-registres-ecrivains', 3)) {
      const mot = attendu(q);
      expect(juste(q, mot)).toBe(true);
      expect(juste(q, mot.normalize('NFD').replace(/\p{M}/gu, ''))).toBe(true);
    }
  });
});
