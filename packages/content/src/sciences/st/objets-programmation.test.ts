import { describe, expect, it } from 'vitest';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../../glossaires.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import type { Level, Question, Skill } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { CAPS, algorithmes, executer, parcours } from './algorithmes.ts';
import { chaineInformation } from './chaine-information.ts';
import { FAITS } from './donnees.ts';
import { ST_CHAPTERS } from './index.ts';
import { BONS_GESTES, DANGERS, securiteElectrique } from './securite-electrique.ts';

const chapitre = (id: string) => ST_CHAPTERS.find((c) => c.id === id);
const cm2 = chapitre('tcm2-objets-programmation');
const sixieme = chapitre('p6-electricite-energie');
const notions: readonly Skill[] = [...(cm2?.skills ?? []), ...(sixieme?.skills ?? [])];
const LEVELS = [1, 2, 3, 4, 5] as const;

const tirages = (s: Skill, level: Level, n = 300): Question[] =>
  Array.from({ length: n }, (_, seed) => ({
    traps: [],
    targetSeconds: 30,
    ...s.generate(createRng(seed), level),
    skillId: s.id,
    level,
    seed,
  }));

describe('sciences : « Objets techniques et programmation » (CM2) et « Électricité et énergie » (6e)', () => {
  it('range les notions selon la colonne du programme, à 5 niveaux', () => {
    expect([cm2?.grade, cm2?.domain]).toEqual(['cm2', 'technologie']);
    expect([sixieme?.grade, sixieme?.domain]).toEqual(['6e', 'physique-chimie']);
    expect(notions.map((s) => s.id)).toEqual([
      'tcm2-chaine-information',
      'tcm2-algorithme-programme',
      'tcm2-securite-electrique',
      'p6-conducteurs-isolants',
      'p6-chaine-energie',
    ]);
    for (const s of notions) expect(s.levels, s.id).toBe(5);
  });

  it('chaque source citée existe et porte au moins un fait cité ; les mots en gras sont définis', () => {
    for (const s of notions) {
      expect(s.lesson.source, s.id).toContain('«');
      expect(s.lesson.sources, s.id).toContain('cycle3-2020');
      for (const id of s.lesson.sources ?? []) {
        expect(getSource(id), id).toBeDefined();
        expect(
          FAITS.some((f) => f.source === id),
          `${s.id} ${id}`,
        ).toBe(true);
      }
      for (const t of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(t, SUBJECT_GLOSSARIES.sciences ?? []), t).toBe(true);
    }
  });

  it('questions valides aux 5 niveaux, distinctes, avec au moins deux pièges expliqués par notion', () => {
    for (const s of notions) {
      const prompts = LEVELS.map((level) => {
        const qs = tirages(s, level);
        expect(validateVariants(qs), `${s.id} ${level}`).toEqual([]);
        return qs.map((q) => q.prompt).join('|');
      });
      expect(new Set(prompts).size, s.id).toBe(5);
      const pieges = new Set(LEVELS.flatMap((l) => tirages(s, l).flatMap((q) => q.traps.map((t) => t.why))));
      expect(pieges.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('algorithme : le robot tourne sans avancer', () => {
    expect(executer('nord', ['d'])).toEqual({ cap: 'est', est: 0, nord: 0, cases: 0 });
    expect(executer('nord', ['g', 'a'])).toEqual({ cap: 'ouest', est: -1, nord: 0, cases: 1 });
    for (const cap of CAPS) expect(executer(cap, ['d', 'd', 'd', 'd']).cap).toBe(cap);
  });

  it('algorithme, niveau 5 : seuls les programmes annoncés atteignent la balise, le court est le plus court', () => {
    for (const nord of [2, 3])
      for (const est of [1, 2, 3]) {
        const p = parcours(nord, est);
        for (const blocs of [p.court, p.long]) expect(executer('nord', blocs)).toMatchObject({ nord, est });
        expect(executer('nord', p.faux).est).not.toBe(est);
        expect(p.court.length).toBeLessThan(p.long.length);
      }
  });

  it('sécurité, niveau 3 : au moins six phrases, et le mot attendu n’est pas écrit dans la phrase', () => {
    const phrases = new Map(
      tirages(securiteElectrique, 3).map((q) => [q.prompt, q.answer.kind === 'text' ? q.answer.accepted : []]),
    );
    expect(phrases.size).toBeGreaterThanOrEqual(6);
    for (const [prompt, accepted] of phrases)
      expect(prompt.toLowerCase().split(/[^\p{L}-]+/u), prompt).not.toContain(accepted[0]);
  });

  it('algorithme, niveau 4 : l’indice ne donne pas les directions', () => {
    for (const q of tirages(algorithmes, 4)) expect(q.hint).not.toMatch(/\b(nord|sud|est|ouest)\b/);
  });

  it('sécurité : un geste n’est jamais à la fois dangereux et bon réflexe', () => {
    const dangers = new Set(DANGERS.map((g) => g.texte));
    expect(BONS_GESTES.some((g) => dangers.has(g.texte))).toBe(false);
  });

  it('capteurs et actionneurs : aucun élément ne porte la réponse dans son nom', () => {
    const noms = LEVELS.flatMap((l) =>
      tirages(chaineInformation, l).flatMap(({ answer: a }) =>
        a.kind === 'choice' ? a.options : a.kind === 'match' ? a.left : a.kind === 'order' ? a.items : [],
      ),
    );
    expect(noms.filter((n) => /capteur|actionneur/i.test(n))).toEqual([]);
    const classements = tirages(chaineInformation, 4).filter((q) => q.answer.kind === 'cloze');
    for (const q of classements) expect(q.prompt).not.toMatch(/capteur|actionneur/i);
  });

  it('capteurs et actionneurs : variété aux niveaux 2 et 5, « moteur électrique » accepté', () => {
    const distincts = (l: Level) => new Set(tirages(chaineInformation, l).map((q) => q.prompt));
    expect(distincts(2).size).toBeGreaterThanOrEqual(6);
    const fiches = new Set(tirages(chaineInformation, 5).map((q) => q.figure && JSON.stringify(q.figure)));
    expect(fiches.size).toBeGreaterThanOrEqual(4);
    expect(distincts(5).size).toBeGreaterThanOrEqual(8);
    const saisies = tirages(chaineInformation, 3).flatMap((q) =>
      q.answer.kind === 'text' && q.answer.accepted.includes('moteur') ? [q.answer.accepted] : [],
    );
    expect(saisies.length).toBeGreaterThan(0);
    expect(saisies[0]).toEqual(expect.arrayContaining(['moteur électrique', 'le moteur électrique']));
  });

  it('repasse : sens sourcé, version 2 et plus aucun signalement du détecteur', () => {
    for (const chapter of [cm2, sixieme])
      for (const s of chapter?.skills ?? []) {
        if (s === chaineInformation || !chapter) continue;
        expect(s.version, s.id).toBe(2);
        expect(s.sens?.length, s.id).toBeGreaterThan(0);
        expect(sensIssues(s), s.id).toEqual([]);
        expect(analyzeSkill(s, chapter).counts, s.id).toEqual({});
      }
  });
});
