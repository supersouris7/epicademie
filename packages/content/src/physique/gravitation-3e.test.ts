import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { FAITS_GRAVITATION } from './donnees-gravitation.ts';
import { FAITS_INTERACTIONS } from './donnees-interactions.ts';
import { PHYSIQUE_CHAPTERS } from './index.ts';

const chapitre = PHYSIQUE_CHAPTERS.find((c) => c.id === 'p3-gravitation')!;
const notions = chapitre.skills;
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const FAITS = [...FAITS_INTERACTIONS, ...FAITS_GRAVITATION];

const tirages = (id: string, level: Level, n = 300): Question[] => {
  const s = notions.find((x) => x.id === id);
  if (!s) throw new Error(id);
  return Array.from({ length: n }, (_, seed) => ({
    traps: [],
    targetSeconds: 30,
    ...s.generate(createRng(seed), level),
    skillId: s.id,
    level,
    seed,
  }));
};
const lignes = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines.join('\n') : '');
const nombre = (re: RegExp, t: string) => Number(re.exec(t)?.[1]?.replace(',', '.'));
const juste = (q: Question, n: number) => check(q, { kind: 'number', text: String(n) }).correct;
const ecrit = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;
const trous = (q: Question, answers: string[]) => check(q, { kind: 'cloze', answers }).correct;

