import { describe, expect, it } from 'vitest';
import {
  acquired,
  addDays,
  applySession,
  mastery,
  masteryFromRate,
  medal,
  newSkillState,
  scoreOn20,
  isSeriesPassed,
  nextMedal,
  seriesMedalScore,
  seriesScore,
} from './srs.ts';

const ok = { answered: 5, correct: 5 };
const ko = { answered: 5, correct: 2 };

describe('répétition espacée', () => {
  it('addDays gère les fins de mois', () => {
    expect(addDays('2026-11-29', 2)).toBe('2026-12-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('acquise après réussites à J0, J+2 et J+7', () => {
    let s = applySession(newSkillState('x'), ok, '2026-11-16');
    expect(s).toMatchObject({ stage: 1, due: '2026-11-18' });
    s = applySession(s, ok, '2026-11-18');
    expect(s).toMatchObject({ stage: 2, due: '2026-11-23' }); // J+7 depuis J0
    s = applySession(s, ok, '2026-11-23');
    expect(s).toMatchObject({ stage: 3, due: '2026-12-23' }); // entretien mensuel
  });

  it('pas de progression en révisant avant l’échéance', () => {
    const s1 = applySession(newSkillState('x'), ok, '2026-11-16');
    const s2 = applySession(s1, ok, '2026-11-16');
    expect(s2.stage).toBe(1);
    expect(s2.attempts).toBe(10);
  });

  it('une série pas encore réussie remet « à revoir » le lendemain', () => {
    let s = applySession(newSkillState('x'), ok, '2026-11-16');
    s = applySession(s, ok, '2026-11-18');
    s = applySession(s, ko, '2026-11-20');
    expect(s).toMatchObject({ stage: 0, due: '2026-11-21' });
  });

  it('80 % suffit, 79 % non', () => {
    expect(applySession(newSkillState('x'), { answered: 5, correct: 4 }, '2026-11-16').stage).toBe(1);
    expect(applySession(newSkillState('x'), { answered: 4, correct: 3 }, '2026-11-16').stage).toBe(0);
  });

  it('garde les 20 dernières réponses', () => {
    const s = applySession(newSkillState('x'), { answered: 25, correct: 25 }, '2026-11-16', {
      answers: Array.from({ length: 25 }, () => true),
    });
    expect(s.recent).toHaveLength(20);
  });
});

describe('maîtrise et note', () => {
  it('échelle LSU', () => {
    expect(masteryFromRate(null)).toBe('non-evalue');
    expect(masteryFromRate(0.4)).toBe('insuffisante');
    expect(masteryFromRate(0.6)).toBe('fragile');
    expect(masteryFromRate(0.8)).toBe('satisfaisante');
    expect(masteryFromRate(0.95)).toBe('tres-bonne');
    expect(mastery({ recent: [true, true] })).toBe('non-evalue');
  });
  it('note /20 au demi-point', () => {
    expect(scoreOn20(7, 10)).toBe(14);
    expect(scoreOn20(2, 3)).toBe(13.5);
    expect(scoreOn20(0, 0)).toBe(0);
  });
});

describe('médailles', () => {
  it('la meilleure série de 5 fixe la médaille : 5/5 Or (acquise), 4/5 Argent, 3/5 Bronze', () => {
    const day = '2026-11-16';
    let s = newSkillState('x');
    expect(medal(s)).toBe('aucune');
    s = applySession(s, { answered: 5, correct: 2 }, day, { series: 2 });
    expect(medal(s)).toBe('aucune');
    s = applySession(s, { answered: 5, correct: 3 }, day, { series: 3 });
    expect(medal(s)).toBe('bronze');
    s = applySession(s, { answered: 5, correct: 4 }, day, { series: 4 });
    expect(medal(s)).toBe('argent');
    // Un seul sans-faute suffit, même le jour même : notion acquise.
    s = applySession(s, { answered: 5, correct: 5 }, day, { series: 5 });
    expect(medal(s)).toBe('or');
    expect(acquired(s)).toBe(true);
    // Une série moins bonne ne fait pas perdre la médaille.
    s = applySession(s, { answered: 5, correct: 1 }, day, { series: 1 });
    expect(medal(s)).toBe('or');
    // Série mêlant plusieurs notions (pas de score de série) : la médaille ne bouge pas.
    expect(medal(applySession(newSkillState('y'), { answered: 2, correct: 2 }, day, { answers: [true, true] }))).toBe(
      'aucune',
    );
  });
  it('tout réussi avec aide : Or ; sans aide : Diamant, au-dessus ; jamais perdue', () => {
    expect(seriesScore(5, 5)).toBe(5);
    expect(seriesScore(4, 4, true)).toBe(6);
    // « Sans aide » ne vaut que pour une série entièrement réussie.
    expect(seriesScore(4, 5, true)).toBe(4);
    // Plus d'une question aidée par un indice : jamais l'Or (Argent au mieux, même toutes aidées).
    expect(seriesScore(4, 4, false, 1)).toBe(5);
    expect(seriesScore(4, 4, false, 2)).toBe(4);
    expect(seriesScore(4, 4, false, 4)).toBe(4);
    expect(seriesScore(3, 5, false, 3)).toBe(3);
    const day = '2026-11-16';
    let s = applySession(newSkillState('x'), ok, day, { series: seriesScore(5, 5) });
    expect(medal(s)).toBe('or');
    s = applySession(s, ok, day, { series: seriesScore(5, 5, true) });
    expect(medal(s)).toBe('diamant');
    expect(acquired(s)).toBe(true);
    // Une aide ensuite, ou une série moins réussie : le diamant reste.
    s = applySession(s, ok, day, { series: seriesScore(5, 5), reviewSoon: true });
    s = applySession(s, ko, day, { series: 2 });
    expect(medal(s)).toBe('diamant');
  });
  it('demander l’explication n’est jamais une erreur : même progression, notion reproposée dès demain', () => {
    const day = '2026-11-16';
    const plain = applySession(newSkillState('x'), ok, day, { series: 5 });
    const asked = applySession(newSkillState('x'), ok, day, { series: 5, reviewSoon: true });
    expect(asked).toEqual({ ...plain, due: '2026-11-17' });
  });
});

describe('récompenser la progression', () => {
  it('défi : une erreur ne fait pas redescendre une notion acquise (palier, médaille, date)', () => {
    const gold = { ...newSkillState('m5-tables'), stage: 3 as const, best: 5, due: '2026-12-01', maintained: 2 };
    const result = { answered: 2, correct: 1 };
    const after = applySession(gold, result, '2026-11-20', { answers: [true, false], protectAcquired: true });
    expect(after).toMatchObject({ stage: 3, best: 5, due: '2026-12-01', maintained: 2, attempts: 2, correct: 1 });
    // Hors défi, la répétition espacée la remet à revoir.
    expect(applySession(gold, result, '2026-11-20')).toMatchObject({ stage: 0, due: '2026-11-21' });
    // Une notion pas encore acquise suit la règle ordinaire.
    const silver = { ...gold, best: 4 };
    expect(applySession(silver, result, '2026-11-20', { protectAcquired: true }).stage).toBe(0);
  });
});

describe('médailles par difficulté (ADR 0069)', () => {
  const m = (level: number, max: number, unaided = false, aided = 0) =>
    medal({ best: seriesMedalScore(level, max, unaided, aided) });

  it('5 niveaux : 2 Bronze, 3 Argent, 4 Or, 5 sans aide Diamant', () => {
    expect(m(1, 5, true)).toBe('aucune');
    expect(m(2, 5, true)).toBe('bronze');
    expect(m(3, 5, true)).toBe('argent');
    expect(m(4, 5, true)).toBe('or'); // jamais Diamant avant le niveau 5
    expect(m(5, 5, false, 1)).toBe('or');
    expect(m(5, 5, true)).toBe('diamant');
  });

  it('3 niveaux : 1 Bronze, 2 Argent, 3 avec aide Or, 3 sans aide Diamant', () => {
    expect(m(1, 3, true)).toBe('bronze');
    expect(m(2, 3, true)).toBe('argent');
    expect(m(3, 3, false, 1)).toBe('or');
    expect(m(3, 3, true)).toBe('diamant');
  });

  it('trop de questions aidées : jamais plus que l’Argent', () => {
    expect(m(5, 5, false, 3)).toBe('argent');
    expect(m(2, 5, false, 3)).toBe('bronze');
  });

  it('une série est réussie à 80 % des questions trouvées', () => {
    expect(isSeriesPassed(4, 5)).toBe(true);
    expect(isSeriesPassed(3, 4)).toBe(false);
    expect(isSeriesPassed(4, 4)).toBe(true);
    expect(isSeriesPassed(0, 0)).toBe(false);
  });

  it('applySession garde le maximum : une médaille gagnée ne baisse jamais, le meilleur niveau non plus', () => {
    const old = { ...newSkillState('x'), best: 6 }; // ancien Diamant (niveau inconnu)
    const day = '2026-11-16';
    const after = applySession(old, ok, day, { series: seriesMedalScore(2, 5, true, 0), seriesLevel: 2 });
    expect(medal(after)).toBe('diamant');
    expect(after.bestLevel).toBe(2);
    const higher = applySession(after, ok, day, { series: seriesMedalScore(4, 5, true, 0), seriesLevel: 4 });
    expect(higher.bestLevel).toBe(4);
    expect(applySession(higher, ok, day, { series: 0, seriesLevel: 1 }).bestLevel).toBe(4);
  });

  it('prochaine médaille : niveau à réussir selon le nombre de niveaux', () => {
    expect(nextMedal(undefined, 5)).toEqual({ medal: 'bronze', level: 2, unaided: false });
    expect(nextMedal({ best: 3 }, 5)).toEqual({ medal: 'argent', level: 3, unaided: false });
    expect(nextMedal({ best: 4 }, 5)).toEqual({ medal: 'or', level: 4, unaided: false });
    expect(nextMedal({ best: 5 }, 5)).toEqual({ medal: 'diamant', level: 5, unaided: true });
    expect(nextMedal({ best: 6 }, 5)).toBeNull();
    expect(nextMedal(undefined, 3)).toEqual({ medal: 'bronze', level: 1, unaided: false });
    expect(nextMedal({ best: 3 }, 3)).toEqual({ medal: 'argent', level: 2, unaided: false });
    expect(nextMedal({ best: 4 }, 3)).toEqual({ medal: 'or', level: 3, unaided: false });
    expect(nextMedal({ best: 5 }, 3)).toEqual({ medal: 'diamant', level: 3, unaided: true });
  });
});
