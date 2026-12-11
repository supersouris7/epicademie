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
  CONJONCTIVES,
  CONJONCTIVES_PIEGES,
  ENUMERATIONS,
  IMBRIQUEES,
  INDIRECTES,
  LIEES,
  PASSAGES,
  PHRASES_QUE,
  FAITS_SUBORDINATION_4E,
  RELATIVES,
  RELATIVES_ELOIGNEES,
  SUBORDONNEE_APRES,
  SUBORDONNEE_AVANT,
  SUBORDONNEE_INSEREE,
} from './subordination-4e.donnees.ts';
import {
  APPOSITIONS,
  AUTRES_DETAILS,
  CONJ,
  DOUBLES_CC,
  ETENDUS,
  FAITS_FONCTIONS_4E,
  GROUPES_CC,
  PRONOMS_COMPOSES,
  PRONOMS_SIMPLES,
  PROPOSITIONS_CC,
  SI_QUESTIONS,
  SUB_COURANTES,
  SUB_RARES,
} from './fonctions-4e.donnees.ts';
import { F4_FONCTIONS } from './fonctions-4e.ts';
import { F4_SUBORDINATION } from './subordination-4e.ts';

const skills = [...F4_SUBORDINATION, ...F4_FONCTIONS];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));
const juste = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;
const ligne = (q: Question) => (q.figure?.kind === 'document' ? (q.figure.lines[0] ?? '') : '');
const attendu = (q: Question) => (q.answer.kind === 'text' ? (q.answer.accepted[0] ?? '') : '');
const contient = (phrase: string, groupe: string) => expect(phrase, groupe).toContain(groupe);

describe('francais 4e — la subordination et les fonctions', () => {
  it('les dix notions du référentiel, à 5 niveaux', () => {
    expect(skills.map((s) => s.id)).toEqual([
      'f4-principale-subordonnee',
      'f4-subordonnee-relative',
      'f4-subordonnee-conjonctive',
      'f4-interrogative-indirecte',
      'f4-point-virgule',
      'f4-fonctions-subordonnees',
      'f4-opposition-condition',
      'f4-apposition',
      'f4-groupe-nominal-etendu',
      'f4-mots-subordonnants',
    ]);
    for (const s of skills) expect(s.levels).toBe(5);
  });

  it('faits, notions et sens citent des sources du registre ; les termes en gras sont définis', () => {
    for (const f of [...FAITS_SUBORDINATION_4E, ...FAITS_FONCTIONS_4E]) {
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
        expect(
          new Set(qs.map((q) => JSON.stringify([q.prompt, q.figure, q.answer]))).size,
          `${id} N${level}`,
        ).toBeGreaterThanOrEqual(6);
        if (qs.every((q) => q.traps.length >= 2)) niveauxAvecPieges++;
      }
      expect(niveauxAvecPieges).toBeGreaterThanOrEqual(1);
      const report = analyzeSkill(s, { id: 'f4-subordination', subject: 'francais', grade: '4e' });
      expect(report.counts).toEqual({});
    },
  );
});

