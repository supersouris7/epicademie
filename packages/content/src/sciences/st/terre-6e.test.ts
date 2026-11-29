import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../../glossaires.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import type { Level, Question } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { PROFILS } from './conditions-vie-6e.ts';
import { FAITS_TERRE_6E } from './donnees-6e-terre.ts';
import { ST_CHAPTERS } from './index.ts';
import { ACTIONS, CALCULS } from './reponses-climat-6e.ts';
import { ETAPES, GESTES } from './ressources-6e.ts';

const chapitre = ST_CHAPTERS.find((c) => c.id === 'v6-terre');
const notions = chapitre?.skills ?? [];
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
const juste = (q: Question, v: number) => check(q, { kind: 'number', text: String(v) }).correct;
const ecrit = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;
const choisie = (q: Question) => (q.answer.kind === 'choice' ? q.answer.options[q.answer.correct] : undefined);

describe('sciences 6e : « La planète Terre »', () => {
  it('porte les quatre notions, en SVT 6e, à 5 niveaux', () => {
    expect(chapitre?.grade).toBe('6e');
    expect(chapitre?.domain).toBe('svt');
    expect(notions.map((s) => s.id)).toEqual([
      'v6-conditions-vie',
      'v6-rechauffement',
      'v6-reponses-climat',
      'v6-exploitation-ressources',
    ]);
    for (const s of notions) expect(s.levels, s.id).toBe(5);
  });

  it('sources, sens et mots en gras : tout est cité et défini', () => {
    expect(new Set(FAITS_TERRE_6E.map((f) => f.id)).size).toBe(FAITS_TERRE_6E.length);
    for (const s of notions) {
      for (const id of s.lesson.sources ?? []) {
        expect(getSource(id), id).toBeDefined();
        expect(
          FAITS_TERRE_6E.some((f) => f.source === id),
          `${s.id} ${id}`,
        ).toBe(true);
      }
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
      for (const t of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(t, SUBJECT_GLOSSARIES.sciences ?? []), t).toBe(true);
    }
  });

  it('lisibilité : aucun signalement', () => {
    for (const s of notions) {
      const r = analyzeSkill(s, { id: 'v6-terre', subject: 'sciences', grade: '6e' });
      expect({ id: s.id, counts: r.counts, words: r.words }).toEqual({ id: s.id, counts: {}, words: [] });
    }
  });

  it('questions valides aux 5 niveaux, progressives, 3 ou 4 bulles et au moins deux pièges', () => {
    for (const s of notions) {
      const prompts = LEVELS.map((level) => {
        const qs = tirages(s.id, level);
        expect(validateVariants(qs), `${s.id} ${level}`).toEqual([]);
        for (const q of qs) {
          expect(q.steps.length, q.prompt).toBeGreaterThanOrEqual(3);
          expect(q.steps.length, q.prompt).toBeLessThanOrEqual(4);
          expect(q.steps.at(-1), q.prompt).toContain('**');
        }
        return qs.map((q) => q.prompt).join('|');
      });
      expect(new Set(prompts).size, s.id).toBe(5);
      const pieges = new Set(LEVELS.flatMap((l) => tirages(s.id, l).flatMap((q) => q.traps.map((t) => t.why))));
      expect(pieges.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('ordres : distances au Soleil, températures et priorités conformes aux sources', () => {
    const distance: Record<string, number> = { Vénus: 108, 'la Terre': 150, Mars: 228 };
    const chaleur: Record<string, number> = { Vénus: 470, 'la Terre': 15, Mars: -60 };
    let vus = 0;
    for (const q of tirages('v6-conditions-vie', 3)) {
      if (q.answer.kind !== 'order') continue;
      const a = q.answer;
      const suite = a.correct.map((i) => a.items[i] ?? '');
      const table = q.prompt.includes('Soleil') ? distance : chaleur;
      const valeurs = suite.map((x) => table[x] ?? Number.NaN);
      const monte = /plus proche à|froide à/.test(q.prompt);
      expect(valeurs, q.prompt).toEqual([...valeurs].sort((x, y) => (monte ? x - y : y - x)));
      vus += 1;
    }
    for (const q of tirages('v6-exploitation-ressources', 3)) {
      if (q.answer.kind !== 'order' || !q.prompt.includes('priorité')) continue;
      const a = q.answer;
      const rangs = a.correct.map((i) => ETAPES.indexOf(a.items[i] as (typeof ETAPES)[number]));
      expect(rangs, q.prompt).toEqual([...rangs].sort((x, y) => x - y));
      vus += 1;
    }
    expect(vus).toBeGreaterThan(0);
  });

  it('conditions de la vie : la fiche favorable et le nombre de conditions se recalculent', () => {
    const conditions = (l: string) =>
      Number(l.includes(': a une atmosphère')) +
      Number(
        (() => {
          const t = Number(/environ ([+-]?\d+) °C/.exec(l)?.[1]);
          return t >= 0 && t <= 40;
        })(),
      ) +
      Number(l.includes('de l’eau liquide.'));
    expect(PROFILS.map((p) => p.conditions)).toEqual([3, 2, 1, 0]);
    let vus = 0;
    for (const q of tirages('v6-conditions-vie', 5)) {
      const fiches = lignes(q);
      const lettre = (l: string) => /Planète (\w)/.exec(l)?.[1] ?? '';
      if (q.answer.kind === 'number') {
        const l = /la planète (\w) remplit/.exec(q.prompt)?.[1];
        expect(juste(q, conditions(fiches.find((f) => lettre(f) === l) ?? '')), q.prompt).toBe(true);
      } else if (q.answer.kind === 'text') {
        const completes = fiches.filter((f) => conditions(f) === 3);
        expect(completes, q.prompt).toHaveLength(1);
        expect(ecrit(q, lettre(completes[0] ?? '')), q.prompt).toBe(true);
      } else {
        const l = /écarte la planète (\w)/.exec(q.prompt)?.[1];
        const f = fiches.find((x) => lettre(x) === l) ?? '';
        expect(conditions(f), f).toBe(2);
        expect(f).toContain('aucune eau');
      }
      vus += 1;
    }
    expect(vus).toBeGreaterThan(0);
  });

  it('calculs : écarts de distance, hausse de dioxyde de carbone, avance des vendanges', () => {
    expect(CALCULS.map((c) => c.v)).toEqual([11, 9]);
    let vus = 0;
    for (const q of tirages('v6-conditions-vie', 4)) {
      if (q.answer.kind !== 'number') continue;
      const [a, b] = [...q.prompt.matchAll(/(\d+)/g)].map((m) => Number(m[1]));
      expect(juste(q, (a ?? 0) - (b ?? 0)), q.prompt).toBe(true);
      vus += 1;
    }
    for (const q of tirages('v6-rechauffement', 4)) {
      if (q.answer.kind !== 'number') continue;
      expect(juste(q, 420 - 280), q.prompt).toBe(true);
      expect(juste(q, 280 / 2), q.prompt).toBe(true);
      vus += 1;
    }
    for (const q of tirages('v6-rechauffement', 5)) {
      if (q.answer.kind !== 'number') continue;
      const co2 = lignes(q).map((l) => Number(/carbone (\d+) ppm/.exec(l)?.[1]));
      expect(juste(q, (co2.at(-1) ?? 0) - (co2[0] ?? 0)), q.prompt).toBe(true);
      vus += 1;
    }
    expect(vus).toBeGreaterThan(0);
  });

  it('réponses au réchauffement : l’avancée et le nombre de mesures se lisent dans le document', () => {
    let vus = 0;
    for (const q of tirages('v6-reponses-climat', 5)) {
      if (q.answer.kind !== 'number') continue;
      if (q.answer.unit === 'km') {
        const km = lignes(q).map((l) => Number(/à (\d+) km/.exec(l)?.[1]));
        expect(juste(q, (km.at(-1) ?? 0) - (km[0] ?? 0)), q.prompt).toBe(true);
      } else {
        const voulue = q.prompt.includes('atténuation') ? 'atténuation' : 'adaptation';
        const n = lignes(q).filter((l) => ACTIONS.some((a) => a.strategie === voulue && l.endsWith(`${a.texte}.`)));
        expect(juste(q, n.length), q.prompt).toBe(true);
      }
      vus += 1;
    }
    expect(vus).toBeGreaterThan(0);
  });

  it('ressources : chaque geste a une seule étape et le modèle de réserve est juste', () => {
    for (const q of tirages('v6-exploitation-ressources', 2)) {
      const g = GESTES.find((x) => q.prompt.includes(`« ${x.texte} »`));
      if (g) expect(choisie(q), q.prompt).toBe(g.etape);
    }
    let vus = 0;
    for (const q of tirages('v6-exploitation-ressources', 5)) {
      const doc = lignes(q).join(' ');
      const depart = Number(/départ : (\d+)/.exec(doc)?.[1]);
      const gain = Number(/ajoutent (\d+)/.exec(doc)?.[1]);
      const plans = [...doc.matchAll(/Plan (\w) : \S+ (\d+)/g)].map((m) => ({ l: m[1] ?? '', n: Number(m[2]) }));
      expect(plans).toHaveLength(3);
      if (q.answer.kind === 'number') {
        const l = /avec le plan (\w)/.exec(q.prompt)?.[1];
        expect(juste(q, depart + gain - (plans.find((p) => p.l === l)?.n ?? 0)), doc).toBe(true);
      } else {
        const durables = plans.filter((p) => p.n <= gain);
        expect(durables, doc).toHaveLength(1);
        expect(ecrit(q, durables[0]?.l ?? ''), doc).toBe(true);
      }
      vus += 1;
    }
    expect(vus).toBeGreaterThan(0);
  });
});
