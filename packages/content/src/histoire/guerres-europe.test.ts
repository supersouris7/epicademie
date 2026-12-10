import { describe, expect, it } from 'vitest';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { generate } from '../catalog.ts';
import { validateVariants } from '../validate.ts';
import type { Level } from '../types.ts';
import { PREUVES } from './guerres-europe-sources.ts';
import { NOTIONS, SKILLS } from './guerres-europe.ts';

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

describe('histoire cm2 — Des guerres mondiales à l’Union européenne', () => {
  it('repasse : mêmes identifiants, 5 niveaux, version 2, un sens conforme par notion', () => {
    expect(SKILLS.map((s) => s.id)).toEqual([
      'hcm2-premiere-guerre',
      'hcm2-seconde-guerre',
      'hcm2-construction-europeenne',
      'hcm2-lieux-memoire',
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
      for (const date of dates) expect(n.memo.join(' '), `${n.id} ${date}`).toContain(String(date));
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

  it('calcule juste les durées demandées sur un document', () => {
    expect(calcul('La ville de Louis', 'combien')).toBe(String(1918 - 1914));
    expect(PREUVES.dates1418.quote).toContain('1914-1918');
    expect(calcul('Le carnet d’Henri', 'combien')).toBe(String(1945 - 1939));
    expect(PREUVES.pologne.quote).toContain('1939');
    expect(PREUVES.victoire.quote).toContain('1945');
    expect(calcul('Les grandes étapes', 'combien')).toBe(String(1957 - 1951));
    expect(PREUVES.ceca.quote).toContain('1951');
    expect(PREUVES.rome.quote).toContain('1957');
  });

  it('couvre ce que demande le programme : Résistance, collaboration, génocide et autres persécutions', () => {
    const seconde = NOTIONS[1]!;
    const answers = seconde.faits.map((f) => f.a);
    for (const a of ['la France combattante', 'la collaboration', 'la Shoah', 'les Roms']) expect(answers).toContain(a);
    expect(seconde.libres.flatMap((l) => l.accepted)).toContain('Résistance');
  });

  it('accepte « Holocauste » et affiche la source qui nomme Pétain', () => {
    const seconde = NOTIONS[1]!;
    const shoah = seconde.libres.find((l) => l.accepted.includes('Shoah'))!;
    expect(shoah.accepted).toContain('l’Holocauste');
    expect(shoah.accepted).toContain('Holocauste');
    expect(seconde.faits.find((f) => f.a === 'le maréchal Pétain')?.quote).toContain('maréchal Pétain');
  });

  it('pose des questions univoques et sobres', () => {
    const [premiere, seconde] = NOTIONS as [(typeof NOTIONS)[number], (typeof NOTIONS)[number]];
    const usa = premiere.libres.find((l) => l.accepted.includes('États-Unis'))!;
    expect(usa.q).toContain('Washington');
    expect(usa.traps.map((t) => t.text)).toEqual(['Royaume-Uni', 'Russie']);
    expect(seconde.faits.find((f) => f.a === 'les Roms')!.gap[0]).toContain('En plus des Juifs');
    for (const w of seconde.faits.flatMap((q) => q.wrong)) expect(w.label).not.toMatch(/Gaulois|poilus|vol$/);
  });

  it('donne dans le mémo le 27 janvier et Auschwitz', () => {
    const memo = NOTIONS[3]!.memo.join(' ');
    expect(memo).toContain('27 janvier');
    expect(memo).toContain('Auschwitz');
  });

  it('au niveau 5, aucune question ne recopie une question sans document', () => {
    for (const n of NOTIONS) {
      const libres = new Set(n.libres.map((l) => l.q));
      for (const q of n.docs.flatMap((d) => d.qs)) expect(libres.has(q.q), q.q).toBe(false);
    }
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
      const report = analyzeSkill(s, { id: 'hcm2-guerres-europe', subject: 'histoire', grade: 'cm2' });
      expect({ id: s.id, counts: report.counts, words: report.words }).toEqual({ id: s.id, counts: {}, words: [] });
    }
  });

  it('explique sans renvoyer au mémo', () => {
    for (const n of NOTIONS) {
      const aides = [...n.faits, ...ecrites(n)].flatMap((f) => [f.indice, ...f.etapes]);
      const pieges = [...n.faits.flatMap((f) => f.wrong), ...ecrites(n).flatMap((l) => l.traps)].map((t) => t.why);
      for (const t of [...aides, ...pieges, ...(n.ordre?.etapes ?? [])])
        expect(t, n.id).not.toMatch(/(?<!\p{L})mémo(?!\p{L})/iu);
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
