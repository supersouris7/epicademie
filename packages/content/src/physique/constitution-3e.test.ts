import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { SUBJECT_GLOSSARIES, boldTerms, isDefined } from '../glossaires.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { ELEMENTS_3E, FAITS, elementDe } from './donnees-constitution.ts';
import { COMPOSITION, MILIEUX } from './elements-univers.ts';
import { PHYSIQUE_CHAPTERS } from './index.ts';
import { IONS } from './ions.ts';
import { ECHANTILLONS } from './ph.ts';

const chapitre = PHYSIQUE_CHAPTERS.find((c) => c.id === 'p3-constitution')!;
const notions = chapitre.skills;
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
const lignes = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines.join('\n') : '');
const nombre = (re: RegExp, t: string) => Number(re.exec(t)?.[1]?.replace(',', '.'));
const juste = (q: Question, n: number) => check(q, { kind: 'number', text: String(n) }).correct;
const ecrit = (q: Question, text: string) => check(q, { kind: 'text', text }).correct;
const trous = (q: Question, answers: string[]) => check(q, { kind: 'cloze', answers }).correct;
const parNom = (t: string) => {
  const e = ELEMENTS_3E.find((x) => new RegExp(`(?:de |d’|du |de l’)${x.nom}(?![\\p{L}])`, 'u').test(t));
  if (!e) throw new Error(`Élément introuvable : ${t}`);
  return e;
};

