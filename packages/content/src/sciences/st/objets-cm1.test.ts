import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../../glossaires.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import type { Level, Question } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { FAITS_OBJETS_CM1 } from './donnees-cm1-objets.ts';
import { BESOINS, CAS, PARTIES } from './besoin-fonction-cm1.ts';
import { circuitSimpleCm1 } from './circuit-simple-cm1.ts';
import { evolutionObjetCm1, FRISES, SUITES } from './evolution-objet-cm1.ts';
import { FICHES, famillesMateriauxCm1 } from './familles-materiaux-cm1.ts';
import { ST_CHAPTERS } from './index.ts';

const chapitre = ST_CHAPTERS.find((c) => c.id === 'tcm1-materiaux-objets');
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
const ecrit = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;
const choix = (q: Question, index: number) => check(q, { kind: 'choice', index }).correct;

describe('sciences CM1 : « Matériaux et objets techniques »', () => {
  it('porte les quatre notions, en technologie CM1, à 5 niveaux', () => {
    expect(chapitre?.grade).toBe('cm1');
    expect(chapitre?.domain).toBe('technologie');
    expect(notions.map((s) => s.id)).toEqual([
      'tcm1-familles-materiaux',
      'tcm1-besoin-fonction',
      'tcm1-evolution-objet',
      'tcm1-circuit-simple',
    ]);
    for (const s of notions) expect(s.levels, s.id).toBe(5);
  });

  it('sources, sens et mots en gras : tout est cité et défini', () => {
    expect(new Set(FAITS_OBJETS_CM1.map((f) => f.id)).size).toBe(FAITS_OBJETS_CM1.length);
    for (const s of notions) {
      for (const id of s.lesson.sources ?? []) {
        expect(getSource(id), id).toBeDefined();
        expect(
          FAITS_OBJETS_CM1.some((f) => f.source === id),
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
      const r = analyzeSkill(s, { id: 'tcm1-materiaux-objets', subject: 'sciences', grade: 'cm1' });
      expect({ id: s.id, counts: r.counts, words: r.words }).toEqual({ id: s.id, counts: {}, words: [] });
    }
  });

  it('questions valides aux 5 niveaux, distinctes, 3 ou 4 bulles et au moins deux pièges', () => {
    for (const s of notions) {
      const prompts = LEVELS.map((level) => {
        const qs = tirages(s.id, level);
        expect(validateVariants(qs), `${s.id} ${level}`).toEqual([]);
        for (const q of qs) {
          expect(q.steps.length, q.prompt).toBeGreaterThanOrEqual(3);
          expect(q.steps.length, q.prompt).toBeLessThanOrEqual(4);
          expect(q.steps.at(-1), q.prompt).toContain('**');
        }
        return qs.map((q) => JSON.stringify([q.prompt, q.figure, q.answer])).join('|');
      });
      expect(new Set(prompts).size, s.id).toBe(5);
      const pieges = new Set(LEVELS.flatMap((l) => tirages(s.id, l).flatMap((q) => q.traps.map((t) => t.why))));
      expect(pieges.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('familles de matériaux : la fiche de tri a un seul objet en fer attiré par l’aimant', () => {
    expect(FICHES.length).toBeGreaterThanOrEqual(3);
    for (const q of tirages('tcm1-familles-materiaux', 5)) {
      const lignesFiche = lignes(q);
      expect(lignesFiche, q.prompt).toHaveLength(4);
      const bons = lignesFiche.filter((l) => l.includes('— attiré par l’aimant'));
      expect(bons, q.prompt).toHaveLength(1);
      expect(ecrit(q, bons[0]?.charAt(0) ?? ''), q.prompt).toBe(true);
    }
  });

  it('besoin et fonction : chaque partie a une seule fonction et la bonne solution est retrouvée', () => {
    expect(new Set(PARTIES.map((p) => p.partie)).size).toBe(PARTIES.length);
    expect(new Set(PARTIES.map((p) => p.fonction)).size).toBe(PARTIES.length);
    expect(new Set(BESOINS.map((b) => b.objet)).size).toBe(BESOINS.length);
    for (const q of tirages('tcm1-besoin-fonction', 5)) {
      const cas = CAS.find((c) => lignes(q).includes(`Besoin : ${c.besoin}.`));
      expect(cas, q.prompt).toBeDefined();
      const ligne = lignes(q).find((l) => l.endsWith(`: ${cas?.solutions[0]}.`));
      expect(ecrit(q, /Solution (\w)/.exec(ligne ?? '')?.[1] ?? ''), q.prompt).toBe(true);
    }
  });

  it('évolution : les frises à remettre en ordre suivent la suite complète', () => {
    let vus = 0;
    for (const q of tirages('tcm1-evolution-objet', 3)) {
      if (q.answer.kind !== 'order') continue;
      const a = q.answer;
      const suite = SUITES.find((s) => s.every((x) => a.items.includes(x)));
      expect(suite, q.prompt).toBeDefined();
      if (!suite) continue;
      const rangs = a.correct.map((i) => suite.findIndex((x) => x === a.items[i]));
      expect(rangs, q.prompt).toEqual([...rangs].sort((x, y) => x - y));
      expect(rangs, q.prompt).not.toContain(-1);
      vus += 1;
    }
    expect(vus).toBeGreaterThan(0);
    for (const q of tirages('tcm1-evolution-objet', 5)) {
      const titre = q.figure?.kind === 'document' ? q.figure.title : '';
      const frise = FRISES.find((f) => f.titre === titre);
      expect(frise, q.prompt).toBeDefined();
      const recents = q.prompt.includes('plus récent');
      expect(ecrit(q, recents ? 'C' : 'A'), q.prompt).toBe(true);
    }
  });

  it('circuit simple : la bonne observation de l’essai 2 est retrouvée', () => {
    for (const q of tirages('tcm1-circuit-simple', 5)) {
      expect(lignes(q), q.prompt).toHaveLength(3);
      expect(q.answer.kind, q.prompt).toBe('choice');
      if (q.answer.kind !== 'choice') continue;
      expect(choix(q, q.answer.correct), q.prompt).toBe(true);
      for (let i = 0; i < q.answer.options.length; i++)
        if (i !== q.answer.correct) expect(choix(q, i), q.prompt).toBe(false);
    }
  });

  it('les quatre notions sont exportées et génératrices', () => {
    for (const s of [famillesMateriauxCm1, circuitSimpleCm1, evolutionObjetCm1]) {
      expect(s.levels).toBe(5);
      expect(s.generate(createRng(1), 5).prompt.length).toBeGreaterThan(3);
    }
  });
});
