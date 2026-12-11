import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { validateVariants } from '../validate.ts';
import type { Level, Question } from '../types.ts';
import { F4_ORTHOGRAPHE } from './orthographe-4e.ts';
import { F4_VOCABULAIRE } from './vocabulaire-4e.ts';
import {
  ELEMENTS,
  GLISSEMENTS,
  HOMONYMES,
  LOCUTIONS,
  MOTS_SAVANTS,
  PAIRES,
  POLYSEMIQUES,
  SERIES,
  TERMES,
  TOUS_LES_FAITS_VOCABULAIRE_4E,
} from './vocabulaire-4e.donnees.ts';
import {
  FAMILLES,
  HOMOPHONES,
  PHRASES_DOUBLES,
  PHRASES_VERBES,
  TOUS_LES_FAITS_ORTHOGRAPHE_4E,
} from './orthographe-4e.donnees.ts';

const skills = [...F4_VOCABULAIRE, ...F4_ORTHOGRAPHE];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const tirages = (id: string, level: Level) => Array.from({ length: 120 }, (_, seed) => generate(id, level, seed));
const juste = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;

describe('francais 4e — vocabulaire et orthographe', () => {
  it('les dix notions du lot, à 5 niveaux, avec leur sens', () => {
    expect(skills.map((s) => s.id)).toEqual([
      'f4-lexique-theatre-roman',
      'f4-locutions-glissements',
      'f4-composition-mots',
      'f4-degres-intensite',
      'f4-polysemie-homonymie-connotation',
      'f4-figures-style',
      'f4-homophones-grammaticaux',
      'f4-accords-dictee',
      'f4-participe-infinitif',
      'f4-mots-meme-famille',
    ]);
    for (const s of skills) {
      expect(s.levels, s.id).toBe(5);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('faits, sources et termes en gras : tout est dans le registre et défini', () => {
    for (const f of [...TOUS_LES_FAITS_VOCABULAIRE_4E(), ...TOUS_LES_FAITS_ORTHOGRAPHE_4E()]) {
      expect(getSource(f.source), `${f.id} : ${f.source}`).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(0);
    }
    for (const s of skills) {
      expect(s.lesson.sources, s.id).toContain('francais-cycle4-2026');
      for (const id of s.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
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
      const report = analyzeSkill(s, {
        id:
          id.startsWith('f4-homophones') || /accords-dictee|participe|famille/.test(id)
            ? 'f4-orthographe'
            : 'f4-vocabulaire',
        subject: 'francais',
        grade: '4e',
      });
      expect(report.counts).toEqual({});
    },
  );
});

describe('banques : vocabulaire', () => {
  it('chaque terme du théâtre et du roman a un fait, une situation et une définition distincte', () => {
    expect(new Set(TERMES.map((t) => t.definition)).size).toBe(TERMES.length);
    for (const t of TERMES) expect(t.situation.avant.toLowerCase(), t.mot).not.toContain(t.mot);
  });

  it('niveau 3 : le mot est accepté avec ou sans article et sans accents ; un autre terme est refusé', () => {
    const vus = new Set<string>();
    for (const q of tirages('f4-lexique-theatre-roman', 3)) {
      if (q.answer.kind !== 'text') throw new Error('forme inattendue');
      const bon = q.answer.accepted[0] ?? '';
      vus.add(bon);
      const t = TERMES.find((x) => x.mot === bon);
      expect(t, bon).toBeDefined();
      expect(juste(q, bon.toUpperCase())).toBe(true);
      expect(
        juste(q, `l’${bon}`) ||
          juste(q, `le ${bon}`) ||
          juste(q, `la ${bon}`) ||
          juste(q, `une ${bon}`) ||
          juste(q, `un ${bon}`),
      ).toBe(true);
      expect(juste(q, bon.normalize('NFD').replace(/\p{M}/gu, ''))).toBe(true);
      for (const autre of TERMES.filter((x) => x.mot !== bon)) expect(juste(q, autre.mot), autre.mot).toBe(false);
    }
    expect(vus.size).toBe(TERMES.length);
  });

  it('locutions : le mot manquant complète bien la locution annoncée', () => {
    for (const l of LOCUTIONS) {
      if (l.forme === 'donner un coup de main') continue;
      expect(l.forme, l.forme).toContain(l.trou.mot);
    }
    for (const q of tirages('f4-locutions-glissements', 3)) {
      for (const t of q.traps) if ('text' in t) expect(juste(q, t.text)).toBe(false);
    }
    expect(new Set(GLISSEMENTS.map((g) => g.mot)).size).toBe(GLISSEMENTS.length);
  });

  it('composition : chaque mot savant est bien formé de ses deux éléments', () => {
    for (const m of MOTS_SAVANTS) {
      const debut = ELEMENTS.find((e) => e.forme === m.debut);
      const fin = ELEMENTS.find((e) => e.forme === m.fin);
      expect(debut && fin, m.mot).toBeTruthy();
      expect(m.mot.replace(/[éèêë]/g, 'e'), m.mot).toContain(m.debut.replace(/-/g, '').replace(/[éèêë]/g, 'e'));
      expect(m.mot.replace(/[éèêë]/g, 'e'), m.mot).toContain(m.fin.replace(/-/g, ''));
    }
  });

  it('composition N3 : le sens de l’élément est accepté ; l’autre sens est refusé', () => {
    for (const q of tirages('f4-composition-mots', 3)) {
      const e = ELEMENTS.find((x) => q.prompt.includes(`« ${x.forme} »`));
      if (!e) throw new Error('élément inconnu');
      for (const s of e.sens) expect(juste(q, s), s).toBe(true);
      for (const autre of ELEMENTS.filter((x) => x.forme !== e.forme && !x.sens.includes(x.sens[0] ?? '')))
        expect(juste(q, autre.sens[0] ?? ''), autre.forme).toBe(false);
    }
  });

  it('intensité : chaque série va du plus faible au plus fort, avec une phrase par mot', () => {
    for (const s of SERIES) {
      expect(s.mots).toHaveLength(3);
      expect(s.phrases).toHaveLength(3);
      for (let i = 0; i < 3; i++) {
        const p = s.phrases[i];
        expect(`${p?.avant}${p?.apres}`.toLowerCase(), s.id).not.toContain(s.mots[i] ?? '?');
      }
    }
  });

  it('intensité N3 : seul l’ordre du plus faible au plus fort est juste', () => {
    for (const q of tirages('f4-degres-intensite', 3)) {
      if (q.answer.kind !== 'order') throw new Error('forme inattendue');
      expect(check(q, { kind: 'order', order: [...q.answer.correct] }).correct).toBe(true);
      expect(check(q, { kind: 'order', order: [...q.answer.correct].reverse() }).correct).toBe(false);
    }
  });

  it('polysémie : deux sens distincts par mot ; les homonymes se prononcent pareil', () => {
    for (const p of POLYSEMIQUES) {
      expect(p.sens[0].definition).not.toBe(p.sens[1].definition);
      for (const s of p.sens) expect(s.phrase.toLowerCase(), p.mot).toContain(p.mot);
    }
    for (const f of HOMONYMES) {
      expect(f.faits).toHaveLength(f.mots.length);
      for (const ph of f.phrases) expect(f.mots, ph.mot).toContain(ph.mot);
    }
    for (const p of PAIRES) expect(p.situation.toLowerCase()).not.toContain(p.negatif);
  });

  it('connotation N4 : le mot favorable ou défavorable demandé est seul accepté', () => {
    for (const q of tirages('f4-polysemie-homonymie-connotation', 4)) {
      if (q.answer.kind !== 'text') continue;
      const bon = q.answer.accepted[0] ?? '';
      const paire = PAIRES.find((p) => p.positif === bon || p.negatif === bon);
      if (!paire) continue;
      const autre = paire.positif === bon ? paire.negatif : paire.positif;
      expect(juste(q, bon)).toBe(true);
      expect(juste(q, autre)).toBe(false);
    }
  });

  it('figures de style N3 : le nom est accepté avec ou sans article ; une autre figure est refusée', () => {
    const noms = ['comparaison', 'métaphore', 'personnification'];
    for (const q of tirages('f4-figures-style', 3)) {
      if (q.answer.kind !== 'text') throw new Error('forme inattendue');
      const bon = q.answer.accepted[0] ?? '';
      expect(juste(q, bon.toUpperCase())).toBe(true);
      expect(juste(q, `une ${bon}`)).toBe(true);
      for (const n of noms.filter((x) => x !== bon)) expect(juste(q, n), n).toBe(false);
    }
  });
});

describe('banques : orthographe', () => {
  it('homophones N3 : un seul mot de la série est juste', () => {
    for (const f of HOMOPHONES) {
      for (const ph of f.phrases) {
        expect(
          f.mots.map((m) => m.mot),
          ph.mot,
        ).toContain(ph.mot);
      }
    }
    for (const q of tirages('f4-homophones-grammaticaux', 3)) {
      if (q.answer.kind !== 'text') throw new Error('forme inattendue');
      const bon = q.answer.accepted[0] ?? '';
      const f = HOMOPHONES.find((x) => x.mots.some((m) => m.mot === bon));
      if (!f) throw new Error('famille inconnue');
      for (const m of f.mots) expect(juste(q, m.mot), m.mot).toBe(m.mot === bon);
    }
  });

  it('participe ou infinitif : la terminaison -er ou -é, chaque verbe a les deux formes', () => {
    for (const p of PHRASES_VERBES) {
      expect(p.inf).toMatch(/er$/);
      expect(p.part).toBe(`${p.inf.slice(0, -2)}é`);
    }
    for (const d of PHRASES_DOUBLES) {
      expect(d.a[1]).toBe(`${d.a[0].slice(0, -2)}é`);
      expect(d.b[1]).toBe(d.b[0]);
    }
    for (const q of tirages('f4-participe-infinitif', 3)) {
      if (q.answer.kind !== 'text') throw new Error('forme inattendue');
      const bon = q.answer.accepted[0] ?? '';
      expect(['er', 'é']).toContain(bon);
      expect(juste(q, bon)).toBe(true);
      expect(juste(q, `-${bon}`)).toBe(true);
      expect(juste(q, bon === 'er' ? 'é' : 'er')).toBe(false);
      expect(juste(q, bon === 'é' ? 'e' : 'ez')).toBe(false);
    }
  });

  it('familles : la lettre muette est celle du radical ; chaque intrus a sa source', () => {
    for (const f of FAMILLES) {
      if (f.muette) expect(f.racine.endsWith(f.muette), f.racine).toBe(true);
      if (f.phrase && f.muette) {
        expect(`${f.phrase.avant}${f.muette}`.toLowerCase(), f.racine).toContain(f.racine);
      }
      if (f.intrus)
        expect(
          getSource(TOUS_LES_FAITS_ORTHOGRAPHE_4E().find((x) => x.id === f.intrus?.faitId)?.source ?? ''),
        ).toBeDefined();
    }
  });

  it('accords en dictée N3 : le mot attendu seul est juste', () => {
    for (const q of tirages('f4-accords-dictee', 3)) {
      if (q.answer.kind !== 'cloze') throw new Error('forme inattendue');
      const bonnes = q.answer.blanks.map((b) => (b.mode === 'text' ? (b.accepted[0] ?? '') : ''));
      expect(check(q, { kind: 'cloze', answers: bonnes }).correct).toBe(true);
      expect(check(q, { kind: 'cloze', answers: bonnes.map((b) => `${b}x`) }).correct).toBe(false);
    }
  });
});
