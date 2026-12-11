import { beforeEach, describe, expect, it } from 'vitest';
import { emperorDue, markEmperorSeen } from './emperor.ts';

describe('Empereur du Savoir', () => {
  beforeEach(() => localStorage.clear());

  it('l’Empereur ne se présente qu’une seule fois par joueur', () => {
    expect(emperorDue('p1')).toBe(true);
    markEmperorSeen('p1');
    expect(emperorDue('p1')).toBe(false);
    expect(emperorDue('p2')).toBe(true);
  });

  it('une ancienne mémorisation (date) compte comme déjà vu', () => {
    localStorage.setItem('epicademie.empereur.p1', '2026-11-30');
    expect(emperorDue('p1')).toBe(false);
  });
});