describe('banques : la subordination', () => {
  it('chaque proposition annoncée figure dans sa phrase ; la principale est la phrase sans la subordonnée', () => {
    const mots = (t: string) => t.replace(/[.,]/g, '').split(' ').filter(Boolean).join(' ');
    for (const c of [...SUBORDONNEE_APRES, ...SUBORDONNEE_AVANT, ...SUBORDONNEE_INSEREE]) {
      contient(c.phrase, c.subordonnee);
      contient(c.phrase, c.groupe);
      expect(c.subordonnee.startsWith(c.mot), c.phrase).toBe(true);
      expect(mots(c.phrase.replace(c.subordonnee, '')), c.phrase).toBe(mots(c.principale));
    }
    for (const p of IMBRIQUEES) {
      contient(p.phrase, p.seconde);
      contient(p.phrase, p.verbe);
      contient(p.phrase.toLowerCase(), p.appui[0]);
    }
    for (const r of [...RELATIVES, ...RELATIVES_ELOIGNEES]) {
      contient(r.phrase, r.relative);
      expect(r.relative.startsWith(r.pronom), r.phrase).toBe(true);
      contient(r.phrase.toLowerCase(), r.antecedent[0]);
      for (const a of r.autres) contient(r.phrase.toLowerCase(), a.toLowerCase());
    }
    for (const c of [...CONJONCTIVES, ...CONJONCTIVES_PIEGES]) {
      contient(c.phrase, c.conjonctive);
      contient(c.phrase, c.verbe);
      expect(c.conjonctive.startsWith('que ')).toBe(true);
    }
    for (const c of CONJONCTIVES_PIEGES) contient(c.phrase, c.relative);
    for (const p of PHRASES_QUE) contient(p.phrase, `${p.avant} que `);
    for (const x of INDIRECTES) {
      contient(x.phrase, x.subordonnee);
      expect(x.subordonnee.startsWith(x.mot)).toBe(true);
      expect(x.phrase).not.toContain('?');
    }
  });

  it('interrogation indirecte N4 : la phrase entière passe ; l’inversion et le point d’interrogation échouent', () => {
    for (const q of tirages('f4-interrogative-indirecte', 4)) {
      const p = PASSAGES.find((x) => ligne(q) === `Question : ${x.directe}`);
      if (!p) throw new Error('question inconnue');
      expect(juste(q, p.fin)).toBe(true);
      expect(juste(q, `Je te demande ${p.fin}.`)).toBe(true);
      expect(juste(q, p.inversee)).toBe(false);
      expect(juste(q, `${p.fin} ?`)).toBe(false);
    }
  });

  it('principale N4 : le point final est accepté', () => {
    for (const q of tirages('f4-principale-subordonnee', 4)) expect(juste(q, `${attendu(q)}.`)).toBe(true);
  });

  it('conjonctive N5 : le rôle de chaque « que » suit sa place dans la phrase', () => {
    for (const q of tirages('f4-subordonnee-conjonctive', 5)) {
      if (q.answer.kind !== 'cloze' || q.figure?.kind !== 'document') throw new Error('forme inattendue');
      const { blanks } = q.answer;
      q.figure.lines.forEach((phrase, i) => {
        const c = CONJONCTIVES_PIEGES.find((x) => x.phrase === phrase);
        if (!c) throw new Error('phrase inconnue');
        const places = [c.relative, c.conjonctive].sort((a, b) => phrase.indexOf(a) - phrase.indexOf(b));
        places.forEach((groupe, j) => {
          const b = blanks[2 * i + j];
          expect(b?.mode === 'list' ? b.options[b.correct] : '', phrase).toBe(
            groupe === c.relative ? 'pronom relatif' : 'conjonction de subordination',
          );
        });
      });
    }
  });

  it('point-virgule : une seule place juste', () => {
    for (const q of tirages('f4-point-virgule', 3)) {
      const l = LIEES.find((x) => ligne(q) === `${x.a} ${x.b}.`);
      if (!l) throw new Error('phrase inconnue');
      expect(juste(q, `${attendu(q)} ;`)).toBe(true);
      expect(juste(q, l.b.split(' ')[0] ?? '')).toBe(false);
    }
    for (const e of ENUMERATIONS) {
      expect(e.premiere).toContain(',');
      expect(e.seconde).toContain(',');
    }
    for (const q of tirages('f4-point-virgule', 4))
      expect(ENUMERATIONS.some((e) => e.premiere.endsWith(` ${attendu(q)}`))).toBe(true);
  });
});

describe('banques : les fonctions', () => {
  it('chaque groupe annoncé figure dans sa phrase', () => {
    for (const x of [...SUB_COURANTES, ...SUB_RARES]) contient(x.phrase, x.sub);
    for (const c of [...PROPOSITIONS_CC, ...GROUPES_CC, ...DOUBLES_CC]) {
      contient(c.phrase, c.groupe);
      expect(c.groupe.startsWith(c.mot), c.phrase).toBe(true);
    }
    for (const q of SI_QUESTIONS) contient(q.phrase, q.groupe);
    for (const d of [...APPOSITIONS, ...AUTRES_DETAILS]) contient(d.phrase, d.groupe);
    for (const d of APPOSITIONS) expect(d.phrase, d.phrase).toContain(',');
    for (const d of AUTRES_DETAILS) expect(d.phrase, d.phrase).not.toContain(',');
    for (const e of ETENDUS) {
      contient(e.phrase, e.gn);
      for (const part of [e.noyau, e.epithete, e.complement, ...(e.relative ? [e.relative] : [])]) contient(e.gn, part);
    }
    for (const m of [...CONJ, ...PRONOMS_SIMPLES, ...PRONOMS_COMPOSES]) {
      contient(m.phrase, m.mot);
      for (const a of m.autres) contient(m.phrase, a);
    }
  });

  it('opposition N4 : « concession » vaut « opposition » ; une autre valeur échoue', () => {
    for (const q of tirages('f4-opposition-condition', 4)) {
      if (attendu(q) !== 'opposition') continue;
      expect(juste(q, 'Concession')).toBe(true);
      expect(juste(q, 'condition')).toBe(false);
    }
  });

  it('fonctions N3 : « COD » et « complément d’objet direct » passent', () => {
    for (const q of tirages('f4-fonctions-subordonnees', 3)) {
      if (attendu(q) !== 'complément d’objet direct') continue;
      expect(juste(q, 'cod')).toBe(true);
      expect(juste(q, "complément d'objet direct")).toBe(true);
      expect(juste(q, 'sujet')).toBe(false);
    }
  });

  it('pronoms composés N4 : la conjonction de la phrase est refusée', () => {
    for (const q of tirages('f4-mots-subordonnants', 4)) {
      const m = PRONOMS_COMPOSES.find((x) => x.phrase === ligne(q));
      expect(attendu(q)).toBe(m?.mot);
      expect(juste(q, 'que')).toBe(false);
    }
  });
});