describe('physique-chimie 3e : « Constitution de la matière »', () => {
  it('porte les quatre notions du référentiel, à 5 niveaux', () => {
    expect(notions.map((s) => s.id)).toEqual(['p3-structure-atome', 'p3-ions', 'p3-ph', 'p3-elements-univers']);
    for (const s of notions) expect(s.levels, s.id).toBe(5);
  });

  it('chaque source citée existe et porte un fait ; mots en gras définis ; sens conforme', () => {
    for (const s of notions) {
      for (const id of s.lesson.sources ?? []) {
        expect(getSource(id), id).toBeDefined();
        expect(FAITS.some((f) => f.source === id) || id === 'cycle4-2020', id).toBe(true);
      }
      for (const t of s.lesson.memo.flatMap(boldTerms))
        expect(isDefined(t, SUBJECT_GLOSSARIES.sciences ?? []), t).toBe(true);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(sensIssues(s), s.id).toEqual([]);
    }
    expect(new Set(FAITS.map((f) => f.id)).size).toBe(FAITS.length);
    for (const f of FAITS) expect(getSource(f.source), f.id).toBeDefined();
  });

  it('lisibilité : aucun signalement (explications, consignes, variété)', () => {
    for (const s of notions) expect(analyzeSkill(s, chapitre).counts, s.id).toEqual({});
  });

  it('questions cohérentes aux 5 niveaux, distinctes d’un niveau à l’autre, avec des pièges expliqués', () => {
    for (const s of notions) {
      const prompts = LEVELS.map((level) => {
        const qs = tirages(s.id, level);
        expect(validateVariants(qs), `${s.id} ${level}`).toEqual([]);
        return new Set(qs.map((q) => q.prompt));
      });
      for (const [i, a] of prompts.entries())
        for (const b of prompts.slice(i + 1))
          expect(
            [...a].some((p) => b.has(p)),
            s.id,
          ).toBe(false);
      const pieges = new Set(LEVELS.flatMap((l) => tirages(s.id, l).flatMap((q) => q.traps.map((t) => t.why))));
      expect(pieges.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('atome : protons, électrons, neutrons et nucléons recalculés depuis l’énoncé', () => {
    for (const q of tirages('p3-structure-atome', 3)) {
      const e = parNom(q.prompt);
      expect(lignes(q)).toContain(`${e.nom} : symbole ${e.symbole}, numéro atomique ${e.z}`);
      expect(juste(q, q.prompt.includes('particules chargées') ? 2 * e.z : e.z), q.prompt).toBe(true);
    }
    for (const q of tirages('p3-structure-atome', 4)) {
      const a = nombre(/contient (\d+) nucléons?/, q.prompt);
      const attendu = Number.isNaN(a)
        ? nombre(/possède (\d+) électron/, q.prompt) + nombre(/contient (\d+) neutron/, q.prompt)
        : a - nombre(/est (\d+)\./, q.prompt);
      expect(juste(q, attendu), q.prompt).toBe(true);
    }
    for (const q of tirages('p3-structure-atome', 5)) {
      const t = lignes(q);
      const a = nombre(/contient (\d+) nucléons/, t);
      const z = nombre(/compte (\d+) électrons/, t);
      const symbole = new RegExp(`symbole (\\w+), numéro atomique ${z}$`, 'm').exec(t)?.[1] ?? '';
      expect(trous(q, [String(z), String(a - z), symbole.toLowerCase()]), t).toBe(true);
      expect(elementDe(symbole).z).toBe(z);
    }
  });

  it('ions : électrons recalculés, formules acceptées sous toutes leurs écritures', () => {
    for (const q of tirages('p3-ions', 3)) {
      const e = parNom(q.prompt);
      const i = IONS.find((x) => x.element === e)!;
      expect(juste(q, e.z + (i.signe === '+' ? -i.charge : i.charge)), q.prompt).toBe(true);
    }
    for (const q of tirages('p3-ions', 4)) {
      const [, symbole = '', verbe, n] = /de symbole (\w+), a (perdu|gagné) (\d+)/.exec(q.prompt) ?? [];
      const signe = verbe === 'perdu' ? '+' : '-';
      const k = n === '1' ? '' : (n ?? '');
      for (const f of [`${symbole}${k}${signe}`, `${symbole} ${k}${signe}`, `${symbole}^${k}${signe}`])
        expect(ecrit(q, f), f).toBe(true);
      expect(ecrit(q, symbole), q.prompt).toBe(false);
      expect(ecrit(q, `${symbole}${k}${signe === '+' ? '-' : '+'}`), q.prompt).toBe(false);
    }
    for (const q of tirages('p3-ions', 5)) {
      const t = lignes(q);
      const z = nombre(/contient (\d+) protons?/, t);
      const e = nombre(/possède (\d+) électrons?/, t);
      const symbole = new RegExp(`symbole (\\w+), numéro atomique ${z}$`, 'm').exec(t)?.[1] ?? '';
      const perdu = z > e;
      expect(
        trous(q, [symbole, perdu ? 'perdu' : 'gagné', String(Math.abs(z - e)), perdu ? 'cation' : 'anion']),
        t,
      ).toBe(true);
    }
  });

  it('pH : caractère, ion associé, ordre et document suivent la valeur 7', () => {
    const caractere = (ph: number) => (ph < 7 ? 'acide' : ph > 7 ? 'basique' : 'neutre');
    for (const q of tirages('p3-ph', 1)) {
      if (q.answer.kind !== 'choice') throw new Error('choix attendu');
      expect(q.answer.options[q.answer.correct]).toBe(`Solution ${caractere(nombre(/pH = ([\d,]+)/, q.prompt))}`);
    }
    for (const q of tirages('p3-ph', 2)) {
      if (q.answer.kind !== 'match') throw new Error('association attendue');
      const { left, right, pairs } = q.answer;
      for (const [i, g] of left.entries())
        expect(right[pairs[i]!]).toBe(`Solution ${caractere(nombre(/pH = ([\d,]+)/, g))}`);
    }
    for (const q of tirages('p3-ph', 3))
      expect(ecrit(q, caractere(nombre(/pH = ([\d,]+)/, q.prompt))), q.prompt).toBe(true);
    for (const q of tirages('p3-ph', 4)) {
      if (q.answer.kind === 'order') {
        const { items, correct } = q.answer;
        const valeurs = correct.map((i) => nombre(/pH ([\d,]+)/, items[i]!));
        expect(valeurs).toEqual([...valeurs].sort((a, b) => a - b));
        expect(new Set(valeurs).size).toBe(4);
        expect(valeurs.every((v) => v < 7)).toBe(true);
      } else {
        const acide = nombre(/pH de ([\d,]+)/, q.prompt) < 7;
        for (const f of acide ? ['H+', 'h+', 'H⁺'] : ['OH-', 'HO-', 'OH⁻', 'OH −'.replace(' ', '')])
          expect(ecrit(q, f), f).toBe(true);
        expect(ecrit(q, acide ? 'OH-' : 'H+'), q.prompt).toBe(false);
      }
    }
    for (const q of tirages('p3-ph', 5)) {
      const mesures = [...lignes(q).matchAll(/Solution (\w) : pH = ([\d,]+)\./g)].map(
        (m) => [m[1]!, Number(m[2]!.replace(',', '.'))] as const,
      );
      const neutre = mesures.find(([, v]) => v === 7)![0];
      const acide = [...mesures].sort((a, b) => a[1] - b[1])[0]![0];
      if (q.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
      const cible = nombre(/solution de pH (\d+(?:,\d+)?)/, q.answer.parts[2] ?? '');
      expect(cible).not.toBe(7);
      expect(trous(q, [neutre, acide, cible < 7 ? 'H+' : 'OH-']), lignes(q)).toBe(true);
      expect(trous(q, [neutre, acide, cible < 7 ? 'OH-' : 'H+']), lignes(q)).toBe(false);
    }
    // Les deux ions sont demandés : la dernière réponse n’est pas toujours la même.
    const ionsDemandes = tirages('p3-ph', 5).map((q) =>
      q.answer.kind === 'cloze' && nombre(/solution de pH (\d+(?:,\d+)?)/, q.answer.parts[2] ?? '') < 7 ? 'H+' : 'OH-',
    );
    expect(new Set(ionsDemandes).size).toBe(2);
    for (const [, ph] of ECHANTILLONS) expect(ph).toBeGreaterThan(0);
  });

  it('éléments : les réponses suivent les listes citées, l’intersection est unique', () => {
    const [u, t, v] = MILIEUX.map((m) => new Set(COMPOSITION[m])) as [Set<string>, Set<string>, Set<string>];
    expect([...u].filter((x) => t.has(x) && v.has(x))).toEqual(['H']);
    expect([...t].filter((x) => v.has(x) && x !== 'H')).toEqual(['O']);
    expect([...u].filter((x) => !t.has(x) && !v.has(x))).toEqual(['He']);
    for (const q of tirages('p3-elements-univers', 5)) {
      const doc = new Map(
        [...lignes(q).matchAll(/Milieu (\w) : ([^.]+)\./g)].map((m) => [m[1]!, new Set(m[2]!.split(', '))]),
      );
      if (q.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
      const [debut = '', milieu = '', atome = ''] = q.answer.parts;
      const nom = debut.split(' : ')[0];
      const attendu = nom === 'La Terre' ? t : nom === 'Les êtres vivants' ? v : u;
      const lettre = [...doc].find(([, s]) => s.size === attendu.size && [...attendu].every((x) => s.has(x)))![0];
      const symbole = milieu.includes('Hormis H') ? 'O' : milieu.includes('trois milieux') ? 'H' : 'He';
      expect(trous(q, [lettre, symbole, String(parNom(atome).z)]), lignes(q)).toBe(true);
    }
    for (const q of tirages('p3-elements-univers', 3)) {
      if (q.answer.kind !== 'text') throw new Error('saisie attendue');
      const [nom = ''] = q.answer.accepted;
      const e = ELEMENTS_3E.find((x) => x.nom === nom)!;
      expect(ecrit(q, nom.toUpperCase()), nom).toBe(true);
      expect(ecrit(q, e.symbole), nom).toBe(true);
      // La liste citée dans la question ne contient jamais l’élément à trouver.
      const cites = /En voici \p{L}+ : ([^.]+)\./u.exec(q.prompt)?.[1] ?? '';
      expect(cites.split(/, | et /), q.prompt).not.toContain(nom);
    }
  });
});
