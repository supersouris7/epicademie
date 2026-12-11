import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../../glossaires.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import type { Level, Question, Skill } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { FAITS_CONCEPTION } from './donnees-conception.ts';
import { TECHNO_CHAPTERS } from './index.ts';

const chapitre = TECHNO_CHAPTERS.find((c) => c.id === 't4-conception')!;
const notions: readonly Skill[] = chapitre.skills;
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

const notion = (id: string): Skill => notions.find((s) => s.id === id)!;
const juste = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;
const nombres = (texte: string) => (texte.match(/\d+/g) ?? []).map(Number);
const attendu = (q: Question) => (q.answer.kind === 'number' ? q.answer.value.n / q.answer.value.d : NaN);

describe('technologie 4e : « Concevoir et modéliser »', () => {
  it('porte les quatre notions du lot, à 5 niveaux, en 4e et en technologie', () => {
    expect([chapitre.subject, chapitre.grade, chapitre.domain]).toEqual(['sciences', '4e', 'technologie']);
    expect(notions.map((s) => s.id)).toEqual([
      't4-croquis-schemas',
      't4-modeliser-forme',
      't4-materiaux-procedes',
      't4-contraintes',
    ]);
    for (const s of notions) {
      expect(s.levels, s.id).toBe(5);
      expect(s.lesson.source, s.id).toContain('classe de 4e');
    }
  });

  it('faits : identifiants uniques, source du registre, citation non vide', () => {
    expect(new Set(FAITS_CONCEPTION.map((f) => f.id)).size).toBe(FAITS_CONCEPTION.length);
    for (const f of FAITS_CONCEPTION) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(5);
    }
  });

  it('chaque source citée porte un fait ; mots du mémo définis ; sens sourcé', () => {
    for (const s of notions) {
      for (const id of s.lesson.sources ?? []) {
        expect(getSource(id), id).toBeDefined();
        expect(
          FAITS_CONCEPTION.some((f) => f.source === id),
          `${s.id} ${id}`,
        ).toBe(true);
      }
      for (const t of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(t, SUBJECT_GLOSSARIES.sciences ?? []), t).toBe(true);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('questions valides aux 5 niveaux, niveaux distincts, au moins deux pièges expliqués', () => {
    for (const s of notions) {
      const prompts = LEVELS.map((level) => {
        const qs = tirages(s, level);
        expect(validateVariants(qs), `${s.id} ${level}`).toEqual([]);
        for (const q of qs) {
          expect(q.steps.at(-1), `${s.id} ${level}`).toContain('**');
          expect(q.prompt, s.id).not.toMatch(/à les? |de les? |de une? |undefined/);
        }
        return qs.map((q) => q.prompt).join('|');
      });
      expect(new Set(prompts).size, s.id).toBe(5);
      const pieges = new Set(LEVELS.flatMap((l) => tirages(s, l).flatMap((q) => q.traps.map((t) => t.why))));
      expect(pieges.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('lisibilité : aucun indice du détecteur', () => {
    for (const s of notions) expect(analyzeSkill(s, chapitre).counts, s.id).toEqual({});
  });

  it('saisies : un seul mode, un seul domaine, un seul mot accepté', () => {
    const familles: readonly [string, readonly string[]][] = [
      ['t4-croquis-schemas', ['croquis', 'schéma', 'graphique', 'algorithme']],
      ['t4-contraintes', ['sécurité', 'ergonomie', 'fiabilité', 'environnement']],
      ['t4-materiaux-procedes', ['flexion', 'torsion', 'conducteur', 'isolant', 'pliage', 'thermoformage', 'perçage']],
    ];
    for (const [id, mots] of familles)
      for (const level of LEVELS)
        for (const q of tirages(notion(id), level)) {
          if (q.answer.kind !== 'text') continue;
          const acceptes = mots.filter((m) => juste(q, m));
          expect(acceptes.length, q.prompt).toBeLessThanOrEqual(1);
          expect(juste(q, q.answer.accepted[0]!.toUpperCase()), q.prompt).toBe(true);
        }
  });

  it('modélisation : chaque cote calculée est vérifiée à partir de l’énoncé', () => {
    const s = notion('t4-modeliser-forme');
    const controles = { ajout: 0, jeu: 0, retrait: 0, fiche: 0 };
    for (const q of tirages(s, 3)) {
      if (q.answer.kind !== 'number') continue;
      const [base, ajout] = nombres(q.prompt) as [number, number];
      expect(attendu(q), q.prompt).toBe(base + ajout);
      controles.ajout += 1;
    }
    for (const q of tirages(s, 4)) {
      const [a, b] = nombres(q.prompt) as [number, number];
      const retrait = q.prompt.includes('perdre');
      expect(attendu(q), q.prompt).toBe(retrait ? a - 2 * b : a + 2 * b);
      controles[retrait ? 'retrait' : 'jeu'] += 1;
    }
    for (const q of tirages(s, 5)) {
      const lignes = q.figure?.kind === 'document' ? q.figure.lines : [];
      const cm = Number(/largeur (\d+) cm/.exec(lignes[0] ?? '')?.[1]);
      const jeu = Number(/(\d+) mm de jeu/.exec(lignes[2] ?? '')?.[1]);
      expect(attendu(q), lignes.join(' ')).toBe(cm * 10 + 2 * jeu);
      for (const t of q.traps) if ('value' in t) expect(t.value.n).not.toBe(attendu(q));
      controles.fiche += 1;
    }
    for (const n of Object.values(controles)) expect(n).toBeGreaterThan(0);
  });

  it('matériaux : un seul matériau le plus léger respecte toutes les exigences', () => {
    for (const q of tirages(notion('t4-materiaux-procedes'), 5)) {
      if (q.figure?.kind !== 'document' || q.answer.kind !== 'choice') throw new Error('forme inattendue');
      const [exigences, ...lignes] = q.figure.lines;
      const max = Number(/de (\d+) mm au plus/.exec(exigences ?? '')?.[1]);
      const essais = lignes.map((l, i) => ({
        i,
        masse: Number(/masse (\d+) g/.exec(l)?.[1]),
        fleche: Number(/plie de (\d+) mm/.exec(l)?.[1]),
        isolant: l.endsWith('isolant.'),
      }));
      const convenables = essais.filter((e) => e.isolant && e.fleche <= max).sort((x, y) => x.masse - y.masse);
      expect(convenables.length, lignes.join(' ')).toBeGreaterThan(0);
      expect(convenables[0]!.masse).toBeLessThan(convenables[1]?.masse ?? Infinity);
      expect(q.answer.correct, lignes.join(' ')).toBe(convenables[0]!.i);
    }
  });

  it('contraintes : au niveau 5, une seule ligne du prototype manque son exigence', () => {
    for (const q of tirages(notion('t4-contraintes'), 5)) {
      if (q.answer.kind !== 'cloze') throw new Error('forme inattendue');
      expect(check(q, { kind: 'cloze', answers: ['E9', 'la sécurité'] }).correct).toBe(false);
      expect(q.steps[1]).toContain('alors qu’on demande');
    }
  });
});
