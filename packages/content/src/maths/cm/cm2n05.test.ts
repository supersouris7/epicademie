import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { auditSkill } from '../../couverture.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { toNumber } from '../../rational.ts';
import { sensIssues } from '../../sens.ts';
import { skillLevels, skillVersion, type Level, type Question } from '../../types.ts';
import { validateVariants } from '../../validate.ts';

/** Lot ma-cm2-n05 : « Périmètres et aires », « Heures et durées », « Figures, symétrie et solides » à 5 niveaux. */
const IDS = [
  'perimetre',
  'aire-carreaux',
  'conversions-aire',
  'durees',
  'horaire',
  'figures',
  'cercle',
  'symetrie',
  'solides',
  'deplacements',
].map((x) => `mcm2-${x}`);
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const SEEDS = Array.from({ length: 300 }, (_, i) => i);
const all = (id: string): Question[] => LEVELS.flatMap((l) => SEEDS.map((seed) => generate(id, l, seed)));
const du = (id: string, level: Level) => SEEDS.map((seed) => generate(`mcm2-${id}`, level, seed));
const nombres = (texte: string) =>
  Array.from(texte.replace(/(\d)\s(?=\d{3})/g, '$1').matchAll(/\d+(?:,\d+)?/g), (m) => Number(m[0].replace(',', '.')));
const valeur = (q: Question) => {
  if (q.answer.kind === 'number') return toNumber(q.answer.value);
  if (q.answer.kind === 'choice') return nombres(q.answer.options[q.answer.correct]!.replace(/\^2/g, ''))[0]!;
  return Number.NaN;
};
/** Minutes depuis minuit d'une heure écrite « 9 h 05 ». */
const minutes = (texte: string) => Array.from(texte.matchAll(/(\d+) h (\d\d)/g), (m) => 60 * +m[1]! + +m[2]!);

