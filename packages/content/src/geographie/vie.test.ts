import { describe, expect, it } from 'vitest';
import { check, normalizeText } from '../check.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { NOTIONS, SKILLS } from './vie.ts';

const preuves = (n: (typeof NOTIONS)[number]) => [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs)];
const ecrites = (n: (typeof NOTIONS)[number]) => [
  ...n.libres.map((l) => ({ l, montre: l.q })),
  ...n.docs.flatMap((d) => d.qs.map((l) => ({ l, montre: [d.title, ...d.lines, l.q].join(' ') }))),
];
const contient = (texte: string, mot: string) =>
  new RegExp(`(?<![\\p{L}\\d])${normalizeText(mot)}(?![\\p{L}\\d])`, 'u').test(normalizeText(texte));

describe('géographie cm1 — Se loger, travailler, avoir des loisirs', () => {
  it('repasse : mêmes identifiants, 5 niveaux, version 2, un sens par notion', () => {
    expect(SKILLS.map((s) => s.id)).toEqual([
      'gcm1-espaces-urbains',
      'gcm1-espaces-touristiques',
      'gcm1-logement',
      'gcm1-travail',
    ]);
    for (const s of SKILLS) {
      expect(s.levels).toBe(5);
      expect(s.version).toBe(2);
      expect(s.sens?.length, s.id).toBe(1);
      expect(sensIssues(s), s.id).toEqual([]);
    }
  });

  it('cite une source du registre et une citation exacte pour chaque fait', () => {
    for (const n of NOTIONS) {
      for (const f of preuves(n)) {
        expect(f.quote.trim().length, n.id).toBeGreaterThan(20);
        expect(getSource(f.source ?? ''), `${n.id} : ${f.source}`).toBeDefined();
      }
    }
  });

  it('prévoit au moins deux erreurs typiques expliquées par question', () => {
    for (const n of NOTIONS) {
      for (const f of n.faits) {
        expect(f.wrong.length, n.id).toBe(3);
        for (const w of f.wrong) expect(w.why.trim().length, n.id).toBeGreaterThan(0);
      }
      for (const { l } of ecrites(n)) expect(l.traps.length, n.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('propose assez de matière pour varier les niveaux', () => {
    for (const n of NOTIONS) {
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(6);
      expect(n.paires3.length, n.id).toBe(3);
      expect(n.paires5.length, n.id).toBe(5);
      expect(n.libres.length, n.id).toBeGreaterThanOrEqual(4);
      expect(n.docs.flatMap((d) => d.qs).length, n.id).toBeGreaterThanOrEqual(6);
    }
  });

  it('le détecteur ne signale plus rien', () => {
    for (const s of SKILLS) {
      const report = analyzeSkill(s, { id: 'gcm1-se-loger', subject: 'geographie', grade: 'cm1' });
      expect({ id: s.id, counts: report.counts, words: report.words }).toEqual({ id: s.id, counts: {}, words: [] });
    }
  });

  it('trois bulles, la dernière donne la réponse en gras', () => {
    for (const s of SKILLS) {
      for (const level of [1, 2, 3, 4, 5] as const) {
        for (let seed = 1; seed <= 30; seed++) {
          const { steps } = s.generate(createRng(seed), level);
          expect(steps.length, `${s.id} N${level}`).toBe(3);
          expect(steps.at(-1), `${s.id} N${level}`).toContain('**');
        }
      }
    }
  });

  it('saisie : ni la consigne, ni le texte, ni l’indice ne contiennent une réponse acceptée', () => {
    for (const n of NOTIONS) {
      for (const { l, montre } of ecrites(n)) {
        for (const a of l.accepted) expect(contient(`${montre} ${l.indice}`, a), `${n.id} : ${a} / ${l.q}`).toBe(false);
      }
      for (const f of n.faits) {
        const [avant, apres, accepted] = f.gap;
        for (const a of accepted) expect(contient(`${avant} … ${apres} ${f.indice}`, a), `${n.id} : ${a}`).toBe(false);
        expect(contient(f.indice, f.a), `${n.id} : ${f.a}`).toBe(false);
      }
    }
  });

  it('texte à trou : la réponse commence comme la consigne l’annonce', () => {
    for (const n of NOTIONS) {
      for (const f of n.faits) {
        const [, apres, accepted] = f.gap;
        const debut = /commence par (\p{L}+)\)/u.exec(apres)?.[1];
        expect(debut, `${n.id} : ${apres}`).toBeDefined();
        for (const a of accepted) {
          const mot = a
            .replace(/^(la|le|un|une) /, '')
            .normalize('NFD')
            .replace(/\p{M}/gu, '');
          expect(mot.startsWith(debut!.normalize('NFD').replace(/\p{M}/gu, '')), `${n.id} : ${a}`).toBe(true);
        }
      }
    }
  });

  it('chaque écriture acceptée est jugée juste et aucun piège ne l’est', () => {
    for (const n of NOTIONS) {
      for (const { l } of ecrites(n)) {
        const question = { answer: { kind: 'text' as const, accepted: l.accepted }, traps: l.traps };
        const juger = (text: string) => check(question as never, { kind: 'text', text });
        for (const a of l.accepted) expect(juger(a.toUpperCase()).correct, `${n.id} : ${a}`).toBe(true);
        for (const t of l.traps) expect(juger(t.text).correct, `${n.id} : ${t.text}`).toBe(false);
      }
    }
  });
});
