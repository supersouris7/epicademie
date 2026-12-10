import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level, Question } from '../types.ts';
import {
  AVEC_CC,
  COMPLETIVES,
  GROUPES_NOMINAUX,
  PROVERBES,
  RELATIVES_FONCTIONS,
  SANS_CC,
} from './fonctions-3e.donnees.ts';
import { F3_FONCTIONS } from './fonctions-3e.ts';
import { fait3e } from './grammaire-3e-outils.ts';
import {
  ARTICULATIONS,
  CIRCONSTANCIELLES,
  CONNECTEURS,
  EMPHASES,
  LIAISONS,
  LISTES,
  MISES,
  PLACES,
  PONCTUEES,
  RELATIFS_COMPOSES,
  RELATIFS_SIMPLES,
  VIRGULES,
} from './phrase-complexe-3e.donnees.ts';
import { F3_PHRASE_COMPLEXE } from './phrase-complexe-3e.ts';

const skills = [...F3_PHRASE_COMPLEXE, ...F3_FONCTIONS];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));
const juste = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;
const attendu = (q: Question) => (q.answer.kind === 'text' ? (q.answer.accepted[0] ?? '') : '');
const contient = (phrase: string, groupe: string) =>
  expect(phrase.toLowerCase(), groupe).toContain(groupe.toLowerCase());

describe('francais 3e — la phrase complexe et les fonctions', () => {
  it('les neuf notions, à 5 niveaux', () => {
    expect(skills.map((s) => s.id)).toEqual([
      'f3-virgule-point-virgule',
      'f3-phrase-emphatique',
      'f3-subordonnees-circonstancielles',
      'f3-pronom-relatif',
      'f3-connecteurs-logiques',
      'f3-subordonnees-completives',
      'f3-subordonnees-relatives',
      'f3-groupe-verbal-complexe',
      'f3-groupe-nominal-etendu',
    ]);
    for (const s of skills) expect(s.levels).toBe(5);
  });

  it('sources du registre, faits cités, sens et termes en gras définis', () => {
    for (const s of skills) {
      expect(s.lesson.sources, s.id).toContain('francais-cycle4-2026');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
    expect(fait3e('gv-programme').citation).toContain('groupe verbal');
    expect(() => fait3e('inconnu')).toThrow();
  });

  it.each(skills.map((s) => [s.id, s] as const))(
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
      const report = analyzeSkill(s, { id: 'f3-phrase-complexe', subject: 'francais', grade: '3e' });
      expect(report.counts).toEqual({});
    },
  );
});

