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
  COMPLEXES,
  COMPLEXES_PIEGES,
  COORDONNEES,
  FAITS_COMPRENDRE_5E,
  JUXTAPOSEES,
  MULTIPLES,
  NEGATIONS,
  NEGATIONS_PIEGES,
  NON_VERBALES,
  SIGNES,
  SIMPLES,
  SIMPLES_PIEGES,
  USAGES,
  motDe,
  texteCoord,
  texteJuxta,
} from './comprendre-phrase-5e.donnees.ts';
import { F5_PHRASE } from './comprendre-phrase-5e.ts';
import {
  ANTECEDENTS,
  CIRCONSTANCIEES,
  COD,
  DELICATES,
  DEUX_PRONOMS,
  DOUBLES,
  EMPLOIS_MOTS,
  FAITS_CONSTITUANTS_5E,
  GROUPES,
  INSERES,
  LIAISONS,
  PAIRES,
  PRONOMS,
  SEULS_PRONOMS,
  etendu,
  minimal,
} from './constituants-5e.donnees.ts';
import { F5_CONSTITUANTS } from './constituants-5e.ts';

const skills = [...F5_PHRASE, ...F5_CONSTITUANTS];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));

/** Mots d’un texte, en minuscules, apostrophes comprises comme séparateurs. */
const mots = (t: string) => t.toLowerCase().split(/[^\p{L}-]+/u);
const compte = (t: string, mot: string) => ` ${mots(t).join(' ')} `.split(` ${mots(mot).join(' ')} `).length - 1;
/** La phrase citée à la fin de l’énoncé. */
const citee = (q: Question) => /: « (.+) »$/.exec(q.prompt)?.[1] ?? '';
const ligne = (q: Question, i = 0) => (q.figure?.kind === 'document' ? (q.figure.lines[i] ?? '') : '');
const attendu = (q: Question) => (q.answer.kind === 'text' ? (q.answer.accepted[0] ?? '') : '');
const juste = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;

describe('francais 5e — comprendre la phrase et ses constituants', () => {
  it('les onze notions du référentiel, à 5 niveaux', () => {
    expect(F5_PHRASE.map((s) => s.id)).toEqual([
      'f5-ponctuation',
      'f5-types-phrases',
      'f5-formes-phrases',
      'f5-phrase-non-verbale',
      'f5-juxtaposition-coordination',
    ]);
    expect(F5_CONSTITUANTS.map((s) => s.id)).toEqual([
      'f5-fonctions-sujet-objet-attribut',
      'f5-complements-circonstanciels',
      'f5-groupe-nominal',
      'f5-prepositions-adverbes-subordonnants',
      'f5-determinant-pronom',
      'f5-pronoms',
    ]);
    for (const s of skills) expect(s.levels).toBe(5);
  });

  it('faits, notions et sens citent des sources du registre ; les termes en gras sont définis', () => {
    for (const f of [...FAITS_COMPRENDRE_5E, ...FAITS_CONSTITUANTS_5E]) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(0);
    }
    for (const s of skills) {
      expect(s.lesson.sources, s.id).toContain('francais-cycle4-2026');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
      for (const term of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(term, SUBJECT_GLOSSARIES.francais ?? []), term).toBe(true);
    }
  });

  it.each(skills.map((s) => [s.id, s] as const))(
    '%s : questions valides, variées, avec pièges, sans signalement de lisibilité',
    (id, s) => {
      let niveauxAvecPieges = 0;
      for (const level of LEVELS) {
        const qs = tirages(id, level);
        expect(validateVariants(qs), `${id} N${level}`).toEqual([]);
        expect(new Set(qs.map((q) => JSON.stringify([q.prompt, q.figure, q.answer]))).size).toBeGreaterThanOrEqual(6);
        if (qs.every((q) => q.traps.length >= 2)) niveauxAvecPieges++;
      }
      expect(niveauxAvecPieges).toBeGreaterThanOrEqual(1);
      const report = analyzeSkill(s, { id: 'f5-phrase', subject: 'francais', grade: '5e' });
      expect(report.counts).toEqual({});
    },
  );
});

