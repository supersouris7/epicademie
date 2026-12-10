import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { FAITS_ENERGIE } from './donnees-energie.ts';
import { FAITS_ENERGIE_3E } from './donnees-energie-3e.ts';
import { PHYSIQUE_CHAPTERS } from './index.ts';

const chapitre = PHYSIQUE_CHAPTERS.find((c) => c.id === 'p3-energie')!;
const notions = chapitre.skills;
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const FAITS = [...FAITS_ENERGIE, ...FAITS_ENERGIE_3E];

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
/** Nombre capturé par un motif (espaces de groupement retirés, virgule décimale). */
const nombre = (re: RegExp, t: string) => Number(re.exec(t)?.[1]?.replace(/\s/g, '').replace(',', '.'));
const arrondi = (x: number) => Math.round(x * 1e6) / 1e6;
const juste = (q: Question, n: number) => check(q, { kind: 'number', text: String(arrondi(n)) }).correct;
const ecrit = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;
const trous = (q: Question, answers: string[]) => check(q, { kind: 'cloze', answers }).correct;
const G = String.raw`([\d\s,]+)`;

describe('physique-chimie 3e : « Énergie »', () => {
  it('porte les quatre notions du référentiel, à 5 niveaux', () => {
    expect(notions.map((s) => s.id)).toEqual([
      'p3-energie-cinetique',
      'p3-conservation-energie',
      'p3-puissance',
      'p3-energie',
    ]);
    for (const s of notions) expect(s.levels, s.id).toBe(5);
    // Les deux notions historiques gardent leur identifiant et changent de version.
    for (const id of ['p3-puissance', 'p3-energie']) expect(notions.find((s) => s.id === id)?.version).toBe(2);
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

  it('énergie cinétique : Ec = ½ × m × v² recalculé depuis l’énoncé, aux niveaux 3 à 5', () => {
    for (const q of tirages('p3-energie-cinetique', 3)) {
      const m = nombre(/masse (?:totale )?de ([\d,]+) kg/, q.prompt);
      const v = nombre(/à (\d+) m\/s/, q.prompt);
      expect(juste(q, (m * v * v) / 2), q.prompt).toBe(true);
      expect(juste(q, m * v * v), q.prompt).toBe(false);
      expect(juste(q, (m * v) / 2), q.prompt).toBe(false);
    }
    for (const q of tirages('p3-energie-cinetique', 4)) {
      const t = q.prompt;
      const kmh = nombre(/à (\d+) km\/h/, t);
      const g = nombre(/masse de (\d+) g /, t);
      const facteur = /multipliée par (\d+)/.exec(t);
      const masse = /son énergie cinétique vaut ([\d\s,]+) J/.exec(t);
      if (!Number.isNaN(kmh)) {
        const m = nombre(/masse de (\d+) kg/, t);
        const v = (kmh * 5) / 18;
        expect(juste(q, (m * v * v) / 2), t).toBe(true);
        expect(juste(q, (m * kmh * kmh) / 2), t).toBe(false);
      } else if (!Number.isNaN(g)) {
        const v = nombre(/à (\d+) m\/s/, t);
        expect(juste(q, ((g / 1000) * v * v) / 2), t).toBe(true);
        expect(juste(q, (g * v * v) / 2), t).toBe(false);
      } else if (masse) {
        const v = nombre(/à (\d+) m\/s/, t);
        const ec = nombre(/vaut ([\d\s,]+) J/, t);
        expect(juste(q, (2 * ec) / (v * v)), t).toBe(true);
      } else {
        expect(facteur, t).not.toBeNull();
        const k = nombre(/vitesse (?:d’un mobile )?est multipliée par (\d+)/, t);
        const a = nombre(/masse d’un mobile est multipliée par (\d+)/, t);
        expect(juste(q, (Number.isNaN(a) ? 1 : a) * k * k), t).toBe(true);
        expect(juste(q, k), t).toBe(false);
      }
    }
    for (const q of tirages('p3-energie-cinetique', 5)) {
      const t = lignes(q);
      const m = nombre(/masse totale de (\d+) kg/, t);
      const v1 = (nombre(/d’abord à (\d+) km\/h/, t) * 5) / 18;
      const e1 = (m * v1 * v1) / 2;
      expect(trous(q, [String(e1), String(e1 * 4), '4']), t).toBe(true);
      expect(trous(q, [String(e1), String(e1 * 2), '2']), t).toBe(false);
      expect(trous(q, [String(e1 * 2), String(e1 * 4), '4']), t).toBe(false);
    }
  });

  it('conservation : bilans recalculés (reçue = utile + thermique), possibilité d’un bilan, chaînes', () => {
    for (const q of tirages('p3-conservation-energie', 3)) {
      const e = nombre(/reçoit (\d+) J/, q.prompt);
      const u = nombre(/convertit (\d+) J/, q.prompt);
      expect(juste(q, e - u), q.prompt).toBe(true);
      expect(juste(q, u), q.prompt).toBe(false);
    }
    for (const q of tirages('p3-conservation-energie', 4)) {
      const t = q.prompt;
      if (q.answer.kind === 'match') continue;
      if (q.answer.kind === 'text') {
        const e = nombre(/reçoit (\d+) J/, t);
        const s = nombre(/fournit (\d+) J/, t);
        expect(ecrit(q, s <= e ? 'oui' : 'non'), t).toBe(true);
        expect(ecrit(q, s <= e ? 'non' : 'oui'), t).toBe(false);
        continue;
      }
      const kj = nombre(/reçoit (\d+) kJ/, t);
      if (!Number.isNaN(kj)) {
        expect(juste(q, kj * 1000 - nombre(/fournit (\d+) J/, t)), t).toBe(true);
        continue;
      }
      const e = nombre(/reçoit (\d+) J/, t);
      const a = nombre(/convertit (\d+) J en énergie cinétique/, t);
      const b = nombre(/et (\d+) J en énergie lumineuse/, t);
      expect(juste(q, e - a - b), t).toBe(true);
    }
    for (const q of tirages('p3-conservation-energie', 5)) {
      const t = lignes(q);
      const [e, y, y2, z] = [...t.matchAll(/(\d+) J/g)].map((x) => Number(x[1]));
      expect(y2).toBe(y);
      const d1 = (e ?? 0) - (y ?? 0);
      const d2 = (y ?? 0) - (z ?? 0);
      expect(trous(q, [String(d1), String(d2), String(d1 + d2)]), t).toBe(true);
      expect(trous(q, [String(d1), String(d2), String(d1)]), t).toBe(false);
    }
  });

  it('puissance : P = U × I, I = P ÷ U et U = P ÷ I recalculés, disjoncteur', () => {
    for (const q of tirages('p3-puissance', 3)) {
      const u = nombre(/tension de ([\d,]+) V/, q.prompt);
      const i = nombre(/intensité de ([\d,]+) A/, q.prompt);
      expect(juste(q, u * i), q.prompt).toBe(true);
      expect(juste(q, u + i), q.prompt).toBe(false);
    }
    for (const q of tirages('p3-puissance', 4)) {
      const t = q.prompt;
      const pw = nombre(new RegExp(String.raw`de ${G} W est branché sur une prise de 230 V`), t);
      const ma = nombre(/intensité de (\d+) mA/, t);
      if (!Number.isNaN(pw)) expect(juste(q, pw / 230), t).toBe(true);
      else if (!Number.isNaN(ma)) {
        expect(juste(q, (nombre(/sous (\d+) V/, t) * ma) / 1000), t).toBe(true);
        expect(juste(q, nombre(/sous (\d+) V/, t) * ma), t).toBe(false);
      } else {
        expect(juste(q, nombre(/puissance de (\d+) W/, t) / nombre(/intensité de (\d+) A/, t)), t).toBe(true);
      }
    }
    for (const q of tirages('p3-puissance', 5)) {
      const t = lignes(q);
      const [p1, p2] = [...t.matchAll(new RegExp(String.raw`de ${G} W`, 'g'))].map((x) =>
        Number(x[1]?.replace(/\s/g, '')),
      );
      const i1 = (p1 ?? 0) / 230;
      const i2 = (p2 ?? 0) / 230;
      const coupe = i1 + i2 > 16;
      expect(i1 + i2).not.toBe(16);
      expect(trous(q, [String(i1), String(i2), coupe ? 'coupe' : 'ne coupe pas']), t).toBe(true);
      expect(trous(q, [String(i1), String(i2), coupe ? 'ne coupe pas' : 'coupe']), t).toBe(false);
    }
  });

  it('énergie électrique : E = P × t, conversions des durées, formes inverses recalculées', () => {
    for (const q of tirages('p3-energie', 3)) {
      const p = nombre(new RegExp(String.raw`puissance de ${G} W`), q.prompt);
      const t = nombre(/pendant (\d+) s/, q.prompt);
      expect(juste(q, p * t), q.prompt).toBe(true);
      expect(juste(q, p + t), q.prompt).toBe(false);
    }
    for (const q of tirages('p3-energie', 4)) {
      const t = q.prompt;
      const p = nombre(new RegExp(String.raw`de ${G} W`), t);
      const min = nombre(/pendant (\d+) min/, t);
      const h = nombre(/pendant (\d+) h/, t);
      const e = nombre(new RegExp(String.raw`consommé ${G} J`), t);
      if (!Number.isNaN(min)) {
        expect(juste(q, p * min * 60), t).toBe(true);
        expect(juste(q, p * min), t).toBe(false);
      } else if (!Number.isNaN(h)) {
        expect(juste(q, p * h * 3600), t).toBe(true);
        expect(juste(q, p * h), t).toBe(false);
      } else if (t.includes('durée de fonctionnement')) {
        expect(juste(q, e / p), t).toBe(true);
      } else {
        expect(juste(q, e / nombre(/en (\d+) s/, t)), t).toBe(true);
      }
    }
    for (const q of tirages('p3-energie', 5)) {
      const t = lignes(q);
      const u = nombre(/sous (\d+) V/, t);
      const i = nombre(/le traverse est de (\d+) A/, t);
      const min = nombre(/pendant (\d+) min/, t);
      expect(trous(q, [String(u * i), String(min * 60), String(u * i * min * 60)]), t).toBe(true);
      expect(trous(q, [String(u * i), String(min), String(u * i * min)]), t).toBe(false);
    }
  });
});
