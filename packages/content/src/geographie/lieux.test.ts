import { describe, expect, it } from 'vitest';
import { chapterOfAnySkill } from '../catalog.ts';
import { check } from '../check.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level } from '../types.ts';
import { PROGRAMME } from './kit.ts';
import { LIGNES_REGIONS, NOTIONS, SKILLS } from './lieux.ts';
import { REGIONS } from './donnees.generated.ts';

const faitsDe = (n: (typeof NOTIONS)[number]) => [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs)];
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);

describe('géographie cm1 — Les lieux où j’habite', () => {
  it('garde les quatre notions du lot, à 5 niveaux, en version 2', () => {
    expect(NOTIONS.map((n) => n.id)).toEqual([
      'gcm1-espace-proche',
      'gcm1-commune',
      'gcm1-france-carte',
      'gcm1-grands-reperes',
    ]);
    for (const s of SKILLS) expect([s.levels, s.version]).toEqual([5, 2]);
  });

  it('cite une source du registre et une citation non vide pour chaque fait', () => {
    for (const n of NOTIONS) {
      for (const f of faitsDe(n)) {
        expect(getSource(f.src ?? PROGRAMME), n.id).toBeDefined();
        expect(f.quote.trim().length, n.id).toBeGreaterThan(20);
      }
    }
  });

  it('prévoit des erreurs typiques expliquées et assez de matière', () => {
    for (const n of NOTIONS) {
      for (const f of n.faits) expect(f.wrong.length, n.id).toBe(3);
      for (const l of [...n.libres, ...n.docs.flatMap((d) => d.qs)]) expect(l.traps.length, n.id).toBe(2);
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(6);
      expect(n.paires3.length, n.id).toBe(3);
      expect(n.paires5.length, n.id).toBe(5);
      expect(n.libres.length, n.id).toBeGreaterThanOrEqual(5);
      expect(n.docs.flatMap((d) => d.qs).length, n.id).toBeGreaterThanOrEqual(6);
    }
  });

  it.each(SKILLS)('$id : le détecteur ne signale plus rien', (skill) => {
    const report = analyzeSkill(skill, chapterOfAnySkill(skill.id)!);
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
  });

  it.each(SKILLS)('$id : a un sens sourcé et conforme', (skill) => {
    expect(skill.sens).toHaveLength(1);
    expect(sensIssues(skill)).toEqual([]);
  });

  it.each(SKILLS)('$id : 3 ou 4 bulles, la dernière donne la réponse en gras', (skill) => {
    for (const level of [1, 2, 3, 4, 5] as Level[]) {
      for (const seed of SEEDS) {
        const q = skill.generate(createRng(seed), level);
        expect(q.steps.length).toBeLessThanOrEqual(4);
        expect(q.steps.at(-1)).toContain('**');
      }
    }
  });

  it.each(SKILLS)('$id : aux niveaux 4 et 5, aucune réponse à choisir dans une liste de propositions', (skill) => {
    for (const level of [4, 5] as Level[]) {
      for (const seed of SEEDS) {
        expect(['text', 'match', 'zone']).toContain(skill.generate(createRng(seed), level).answer.kind);
      }
    }
  });

  it('les lignes des régions sont celles de la métropole : leur nombre donne la réponse', () => {
    const metropole = REGIONS.filter((r) => Number(r.code) >= 11);
    expect(LIGNES_REGIONS).toHaveLength(metropole.length);
    expect(LIGNES_REGIONS).toHaveLength(13);
    for (const r of metropole)
      expect(LIGNES_REGIONS.some((l) => l.startsWith(`"${r.code}"`) && l.includes(r.name))).toBe(true);
  });

  it('niveau 5 de la carte : accepte le nom sans accent ni trait d’union', () => {
    const carte = SKILLS.find((s) => s.id === 'gcm1-france-carte')!;
    let seen = 0;
    for (const seed of SEEDS) {
      const q = carte.generate(createRng(seed), 5);
      if (q.figure?.kind !== 'map' || q.answer.kind !== 'text') continue;
      seen++;
      const name = q.answer.accepted[0]!;
      const plain = name
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .replaceAll('-', ' ')
        .toUpperCase();
      expect(
        check(
          { ...q, skillId: carte.id, level: 5, seed, traps: q.traps ?? [], targetSeconds: 45 },
          { kind: 'text', text: plain },
        ).correct,
      ).toBe(true);
    }
    expect(seen).toBeGreaterThan(0);
  });
});
