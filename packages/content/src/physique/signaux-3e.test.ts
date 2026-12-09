import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { FAITS_SIGNAUX } from './donnees-signaux.ts';
import { FAITS_SIGNAUX_3E } from './donnees-signaux-3e.ts';
import { PHYSIQUE_CHAPTERS } from './index.ts';

const chapitre = PHYSIQUE_CHAPTERS.find((c) => c.id === 'p3-signaux')!;
const notions = chapitre.skills;
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const FAITS = [...FAITS_SIGNAUX, ...FAITS_SIGNAUX_3E];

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

describe('physique-chimie 3e : « Signaux pour communiquer »', () => {
  it('porte les quatre notions du référentiel, à 5 niveaux', () => {
    expect(notions.map((s) => s.id)).toEqual([
      'p3-ondes',
      'p3-ultrasons',
      'p3-signal-information',
      'p3-securite-signaux',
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

  it('ondes : d = v × t recalculé depuis l’énoncé (durées, kilomètres, lumière)', () => {
    for (const q of tirages('p3-ondes', 3)) {
      const t = nombre(/(\d+) s plus tard/, q.prompt);
      expect(juste(q, 340 * t), q.prompt).toBe(true);
      expect(juste(q, 340 + t), q.prompt).toBe(false);
    }
    for (const q of tirages('p3-ondes', 4)) {
      const p = q.prompt;
      const m = nombre(new RegExp(String.raw`à ${G} m de toi`), p);
      const km = nombre(/orage est à ([\d,]+) km/, p);
      const kmLumiere = nombre(new RegExp(String.raw`à ${G} km de la Terre`), p);
      if (!Number.isNaN(m)) expect(juste(q, m / 340), p).toBe(true);
      else if (!Number.isNaN(km)) {
        expect(juste(q, (km * 1000) / 340), p).toBe(true);
        expect(juste(q, km / 340), p).toBe(false);
      } else expect(juste(q, kmLumiere / 300_000), p).toBe(true);
    }
    for (const q of tirages('p3-ondes', 5)) {
      const t = nombre(/(\d+) s plus tard/, lignes(q));
      const d = 340 * t;
      expect(trous(q, [String(d), String(d / 1000), 'la lumière']), lignes(q)).toBe(true);
      expect(trous(q, [String(d), String(d / 1000), 'le son']), lignes(q)).toBe(false);
      expect(trous(q, [String(d), String(d), 'la lumière']), lignes(q)).toBe(false);
    }
  });

  it('ultrasons : domaine d’une fréquence, trajet aller-retour et distance de l’obstacle recalculés', () => {
    const domaine = (f: number) => (f < 20 ? 'infrason' : f > 20_000 ? 'ultrason' : 'audible');
    for (const q of tirages('p3-ultrasons', 3)) {
      const p = q.prompt;
      if (q.answer.kind === 'text') {
        const f = nombre(new RegExp(String.raw`son de ${G} Hz`), p);
        expect(ecrit(q, domaine(f)), p).toBe(true);
        expect(ecrit(q, domaine(f) === 'ultrason' ? 'infrason' : 'ultrason'), p).toBe(false);
      } else {
        const t = nombre(/revient (\d+) s plus tard/, p);
        expect(juste(q, 1500 * t), p).toBe(true);
        expect(juste(q, (1500 * t) / 2), p).toBe(false);
      }
    }
    for (const q of tirages('p3-ultrasons', 4)) {
      const p = q.prompt;
      if (q.answer.kind === 'text') {
        const k = nombre(/indique (\d+) kHz/, p);
        expect(ecrit(q, domaine(k * 1000)), p).toBe(true);
        continue;
      }
      const t = nombre(/revient (\d+) s plus tard/, p);
      const d = nombre(new RegExp(String.raw`obstacle à ${G} m`), p);
      if (!Number.isNaN(t)) expect(juste(q, 750 * t), p).toBe(true);
      else expect(juste(q, (2 * d) / 1500), p).toBe(true);
    }
    for (const q of tirages('p3-ultrasons', 5)) {
      const t = nombre(/revient (\d+) s plus tard/, lignes(q));
      expect(trous(q, ['ultrason', String(1500 * t), String(750 * t)]), lignes(q)).toBe(true);
      expect(trous(q, ['ultrason', String(1500 * t), String(1500 * t)]), lignes(q)).toBe(false);
      expect(trous(q, ['son audible', String(1500 * t), String(750 * t)]), lignes(q)).toBe(false);
    }
  });

  it('signal et information : la situation fixe le type de signal, l’émetteur et la nature', () => {
    for (const q of tirages('p3-signal-information', 4)) {
      if (q.answer.kind !== 'text') continue;
      const binaire = /ouvert ou fermé|rouge ou vert|sonne ou ne sonne pas/.test(q.prompt);
      expect(ecrit(q, binaire ? 'binaire' : 'analogique'), q.prompt).toBe(true);
      expect(ecrit(q, binaire ? 'analogique' : 'binaire'), q.prompt).toBe(false);
    }
    for (const q of tirages('p3-signal-information', 5)) {
      const t = lignes(q);
      const sonore = /sonnette|siffle|bipe/.test(t);
      const binaire = !t.includes('de plus en plus');
      expect(
        q.answer.kind === 'cloze' &&
          q.answer.blanks[0]?.mode === 'list' &&
          q.answer.blanks[0].correct === (sonore ? 1 : 0),
        t,
      ).toBe(true);
      expect(
        q.answer.kind === 'cloze' &&
          q.answer.blanks[2]?.mode === 'list' &&
          q.answer.blanks[2].correct === (binaire ? 0 : 1),
        t,
      ).toBe(true);
    }
  });

  it('sécurité : écart au seuil de 85 dB et comptage des relevés recalculés', () => {
    for (const q of tirages('p3-securite-signaux', 3)) {
      const p = q.prompt;
      const n = nombre(/(?:est de|atteint) (\d+) dB/, p);
      if (q.answer.kind === 'number') expect(juste(q, n - 85), p).toBe(true);
      else if (q.answer.kind === 'text') {
        expect(ecrit(q, n >= 85 ? 'oui' : 'non'), p).toBe(true);
        expect(ecrit(q, n >= 85 ? 'non' : 'oui'), p).toBe(false);
      }
    }
    for (const q of tirages('p3-securite-signaux', 4)) {
      const p = q.prompt;
      const niveaux = [...p.matchAll(/(\d+) dB/g)].map((x) => Number(x[1]));
      if (p.includes('Trois relevés')) {
        expect(juste(q, niveaux.slice(0, 3).filter((n) => n > 85).length), p).toBe(true);
      } else expect(juste(q, (niveaux[0] ?? 0) - 85), p).toBe(true);
    }
    for (const q of tirages('p3-securite-signaux', 5)) {
      const [n1, n2] = [...lignes(q).matchAll(/(\d+) dB/g)].map((x) => Number(x[1]));
      const e = Math.max(n1 ?? 0, n2 ?? 0) - 85;
      const premier = (n1 ?? 0) > (n2 ?? 0);
      const blank = q.answer.kind === 'cloze' ? q.answer.blanks[0] : undefined;
      const options = blank?.mode === 'list' ? blank.options : [];
      const bon = options[premier ? 0 : 1] ?? '';
      expect(trous(q, [bon, String(e), 'irréversibles']), lignes(q)).toBe(true);
      expect(trous(q, [options[premier ? 1 : 0] ?? '', String(e), 'irréversibles']), lignes(q)).toBe(false);
    }
  });
});
