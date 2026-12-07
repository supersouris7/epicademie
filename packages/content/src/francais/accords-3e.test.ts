import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level } from '../types.ts';
import {
  ACTEURS,
  FAITS_ACCORDS_3E,
  GN_RELATIVES,
  OBJETS,
  PREDICATS,
  QUALITES,
  SUJETS_CHOSES,
  SUJETS_PERSONNES,
  faitAccords3e,
  phraseApres,
  phraseQualite,
  phraseRelative,
  verbeAu,
} from './accords-3e.donnees.ts';
import { F3_ACCORDS } from './accords-3e.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));

describe('francais 3e — accords : les formes écrites', () => {
  it('groupe nominal avec relative : terminaisons régulières et pluriels connus', () => {
    for (const x of GN_RELATIVES) {
      expect(x.adj).toHaveLength(4);
      // Le verbe du pluriel se termine par -nt, celui du singulier non (3e personne du présent).
      expect(x.verbe[1].endsWith('nt'), x.inf).toBe(true);
      expect(x.verbe[0].endsWith('nt'), x.inf).toBe(false);
      // Féminin : -e au masculin singulier sauf invariable ; pluriel : -s ou -x, ou forme déjà terminée par -s/-x.
      expect(x.adj[1].endsWith('e'), x.nom[0]).toBe(true);
      expect(/[sx]$/.test(x.adj[2]), x.nom[0]).toBe(true);
      expect(x.adj[3].endsWith('es'), x.nom[0]).toBe(true);
    }
    const cheval = GN_RELATIVES.find((x) => x.nom[0] === 'cheval');
    expect(cheval && phraseRelative(cheval, 'pl')).toBe('Voici des chevaux blancs qui courent dans le pré.');
    const fleur = GN_RELATIVES.find((x) => x.nom[0] === 'fleur');
    expect(fleur && phraseRelative(fleur, 'sg')).toBe('Voici une fleur parfumée qui pousse près du mur.');
  });

  it('adjectifs : masculin singulier, féminin en -e, pluriels en -s ou -x', () => {
    for (const x of QUALITES) {
      expect(x.adj[1].startsWith(x.adj[0].replace(/(eux|[ef])$/, '')), x.nom[0]).toBe(true);
      expect(/[sx]$/.test(x.adj[2]), x.nom[0]).toBe(true);
      expect(x.adj[3].endsWith('es'), x.nom[0]).toBe(true);
      expect(x.nom[1].endsWith('s') || x.nom[1].endsWith('x'), x.nom[0]).toBe(true);
    }
    const route = QUALITES.find((x) => x.nom[0] === 'route');
    expect(route && phraseQualite(route, 'épithète', 'sg', 'mouillée')).toBe('La route mouillée brille sous la lune.');
    expect(route && phraseQualite(route, 'attribut', 'pl', 'mouillées')).toBe('Les routes sont mouillées.');
    expect(route && phraseQualite(route, 'apposé', 'sg', 'mouillée')).toBe('Mouillée, la route brille sous la lune.');
    const journal = QUALITES.find((x) => x.nom[0] === 'journal');
    expect(journal && phraseQualite(journal, 'attribut', 'pl', 'originaux')).toBe('Les journaux sont originaux.');
  });

  it('participes : les quatre formes suivent la règle (e, s, es)', () => {
    for (const x of OBJETS) {
      const [ms, fs, mp, fp] = x.participe;
      expect(fs.endsWith('e'), x.inf).toBe(true);
      expect(fp, x.inf).toBe(`${fs}s`);
      expect(mp === ms || mp === `${ms}s`, x.inf).toBe(true);
    }
    const crepe = OBJETS.find((x) => x.inf === 'manger');
    const sœur = ACTEURS.find((a) => a.texte === 'ma sœur');
    expect(crepe && sœur && phraseApres(crepe, 'pl', sœur, 'mangé')).toBe('Ma sœur a mangé les crêpes.');
    const photo = OBJETS.find((x) => x.inf === 'prendre');
    const parents = ACTEURS.find((a) => a.texte === 'mes parents');
    expect(photo && parents && phraseApres(photo, 'sg', parents, 'pris')).toBe('Mes parents ont pris la photo.');
  });

  it('sujets : le verbe est au pluriel avec « la plupart », au singulier avec « chacun » et le nom noyau', () => {
    for (const s of SUJETS_PERSONNES) {
      if (s.type === 'collectif') expect(s.nombre, s.texte).toBe('pl');
      if (s.type === 'distributif') expect(s.nombre, s.texte).toBe('sg');
      expect(s.texte.toLowerCase().includes(s.donneur.toLowerCase()), s.texte).toBe(true);
    }
    for (const s of SUJETS_CHOSES) {
      expect(s.texte.includes(s.donneur), s.texte).toBe(true);
      expect(s.texte.includes(s.autres[0] ?? '?'), s.texte).toBe(true);
      // Le nom noyau est le premier nom : son nombre est celui du groupe.
      expect(verbeAu(s.verbe, s.nombre).endsWith('nt'), s.texte).toBe(s.nombre === 'pl');
    }
    for (const p of PREDICATS) {
      expect(p.verbe[1].endsWith('nt'), p.inf).toBe(true);
      expect(p.verbe[0], p.inf).not.toBe(p.verbe[1]);
    }
  });
});

describe('francais 3e — les accords', () => {
  it('les quatre notions, à 5 niveaux', () => {
    expect(F3_ACCORDS.map((s) => s.id)).toEqual([
      'f3-groupe-nominal-relative',
      'f3-adjectif-fonctions',
      'f3-participe-cod-relatif',
      'f3-sujet-collectif-distributif',
    ]);
    for (const s of F3_ACCORDS) expect(s.levels).toBe(5);
  });

  it('sources du registre, faits cités, sens et termes en gras définis', () => {
    for (const s of F3_ACCORDS) {
      expect(s.lesson.sources, s.id).toContain('francais-cycle4-2026');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
    for (const f of FAITS_ACCORDS_3E) {
      expect(f.citation.length, f.id).toBeGreaterThan(10);
      expect(getSource(f.source), f.id).toBeDefined();
    }
    expect(() => faitAccords3e('inconnu')).toThrow();
  });

  it.each(F3_ACCORDS.map((s) => [s.id, s] as const))(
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
      const report = analyzeSkill(s, { id: 'f3-accords', subject: 'francais', grade: '3e' });
      expect(report.counts).toEqual({});
    },
  );
});
