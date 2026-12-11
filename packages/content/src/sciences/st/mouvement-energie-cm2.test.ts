import { describe, expect, it } from 'vitest';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../../glossaires.ts';
import { createRng } from '../../rng.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import type { Level, Question, Skill } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { FAITS } from './donnees.ts';
import { ST_CHAPTERS } from './index.ts';

const chapitre = ST_CHAPTERS.find((c) => c.id === 'pcm2-mouvement-energie');
const notions: readonly Skill[] = chapitre?.skills ?? [];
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

describe('sciences CM2 : « Mouvement et énergie »', () => {
  it('porte les quatre notions du lot, à 5 niveaux', () => {
    expect(chapitre?.grade).toBe('cm2');
    expect(chapitre?.domain).toBe('physique-chimie');
    expect(notions.map((s) => s.id)).toEqual([
      'pcm2-trajectoire',
      'pcm2-vitesse',
      'pcm2-renouvelables',
      'pcm2-conversions-energie',
    ]);
    for (const s of notions) expect(s.levels, s.id).toBe(5);
  });

  it('chaque source citée existe et porte au moins un fait cité ; les mots en gras sont définis', () => {
    for (const s of notions) {
      expect(s.lesson.source, s.id).toContain('«');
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

  it('vitesse : aucun calcul de valeur de vitesse (exigible seulement en sixième)', () => {
    const vitesse = notions.find((s) => s.id === 'pcm2-vitesse')!;
    for (const level of LEVELS) expect(JSON.stringify(tirages(vitesse, level))).not.toMatch(/km\/h|m\/s|÷/);
  });

  it('vitesse, niveau 4 : le gagnant est juste, et chacune des deux écritures gagne parfois', () => {
    const vitesse = notions.find((s) => s.id === 'pcm2-vitesse')!;
    const issues = new Set<string>();
    for (const q of tirages(vitesse, 4)) {
      const mesures = [...q.prompt.matchAll(/robot (\w) (?:met|parcourt) (?:(1 (?:min|m)) )?(\d+) (s|cm)/g)].map(
        ([, lettre = '', gros, n, unite = '']) => ({
          lettre,
          unite,
          composee: gros !== undefined,
          valeur: Number(n) + (gros === '1 min' ? 60 : gros === '1 m' ? 100 : 0),
        }),
      );
      expect(mesures, q.prompt).toHaveLength(2);
      const [a, b] = mesures.sort((p, r) => p.valeur - r.valeur);
      expect(a!.valeur, q.prompt).toBeLessThan(b!.valeur);
      const gagnant = a!.unite === 's' ? a! : b!;
      expect(q.answer.kind === 'text' && q.answer.accepted[0], q.prompt).toBe(gagnant.lettre);
      const premiere = q.prompt.indexOf(`robot ${gagnant.lettre} `) === q.prompt.indexOf('robot ');
      issues.add(`${gagnant.unite} ${gagnant.composee} ${premiere}`);
    }
    // 2 grandeurs × 2 écritures gagnantes × 2 positions dans l’énoncé.
    expect(issues.size).toBe(8);
  });

  it('vitesse, niveau 1 : le plus rapide n’est pas toujours cité en premier', () => {
    const vitesse = notions.find((s) => s.id === 'pcm2-vitesse')!;
    const positions = new Set(
      tirages(vitesse, 1).map((q) => {
        const [a, b] = [...q.prompt.matchAll(/parcourt (\d+) m/g)].map((m) => Number(m[1]));
        return a! > b!;
      }),
    );
    expect(positions.size).toBe(2);
  });

  it('trajectoire : le Soleil n’est jamais dit « qui n’est pas un cercle »', () => {
    const trajectoire = notions.find((s) => s.id === 'pcm2-trajectoire')!;
    for (const level of LEVELS) expect(JSON.stringify(tirages(trajectoire, level))).not.toMatch(/Soleil/);
  });

  it('renouvelables : ni uranium ni gaz, dont le classement n’est pas sourcé', () => {
    const renouvelables = notions.find((s) => s.id === 'pcm2-renouvelables')!;
    for (const level of LEVELS)
      expect(JSON.stringify(tirages(renouvelables, level))).not.toMatch(/uranium|\bgaz\b|nucléaire/i);
  });

  it('repasse : version 2, un sens conforme et rien à signaler par le détecteur', () => {
    for (const s of notions) {
      expect(s.version, s.id).toBe(2);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
      expect(analyzeSkill(s, chapitre!).counts, s.id).toEqual({});
    }
  });

  it('explications : la dernière bulle donne la réponse en gras', () => {
    for (const s of notions)
      for (const level of LEVELS)
        for (const q of tirages(s, level)) expect(q.steps.at(-1), q.prompt).toMatch(/\*\*[^*]+\*\*/);
  });

  it('saisies : les autres écritures justes sont acceptées', () => {
    const acceptees = (id: string, level: Level) =>
      tirages(
        notions.find((s) => s.id === id)!,
        level,
      ).flatMap((q) => (q.answer.kind === 'text' ? [{ prompt: q.prompt, accepted: q.answer.accepted }] : []));
    for (const { prompt, accepted } of acceptees('pcm2-trajectoire', 4))
      expect(accepted, prompt).toContain(accepted[0] === 'circulaire' ? 'en rond' : 'tout droit');
    for (const { prompt, accepted } of acceptees('pcm2-conversions-energie', 4)) {
      if (accepted.includes('pesanteur')) expect(accepted, prompt).toContain('énergie potentielle');
      if (accepted.includes('électrique')) expect(accepted, prompt).toContain('électricité');
    }
    for (const { prompt, accepted } of acceptees('pcm2-renouvelables', 5))
      expect(accepted, prompt).toContain(`du ${accepted[0] === 'houille' ? 'charbon' : accepted[0]}`);
  });
});
