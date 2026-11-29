import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../../glossaires.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import type { Level, Question } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { FAITS_NUTRITION_6E } from './donnees-6e-nutrition.ts';
import { ST_CHAPTERS } from './index.ts';

const chapitre = ST_CHAPTERS.find((c) => c.id === 'v6-nutrition');
const notions = chapitre?.skills ?? [];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];

const tirages = (id: string, level: Level, n = 300): Question[] => {
  const s = notions.find((x) => x.id === id);
  if (!s) throw new Error(id);
  return Array.from({ length: n }, (_, seed) => ({
    traps: [],
    targetSeconds: 30,
    ...s.generate(createRng(seed), level),
    skillId: s.id,
    level,
    seed,
  }));
};

const doc = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines.join(' ') : '');
const nombres = (texte: string, motif: RegExp) => [...texte.matchAll(motif)].map((m) => Number(m[1]));

/** Résultat attendu, recalculé depuis les seules lignes du document. */
function recalcul(q: Question): number {
  const d = doc(q);
  if (q.skillId === 'v6-besoins-vegetaux') {
    const [a = 0, b = 0] = nombres(d, /trois semaines : (\d+) g/g);
    return a - b;
  }
  if (q.skillId === 'v6-origine-matiere') {
    const [debut = 0, fin = 0] = nombres(d, /(\d+) g (?:au début|à la fin)/g);
    return (nombres(d, /a mangé (\d+) g/g)[0] ?? 0) - (fin - debut);
  }
  if (q.skillId === 'v6-transformation-aliments') {
    const [froid = 0, chaud = 0, sans = 0] = nombres(d, /: (\d+) mL\./g);
    return q.prompt.includes('la levure seule') ? chaud - sans : chaud - froid;
  }
  // Limite du réfrigérateur (+ 4 °C) : elle n’est pas écrite dans le document, l’élève la tire de la notion.
  return nombres(d, /: \+ (\d+) °C\./g).filter((t) => t <= 4).length;
}

const accepte = (id: string, level: Level, motif: string, reponse: string) => {
  const qs = tirages(id, level).filter((q) => q.prompt.includes(motif) && q.answer.kind === 'text');
  expect(qs.length, motif).toBeGreaterThan(0);
  for (const q of qs) expect(check(q, { kind: 'text', text: reponse }).correct, `${q.prompt} → ${reponse}`).toBe(true);
};

describe('sciences 6e : « Nutrition »', () => {
  it('porte les quatre notions, en SVT 6e, à 5 niveaux', () => {
    expect(chapitre?.grade).toBe('6e');
    expect(chapitre?.domain).toBe('svt');
    expect(notions.map((s) => s.id)).toEqual([
      'v6-besoins-vegetaux',
      'v6-origine-matiere',
      'v6-transformation-aliments',
      'v6-micro-organismes',
    ]);
    for (const s of notions) expect(s.levels, s.id).toBe(5);
  });

  it('chaque source citée existe et porte un fait ; sens et mots en gras conformes', () => {
    expect(new Set(FAITS_NUTRITION_6E.map((f) => f.id)).size).toBe(FAITS_NUTRITION_6E.length);
    for (const s of notions) {
      for (const id of s.lesson.sources ?? []) {
        expect(getSource(id), id).toBeDefined();
        expect(
          FAITS_NUTRITION_6E.some((f) => f.source === id),
          `${s.id} ${id}`,
        ).toBe(true);
      }
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
      for (const t of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(t, SUBJECT_GLOSSARIES.sciences ?? []), t).toBe(true);
    }
  });

  it('questions valides, progressives, variées, avec étapes conclues et au moins deux pièges', () => {
    for (const s of notions) {
      const prompts = LEVELS.map((level) => {
        const qs = tirages(s.id, level);
        expect(validateVariants(qs), `${s.id} ${level}`).toEqual([]);
        for (const q of qs) expect(q.steps.at(-1), q.prompt).toContain('**');
        return qs.map((q) => q.prompt).join('|');
      });
      expect(new Set(prompts).size, s.id).toBe(5);
      const pieges = new Set(LEVELS.flatMap((l) => tirages(s.id, l).flatMap((q) => q.traps.map((t) => t.why))));
      expect(pieges.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('le détecteur de lisibilité ne signale rien', () => {
    for (const s of notions) {
      const rapport = analyzeSkill(s, { id: 'v6-nutrition', subject: 'sciences', grade: '6e' });
      expect({ id: s.id, counts: rapport.counts, words: rapport.words }).toEqual({ id: s.id, counts: {}, words: [] });
    }
  });

  it('accepte les réponses justes écrites autrement', () => {
    for (const r of ['production primaire', 'productrice primaire'])
      accepte('v6-origine-matiere', 3, 'nom de ce rôle', r);
    for (const r of ['ferment', 'bactérie lactique', 'une bactérie'])
      accepte('v6-transformation-aliments', 3, 'agissent sur le lait', r);
    for (const r of ['levure boulangère', 'levure du boulanger'])
      accepte('v6-transformation-aliments', 3, 'champignon d’une seule cellule', r);
    accepte('v6-transformation-aliments', 4, 'à 25 °C', 'le froid');
    for (const r of ['temps d’attente', 'durée de levée']) accepte('v6-transformation-aliments', 4, '20 minutes', r);
    accepte('v6-besoins-vegetaux', 3, 'totalement sèche', 'arrosage');
    accepte('v6-micro-organismes', 4, 'bocal', 'mise en conserve');
    const trou = tirages('v6-micro-organismes', 3).find((q) => q.prompt.includes('crus et cuits'));
    if (!trou) throw new Error('trou absent');
    for (const r of ['séparés', 'loin', 'à l’écart'])
      expect(check(trou, { kind: 'cloze', answers: [r] }).correct, r).toBe(true);
  });

  it('ne propose qu’un ordre défendable pour les yaourts et n’impose aucun seuil de congélation', () => {
    const textes = LEVELS.flatMap((l) => [
      ...tirages('v6-transformation-aliments', l),
      ...tirages('v6-micro-organismes', l),
    ]).map((q) => JSON.stringify(q));
    expect(textes.some((t) => t.includes('Ajouter les ferments au lait et mélanger'))).toBe(true);
    expect(textes.filter((t) => /Verser le lait dans les pots|−20/.test(t))).toEqual([]);
  });

  it('chaque résultat numérique se recalcule depuis le document', () => {
    for (const s of notions) {
      let vus = 0;
      for (const q of tirages(s.id, 5)) {
        if (q.answer.kind !== 'number') continue;
        expect(check(q, { kind: 'number', text: String(recalcul(q)) }).correct, `${q.prompt} ${doc(q)}`).toBe(true);
        vus += 1;
      }
      expect(vus, s.id).toBeGreaterThan(0);
    }
  });
});
