import { describe, expect, it } from 'vitest';
import type { EvaluationListItem, EvaluationResult, EvaluationSummary } from '@epicademie/shared';
import { bilansOf, curveLabel, curvePoints, fourAnswers, masteryCoverage, pointLabel } from './bilans.ts';

const uid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const item = (
  n: number,
  mastery: number | null,
  kind: EvaluationListItem['kind'] = 'origines',
  referentialGrade = 'cm2',
  referentialVersion = 2,
  finishedAt = '2026-11-20T10:00:00.000Z',
): EvaluationListItem => ({
  id: uid(n),
  kind,
  subject: 'maths',
  referentialGrade,
  referentialVersion,
  schoolYear: 2026,
  finishedAt,
  partial: false,
  mastery,
  coverage: 70,
  studied: null,
  evaluatedCount: 5,
  masteredCount: 3,
});

const result = (overrides: Partial<EvaluationResult> = {}): EvaluationResult => ({
  id: uid(9),
  kind: 'origines',
  subject: 'maths',
  referentialGrade: 'cm2',
  referentialVersion: 2,
  finishedAt: '2026-11-20T10:00:00.000Z',
  partial: false,
  mastery: 62,
  masteryDisplayable: true,
  coverage: 71,
  studied: null,
  counts: { evaluated: 5, mastered: 3, inProgress: 1, struggling: 1 },
  questions: 12,
  domains: [
    { domain: 'nombres', mastery: 62, coverage: 71 },
    { domain: 'calcul', mastery: null, coverage: 40 },
  ],
  competences: [],
  strengths: ['mcm2-nombres'],
  toWork: ['mcm2-fractions'],
  notEvaluated: [],
  notStudied: [],
  prerequisitesToRework: ['mce2-calcul-mental'],
  forNextYear: ['mcm2-fractions'],
  progress: null,
  priorities: ['mcm2-fractions'],
  trainings: [{ chapterId: 'm5-calcul', skillId: 'm5-tables' }],
  rewards: { xp: 40, coins: 10, chest: 'commun', inPeriod: true, chestContent: null },
  ...overrides,
});

const summary = (history: EvaluationListItem[], latest: EvaluationResult | null = null): EvaluationSummary => ({
  subjects: [
    {
      subject: 'maths',
      history,
      latest: latest ?? (history[0] ? result({ id: history[0].id, mastery: history[0].mastery ?? undefined }) : null),
    },
  ],
  today: '2026-12-10',
});

describe('les 4 réponses en haut de la page de l’enfant', () => {
  it('rien tant qu’aucune épreuve n’a été passée', () => {
    expect(fourAnswers({ subjects: [], today: '2026-12-10' })).toEqual([]);
    expect(fourAnswers(summary([]))).toEqual([]);
  });

  it('une phrase par réponse : départ, maîtrise, progrès, priorités avec recommandations', () => {
    const answers = fourAnswers(summary([item(1, 60)], result()));
    expect(answers.map((a) => a.label)).toEqual([
      'Niveau de départ',
      'Ce qu’il maîtrise',
      'Ses progrès',
      'À réviser en priorité',
    ]);
    expect(answers[0]?.text).toBe('Maths : 12/20 à l’Épreuve des Origines (acquis de CM2)');
    expect(answers[1]?.text).toContain('3 compétences maîtrisées sur 5 évaluées');
    expect(answers[1]?.text).toContain('note 12/20');
    expect(answers[2]?.text).toContain('pas encore deux bilans comparables');
    expect(answers[3]?.text).toBe('À réviser en priorité : Maths : Les fractions.');
    expect(answers[3]?.recommendations).toEqual([
      'Compétences à réviser (Maths) : Les fractions',
      'Entraînements conseillés (Maths) : Calcul mental',
      'Prérequis à retravailler (Maths) : Calcul mental : tables, doubles, procédures',
      'À consolider pour la suite (Maths) : Les fractions',
      'Acquis à entretenir (Maths) : Les nombres entiers',
    ]);
  });

  it('les progrès ne comparent que des bilans du même référentiel', () => {
    const s = summary(
      [item(2, 75, 'progression', '5e', 1, '2026-12-05T10:00:00.000Z'), item(1, 60)],
      result({
        id: uid(2),
        kind: 'progression',
        referentialGrade: '5e',
        mastery: 75,
        progress: {
          comparedWith: uid(1),
          common: 4,
          masteryBefore: 60,
          masteryAfter: 75,
          newlyMastered: ['mcm2-nombres'],
          resolved: ['mcm2-fractions'],
          persistent: [],
          regressions: [],
        },
      }),
    );
    const answers = fourAnswers(s);
    expect(answers[2]?.text).toContain('depuis le bilan précédent (4 compétences comparées)');
    expect(answers[2]?.text).toContain('1 nouvelle compétence maîtrisée');
    expect(answers[2]?.text).toContain('1 difficulté surmontée');
    expect(answers[2]?.recommendations).toBeUndefined();
    // La 5e (référentiel différent) n'est jamais comparée au CM2 dans l'évolution affichée.
    const b = bilansOf(s)[0];
    expect(b?.evolution).toBeNull();
  });
});

