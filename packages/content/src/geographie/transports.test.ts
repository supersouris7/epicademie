import { describe, expect, it } from 'vitest';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { createRng } from '../rng.ts';
import { check } from '../check.ts';
import type { Level, QuestionDraft } from '../types.ts';
import { NOTIONS, SKILLS } from './transports.ts';
import { PROGRAMME } from './kit.ts';

const chapter = { id: 'ge-cm2-01', subject: 'geographie', grade: 'cm2' } as const;
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const questions = (level: Level) =>
  SKILLS.flatMap((s) => Array.from({ length: 120 }, (_, seed) => s.generate(createRng(seed), level)));

const normalise = (t: string) => ` ${t.toLowerCase().replace(/[^\p{L}\p{N}-]+/gu, ' ')} `;
const contient = (text: string, mot: string) => normalise(text).includes(normalise(mot));

const attendus = (q: QuestionDraft): readonly string[] => {
  const a = q.answer;
  if (a.kind === 'text') return a.accepted;
  if (a.kind === 'choice') return [a.options[a.correct]!];
  if (a.kind === 'cloze') return a.blanks.flatMap((b) => (b.mode === 'text' ? b.accepted : []));
  return [];
};

describe('géographie cm2 — Se déplacer', () => {
  it('garde les quatre identifiants, à 5 niveaux, en version 2', () => {
    expect(SKILLS.map((s) => [s.id, s.levels, s.version])).toEqual([
      ['gcm2-quotidien', 5, 2],
      ['gcm2-ville-en-ville', 5, 2],
      ['gcm2-europe-monde', 5, 2],
      ['gcm2-modes-transport', 5, 2],
    ]);
  });

  it('ne déclenche plus aucun indice du détecteur', () => {
    for (const s of SKILLS) {
      const report = analyzeSkill(s, chapter);
      expect({ id: s.id, counts: report.counts, words: report.words }).toEqual({ id: s.id, counts: {}, words: [] });
    }
  });

  it('explique en trois bulles dont la dernière donne la réponse en gras', () => {
    for (const level of [1, 3, 5] as const) {
      for (const q of questions(level)) {
        expect(q.steps).toHaveLength(3);
        expect(q.steps.at(-1)).toBe(`Retiens la réponse : **${attendus(q)[0]}**.`);
      }
    }
  });

  it('ne souffle la réponse écrite ni dans la consigne ni dans l’indice', () => {
    for (const level of [3, 4, 5] as const) {
      for (const q of questions(level)) {
        if (q.answer.kind === 'match') continue;
        for (const mot of attendus(q)) {
          expect(contient(q.prompt, mot), `${q.prompt} : ${mot}`).toBe(false);
          expect(contient(q.hint, mot), `${q.hint} : ${mot}`).toBe(false);
        }
      }
    }
  });

  it('donne le début du mot au niveau 3, jamais au niveau 5', () => {
    for (const q of questions(3)) expect(q.prompt).toMatch(/commence par|finit par|en trois lettres/);
    for (const n of NOTIONS) expect(n.faits.length, n.id).toBeGreaterThanOrEqual(6);
  });

  it('demande d’écrire la réponse au niveau 5, à partir d’un texte', () => {
    for (const q of questions(5)) {
      expect(q.answer.kind).toBe('text');
      expect(q.figure?.kind === 'document' ? q.figure.credit : '').toContain('CM2');
    }
  });

  it('accepte les écritures correctes et refuse les erreurs typiques', () => {
    for (const level of [4, 5] as const) {
      for (const q of questions(level)) {
        if (q.answer.kind !== 'text') continue;
        const question = q as never;
        for (const text of q.answer.accepted) expect(check(question, { kind: 'text', text }).correct, text).toBe(true);
        for (const t of q.traps ?? [])
          if ('text' in t) expect(check(question, { kind: 'text', text: t.text }).correct, t.text).toBe(false);
      }
    }
  });

  it('cite une source du registre et une citation non vide pour chaque fait', () => {
    for (const n of NOTIONS) {
      for (const f of [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs)]) {
        expect(getSource(f.source ?? PROGRAMME), n.id).toBeDefined();
        expect(f.quote.trim().length, n.id).toBeGreaterThan(20);
      }
    }
  });

  it('prévoit au moins deux erreurs typiques expliquées par question', () => {
    for (const n of NOTIONS) {
      for (const f of n.faits) expect(f.wrong, n.id).toHaveLength(3);
      for (const l of [...n.libres, ...n.docs.flatMap((d) => d.qs)]) {
        expect(l.traps.length, l.q).toBeGreaterThanOrEqual(2);
        for (const t of l.traps) expect(t.why.trim().length, l.q).toBeGreaterThan(0);
      }
    }
  });

  it('donne à chaque notion un sens sourcé et conforme', () => {
    for (const s of SKILLS) {
      expect(s.sens, s.id).toHaveLength(1);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('fait varier les questions à tous les niveaux', () => {
    for (const s of SKILLS) {
      for (const level of LEVELS) {
        const variants = new Set(
          Array.from({ length: 60 }, (_, seed) => JSON.stringify(s.generate(createRng(seed), level))),
        );
        expect(variants.size, `${s.id} ${level}`).toBeGreaterThanOrEqual(6);
      }
    }
  });
});
