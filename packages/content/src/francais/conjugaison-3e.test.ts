import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level } from '../types.ts';
import {
  FAITS_CONJUGAISON_3E,
  TEMPS_IDS,
  VERBES,
  acceptees,
  faitConjugaison3e,
  forme,
  formes,
  phraseTemps,
  texteForme,
} from './conjugaison-3e.donnees.ts';
import { F3_CONJUGAISON } from './conjugaison-3e.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));

describe('francais 3e — conjugaison : la table des formes', () => {
  it('chaque verbe a six formes à chaque temps, et l’impératif à trois personnes (ou aucune)', () => {
    for (const v of VERBES) {
      for (const t of TEMPS_IDS) {
        const n = formes(v, t).length;
        if (t === 'imp-present') expect([0, 3], `${v} ${t}`).toContain(n);
        else expect(n, `${v} ${t}`).toBe(6);
        for (const f of formes(v, t))
          expect(
            f.variantes.every((x) => x !== ''),
            `${v} ${t}`,
          ).toBe(true);
      }
      expect(formes(v, 'ind-present').map((f) => f.p)).toEqual([0, 1, 2, 3, 4, 5]);
    }
  });

  it('formes connues, relevées sur les pages', () => {
    expect(texteForme('faire', 'subj-present', 0)).toBe('fasse');
    expect(texteForme('finir', 'ind-passe-simple', 5)).toBe('finirent');
    expect(texteForme('être', 'subj-passe', 3)).toBe('ayons été');
    expect(texteForme('aller', 'subj-passe', 5)).toBe('soient allés');
    expect(forme('vouloir', 'subj-present', 3).variantes).toEqual(['voulions', 'veuillions']);
    expect(texteForme('prendre', 'imp-present', 1)).toBe('prends');
    expect(formes('pouvoir', 'imp-present')).toEqual([]);
  });

  it('le subjonctif présent prend -e, -es, -e, -ions, -iez, -ent (sauf être et avoir)', () => {
    const fins = ['e', 'es', 'e', 'ions', 'iez', 'ent'];
    for (const v of VERBES.filter((x) => x !== 'être' && x !== 'avoir'))
      for (const f of formes(v, 'subj-present'))
        expect(f.variantes[0]?.endsWith(fins[f.p] ?? '?'), `${v} ${f.p}`).toBe(true);
  });

  it('le subjonctif passé est l’auxiliaire au subjonctif présent suivi du participe passé', () => {
    for (const v of VERBES) {
      for (const f of formes(v, 'subj-passe')) {
        const [aux = '', ...reste] = (f.variantes[0] ?? '').split(' ');
        const auxiliaire = formes(v === 'aller' || v === 'venir' || v === 'partir' ? 'être' : 'avoir', 'subj-present')
          .find((x) => x.p === f.p)
          ?.variantes.includes(aux);
        expect(auxiliaire, `${v} ${f.p}`).toBe(true);
        expect(reste.length, `${v} ${f.p}`).toBe(1);
      }
    }
  });

  it('les phrases n’ont pas d’accord faux : le masculin seul avec « être »', () => {
    expect(phraseTemps('partir', 'ind-passe-compose', 2, 'f').phrase).toBe('Il est parti de la maison.');
    expect(phraseTemps('finir', 'subj-present', 0, 'm').phrase).toBe('Il faut que je finisse le travail.');
    expect(phraseTemps('avoir', 'subj-passe', 1, 'm').phrase).toBe('Il est possible que tu aies eu confiance.');
    expect(phraseTemps('prendre', 'imp-present', 3, 'm').phrase).toBe('Prenons le bus !');
  });

  it('formes acceptées : avec sujet, avec « que », accents facultatifs sans confusion', () => {
    expect(acceptees('faire', 'subj-present', 1)).toEqual(
      expect.arrayContaining(['fasses', 'tu fasses', 'que tu fasses']),
    );
    expect(acceptees('dire', 'ind-present', 4)).toEqual(expect.arrayContaining(['dites']));
    expect(acceptees('dire', 'ind-passe-simple', 4)).not.toContain('dites');
  });
});

describe('francais 3e — conjugaison', () => {
  it('les quatre notions, à 5 niveaux', () => {
    expect(F3_CONJUGAISON.map((s) => s.id)).toEqual([
      'f3-identifier-temps',
      'f3-subjonctif-present',
      'f3-subjonctif-passe',
      'f3-verbes-irreguliers',
    ]);
    for (const s of F3_CONJUGAISON) expect(s.levels).toBe(5);
  });

  it('sources du registre, faits cités, sens et termes en gras définis', () => {
    for (const s of F3_CONJUGAISON) {
      expect(s.lesson.sources, s.id).toContain('francais-cycle4-2026');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
    for (const f of FAITS_CONJUGAISON_3E) expect(f.citation.length, f.id).toBeGreaterThan(20);
    expect(() => faitConjugaison3e('inconnu')).toThrow();
  });

  it.each(F3_CONJUGAISON.map((s) => [s.id, s] as const))(
    '%s : questions valides, variées, avec pièges, sans signalement de lisibilité',
    (id, s) => {
      for (const level of LEVELS) {
        const qs = tirages(id, level);
        expect(validateVariants(qs), `${id} N${level}`).toEqual([]);
        expect(
          new Set(qs.map((q) => JSON.stringify([q.prompt, q.figure, q.answer]))).size,
          `${id} N${level}`,
        ).toBeGreaterThanOrEqual(6);
      }
      const report = analyzeSkill(s, { id: 'f3-conjugaison', subject: 'francais', grade: '3e' });
      expect(report.counts).toEqual({});
    },
  );
});