describe('physique-chimie 3e : « Gravitation et poids »', () => {
  it('porte les quatre notions du référentiel, à 5 niveaux', () => {
    expect(notions.map((s) => s.id)).toEqual([
      'p3-poids-masse',
      'p3-gravitation',
      'p3-forces',
      'p3-mouvement-planetes',
    ]);
    for (const s of notions) expect(s.levels, s.id).toBe(5);
  });

  it('chaque source citée existe et porte un fait ; mots en gras définis ; sens conforme', () => {
    for (const s of notions) {
      for (const id of s.lesson.sources ?? []) {
        expect(getSource(id), id).toBeDefined();
        expect(FAITS.some((f) => f.source === id) || id === 'cycle4-2020', id).toBe(true);
      }
      for (const t of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(t, SUBJECT_GLOSSARIES.sciences ?? []), t).toBe(true);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
    }
    expect(new Set(FAITS.map((f) => f.id)).size).toBe(FAITS.length);
    for (const f of FAITS) expect(getSource(f.source), f.id).toBeDefined();
  });

  it('lisibilité : aucun signalement (explications, consignes, variété)', () => {
    for (const s of notions) expect(analyzeSkill(s, chapitre).counts, s.id).toEqual({});
  });

  it('questions cohérentes aux 5 niveaux, distinctes d’un niveau à l’autre, avec des pièges expliqués', () => {
    for (const s of notions) {
      const prompts = LEVELS.map((level) => {
        const qs = tirages(s.id, level);
        expect(validateVariants(qs), `${s.id} ${level}`).toEqual([]);
        return new Set(qs.map((q) => q.prompt));
      });
      for (const [i, a] of prompts.entries())
        for (const b of prompts.slice(i + 1))
          expect(
            [...a].some((p) => b.has(p)),
            s.id,
          ).toBe(false);
      const pieges = new Set(LEVELS.flatMap((l) => tirages(s.id, l).flatMap((q) => q.traps.map((t) => t.why))));
      expect(pieges.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('poids et masse : P = m × g recalculé depuis l’énoncé, aux niveaux 3 et 4', () => {
    for (const q of tirages('p3-poids-masse', 3)) {
      const m = nombre(/masse de (\d+) kg/, q.prompt);
      const g = nombre(/g = ([\d,]+) N\/kg/, q.prompt);
      expect(juste(q, m * g), q.prompt).toBe(true);
      expect(juste(q, m), q.prompt).toBe(false);
    }
    for (const q of tirages('p3-poids-masse', 4)) {
      const grammes = nombre(/masse de (\d+) g/, q.prompt);
      if (!Number.isNaN(grammes)) {
        expect(juste(q, (grammes / 1000) * 10), q.prompt).toBe(true);
        expect(juste(q, grammes * 10), q.prompt).toBe(false);
      } else {
        const p = nombre(/indique ([\d,]+) N/, q.prompt);
        const g = nombre(/g = ([\d,]+) N\/kg/, q.prompt);
        expect(juste(q, Math.round((p / g) * 1000) / 1000), q.prompt).toBe(true);
        expect(juste(q, p), q.prompt).toBe(false);
      }
    }
    for (const q of tirages('p3-poids-masse', 5)) {
      const t = lignes(q);
      const [m1, m2] = [...t.matchAll(/: (\d+) kg/g)].map((x) => Number(x[1]));
      const total = (m1 ?? 0) + (m2 ?? 0);
      expect(trous(q, [String(total), String(total * 10), String(Math.round(total * 1.6))]), t).toBe(true);
      expect(trous(q, [String(total), String(total * 10), String(total * 10)]), t).toBe(false);
    }
  });

  it('gravitation : facteur de la force recalculé avec la loi donnée', () => {
    for (const q of tirages('p3-gravitation', 3)) {
      const k = nombre(/est (?:multipliée|divisée) par (\d+)/, q.prompt);
      const [, quoi] = /^.*?(La masse|La distance)/.exec(q.prompt) ?? [];
      expect(juste(q, quoi === 'La distance' ? k * k : k), q.prompt).toBe(true);
    }
    for (const q of tirages('p3-gravitation', 4)) {
      const t = q.prompt;
      const deux = /mA est multipliée par (\d+) et la masse mB par (\d+)/.exec(t);
      const proche = /d est divisée par (\d+)/.exec(t);
      const mixte = /mA est multipliée par (\d+) et la distance d est multipliée par (\d+)/.exec(t);
      const attendu = deux
        ? Number(deux[1]) * Number(deux[2])
        : proche
          ? Number(proche[1]) ** 2
          : Number(mixte?.[1]) / Number(mixte?.[2]) ** 2;
      expect(juste(q, attendu), t).toBe(true);
    }
    for (const q of tirages('p3-gravitation', 5)) {
      const t = lignes(q);
      const f0 = nombre(/vaut (\d+) N/, t);
      expect(f0 % 36, t).toBe(0);
      const c = nombre(/devient (\d) × d/, t);
      const a = nombre(/multipliée par (\d)/, t);
      expect(trous(q, [String(f0 / (c * c)), String(f0 * a), String(f0)]), t).toBe(true);
    }
  });

  it('forces : le support exerce une force égale au poids, de sens contraire', () => {
    for (const q of tirages('p3-forces', 3)) {
      if (q.prompt.includes('Écris la valeur')) {
        const p = nombre(/poids vaut (\d+) N/, q.prompt);
        expect(juste(q, p), q.prompt).toBe(true);
        expect(juste(q, 0), q.prompt).toBe(false);
      } else {
        expect(ecrit(q, 'vers le haut'), q.prompt).toBe(true);
        expect(ecrit(q, 'vers le bas'), q.prompt).toBe(false);
      }
    }
    for (const q of tirages('p3-forces', 4)) {
      const m = nombre(/masse est de (\d+) kg/, q.prompt);
      const g = nombre(/g = ([\d,]+) N\/kg/, q.prompt);
      expect(juste(q, m * g), q.prompt).toBe(true);
    }
    for (const q of tirages('p3-forces', 5)) {
      const m = nombre(/masse (\d+) kg/, lignes(q));
      expect(trous(q, [String(m * 10), String(m * 1.6), 'haut']), lignes(q)).toBe(true);
      expect(trous(q, [String(m * 10), String(m * 1.6), 'bas']), lignes(q)).toBe(false);
    }
  });

  it('planètes : d = v × t recalculé, conversion des minutes, vitesse et durée', () => {
    for (const q of tirages('p3-mouvement-planetes', 3)) {
      if (q.answer.kind !== 'number') continue;
      const v = nombre(/: (\d+) km\/s/, q.prompt);
      const t = nombre(/en (\d+) s,/, q.prompt);
      expect(juste(q, v * t), q.prompt).toBe(true);
    }
    for (const q of tirages('p3-mouvement-planetes', 4)) {
      if (q.answer.kind === 'text') {
        expect(ecrit(q, 'direction'), q.prompt).toBe(true);
        expect(ecrit(q, 'valeur'), q.prompt).toBe(false);
        continue;
      }
      const v = nombre(/: (\d+) km\/s/, q.prompt);
      const min = nombre(/en (\d+) min/, q.prompt);
      if (!Number.isNaN(min)) {
        expect(juste(q, v * min * 60), q.prompt).toBe(true);
        continue;
      }
      const d = nombre(/parcour(?:t|ir) (\d+) km/, q.prompt);
      const t = nombre(/en (\d+) s\./, q.prompt);
      if (!Number.isNaN(t)) expect(juste(q, d / t), q.prompt).toBe(true);
      else expect(juste(q, d / v), q.prompt).toBe(true);
    }
    for (const q of tirages('p3-mouvement-planetes', 5)) {
      const t = lignes(q);
      const v = nombre(/constante : (\d+) km\/s/, t);
      const min = nombre(/pendant (\d+) min/, t);
      expect(trous(q, ['cercle', 'la gravitation du Soleil', String(v * min * 60)]), t).toBe(true);
      expect(trous(q, ['segment de droite', 'la gravitation du Soleil', String(v * min * 60)]), t).toBe(false);
    }
  });
});
