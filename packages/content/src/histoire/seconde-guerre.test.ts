import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { NOTIONS, SKILLS, SOURCE } from './seconde-guerre.ts';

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

describe('histoire 3e — La Seconde Guerre mondiale', () => {
  it('repasse : mêmes identifiants, 5 niveaux, version 2, un sens conforme par notion', () => {
    expect(SKILLS.map((s) => s.id)).toEqual([
      'h3-guerre-aneantissement',
      'h3-genocide-juifs-tsiganes',
      'h3-france-occupee',
      'h3-vichy-resistance',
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
      const report = analyzeSkill(s, { id: 'h3-seconde-guerre', subject: 'histoire', grade: '3e' });
      expect({ id: s.id, counts: report.counts, words: report.words }).toEqual({ id: s.id, counts: {}, words: [] });
      for (const level of LEVELS) {
        for (const q of questions(s.id, level, 30)) expect(q.steps.at(-1), `${s.id} N${level}`).toContain('**');
      }
    }
  });

  it('rend univoques les textes à trous ou accepte leurs variantes justes', () => {
    const cas: readonly [string, string, readonly string[], readonly string[]][] = [
      ['h3-guerre-aneantissement', 'Hitler attaque l’', ['URSS', 'Union soviétique'], ['Pologne']],
      ['h3-genocide-juifs-tsiganes', 'juive et ', ['tsigane', 'tzigane'], ['arménienne']],
      ['h3-genocide-juifs-tsiganes', 'Au mot « Holocauste »', ['Shoah'], ['Holocauste']],
      ['h3-france-occupee', 'veut siéger hors', ['libre', 'sud', 'non occupée'], ['occupée']],
      ['h3-france-occupee', 'Bordeaux, tenue', ['occupée', 'occupee'], ['libre']],
      ['h3-vichy-resistance', 'au service de l’occupant', ['collaboration'], ['résistance']],
    ];
    for (const [id, extrait, justes, fausses] of cas) {
      const question = questions(id, 3).find((q) => q.prompt.includes(extrait))!;
      expect(question, extrait).toBeDefined();
      for (const text of justes) expect(check(question, { kind: 'cloze', answers: [text] }).correct, text).toBe(true);
      for (const text of fausses) expect(check(question, { kind: 'cloze', answers: [text] }).correct, text).toBe(false);
    }
  });

  it('traite le génocide avec des chiffres attribués, sans réponse dans l’énoncé', () => {
    const genocide = NOTIONS.find((n) => n.id === 'h3-genocide-juifs-tsiganes')!;
    const bilan = genocide.faits.find((f) => f.q.startsWith('Combien de Juifs'))!;
    expect([bilan.a, bilan.source]).toEqual(['environ 6 millions', 'un-memorial-shoah-faq']);
    const roms = genocide.faits.find((f) => f.a === 'plus de 500 000')!;
    expect(roms.gap[0]).toContain('estimation citée par le Parlement européen');
    for (const l of genocide.libres) expect(l.q).not.toMatch(/Roms/);
    const camp = genocide.libres.find((l) => l.accepted.includes('Auschwitz'))!;
    expect(camp.accepted).toContain('Auschwitz-Birkenau');
  });

  it('définit au glossaire chaque terme en gras des mémos', () => {
    for (const n of NOTIONS) {
      for (const term of n.memo.flatMap(boldTerms)) {
        expect(isDefined(term, SUBJECT_GLOSSARIES.histoire!), term).toBe(true);
      }
    }
  });
});
