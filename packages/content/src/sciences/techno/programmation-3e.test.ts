import { describe, expect, it } from 'vitest';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../../glossaires.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { createRng } from '../../rng.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import type { Level, Question, Skill } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { FAITS_PROGRAMMATION_3E } from './donnees-programmation-3e.ts';
import { TECHNO_CHAPTERS } from './index.ts';

const chapitre = TECHNO_CHAPTERS.find((c) => c.id === 't3-programmation')!;
const notions: readonly Skill[] = chapitre.skills;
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

const notion = (id: string): Skill => notions.find((s) => s.id === id)!;
const attendu = (q: Question) => (q.answer.kind === 'number' ? q.answer.value.n / q.answer.value.d : NaN);
const lignes = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines : []);

/** Exécute des lignes « x ← expression » (nombres, + − ×, variables) ; le texte et les booléens sont ignorés. */
const execute = (programme: readonly string[]): Record<string, number> => {
  const mem: Record<string, number> = {};
  for (const l of programme) {
    const m = /^(\w+) ← (.+?)(?: {3}\(.*\))?$/.exec(l.trim());
    if (!m) continue;
    const [, nom, expr] = m as unknown as [string, string, string];
    if (/[«]|^(vrai|faux)$/.test(expr)) continue;
    const jetons = expr.split(' ');
    let total = 0;
    let op = '+';
    for (const j of jetons) {
      if (['+', '−', '×'].includes(j)) op = j;
      else {
        const v = /^\d+$/.test(j) ? Number(j) : mem[j]!;
        total = op === '+' ? total + v : op === '−' ? total - v : op === '×' ? total * v : total;
        if (jetons.length === 1) total = v;
      }
    }
    mem[nom] = total;
  }
  return mem;
};