describe('banques et réponses : comprendre la phrase', () => {
  it('chaque phrase contient le signe étudié ; le complément détaché ouvre la phrase', () => {
    const present = (texte: string, s: keyof typeof SIGNES) =>
      SIGNES[s].symbole.split(' ').every((c) => texte.includes(c));
    for (const u of USAGES) {
      expect(present(u.texte, u.signe), u.texte).toBe(true);
      if (u.emploi === 'tete') expect(u.texte.startsWith(`${u.groupe},`), u.texte).toBe(true);
    }
    for (const m of MULTIPLES) {
      for (const q of m.questions) expect(present(m.texte, q.signe), m.texte).toBe(true);
      expect(new Set(m.questions.map((q) => q.signe)).size).toBe(m.questions.length);
    }
    for (const q of tirages('f5-ponctuation', 3)) {
      const m = MULTIPLES.find((x) => x.texte === ligne(q));
      const attendus = m?.questions.filter((x) => SIGNES[x.signe].ecrit.some((e) => juste(q, e)));
      expect(attendus).toHaveLength(1);
    }
  });

  it('négations : « ne » ou « n’ » toujours présent ; la phrase sans « ne » est refusée', () => {
    for (const n of [...NEGATIONS, ...NEGATIONS_PIEGES]) {
      expect(/(^| )(ne |n’)/i.test(n.negative), n.negative).toBe(true);
      for (const [faux] of n.pieges) expect(faux).not.toBe(n.negative);
    }
    for (const level of [3, 4] as const)
      for (const q of tirages('f5-formes-phrases', level)) {
        expect(juste(q, attendu(q))).toBe(true);
        expect(juste(q, attendu(q).replace('’', "'"))).toBe(true);
        expect(juste(q, citee(q))).toBe(false);
      }
  });

  it('simple, complexe, non verbale : chaque verbe annoncé figure dans sa phrase', () => {
    for (const a of [...SIMPLES, ...SIMPLES_PIEGES]) expect(a.verbes).toHaveLength(1);
    for (const a of [...COMPLEXES, ...COMPLEXES_PIEGES]) expect(a.verbes).toHaveLength(2);
    for (const a of NON_VERBALES) expect(a.verbes).toHaveLength(0);
    for (const a of [...SIMPLES, ...SIMPLES_PIEGES, ...COMPLEXES, ...COMPLEXES_PIEGES]) {
      let reste = a.texte;
      for (const v of a.verbes) {
        expect(reste, a.texte).toContain(v);
        reste = reste.slice(reste.indexOf(v) + v.length);
      }
    }
  });

  it('juxtaposition et coordination : la bonne conjonction passe, l’autre échoue', () => {
    for (const q of tirages('f5-juxtaposition-coordination', 3)) {
      const c = COORDONNEES.find((x) => q.prompt.includes(`${x.a} … ${x.b}`));
      if (!c) throw new Error('phrase inconnue');
      expect(juste(q, c.mot)).toBe(true);
      expect(juste(q, 'donc')).toBe(false);
      expect(texteCoord(c)).toContain(` ${c.mot} `);
    }
    for (const q of tirages('f5-juxtaposition-coordination', 4)) {
      const j = JUXTAPOSEES.find((x) => texteJuxta(x) === citee(q));
      if (!j) throw new Error('phrase inconnue');
      const autre = motDe(j) === 'car' ? 'mais' : 'car';
      expect(juste(q, `${j.a}, ${motDe(j)} ${j.b}.`)).toBe(true);
      expect(juste(q, `${j.a} ${motDe(j)} ${j.b}`)).toBe(true);
      expect(juste(q, `${j.a}, ${autre} ${j.b}.`)).toBe(false);
    }
  });
});

describe('banques et réponses : constituants de la phrase', () => {
  it('chaque groupe annoncé figure dans sa phrase', () => {
    for (const p of CIRCONSTANCIEES) {
      for (const c of p.complements) expect(p.texte).toContain(c.groupe);
      expect(new Set(p.complements.map((c) => c.type)).size).toBe(2);
    }
    for (const d of DELICATES) {
      expect(d.texte.toLowerCase()).toContain(d.reponse.toLowerCase());
      expect(d.texte).toContain(d.verbe);
    }
    for (const x of INSERES) expect(x.texte.toLowerCase()).toContain(etendu(x.groupe));
    for (const g of GROUPES) {
      expect(etendu(g).split(' ')).toContain(g.nom);
      expect(minimal(g)).toBe(`${g.det} ${g.nom}`);
    }
  });

  it('le pronom qui remplace le COD s’accorde avec son déterminant', () => {
    for (const c of COD) {
      if (c.pronom) expect(c.groupe.startsWith(`${c.pronom} `), c.groupe).toBe(true);
    }
  });

  it('une seule préposition, un seul adverbe et un seul subordonnant annoncés par phrase', () => {
    const toutes = (cle: 'preposition' | 'adverbe' | 'subordonnant') => new Set(LIAISONS.map((l) => l[cle]));
    for (const l of LIAISONS)
      for (const cle of ['preposition', 'adverbe', 'subordonnant'] as const) {
        expect(compte(l.texte, l[cle]), `${l.texte} ${l[cle]}`).toBe(1);
        // Aucun autre mot de la même classe, connu des banques, dans la phrase.
        for (const autre of toutes(cle))
          if (autre !== l[cle]) expect(compte(l.texte, autre), `${l.texte} ${autre}`).toBe(0);
      }
  });

  it('déterminants et pronoms : les mots visés précèdent bien le mot annoncé', () => {
    for (const e of EMPLOIS_MOTS) expect(e.texte).toContain(`${e.mot} ${e.suivant}`);
    for (const p of PAIRES)
      for (const [mot, suivant] of [p.premier, p.second]) expect(p.texte).toContain(`${mot} ${suivant}`);
    for (const d of DOUBLES)
      for (const t of [...d.determinant, ...d.pronom]) expect(compte(t, d.mot), t).toBeGreaterThanOrEqual(1);
    for (const s of SEULS_PRONOMS) expect(compte(s.texte, s.pronom), s.texte).toBe(1);
    for (const q of tirages('f5-determinant-pronom', 4)) {
      const s = SEULS_PRONOMS.find((x) => x.texte === ligne(q));
      expect(attendu(q)).toBe(s?.pronom);
      expect(juste(q, s?.determinant ?? '')).toBe(false);
    }
  });

  it('pronoms et antécédents figurent dans leurs phrases', () => {
    for (const p of PRONOMS) expect(p.texte).toContain(p.pronom);
    for (const p of DEUX_PRONOMS) {
      const liste = Object.values(p.pronoms);
      expect(liste).toHaveLength(2);
      for (const x of liste) expect(p.texte).toContain(x);
    }
    for (const a of ANTECEDENTS) {
      expect(a.texte.startsWith(a.antecedent)).toBe(true);
      expect(compte(a.texte, a.pronom), a.texte).toBeGreaterThanOrEqual(1);
    }
  });
});