describe('lot ma-cm2-n05', () => {
  it.each(IDS)('%s : 5 niveaux, sourcée, détecteur muet, sens écrit', (id) => {
    const s = getSkill(id)!;
    expect(skillLevels(s)).toBe(5);
    expect(skillVersion(s)).toBe(2);
    expect(s.lesson.sources).toEqual(['maths-cycle3-2025']);
    expect(auditSkill({ skill: s, chapter: { subject: 'maths' } })).toEqual([]);
    const report = analyzeSkill(s, { id: 'c', subject: 'maths', grade: 'cm2' });
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
    expect(sensIssues(s)).toEqual([]);
    expect(s.sens?.length).toBeGreaterThan(0);
  });

  it.each(IDS)('%s : 300 graines valides, niveaux distincts, pièges, 3 bulles', (id) => {
    const questions = all(id);
    expect(validateVariants(questions)).toEqual([]);
    expect(questions.some((q) => q.traps.length >= 2)).toBe(true);
    const prompts = LEVELS.map((l) =>
      questions
        .filter((q) => q.level === l)
        .map((q) => JSON.stringify([q.prompt, q.figure]))
        .join('|'),
    );
    expect(new Set(prompts).size).toBe(5);
    for (const q of questions) {
      expect(q.steps.length, q.prompt).toBe(3);
      expect(q.steps.at(-1), q.prompt).toMatch(/\*\*[^*]+\*\*/);
      if (q.answer.kind === 'number') expect(toNumber(q.answer.value), q.prompt).toBeGreaterThan(0);
    }
  });

  it('périmètres : réponses recalculées', () => {
    for (const q of [...du('perimetre', 1), ...du('perimetre', 3)]) {
      if (q.figure?.kind !== 'polygon') throw new Error('polygone attendu');
      const total = q.figure.sideLabels!.reduce((a, l) => a + nombres(l!)[0]!, 0);
      expect(valeur(q), q.prompt).toBeCloseTo(total, 8);
    }
    const cotes: Record<string, number> = { triangle: 3, carré: 4, pentagone: 5, hexagone: 6 };
    for (const q of du('perimetre', 2)) {
      const nom = /(triangle|carré|pentagone|hexagone)/.exec(q.prompt)![1]!;
      expect(valeur(q), q.prompt).toBe(cotes[nom]! * nombres(q.prompt)[0]!);
    }
    for (const q of du('perimetre', 4)) {
      const n = nombres(q.prompt);
      const attendu = q.prompt.includes('quadrilatère') ? n[0]! - n[1]! - n[2]! - n[3]! : 2 * (n[0]! * 100 + n[1]!);
      expect(valeur(q), q.prompt).toBe(attendu);
    }
    for (const q of du('perimetre', 5)) {
      const n = nombres(q.prompt);
      const attendu = q.prompt.includes('clôture')
        ? (2 * (n[0]! + n[1]!) - n[2]!) * n[3]!
        : q.prompt.includes('court')
          ? (n[0]! * 2 * (n[1]! + n[2]!)) / 1000
          : n[0]! * 100 - n[1]! * 4 * n[2]!;
      expect(valeur(q), q.prompt).toBeCloseTo(attendu, 8);
    }
  });

  it('aires et conversions : réponses recalculées', () => {
    for (const q of [...du('aire-carreaux', 1), ...du('aire-carreaux', 2)]) {
      if (q.figure?.kind !== 'grid') throw new Error('quadrillage attendu');
      // Formule du lacet sur le contour dessiné.
      const p = q.figure.points;
      const double = p.reduce((a, x, i) => a + x.x * p[(i + 1) % p.length]!.y - p[(i + 1) % p.length]!.x * x.y, 0);
      expect(valeur(q), q.prompt).toBe(Math.abs(double) / 2);
    }
    for (const q of du('aire-carreaux', 3)) {
      const [a, b] = nombres(q.prompt.replace(/\^2/g, ''));
      expect(valeur(q), q.prompt).toBe(q.prompt.includes('carrée') ? a! * a! : a! * b!);
    }
    for (const q of du('aire-carreaux', 4)) {
      const [a, b] = nombres(q.prompt.replace(/\^2/g, ''));
      expect(valeur(q), q.prompt).toBe(b === undefined ? Math.sqrt(a!) : a! / b);
    }
    for (const q of du('aire-carreaux', 5)) {
      const n = nombres(q.prompt.replace(/\^2/g, ''));
      const attendu = q.prompt.includes('peint')
        ? n[0]! * n[1]! - n[2]! * n[3]!
        : q.prompt.includes('gazon')
          ? n[0]! * n[0]! + n[1]! * n[2]!
          : Math.ceil((n[0]! * n[1]!) / n[2]!);
      expect(valeur(q), q.prompt).toBe(attendu);
    }
    // Chaque unité en puissance de dix du m² : 1 m² = 100 dm² = 10 000 cm².
    const e: Record<string, number> = { m: 0, dm: -2, cm: -4 };
    const total = (texte: string, vers: string) =>
      Array.from(texte.replace(/(\d)\s(?=\d{3})/g, '$1').matchAll(/(\d+) (m|dm|cm)\^2/g)).reduce(
        (a, m) => a + +m[1]! * 10 ** (e[m[2]!]! - e[vers]!),
        0,
      );
    for (const level of [1, 2, 3, 4] as const) {
      for (const q of du('conversions-aire', level)) {
        const a = q.answer;
        const vers =
          a.kind === 'choice' ? /(m|dm|cm)\^2/.exec(a.options[a.correct]!)![1]! : /… (m|dm|cm)\^2/.exec(q.prompt)![1]!;
        expect(valeur(q), q.prompt).toBeCloseTo(total(q.prompt, vers), 8);
      }
    }
    for (const q of du('conversions-aire', 5)) {
      const n = nombres(q.prompt.replace(/\^2/g, ''));
      const attendu = q.prompt.includes('tissu')
        ? n[0]! * 100 - n[1]!
        : q.prompt.includes('étiquettes')
          ? (n[0]! * 100) / n[1]!
          : n[0]! * 100 + n[1]! + n[2]!;
      expect(valeur(q), q.prompt).toBe(attendu);
    }
  });

  it('durées : réponses recalculées', () => {
    for (const q of [...du('durees', 2), ...du('durees', 3)]) {
      const [a, b] = nombres(q.prompt);
      expect(valeur(q), q.prompt).toBe(60 * a! + b!);
    }
    for (const q of du('durees', 4)) {
      if (q.answer.kind !== 'cloze') throw new Error('trous attendus');
      const [g, p] = q.answer.blanks.map((b) => (b.mode === 'text' ? +b.accepted[0]! : Number.NaN));
      expect(p, q.prompt).toBeLessThan(60);
      expect(60 * g! + p!, q.prompt).toBe(nombres(q.prompt)[0]);
    }
    for (const q of du('durees', 5)) {
      const [debut, fin] = Array.from(
        q.prompt.matchAll(/(\d+) h (\d\d) min (\d\d) s/g),
        (m) => 3600 * +m[1]! + 60 * +m[2]! + +m[3]!,
      );
      expect(valeur(q), q.prompt).toBe(fin! - debut!);
    }
  });

  it('horaires : réponses recalculées', () => {
    const reponse = (q: Question) => {
      const a = q.answer;
      const texte = a.kind === 'text' ? a.accepted[0]! : a.kind === 'choice' ? a.options[a.correct]! : '';
      return minutes(texte)[0];
    };
    const sansExemple = (p: string) => p.replace(/\(écris[^)]*\)/i, '');
    const duree = (p: string) => {
      const m = /dure (?:(\d+) h )?(\d+) min/.exec(p)!;
      return 60 * +(m[1] ?? 0) + +m[2]!;
    };
    for (const level of [1, 2, 3] as const) {
      for (const q of du('horaire', level)) {
        expect(reponse(q), q.prompt).toBe(minutes(sansExemple(q.prompt))[0]! + duree(q.prompt));
      }
    }
    for (const q of du('horaire', 4)) {
      expect(reponse(q), q.prompt).toBe(minutes(/finit à [^.]+/.exec(q.prompt)![0])[0]! - duree(q.prompt));
    }
    for (const q of du('horaire', 5)) {
      const texte = sansExemple(q.prompt);
      const n = Array.from(texte.matchAll(/(\d+) min/g), (m) => +m[1]!);
      const total = n.reduce((a, b) => a + b, 0) + (texte.includes('2 fois') ? n[0]! : 0);
      expect(reponse(q), q.prompt).toBe(minutes(texte)[0]! + total);
    }
  });

  it('périmètre : le polygone décrit existe (chaque côté plus court que la somme des autres)', () => {
    for (const q of [...du('perimetre', 1), ...du('perimetre', 3)]) {
      if (q.figure?.kind !== 'polygon') throw new Error('polygone attendu');
      const l = q.figure.sideLabels!.map((x) => nombres(x!)[0]!);
      expect(2 * Math.max(...l), l.join(' ; ')).toBeLessThan(l.reduce((a, b) => a + b, 0));
    }
    for (const q of du('perimetre', 4).filter((x) => x.prompt.includes('quadrilatère'))) {
      const [p, a, b, c] = nombres(q.prompt) as [number, number, number, number];
      expect(2 * Math.max(a, b, c, p - a - b - c), q.prompt).toBeLessThan(p);
    }
  });

  it('symétrie : le point attendu ou choisi est le reflet par rapport à la droite tracée', () => {
    for (const q of all('mcm2-symetrie')) {
      if (q.figure?.kind !== 'grid') throw new Error('quadrillage attendu');
      const { points, axis } = q.figure;
      const nomme = (n: string) => points.find((p) => p.name === n)!;
      const source = nomme(q.level === 5 ? 'C' : 'A');
      const dx = Math.sign(axis!.x2 - axis!.x1);
      const dy = Math.sign(axis!.y2 - axis!.y1);
      const reflet =
        dx === 0
          ? { x: 2 * axis!.x1 - source.x, y: source.y }
          : dy === 0
            ? { x: source.x, y: 2 * axis!.y1 - source.y }
            : { x: dx * dy * source.y, y: dx * dy * source.x };
      const a = q.answer;
      const donne =
        a.kind === 'point' ? a : a.kind === 'choice' ? nomme(a.options[a.correct]!) : { x: Number.NaN, y: 0 };
      expect([donne.x + 0, donne.y + 0], q.prompt).toEqual([reflet.x + 0, reflet.y + 0]);
    }
  });

  it('déplacements : l’arrivée est rejouée depuis l’énoncé', () => {
    const caps = ['haut', 'droite', 'bas', 'gauche'];
    const pas = [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ];
    const rejoue = (depart: { x: number; y: number }, cap: number, programme: string) => {
      let { x, y } = depart;
      let c = cap;
      for (const [, tour, k] of programme.matchAll(/tourne à (droite|gauche)|avance de (\d+)/g)) {
        if (tour) c = (c + (tour === 'droite' ? 1 : 3)) % 4;
        else {
          x += pas[c]![0]! * +k!;
          y += pas[c]![1]! * +k!;
        }
      }
      return [x, y];
    };
    for (const q of [...du('deplacements', 3), ...du('deplacements', 4), ...du('deplacements', 5)]) {
      if (q.figure?.kind !== 'grid') throw new Error('quadrillage attendu');
      const r = q.figure.points[0]!;
      const cap = caps.indexOf(/regarde vers (?:le|la) (\w+)/.exec(q.prompt)![1]!);
      const a = q.answer;
      if (a.kind === 'point') expect([a.x, a.y], q.prompt).toEqual(rejoue(r, cap, q.prompt));
      if (a.kind === 'choice') {
        const but = q.figure.points[1]!;
        const justes = a.options.filter((o) => String(rejoue(r, cap, o)) === String([but.x, but.y]));
        expect(justes, q.prompt).toEqual([a.options[a.correct]]);
      }
    }
    for (const q of du('deplacements', 2)) {
      const [, depart, tour] = /regarde vers (?:le|la) (\w+).*tourne à (droite|gauche)/.exec(q.prompt)!;
      if (q.answer.kind !== 'choice') throw new Error('choix attendu');
      const attendu = caps[(caps.indexOf(depart!) + (tour === 'droite' ? 1 : 3)) % 4]!;
      expect(q.answer.options[q.answer.correct], q.prompt).toContain(attendu);
    }
  });
});