describe('technologie 3e : « Programmation »', () => {
  it('porte les quatre notions du lot, à 5 niveaux, en 3e et en technologie', () => {
    expect([chapitre.subject, chapitre.grade, chapitre.domain]).toEqual(['sciences', '3e', 'technologie']);
    expect(notions.map((s) => s.id)).toEqual(['t3-variables', 't3-conditions', 't3-boucles', 't3-evenements-messages']);
    for (const s of notions) {
      expect(s.levels, s.id).toBe(5);
      expect(s.lesson.source, s.id).toContain('classe de 3e');
    }
  });

  it('faits : identifiants uniques, source du registre, citation non vide', () => {
    expect(new Set(FAITS_PROGRAMMATION_3E.map((f) => f.id)).size).toBe(FAITS_PROGRAMMATION_3E.length);
    for (const f of FAITS_PROGRAMMATION_3E) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(5);
    }
  });

  it('chaque source citée porte un fait ; mots du mémo définis ; sens sourcé', () => {
    for (const s of notions) {
      for (const id of s.lesson.sources ?? []) {
        expect(getSource(id), id).toBeDefined();
        expect(
          FAITS_PROGRAMMATION_3E.some((f) => f.source === id),
          `${s.id} ${id}`,
        ).toBe(true);
      }
      for (const t of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(t, SUBJECT_GLOSSARIES.sciences ?? []), t).toBe(true);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('questions valides aux 5 niveaux, niveaux distincts, au moins deux pièges expliqués', () => {
    for (const s of notions) {
      const prompts = LEVELS.map((level) => {
        const qs = tirages(s, level);
        expect(validateVariants(qs), `${s.id} ${level}`).toEqual([]);
        for (const q of qs) {
          expect(q.steps.at(-1), `${s.id} ${level}`).toContain('**');
          expect(q.prompt, s.id).not.toMatch(/à les? |de les? |de une? |undefined/);
        }
        return qs.map((q) => q.prompt).join('|');
      });
      expect(new Set(prompts).size, s.id).toBe(5);
      const pieges = new Set(LEVELS.flatMap((l) => tirages(s, l).flatMap((q) => q.traps.map((t) => t.why))));
      expect(pieges.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('lisibilité : aucun indice du détecteur', () => {
    for (const s of notions) expect(analyzeSkill(s, chapitre).counts, s.id).toEqual({});
  });

  it('variables : la réponse est celle d’une exécution indépendante du programme', () => {
    const s = notion('t3-variables');
    for (const level of [3, 4, 5] as const)
      for (const q of tirages(s, level)) {
        const cible = /« (\w+) » à la fin/.exec(q.prompt)?.[1] ?? '';
        expect(attendu(q), q.prompt).toBe(execute(lignes(q))[cible]);
      }
  });

  it('conditions : le nombre d’alertes est celui des mesures qui vérifient la condition', () => {
    for (const q of tirages(notion('t3-conditions'), 3)) {
      const [, regle, mesures] = lignes(q) as [string, string, string];
      const seuil = Number(/(\d+) (?:°C|lux|cm|%)/.exec(regle)?.[1]);
      const plus = regle.includes('dépasse');
      const valeurs = (mesures.split(': ')[1] ?? '').split(' ; ').map(Number);
      expect(attendu(q), q.prompt).toBe(valeurs.filter((v) => (plus ? v > seuil : v < seuil)).length);
    }
  });

  it('boucles : somme répétée, tours « tant que » et parcours d’une liste recalculés', () => {
    const s = notion('t3-boucles');
    for (const q of tirages(s, 3)) {
      const l = lignes(q);
      const depart = Number(/← (\d+)$/.exec(l[0]!)?.[1]);
      const n = Number(/répéter (\d+) fois/.exec(l[1]!)?.[1]);
      const k = Number(/\+ (\d+)/.exec(l[2]!)?.[1]);
      expect(attendu(q), q.prompt).toBe(depart + n * k);
    }
    for (const q of tirages(s, 4)) {
      const l = lignes(q);
      let v = Number(/← (\d+)$/.exec(l[0]!)?.[1]);
      const seuil = Number(/< (\d+) :/.exec(l[1]!)?.[1]);
      const pas = Number(/\+ (\d+)/.exec(l[2]!)?.[1]);
      let tours = 0;
      while (v < seuil) {
        v += pas;
        tours++;
      }
      expect(attendu(q), q.prompt).toBe(q.prompt.includes('nombre de tours') ? tours : v);
    }
    for (const q of tirages(s, 5)) {
      const l = lignes(q);
      const liste = /\[(.+)\]/.exec(l[2]!)?.[1]?.split(', ').map(Number) ?? [];
      const [, op, seuil] = /mesure ([<>]) (\d+)/.exec(l[3]!) ?? [];
      const gardees = liste.filter((x) => (op === '>' ? x > Number(seuil) : x < Number(seuil)));
      const total = gardees.reduce((a, x) => a + x, 0);
      expect(attendu(q), q.prompt).toBe(q.prompt.includes('« total »') ? total : gardees.length);
    }
  });

  it('événements : les envois du journal sont comptés ; les messages et la remise à zéro sont suivis', () => {
    const s = notion('t3-evenements-messages');
    for (const q of tirages(s, 4)) {
      const l = lignes(q);
      const evenements = l.slice(0, 2).map((x) => /^Quand (.+) : envoyer/.exec(x)![1]!);
      const faits = l.slice(3).map((x) => x.replace(/^Fait \d+ : /, '').replace(/\.$/, ''));
      expect(attendu(q), q.prompt).toBe(faits.filter((f) => evenements.includes(f)).length);
    }
    for (const q of tirages(s, 5)) {
      const l = lignes(q);
      const depart = Number(/← (\d+)\./.exec(q.prompt)?.[1]);
      const x = /^Quand on appuie sur (.+) : (.+)\.$/.exec(l[0]!)!;
      const y = /^Quand on appuie sur (.+) : envoyer/.exec(l[1]!)![1];
      const z = /^Quand on appuie sur (.+) : envoyer/.exec(l[3]!)![1];
      const q2 = Number(/\+ (\d+)\.$/.exec(l[2]!)?.[1]);
      let v = depart;
      for (const f of l.slice(5).map((t) => t.replace(/^Fait \d+ : on appuie sur /, '').replace(/\.$/, ''))) {
        if (f === x[1]) v += x[2]!.includes('−') ? -1 : Number(/\+ (\d+)/.exec(x[2]!)?.[1]);
        else if (f === y) v += q2;
        else if (f === z) v = 0;
      }
      expect(attendu(q), q.prompt).toBe(v);
    }
  });
});
