import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { createRng } from '../rng.ts';
import { getSource } from '../sources.ts';
import { SENS_MAX_LENGTH } from '../sens.ts';
import type { Level } from '../types.ts';
import { REGIONS } from './donnees.generated.ts';
import { PROGRAMME } from './kit.ts';
import { NOTIONS, REGIONS_INSEE, SKILLS } from './reperes-france.ts';

const questions = (id: string, level: Level) => {
  const skill = SKILLS.find((s) => s.id === id);
  return Array.from({ length: 60 }, (_, seed) => skill!.generate(createRng(seed), level));
};

describe('géographie cm1 — Repères : la France', () => {
  it('compte les quatre notions du lot, à 5 niveaux, en gardant l’identifiant des régions', () => {
    expect(SKILLS.map((s) => [s.id, s.version])).toEqual([
      ['gcm1-regions', 2],
      ['gcm1-fleuves', 1],
      ['gcm1-massifs', 1],
      ['gcm1-mers-oceans', 1],
    ]);
    for (const s of SKILLS) {
      expect(s.levels).toBe(5);
      expect(s.lesson.source).toContain('classe de CM1');
    }
  });

  it('donne un « sens » sourcé à chaque notion du lot', () => {
    for (const s of SKILLS) {
      expect(s.sens?.length, s.id).toBeGreaterThanOrEqual(1);
      for (const sens of s.sens ?? []) {
        expect(getSource(sens.source), `${s.id} ${sens.source}`).toBeDefined();
        expect(sens.citation.trim().length, s.id).toBeGreaterThan(10);
        expect(sens.text.length, s.id).toBeLessThanOrEqual(SENS_MAX_LENGTH);
      }
    }
  });

  it('cite une source du registre et une citation pour chaque fait', () => {
    for (const n of NOTIONS) {
      const all = [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs)];
      for (const f of all) {
        expect(getSource(f.src ?? PROGRAMME), `${n.id} ${f.src}`).toBeDefined();
        expect(f.quote.trim().length, n.id).toBeGreaterThan(10);
      }
    }
  });

  it('cite les lignes officielles de l’INSEE, cohérentes avec les données générées', () => {
    expect(REGIONS_INSEE.map((r) => [r.code, r.name])).toEqual(REGIONS.map((r) => [r.code, r.name]));
    for (const r of REGIONS_INSEE) expect(r.chefLieu.length, r.code).toBeGreaterThan(0);
    expect(REGIONS_INSEE.find((r) => r.code === '53')?.chefLieu).toBe('Rennes');
    expect(REGIONS_INSEE.find((r) => r.code === '94')?.chefLieu).toBe('Ajaccio');
  });

  it('prévoit des pièges expliqués et assez de matière', () => {
    for (const n of NOTIONS) {
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(4);
      for (const f of n.faits) expect(f.wrong.length, f.q).toBeGreaterThanOrEqual(3);
      for (const l of n.libres) expect(l.traps.length, l.q).toBeGreaterThanOrEqual(2);
      for (const f of n.faits) if (f.choix) expect(f.choix, f.q).toContain(f.gap[2][0]);
      expect(n.paires3.length, n.id).toBe(3);
      expect(n.paires5.length, n.id).toBe(5);
      expect(n.docs.length, n.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('interroge sur la carte pour les régions et les mers : toucher aux niveaux 3 et 4, repères au niveau 5', () => {
    for (const id of ['gcm1-regions', 'gcm1-mers-oceans']) {
      for (const level of [3, 4] as const) {
        expect(
          questions(id, level).some((q) => q.answer.kind === 'zone'),
          `${id} ${level}`,
        ).toBe(true);
      }
      expect(
        questions(id, 5).some((q) => q.figure?.kind === 'map'),
        id,
      ).toBe(true);
    }
  });

  it('accepte les écritures sans accent pour le chef-lieu de la Bretagne', () => {
    const q = questions('gcm1-regions', 3).find((x) => x.prompt.includes('chef-lieu de la région Bretagne'));
    expect(q).toBeDefined();
    const full = {
      ...q!,
      id: 't',
      traps: [],
      skillId: 'gcm1-regions',
      level: 3 as const,
      seed: 0,
      targetSeconds: 30,
    };
    expect(check(full, { kind: 'cloze', answers: ['rennes'] }).correct).toBe(true);
  });

  it('ne montre pas de ligne de fichier brute à l’élève', () => {
    for (const s of SKILLS) {
      for (const level of [1, 2, 3, 4, 5] as const) {
        for (const q of questions(s.id, level)) expect(q.steps.join(' '), s.id).not.toContain('","');
      }
    }
  });
});
