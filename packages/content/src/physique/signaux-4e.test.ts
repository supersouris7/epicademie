import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { createRng } from '../rng.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { FAITS_SIGNAUX } from './donnees-signaux.ts';
import { PHYSIQUE_CHAPTERS } from './index.ts';
import { domaine } from './propagation-son.ts';

const notions = PHYSIQUE_CHAPTERS.find((c) => c.id === 'p4-signaux')?.skills ?? [];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];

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

const lignes = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines : []);
const texte = (q: Question) => [q.prompt, ...lignes(q)].join(' ');
const bonne = (q: Question) => (q.answer.kind === 'choice' ? String(q.answer.options[q.answer.correct]) : '');
const valeur = (q: Question) => (q.answer.kind === 'number' ? q.answer.value.n / q.answer.value.d : Number.NaN);
const nombre = (s: string) => Number(s.replace(/\s/g, '').replace(',', '.'));
const N = '(\\d+(?:\\s\\d{3})*(?:,\\d+)?)';
const tous = (s: string, unite: string) =>
  [...s.matchAll(new RegExp(`${N} ${unite}(?![\\wÀ-ÿ/])`, 'g'))].map((m) => nombre(m[1] ?? ''));
const un = (s: string, unite: string) => tous(s, unite)[0] ?? Number.NaN;
const vibrations = (s: string) => {
  const m = new RegExp(`${N} vibrations en ${N} s`).exec(s);
  return nombre(m?.[1] ?? '') / nombre(m?.[2] ?? '');
};