describe('banques : la phrase complexe', () => {
  it('chaque élément annoncé figure dans sa phrase', () => {
    for (const v of VIRGULES) expect(v.phrase, v.phrase).toContain(',');
    for (const p of PONCTUEES) {
      for (const [f] of p.fausses) expect(f, f).not.toBe(p.bonne);
    }
    for (const p of PLACES) {
      contient(p.phrase, `${p.mot} ${p.suivant} `);
      expect(p.phrase, p.phrase).not.toContain(',');
    }
    for (const l of LISTES) {
      contient(`${l.avant} ${l.apres}`, `${l.mot} ${l.apres.split(' ')[0]}`);
      contient(l.avant, `${l.virgule},`);
    }
    for (const e of EMPHASES) {
      contient(e.emphatique, e.relief);
      contient(e.emphatique, e.outil);
    }
    for (const m of MISES) {
      contient(m.neutre, m.cible);
      contient(m.reponse, m.cible);
      contient(m.reponse, ` ${m.pronom} `);
    }
    for (const c of CIRCONSTANCIELLES) {
      contient(c.phrase, c.sub);
      contient(c.sub, c.mot);
      expect(c.sub.toLowerCase().startsWith(c.mot), c.phrase).toBe(true);
      contient(c.phrase, c.principale);
    }
    for (const r of [...RELATIFS_SIMPLES, ...RELATIFS_COMPOSES]) expect(r.trou, r.trou).toContain(' … ');
    for (const l of LIAISONS) contient(l.phrase, l.mot);
    for (const rapport of Object.keys(ARTICULATIONS)) {
      for (const a of ARTICULATIONS[rapport as keyof typeof ARTICULATIONS]) expect(a.avant).toMatch(/ ;$/);
    }
    for (const mots of Object.values(CONNECTEURS)) expect(new Set(mots).size).toBe(mots.length);
  });

  it('un connecteur n’exprime qu’un seul rapport', () => {
    const tous = Object.values(CONNECTEURS).flat();
    expect(new Set(tous).size).toBe(tous.length);
  });

  it('N3 virgule : le mot seul et le mot suivi de la virgule passent, la fin de phrase est refusée', () => {
    for (const q of tirages('f3-virgule-point-virgule', 3)) {
      const mot = attendu(q);
      expect(juste(q, mot)).toBe(true);
      expect(juste(q, `${mot},`)).toBe(true);
      expect(juste(q, 'goûter')).toBe(false);
    }
  });

  it('N4 emphase : la phrase attendue passe avec une apostrophe droite, sans majuscule ni point', () => {
    for (const q of tirages('f3-phrase-emphatique', 4)) {
      const attendue = attendu(q);
      expect(juste(q, attendue.replaceAll('’', "'"))).toBe(true);
      expect(juste(q, attendue.toLowerCase().replace(/\.$/, ''))).toBe(true);
    }
  });

  it('N4 circonstancielles : « opposition » vaut « concession » ; une autre valeur échoue', () => {
    for (const q of tirages('f3-subordonnees-circonstancielles', 4)) {
      if (attendu(q) !== 'concession') continue;
      expect(juste(q, 'Opposition')).toBe(true);
      expect(juste(q, 'condition')).toBe(false);
    }
  });

  it('pronoms composés N4 : les pronoms simples sont refusés', () => {
    for (const q of tirages('f3-pronom-relatif', 4)) {
      for (const faux of ['qui', 'que', 'dont', 'où']) expect(juste(q, faux), faux).toBe(false);
    }
  });
});

describe('banques : les fonctions', () => {
  it('chaque groupe annoncé figure dans sa phrase', () => {
    for (const c of COMPLETIVES) {
      contient(c.phrase, c.sub);
      expect(/^qu(e|’)/i.test(c.sub), c.sub).toBe(true);
    }
    for (const r of RELATIVES_FONCTIONS) {
      contient(r.phrase, r.relative);
      contient(r.phrase, r.antecedent);
      expect(r.phrase.includes(`, ${r.relative},`), r.phrase).toBe(r.fonction === 'apposition');
    }
    for (const p of PROVERBES) contient(p.phrase, p.relative);
    for (const p of [...SANS_CC, ...AVEC_CC]) {
      contient(p.phrase, p.gs);
      contient(p.phrase, p.gv);
      contient(p.gv, p.verbe);
    }
    for (const p of AVEC_CC) contient(p.phrase, p.cc ?? '');
    for (const g of GROUPES_NOMINAUX) {
      contient(g.phrase, g.gn);
      contient(g.gn, g.noyau);
      contient(g.gn, g.incomplet);
      contient(g.phrase, g.reste);
      for (const x of g.expansions) contient(g.gn, x.texte);
    }
  });

  it('N4 fonctions de la complétive : « COD » n’est jamais demandé', () => {
    for (const q of tirages('f3-subordonnees-completives', 4)) expect(attendu(q)).not.toBe('COD');
  });

  it('N3 relative : « épithète » s’écrit avec ou sans accents', () => {
    for (const q of tirages('f3-subordonnees-relatives', 3)) {
      if (attendu(q) !== 'épithète') continue;
      expect(juste(q, 'Epithete')).toBe(true);
      expect(juste(q, 'sujet')).toBe(false);
    }
  });

  it('N4 groupe verbal : le complément circonstanciel est refusé', () => {
    for (const q of tirages('f3-groupe-verbal-complexe', 4)) {
      const p = AVEC_CC.find((x) => x.gv === attendu(q));
      expect(p, attendu(q)).toBeDefined();
      expect(juste(q, `${p?.gv ?? ''} ${p?.cc ?? ''}`)).toBe(false);
    }
  });
});
