import { describe, expect, it } from 'vitest';
import {
  DEFAULT_QUIZ_CONFIG,
  GUEST_PSEUDOS,
  plainRich,
  PseudoSchema,
  QuizAnswerSchema,
  QuizConfigSchema,
  QuizSetupSchema,
  RealtimeAuthSchema,
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
  ROOM_MAX_SEATS,
  RoomCodeSchema,
} from './index.ts';

describe('salles et Quiz TV : contrat', () => {
  it('code : 5 lettres parmi 19 consonnes, saisie tolérante à la casse', () => {
    expect(new Set(ROOM_CODE_ALPHABET).size).toBe(19);
    expect(ROOM_CODE_ALPHABET).not.toMatch(/[AEIOUYL]/);
    expect(ROOM_CODE_ALPHABET.length ** ROOM_CODE_LENGTH).toBe(2_476_099);
    expect(RoomCodeSchema.parse(' bcdfg ')).toBe('BCDFG');
    for (const bad of ['BCDF', 'BCDFGH', 'ABCDF', 'BCDF1']) expect(RoomCodeSchema.safeParse(bad).success).toBe(false);
  });

  it('salle : 10 places, assez de suggestions de pseudo pour une salle pleine', () => {
    expect(ROOM_MAX_SEATS).toBe(10);
    expect(new Set(GUEST_PSEUDOS).size).toBe(GUEST_PSEUDOS.length);
    expect(GUEST_PSEUDOS.length).toBeGreaterThan(ROOM_MAX_SEATS);
    for (const p of GUEST_PSEUDOS) expect(PseudoSchema.safeParse(p).success, p).toBe(true);
  });

  it('manette : seuls le pseudo (filtré), le portrait, le niveau, l’équipe et les libellés passent', () => {
    expect(QuizSetupSchema.parse({ name: 'Prénom', pseudo: ' Renard   bleu ', labels: true })).toEqual({
      pseudo: 'Renard bleu',
      labels: true,
    });
    expect(QuizSetupSchema.safeParse({ avatar: 'moi.png' }).success).toBe(false);
    expect(QuizSetupSchema.safeParse({ grade: 'terminale' }).success).toBe(false);
    expect(QuizSetupSchema.safeParse({ pseudo: '0612345678' }).success).toBe(false);
    expect(QuizSetupSchema.safeParse({ pseudo: 'a@b.fr' }).success).toBe(false);
  });

  it('pseudo : alphabet latin seulement (accents permis), pas de lettres d’autres alphabets', () => {
    expect(PseudoSchema.safeParse('Zoé-Léa 2').success).toBe(true);
    expect(PseudoSchema.safeParse('\u0440ute').success).toBe(false);
    expect(PseudoSchema.safeParse('\u0391lpha').success).toBe(false);
  });

  it('réponse : un numéro de question et un choix de A à D, rien d’autre', () => {
    expect(QuizAnswerSchema.parse({ index: 3, choice: 2 })).toEqual({ index: 3, choice: 2 });
    for (const bad of [{ index: 0, choice: 0 }, { index: 3, choice: 4 }, { index: 3 }, { index: 99, choice: 1 }]) {
      expect(QuizAnswerSchema.safeParse(bad).success).toBe(false);
    }
  });

  it('réglages : le niveau n’en fait plus partie ; au moins une matière, 5, 10 ou 15 questions', () => {
    expect(QuizConfigSchema.safeParse(DEFAULT_QUIZ_CONFIG).success).toBe(true);
    expect(QuizConfigSchema.parse({ ...DEFAULT_QUIZ_CONFIG, grade: '5e' })).not.toHaveProperty('grade');
    expect(QuizConfigSchema.safeParse({ ...DEFAULT_QUIZ_CONFIG, subjects: [] }).success).toBe(false);
    expect(QuizConfigSchema.safeParse({ ...DEFAULT_QUIZ_CONFIG, questions: 7 }).success).toBe(false);
    expect(QuizConfigSchema.safeParse({ ...DEFAULT_QUIZ_CONFIG, teams: 5 }).success).toBe(false);
  });

  it('connexion : variante invité', () => {
    expect(RealtimeAuthSchema.parse({ guest: { code: 'BCDFG' } })).toEqual({ guest: { code: 'BCDFG' } });
    expect(RealtimeAuthSchema.safeParse({ guest: {} }).success).toBe(false);
    expect(RealtimeAuthSchema.safeParse({ guest: { code: 'x'.repeat(17) } }).success).toBe(false);
  });

  it('texte enrichi des réponses : lisible sur un téléphone', () => {
    expect(plainRich('{3/4} de **gras** et x^2')).toBe('3/4 de gras et x²');
  });
});