describe('physique-chimie 4e : « Signaux »', () => {
  it('porte les trois notions du programme, à 5 niveaux, avec leur sens', () => {
    expect(notions.map((s) => s.id)).toEqual(['p4-vitesses-signaux', 'p4-frequence', 'p4-sons-audibles']);
    for (const s of notions) {
      expect(s.levels, s.id).toBe(5);
      expect(s.sens?.length, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('chaque source citée existe et porte un fait ; les mots en gras sont définis', () => {
    for (const s of notions) {
      for (const id of [...(s.lesson.sources ?? []), ...(s.sens?.map((x) => x.source) ?? [])]) {
        expect(getSource(id), id).toBeDefined();
        expect(id === 'cycle4-2020' || FAITS_SIGNAUX.some((f) => f.source === id), id).toBe(true);
      }
      for (const x of s.sens ?? [])
        expect(
          FAITS_SIGNAUX.some((f) => f.source === x.source && f.citation === x.citation),
          x.text,
        ).toBe(true);
      for (const t of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(t, SUBJECT_GLOSSARIES.sciences ?? []), t).toBe(true);
    }
  });

  it('questions cohérentes aux 5 niveaux, distinctes d’un niveau à l’autre, avec des pièges expliqués', () => {
    for (const s of notions) {
      const prompts = LEVELS.map((level) => {
        const qs = tirages(s.id, level);
        expect(validateVariants(qs), `${s.id} ${level}`).toEqual([]);
        for (const q of qs) expect(q.steps.length, q.prompt).toBeLessThanOrEqual(4);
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

  it('vitesses : chaque calcul des niveaux 3 à 5 est refait à partir de l’énoncé', () => {
    for (const q of tirages('p4-vitesses-signaux', 3)) {
      const t = q.prompt;
      const attendu = t.includes('Calcule la durée')
        ? tous(t, 'km')[0]! / un(t, 'km/s')
        : t.includes('Un signal lumineux envoyé')
          ? un(t, 'km/s') * un(t, 's')
          : un(t, 'm/s') * un(t, 's');
      expect(valeur(q), t).toBeCloseTo(attendu, 8);
    }
    for (const q of tirages('p4-vitesses-signaux', 4)) {
      const t = q.prompt;
      const attendu = t.includes('km/s')
        ? un(t, 'km/s') * 1000
        : t.includes('Calcule sa vitesse')
          ? un(t, 'm') / un(t, 's')
          : (un(t, 'km') * 1000) / un(t, 'm/s');
      expect(valeur(q), t).toBeCloseTo(attendu, 8);
    }
    for (const q of tirages('p4-vitesses-signaux', 5)) {
      const t = texte(q);
      const attendu = q.prompt.includes('l’éclair')
        ? (un(t, 'm/s') * un(t, 's')) / 1000
        : q.prompt.includes('l’écart')
          ? un(t, 'm') / tous(t, 'm/s')[1]! - un(t, 'm') / tous(t, 'm/s')[0]!
          : (un(t, 'km') * 1000) / un(t, 'm/s');
      expect(valeur(q), t).toBeCloseTo(attendu, 8);
    }
  });

  it('fréquence : calculs, conversions et relevés refaits à partir de l’énoncé', () => {
    for (const q of tirages('p4-frequence', 3)) expect(valeur(q), q.prompt).toBeCloseTo(vibrations(q.prompt), 8);
    for (const q of tirages('p4-frequence', 4)) {
      const t = q.prompt;
      const attendu = t.includes('nombre de vibrations')
        ? un(t, 'Hz') * un(t, 's')
        : t.includes('la durée')
          ? un(t, 'vibrations') / un(t, 'Hz')
          : t.includes('en hertz')
            ? un(t, 'kHz') * 1000
            : un(t, 'Hz') / 1000;
      expect(valeur(q), t).toBeCloseTo(attendu, 8);
    }
    for (const q of tirages('p4-frequence', 5)) {
      const l = lignes(q);
      if (q.prompt.includes('plus aigu')) {
        const f = l.map(vibrations);
        const i = f.indexOf(Math.max(...f));
        expect(bonne(q), l.join(' ')).toBe(`Le son ${'ABC'[i]}`);
        const totaux = l.map((x) => un(x, 'vibrations'));
        expect(totaux.indexOf(Math.max(...totaux)), l.join(' ')).not.toBe(i);
      } else {
        const ecart = vibrations(l[1] ?? '') - un(l[0] ?? '', 'Hz');
        expect(bonne(q), l.join(' ')).toBe(`trop ${ecart > 0 ? 'aiguë' : 'grave'} de ${Math.abs(ecart)} Hz`);
      }
    }
  });

  it('sons audibles : la catégorie, les comptes et la profondeur suivent les repères', () => {
    const categorie = (q: Question) => (q.answer.kind === 'text' ? q.answer.accepted[0] : '');
    for (const q of tirages('p4-sons-audibles', 3)) expect(categorie(q), q.prompt).toBe(domaine(un(q.prompt, 'Hz')));
    for (const q of tirages('p4-sons-audibles', 4)) {
      if (q.answer.kind !== 'text') continue;
      expect(categorie(q), q.prompt).toBe(domaine(Math.round(un(q.prompt, 'kHz') * 1000)));
    }
    const q4 = tirages('p4-sons-audibles', 4).find((q) => q.prompt.includes('kHz'))!;
    expect(
      check(q4, { kind: 'text', text: `${categorie(q4)}s`.replace('son audibles', 'sons audibles') }).correct,
    ).toBe(true);
    for (const q of tirages('p4-sons-audibles', 5)) {
      const l = lignes(q);
      if (q.prompt.includes('entendre')) {
        const f = l.map((x) => Math.round(x.includes('kHz') ? un(x, 'kHz') * 1000 : un(x, 'Hz')));
        expect(valeur(q), l.join(' ')).toBe(f.filter((x) => domaine(x) === 'son audible').length);
      } else if (q.prompt.includes('mesures')) {
        expect(valeur(q), l.join(' ')).toBe(l.filter((x) => un(x, 'dB') >= 85).length);
      } else {
        const t = l.slice(0, 3).join(' ');
        expect(valeur(q), t).toBeCloseTo((un(t, 'm') * un(t, 's')) / 2, 8);
      }
    }
  });
});
