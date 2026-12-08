import { describe, expect, it } from 'vitest';
import { planningStatus, skillWeight, startLevel } from './adaptive.ts';
import { newSkillState, type SkillState, type Stage } from './srs.ts';

const today = '2026-11-20';
/** État de notion : réponses récentes ('1' juste, '0' faux), palier, échéance. */
const state = (id: string, recent: string, stage: Stage = 1, due: string | null = '2026-12-01'): SkillState => ({
  ...newSkillState(id),
  stage,
  due,
  recent: Array.from(recent, (c) => c === '1'),
});

describe('état pédagogique utilisé par le moteur', () => {
  it('mêmes règles que le suivi des apprentissages', () => {
    expect(planningStatus(undefined)).toBe('non-commencee');
    expect(planningStatus(state('a', '11'))).toBe('en-progression');
    expect(planningStatus(state('a', '1100100'))).toBe('a-travailler');
    expect(planningStatus(state('a', '1111111100'))).toBe('a-travailler');
    expect(planningStatus(state('a', '1101101'))).toBe('en-progression');
    expect(planningStatus(state('a', '1111101111', 2))).toBe('a-consolider');
    expect(planningStatus(state('a', '1111101111', 3))).toBe('acquise');
  });
});

describe('niveau de départ', () => {
  it('1 pour découvrir ou retravailler, 2 à consolider, 3 pour une notion acquise', () => {
    expect(startLevel(undefined)).toBe(1);
    expect(startLevel(state('a', '000110', 2))).toBe(1);
    expect(startLevel(state('a', '1101101', 1))).toBe(1);
    expect(startLevel(state('a', '1101101', 2))).toBe(2);
    expect(startLevel(state('a', '1111111111', 2))).toBe(2);
    expect(startLevel(state('a', '1111111111', 3))).toBe(3);
  });
  it('notion à 5 niveaux : à consolider → 3, acquise → 4 ; jamais au-delà du maximum', () => {
    expect(startLevel(state('a', '1111111111', 2), 5)).toBe(3);
    expect(startLevel(state('a', '1111111111', 3), 5)).toBe(4);
    expect(startLevel(state('a', '1111111111', 3), 3)).toBe(3);
    expect(startLevel(undefined, 5)).toBe(1);
  });
});

describe('niveau de départ et niveau déjà réussi (ADR 0068)', () => {
  it('reprend au plus haut niveau réussi, sauf notion à retravailler', () => {
    expect(startLevel({ ...state('a', '1101101', 2), bestLevel: 3 }, 5)).toBe(3);
    expect(startLevel({ ...state('a', '1111111111', 2), bestLevel: 4 }, 5)).toBe(4);
    expect(startLevel({ ...state('a', '000110', 2), bestLevel: 3 }, 5)).toBe(1);
    expect(startLevel({ ...state('a', '1111111111', 3), bestLevel: 2 }, 3)).toBe(3);
    expect(startLevel({ ...state('a', '1111111111', 3), bestLevel: 5 }, 3)).toBe(3);
  });
});

describe('poids de tirage', () => {
  it('les notions fragiles passent avant les notions acquises', () => {
    const weak = skillWeight(state('a', '0001000'), today);
    const solid = skillWeight(state('b', '1111111111', 3, '2026-12-20'), today);
    expect(weak).toBeGreaterThan(solid);
  });

  it('une révision due remonte, d’autant plus qu’elle est en retard', () => {
    const notDue = skillWeight(state('a', '1111111111', 2, '2026-11-25'), today);
    const due = skillWeight(state('a', '1111111111', 2, '2026-11-19'), today);
    const late = skillWeight(state('a', '1111111111', 2, '2026-11-01'), today);
    expect(due).toBe(notDue + 2);
    expect(late).toBe(due + 1);
  });

  it('déjà travaillée aujourd’hui sans être due : espacée (poids divisé par deux)', () => {
    const s = state('a', '1101101', 1, '2026-11-25');
    expect(skillWeight(s, today, today)).toBe(skillWeight(s, today, '2026-11-18') / 2);
  });
});
