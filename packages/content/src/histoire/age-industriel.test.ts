import { describe, expect, it } from 'vitest';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { generate } from '../catalog.ts';
import { validateVariants } from '../validate.ts';
import type { Level } from '../types.ts';
import { PREUVES } from './age-industriel-sources.ts';
import { NOTIONS, SKILLS } from './age-industriel.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];

const ecrites = (n: (typeof NOTIONS)[number]) => [
  ...n.libres.map((l) => ({ ...l, montre: l.q })),
  ...n.docs.flatMap((d) => d.qs.map((q) => ({ ...q, montre: [d.title, ...d.lines, q.q].join(' ') }))),
];

/** La réponse figure-t-elle, en mot entier, dans le texte montré ? */
const contient = (texte: string, reponse: string) =>
  new RegExp(`(?<!\\p{L}|\\d)${reponse.toLowerCase()}(?!\\p{L}|\\d)`, 'u').test(texte.toLowerCase());

const calcul = (titre: string, question: string) =>
  NOTIONS.flatMap((n) => n.docs)
    .find((d) => d.title === titre)!
    .qs.find((q) => q.q.includes(question))!.accepted[0];

describe('histoire cm2 — L’âge industriel en France', () => {
  it('repasse : mêmes identifiants, 5 niveaux, version 2, un sens conforme par notion', () => {
    expect(SKILLS.map((s) => s.id)).toEqual([
      'hcm2-energies-machines',
      'hcm2-travail',
      'hcm2-ville-industrielle',
      'hcm2-monde-rural',
    ]);
    for (const s of SKILLS) {
      expect([s.levels, s.version, s.sens?.length], s.id).toEqual([5, 2, 1]);
      expect(sensIssues(s), s.id).toEqual([]);
      expect(s.lesson.source, s.id).toContain('classe de CM2');
    }
  });

  it('produit des questions valides aux 5 niveaux', () => {
    for (const s of SKILLS) {
      for (const level of LEVELS) {
        const qs = Array.from({ length: 60 }, (_, seed) => generate(s.id, level, seed));
        expect(validateVariants(qs), `${s.id} ${level}`).toEqual([]);
      }
    }
  });

  it('cite pour chaque fait une source du registre, déclarée par la notion, et une citation', () => {
    for (const p of Object.values(PREUVES)) {
      expect(getSource(p.source), p.source).toBeDefined();
      expect(p.quote.trim().length, p.source).toBeGreaterThan(10);
    }
    NOTIONS.forEach((n, i) => {
      for (const p of [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs), ...(n.frise ?? [])]) {
        expect(p.source, n.id).toBeDefined();
        expect(SKILLS[i]!.lesson.sources, n.id).toContain(p.source);
      }
    });
  });

  it('range chaque frise du plus ancien au plus récent, avec la date dans la citation', () => {
    for (const n of NOTIONS.filter((x) => x.frise)) {
      const dates = n.frise!.map((r) => Number(r.date));
      expect(dates, n.id).toEqual([...dates].sort((a, b) => a - b));
      expect(new Set(dates).size, n.id).toBe(dates.length);
      for (const r of n.frise!) {
        expect(r.quote, `${n.id} ${r.date}`).toContain(r.date);
        expect(r.label, r.label).not.toMatch(/\d{4}/);
      }
      expect(n.ordre?.reponse.match(/\d{4}/g), n.id).toEqual(n.frise!.map((r) => r.date));
    }
  });

  it('prévoit des erreurs typiques expliquées et assez de matière', () => {
    for (const n of NOTIONS) {
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(6);
      expect(n.paires3.length, n.id).toBe(3);
      expect(n.paires5.length, n.id).toBe(5);
      expect(n.libres.length, n.id).toBeGreaterThanOrEqual(4);
      expect(n.docs.flatMap((d) => d.qs).length, n.id).toBeGreaterThanOrEqual(6);
      for (const f of n.faits) expect(f.wrong.length, n.id).toBeGreaterThanOrEqual(3);
      for (const l of ecrites(n)) expect(l.traps.length, n.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('calcule juste les réponses déduites d’un document', () => {
    expect(calcul('Le carnet de Léa', 'auto')).toBe(String(1860 + 24));
    expect(PREUVES.essence.quote).toContain(String(1860 + 24));
    expect(calcul('Le trajet de Rose', 'travaux')).toBe(String(1900 - 2));
    expect(PREUVES.metroTravaux.quote).toContain(String(1900 - 2));
    expect(calcul('La cité près de l’usine', 'séparent')).toBe(String(1900 - 1894));
    expect(calcul('Le quartier de Gaspard', 'combien')).toBe(String(1860 - 1853));
    expect(PREUVES.haussmann.quote).toContain('1853');
    expect(calcul('Au rayon des tissus', 'combien')).toBe(String(2 * 3));
    expect(PREUVES.repas.quote).toContain('deux repas');
  });

  it('saisie : ni la consigne, ni le document, ni l’indice ne contiennent une réponse acceptée', () => {
    for (const n of NOTIONS) {
      for (const l of ecrites(n)) {
        for (const answer of l.accepted) {
          expect(contient(`${l.montre} ${l.indice}`, answer), `${n.id} : ${l.q} → ${answer}`).toBe(false);
        }
      }
    }
  });

  it('texte à trou : ni la phrase ni l’indice ne soufflent la réponse', () => {
    for (const n of NOTIONS) {
      for (const f of n.faits) {
        const [avant, apres, accepted] = f.gap;
        for (const answer of accepted) {
          expect(contient(`${avant} … ${apres} ${f.indice}`, answer), `${n.id} : ${avant} → ${answer}`).toBe(false);
        }
      }
    }
  });

  it('une réponse écrite n’est jamais aussi un piège', () => {
    for (const n of NOTIONS) {
      for (const l of ecrites(n)) {
        const accepted = new Set(l.accepted.map((a) => a.toLowerCase()));
        expect(
          l.traps.filter((t) => accepted.has(t.text.toLowerCase())),
          n.id,
        ).toEqual([]);
      }
    }
  });

  it('le détecteur ne signale plus rien', () => {
    for (const s of SKILLS) {
      const report = analyzeSkill(s, { id: 'hcm2-age-industriel', subject: 'histoire', grade: 'cm2' });
      expect({ id: s.id, counts: report.counts, words: report.words }).toEqual({ id: s.id, counts: {}, words: [] });
    }
  });

  it('explique sans renvoyer au mémo', () => {
    for (const n of NOTIONS) {
      const aides = [...n.faits, ...ecrites(n)].flatMap((f) => [f.indice, ...f.etapes]);
      const pieges = [...n.faits.flatMap((f) => f.wrong), ...ecrites(n).flatMap((l) => l.traps)].map((t) => t.why);
      for (const t of [...aides, ...pieges, ...(n.ordre?.etapes ?? [])]) expect(t, n.id).not.toMatch(/mémo/i);
    }
  });

  it('choix : l’indice, commun au choix, ne contient pas la réponse', () => {
    for (const n of NOTIONS) {
      for (const f of n.faits) {
        expect(f.indice, f.q).not.toMatch(/commence par|prénom est/i);
        expect(contient(f.indice, f.a), f.q).toBe(false);
      }
    }
  });

  it('la dernière bulle donne la réponse en gras', () => {
    for (const s of SKILLS) {
      for (const level of LEVELS) {
        for (let seed = 1; seed <= 30; seed++) {
          expect(s.generate(createRng(seed), level).steps.at(-1), `${s.id} N${level}`).toContain('**');
        }
      }
    }
  });
});
