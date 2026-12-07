import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { createRng } from '../rng.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { NOTIONS, SKILLS, SOURCE } from './reperes-5e.ts';

type Notion = (typeof NOTIONS)[number];

const SAISIE: Level = 4;
const DOCUMENT: Level = 5;

const ecrites = (n: Notion) => [
  ...n.libres.map((l) => ({ ...l, montre: l.q, level: SAISIE })),
  ...n.docs.flatMap((d) => d.qs.map((q) => ({ ...q, montre: [d.title, ...d.lines, q.q].join(' '), level: DOCUMENT }))),
];

/** La réponse figure-t-elle, en mots entiers, dans le texte montré ? */
const contient = (texte: string, reponse: string) =>
  new RegExp(`(?<!\\p{L}|\\d)${reponse.toLowerCase()}(?!\\p{L}|\\d)`, 'u').test(texte.toLowerCase());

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

const preuves = (n: (typeof NOTIONS)[number]) => [
  ...n.faits,
  ...n.libres,
  ...n.docs.flatMap((d) => d.qs),
  ...(n.frise ?? []),
];

describe('histoire 5e — Repères de 5e', () => {
  it('propose les quatre notions du référentiel, en 5 niveaux', () => {
    expect(SKILLS.map((s) => s.id)).toEqual([
      'h5-reperes-chronologiques',
      'h5-frise',
      'h5-acteurs-lieux',
      'h5-vocabulaire-historique',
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
      for (const f of n.faits) expect(f.wrong.length, n.id).toBeGreaterThanOrEqual(3);
      for (const l of ecrites(n)) expect(l.traps.length, l.q).toBeGreaterThanOrEqual(2);
    }
  });

  it('range chaque frise du plus ancien au plus récent', () => {
    for (const n of NOTIONS.filter((x) => x.frise)) {
      const years = n.frise!.map((r) => Number(/\d{3,4}/.exec(r.date)![0]));
      expect(
        [...new Set(years)].sort((a, b) => a - b),
        n.id,
      ).toEqual(years);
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

  it('accepte les réponses écrites justes et refuse leurs pièges', () => {
    for (const [i, n] of NOTIONS.entries()) {
      for (const l of ecrites(n)) {
        const question = questions(SKILLS[i]!.id, l.level, 400).find((x) => x.prompt.endsWith(l.q))!;
        for (const text of l.accepted) expect(check(question, { kind: 'text', text }).correct, text).toBe(true);
        for (const x of l.traps) expect(check(question, { kind: 'text', text: x.text }).correct, x.text).toBe(false);
      }
    }
  });

  it('saisie : ni la consigne, ni le document, ni l’indice ne contiennent une réponse acceptée', () => {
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

  it('vérifie les calculs de durées et de siècles', () => {
    const frise = NOTIONS[1]!;
    const reponse = (debut: string) => frise.libres.find((l) => l.q.startsWith(debut))!.accepted[0];
    expect(reponse('La guerre de Cent Ans')).toBe(String(1453 - 1337));
    expect(reponse('Combien d’années séparent')).toBe(String(1492 - 1453));
    const romains: Record<number, string> = { 7: 'VII', 8: 'VIII', 10: 'X', 13: 'XIII', 15: 'XV', 16: 'XVI' };
    const siecle = (annee: number) => `${romains[Math.ceil(annee / 100)]}e`;
    for (const annee of [800, 1258, 1453]) {
      expect(reponse(`À quel siècle appartient l’année ${annee}`)).toBe(siecle(annee));
    }
    for (const [annee, rang] of frise.paires5) expect(rang).toBe(`${siecle(Number(annee))} siècle`);
  });

  it('remise en ordre : la réponse reprend les dates de la frise, dans l’ordre', () => {
    for (const n of NOTIONS.filter((x) => x.ordre)) {
      expect(n.ordre!.reperes.length, n.id).toBe(n.frise!.length);
      expect(n.ordre!.reponse.match(/\d{3,4}/g), n.id).toEqual(n.frise!.map((r) => /\d{3,4}/.exec(r.date)![0]));
    }
  });

  it('le détecteur ne signale plus rien et la dernière bulle donne la réponse en gras', () => {
    for (const s of SKILLS) {
      const report = analyzeSkill(s, { id: 'h5-reperes', subject: 'histoire', grade: '5e' });
      expect({ id: s.id, counts: report.counts, words: report.words }).toEqual({ id: s.id, counts: {}, words: [] });
      for (const level of LEVELS) {
        for (let seed = 1; seed <= 30; seed++) {
          expect(s.generate(createRng(seed), level).steps.at(-1), `${s.id} N${level}`).toContain('**');
        }
      }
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
