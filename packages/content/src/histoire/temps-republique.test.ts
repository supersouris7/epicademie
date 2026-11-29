import { describe, expect, it } from 'vitest';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { PREUVES } from './temps-republique-sources.ts';
import { NOTIONS, SKILLS } from './temps-republique.ts';

const ecrites = (n: (typeof NOTIONS)[number]) => [
  ...n.libres.map((l) => ({ ...l, montre: l.q })),
  ...n.docs.flatMap((d) => d.qs.map((q) => ({ ...q, montre: [d.title, ...d.lines, q.q].join(' ') }))),
];

const calcul = (titre: string, question: string) =>
  NOTIONS.flatMap((n) => n.docs)
    .find((d) => d.title === titre)!
    .qs.find((q) => q.q.includes(question))!.accepted[0];

describe('histoire cm2 — Le temps de la République', () => {
  it('repasse : mêmes identifiants, 5 niveaux, version 2, un sens conforme par notion', () => {
    expect(SKILLS.map((s) => s.id)).toEqual(['hcm2-1892', 'hcm2-ecole-ferry', 'hcm2-democratie', 'hcm2-vote-femmes']);
    for (const s of SKILLS) {
      expect([s.levels, s.version, s.sens?.length], s.id).toEqual([5, 2, 1]);
      expect(sensIssues(s), s.id).toEqual([]);
      expect(s.lesson.source, s.id).toContain('classe de CM2');
    }
  });

  it('cite pour chaque fait une source du registre, déclarée par la notion, et une citation', () => {
    for (const p of Object.values(PREUVES)) {
      expect(getSource(p.source), p.source).toBeDefined();
      expect(p.quote.trim().length, p.source).toBeGreaterThan(10);
    }
    NOTIONS.forEach((n, i) => {
      for (const p of [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs), ...n.frise]) {
        expect(p.source, n.id).toBeDefined();
        expect(SKILLS[i]!.lesson.sources, n.id).toContain(p.source);
      }
    });
  });

  it('range chaque frise du plus ancien au plus récent, avec la date dans la citation', () => {
    for (const n of NOTIONS) {
      const dates = n.frise.map((r) => Number(r.date));
      expect(dates, n.id).toEqual([...dates].sort((a, b) => a - b));
      expect(new Set(dates).size, n.id).toBe(dates.length);
      for (const r of n.frise) {
        expect(r.quote, `${n.id} ${r.date}`).toContain(r.date);
        expect(r.label, r.label).not.toMatch(/\d{4}/);
      }
      expect(n.ordre?.reponse.match(/\d{4}/g), n.id).toEqual(n.frise.map((r) => r.date));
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
    expect(calcul('Une fête à la mairie', 'née')).toBe(String(1892 - 100));
    expect(PREUVES.republique1792.quote).toContain(String(1892 - 100));
    expect(calcul('Le journal de Louise', 'combien')).toBe(String(13 - 8));
    expect(calcul('Dans la salle de classe', 'ligne 3')).toBe(String(1890 - 8));
    expect(calcul('Les souvenirs de Jeanne', 'bulletin')).toBe(String(1944 + 1));
    expect(calcul('Un journal pour les femmes', 'lancé')).toBe(String(1882 - 1));
    expect(calcul('Deux assemblées en désaccord', 'ce refus')).toBe(String(1919 + 3));
  });

  it('saisie : ni la consigne, ni le document, ni l’indice ne contiennent une réponse acceptée', () => {
    for (const n of NOTIONS) {
      for (const l of ecrites(n)) {
        const shown = `${l.montre} ${l.indice}`.toLowerCase();
        for (const answer of l.accepted) {
          expect(shown, `${n.id} : ${answer}`).not.toMatch(
            new RegExp(`(?<!\\p{L}|\\d)${answer.toLowerCase()}(?!\\p{L}|\\d)`, 'u'),
          );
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
      const report = analyzeSkill(s, { id: 'hcm2-temps-republique', subject: 'histoire', grade: 'cm2' });
      expect({ id: s.id, counts: report.counts, words: report.words }).toEqual({ id: s.id, counts: {}, words: [] });
    }
  });

  it('la dernière bulle donne la réponse en gras', () => {
    for (const s of SKILLS) {
      for (const level of [1, 2, 3, 4, 5] as const) {
        for (let seed = 1; seed <= 30; seed++) {
          expect(s.generate(createRng(seed), level).steps.at(-1), `${s.id} N${level}`).toContain('**');
        }
      }
    }
  });
});