describe('bilans repliés par matière', () => {
  it('points chronologiques, évolution comparable seulement, dernier bilan complet', () => {
    const s = summary([item(2, 75, 'origines', 'cm2', 2, '2026-12-05T10:00:00.000Z'), item(1, 60)]);
    const b = bilansOf(s)[0]!;
    expect(b.subject).toBe('maths');
    expect(b.points.map((p) => p.id)).toEqual([uid(2), uid(1)]);
    expect(b.evolution).toEqual({ text: '12/20 → 15/20 (+3)', delta: 3 });
    expect(b.latest?.id).toBe(uid(2));
    // Référentiel différent entre les deux : pas de comparaison.
    expect(
      bilansOf(summary([item(2, 75, 'progression', '5e', 1, '2026-12-05T10:00:00.000Z'), item(1, 60)]))[0]?.evolution,
    ).toBeNull();
  });

  it('courbe : du plus ancien au plus récent, notes seulement', () => {
    const pts = curvePoints([
      {
        id: uid(2),
        date: '2026-12-05T10:00:00.000Z',
        kind: 'origines',
        mastery: 75,
        partial: false,
        group: 'cm2#2',
        referential: 'CM2',
      },
      {
        id: uid(3),
        date: '2026-12-01T10:00:00.000Z',
        kind: 'origines',
        mastery: null,
        partial: true,
        group: 'cm2#2',
        referential: 'CM2',
      },
      {
        id: uid(1),
        date: '2026-11-20T10:00:00.000Z',
        kind: 'origines',
        mastery: 60,
        partial: false,
        group: 'cm2#2',
        referential: 'CM2',
      },
    ]);
    expect(pts.map((p) => p.id)).toEqual([uid(1), uid(2)]);
    expect(pointLabel(pts[0]!)).toContain('20 novembre 2026');
    expect(pointLabel(pts[0]!)).toContain('Épreuve des Origines (réf. CM2)');
    expect(pointLabel(pts[0]!)).toContain('12/20');
  });

  it('libellé de la courbe : types d’épreuves et référentiels nommés', () => {
    const label = curveLabel('maths', [
      {
        id: uid(2),
        date: '2026-12-05T10:00:00.000Z',
        kind: 'progression',
        mastery: 75,
        partial: false,
        group: '5e#1',
        referential: '5e',
      },
      {
        id: uid(1),
        date: '2026-11-20T10:00:00.000Z',
        kind: 'origines',
        mastery: 60,
        partial: false,
        group: 'cm2#2',
        referential: 'CM2',
      },
    ]);
    expect(label).toContain('15/20 le 5 décembre 2026 (Épreuve de Progression, réf. 5e)');
    expect(label).toContain('12/20 le 20 novembre 2026 (Épreuve des Origines, réf. CM2)');
    expect(label).toContain('même référentiel');
  });

  it('maîtrise et couverture toujours affichées ensemble, jamais confondues', () => {
    expect(masteryCoverage(result())).toBe(
      'Maîtrise : 12/20 (62 % des compétences évaluées) · Couverture du programme évalué : 71 %',
    );
    expect(masteryCoverage(result({ mastery: null, masteryDisplayable: false }))).toContain(
      'pas encore de note fiable',
    );
    expect(masteryCoverage(result({ mastery: null, masteryDisplayable: false }))).toContain(
      'Couverture du programme évalué : 71 %',
    );
  });
});
