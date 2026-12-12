import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { preuvesDe } from './methode-brevet-guide.ts';
import { rangSiecle, siecle } from './methode-brevet-kit.ts';
import { PREUVES } from './methode-brevet-sources.ts';
import { NOTIONS, SKILLS, SOURCE } from './methode-brevet.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];

const questions = (id: string, level: Level, count = 150): Question[] => {
  const s = SKILLS.find((x) => x.id === id)!;
  return Array.from({ length: count }, (_, seed) => ({
    traps: [],
    targetSeconds: 30,
    ...s.generate(createRng(seed), level),
    skillId: id,
    level,
    seed,
  }));
};

const ecrites = NOTIONS.flatMap((n) => [...n.libres, ...n.docs.flatMap((d) => d.qs)]);

describe('histoire 3e — Repères et méthode (brevet)', () => {
  it('propose les quatre notions du référentiel, en 5 niveaux, avec leur sens', () => {
    expect(SKILLS.map((s) => s.id)).toEqual([
      'h3-reperes-cycle4',
      'h3-frise',
      'h3-lire-document',
      'h3-vocabulaire-historique',
    ]);
    for (const s of SKILLS) expect([s.levels, s.version, s.sens?.length], s.id).toEqual([5, 1, 1]);
  });

  it('cite pour chaque fait une source du registre, déclarée par la notion, et une citation', () => {
    NOTIONS.forEach((n, i) => {
      expect(SKILLS[i]!.lesson.sources, n.id).toContain(SOURCE);
      for (const p of preuvesDe(n)) {
        expect(getSource(p.source!), p.source).toBeDefined();
        expect(SKILLS[i]!.lesson.sources, n.id).toContain(p.source);
        expect(p.quote.trim().length, n.id).toBeGreaterThan(5);
      }
    });
  });

  it('prévoit des erreurs typiques expliquées et assez de matière', () => {
    for (const n of NOTIONS) {
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(10);
      expect(n.libres.length, n.id).toBeGreaterThanOrEqual(8);
      expect(n.docs.length, n.id).toBeGreaterThanOrEqual(3);
      for (const f of n.faits) expect(f.wrong.length, f.q).toBe(3);
      for (const l of [...n.libres, ...n.docs.flatMap((d) => d.qs)]) {
        expect(l.traps.length, l.q).toBeGreaterThanOrEqual(2);
      }
      for (const [taille, series] of [
        [3, n.series3],
        [5, n.series5],
      ] as const) {
        for (const s of series) {
          expect(new Set(s.paires.map((p) => p[0])).size, s.titre).toBe(taille);
          expect(new Set(s.paires.map((p) => p[1])).size, s.titre).toBe(taille);
        }
        expect(new Set(series.map((s) => s.titre)).size, n.id).toBe(series.length);
      }
    }
  });

  it('date chaque repère à ranger comme sa citation et du plus ancien au plus récent', () => {
    for (const o of NOTIONS.flatMap((n) => n.ordres)) {
      const annees = o.reperes.map((r) => r.annee);
      expect(
        [...new Set(annees)].sort((a, b) => a - b),
        o.titre,
      ).toEqual(annees);
      for (const r of o.reperes) expect(r.quote, r.label).toContain(String(r.annee));
    }
  });

  it('calcule juste les siècles', () => {
    for (const [an, rang] of [
      [622, 7],
      [800, 8],
      [801, 9],
      [1453, 15],
      [1789, 18],
      [1900, 19],
      [1901, 20],
      [2001, 21],
    ] as const) {
      expect(rangSiecle(an), String(an)).toBe(rang);
    }
    expect(siecle(18)).toEqual(expect.arrayContaining(['XVIIIe', '18e siècle', 'au XVIIIe siècle']));
  });

  it('calcule juste les durées des questions et des séries', () => {
    const calculs = ecrites.flatMap((l) => {
      const m = /Calcule (\d{4}) − (\d{4})/.exec(l.etapes[1]);
      return m ? [{ attendu: Number(m[1]) - Number(m[2]), reponse: Number(l.accepted[0]), q: l.q }] : [];
    });
    expect(calculs.length).toBeGreaterThanOrEqual(8);
    for (const c of calculs) expect(c.reponse, c.q).toBe(c.attendu);
    for (const s of NOTIONS.flatMap((n) => [...n.series3, ...n.series5])) {
      for (const [gauche, droite] of s.paires) {
        const bornes = /^(\d{4})-(\d{4})$/.exec(gauche);
        if (bornes) expect(droite, gauche).toBe(`${Number(bornes[2]) - Number(bornes[1])} ans`);
        const rang = /^\d{3,4}$/.test(gauche) && droite.endsWith('siècle');
        if (rang) expect(siecle(rangSiecle(Number(gauche))), gauche).toContain(droite);
      }
    }
  });

  it('recopie mot pour mot les extraits des documents officiels', () => {
    const lignes = NOTIONS.flatMap((n) => n.docs.flatMap((d) => d.lines)).filter((l) => l.startsWith('«'));
    expect(lignes.length).toBeGreaterThanOrEqual(8);
    const citations = Object.values(PREUVES).map((p) => p.quote);
    for (const l of lignes)
      expect(
        citations.some((q) => l.startsWith(`« ${q} »`) || l.startsWith(`« ${q} […] »`)),
        l,
      ).toBe(true);
  });

  it('produit des questions valides et différentes à chaque niveau', () => {
    for (const s of SKILLS) {
      const prompts = LEVELS.map((level) => {
        const qs = questions(s.id, level);
        expect(validateVariants(qs), `${s.id} niveau ${level}`).toEqual([]);
        return [...new Set(qs.map((q) => q.prompt))].sort().join('|');
      });
      expect(new Set(prompts).size, s.id).toBe(5);
    }
  });

  it('accepte les réponses écrites justes et refuse leurs pièges', () => {
    for (const l of ecrites) {
      const question: Question = {
        prompt: l.q,
        answer: { kind: 'text', accepted: l.accepted },
        traps: l.traps.map((t) => ({ text: t.text, why: t.why })),
        steps: [],
        hint: l.indice,
        targetSeconds: 30,
        skillId: 'h3-frise',
        level: 4,
        seed: 0,
      };
      for (const text of l.accepted) expect(check(question, { kind: 'text', text }).correct, text).toBe(true);
      for (const t of l.traps) expect(check(question, { kind: 'text', text: t.text }).correct, t.text).toBe(false);
    }
  });

  it('annonce l’initiale quand un synonyme conviendrait à la réponse écrite', () => {
    for (const [mot, initiale] of [
      ['armistice', 'a'],
      ['métropole', 'm'],
    ] as const) {
      const demandes = ecrites.filter((l) => l.accepted[0] === mot);
      expect(demandes.length, mot).toBe(2);
      for (const l of demandes) {
        expect(l.q, mot).toContain(`en « ${initiale} »`);
        for (const reponse of l.accepted)
          expect(reponse.replace(/^(l’|(le|la|un|une) )/, ''), l.q).toMatch(new RegExp(`^${initiale}`));
      }
    }
  });

  it('n’accepte aucun synonyme à la place du mot demandé', () => {
    const acceptees = NOTIONS.flatMap((n) => [
      ...[...n.libres, ...n.docs.flatMap((d) => d.qs)].flatMap((l) => l.accepted),
      ...n.faits.flatMap((f) => f.gap[2]),
    ]);
    for (const synonyme of ['mère patrie', 'mère-patrie', 'courrier', 'correspondance', 'rédacteur', 'cliché']) {
      expect(
        acceptees.filter((a) => a.includes(synonyme)),
        synonyme,
      ).toEqual([]);
    }
  });

  it('explique en phrases courtes et guidées : le détecteur de lisibilité ne signale rien', () => {
    for (const s of SKILLS) {
      const report = analyzeSkill(s, { subject: 'histoire', grade: '3e', id: 'h3-se-reperer' });
      expect({ counts: report.counts, words: report.words }, s.id).toEqual({ counts: {}, words: [] });
    }
  });

  it('définit au glossaire chaque terme en gras des mémos', () => {
    for (const n of NOTIONS) {
      for (const term of n.memo.flatMap(boldTerms)) {
        expect(isDefined(term, SUBJECT_GLOSSARIES.histoire!), term).toBe(true);
      }
    }
  });
});
