import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { NOTIONS, SKILLS, SOURCE } from './monde-1945.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];

const questions = (id: string, level: Level, count = 150): Question[] => {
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

const ecrites = (n: (typeof NOTIONS)[number]) => [
  ...n.libres.map((l) => ({ ...l, montre: l.q })),
  ...n.docs.flatMap((d) => d.qs.map((q) => ({ ...q, montre: [d.title, ...d.lines, q.q].join(' ') }))),
];

const preuves = (n: (typeof NOTIONS)[number]) => [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs), ...n.frise];

/** La réponse figure-t-elle, en mots entiers, dans le texte montré ? */
const contient = (texte: string, reponse: string) =>
  new RegExp(`(?<!\\p{L}|\\d)${reponse.toLowerCase().replace(/\./g, '\\.')}(?!\\p{L}|\\d)`, 'u').test(
    texte.toLowerCase(),
  );

describe('histoire 3e — Le monde depuis 1945', () => {
  it('repasse : mêmes identifiants, 5 niveaux, version 2, un sens conforme par notion', () => {
    expect(SKILLS.map((s) => s.id)).toEqual([
      'h3-decolonisation',
      'h3-guerre-froide',
      'h3-projet-europeen',
      'h3-apres-1989',
    ]);
    for (const s of SKILLS) {
      expect([s.levels, s.version, s.sens?.length], s.id).toEqual([5, 2, 1]);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('cite pour chaque fait une source du registre, déclarée par la notion, et une citation', () => {
    NOTIONS.forEach((n, i) => {
      expect(SKILLS[i]!.lesson.sources, n.id).toContain(SOURCE);
      for (const p of preuves(n)) {
        expect(getSource(p.source!), p.source).toBeDefined();
        expect(SKILLS[i]!.lesson.sources, n.id).toContain(p.source);
        expect(p.quote.trim().length, n.id).toBeGreaterThan(10);
      }
    });
  });

  it('prévoit des erreurs typiques expliquées et assez de matière', () => {
    for (const n of NOTIONS) {
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(8);
      expect(n.paires3.length, n.id).toBe(3);
      expect(n.paires5.length, n.id).toBe(5);
      expect(n.libres.length, n.id).toBeGreaterThanOrEqual(5);
      expect(n.docs.length, n.id).toBeGreaterThanOrEqual(3);
      for (const f of n.faits) expect(f.wrong.length, n.id).toBeGreaterThanOrEqual(3);
      for (const l of ecrites(n)) expect(l.traps.length, n.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('range chaque frise du plus ancien au plus récent, comme la réponse', () => {
    for (const n of NOTIONS) {
      const years = n.frise.map((r) => Number(/\d{4}/.exec(r.date)![0]));
      expect(
        [...new Set(years)].sort((a, b) => a - b),
        n.id,
      ).toEqual(years);
      expect(n.ordre!.reponse.match(/\d{4}/g), n.id).toEqual(n.frise.flatMap((r) => r.date.match(/\d{4}/g)));
    }
  });

  it('produit des questions valides et différentes à chaque niveau', () => {
    for (const s of SKILLS) {
      const prompts = LEVELS.map((level) => {
        const qs = questions(s.id, level);
        expect(validateVariants(qs), `${s.id} niveau ${level}`).toEqual([]);
        return [...new Set(qs.map((q) => q.prompt))].sort().join('|');
      });
      expect(new Set(prompts).size, s.id).toBe(5);
    }
  });

  it('fait écrire la réponse au niveau 5, à partir d’un document', () => {
    for (const s of SKILLS) {
      for (const q of questions(s.id, 5, 30)) {
        expect([q.answer.kind, q.figure?.kind], s.id).toEqual(['text', 'document']);
      }
    }
  });

  it('accepte les réponses écrites justes et refuse leurs pièges', () => {
    for (const [i, n] of NOTIONS.entries()) {
      const posees = [...questions(SKILLS[i]!.id, 4), ...questions(SKILLS[i]!.id, 5)];
      for (const l of ecrites(n)) {
        const question = posees.find((q) => q.prompt.endsWith(l.q))!;
        for (const text of l.accepted) expect(check(question, { kind: 'text', text }).correct, text).toBe(true);
        for (const t of l.traps) expect(check(question, { kind: 'text', text: t.text }).correct, t.text).toBe(false);
      }
    }
  });

  it('ni la consigne, ni le document, ni l’indice ne contiennent une réponse acceptée', () => {
    for (const n of NOTIONS) {
      for (const l of ecrites(n)) {
        for (const answer of l.accepted) {
          expect(contient(`${l.montre} ${l.indice}`, answer), `${l.q} → ${answer}`).toBe(false);
        }
      }
      for (const f of n.faits) {
        const [avant, apres, accepted] = f.gap;
        for (const answer of accepted) {
          expect(contient(`${avant} … ${apres} ${f.indice}`, answer), `${avant} → ${answer}`).toBe(false);
        }
        expect(contient(f.indice, f.a), f.q).toBe(false);
      }
    }
  });

  it('le détecteur ne signale plus rien et la dernière bulle donne la réponse en gras', () => {
    for (const s of SKILLS) {
      const report = analyzeSkill(s, { id: 'h3-monde-depuis-1945', subject: 'histoire', grade: '3e' });
      expect({ id: s.id, counts: report.counts, words: report.words }).toEqual({ id: s.id, counts: {}, words: [] });
      for (const level of LEVELS) {
        for (const q of questions(s.id, level, 30)) expect(q.steps.at(-1), `${s.id} N${level}`).toContain('**');
      }
    }
  });

  it('accepte les variantes justes des textes à trous du niveau 3', () => {
    const cas: readonly [string, string, readonly string[], readonly string[]][] = [
      ['h3-decolonisation', 'première conférence afro-asiatique', ['Bandung', 'Bandoeng'], ['Évian']],
      ['h3-guerre-froide', 'Les deux superpuissances', ['URSS', 'l’URSS', 'Union soviétique'], ['Chine']],
      ['h3-projet-europeen', 'La CECA réunit', ['six', '6'], ['douze']],
      ['h3-apres-1989', 'disparition de l’', ['URSS', 'Union soviétique'], ['ONU']],
    ];
    for (const [id, extrait, justes, fausses] of cas) {
      const question = questions(id, 3).find((q) => q.prompt.includes(extrait))!;
      expect(question, extrait).toBeDefined();
      for (const text of justes) expect(check(question, { kind: 'cloze', answers: [text] }).correct, text).toBe(true);
      for (const text of fausses) expect(check(question, { kind: 'cloze', answers: [text] }).correct, text).toBe(false);
    }
  });

  it('définit au glossaire chaque terme en gras des mémos', () => {
    for (const n of NOTIONS) {
      for (const term of n.memo.flatMap(boldTerms)) {
        expect(isDefined(term, SUBJECT_GLOSSARIES.histoire!), term).toBe(true);
      }
    }
  });
});
