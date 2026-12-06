import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { auditSkill } from '../../couverture.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { fmt, toNumber } from '../../rational.ts';
import { sensIssues } from '../../sens.ts';
import { skillLevels, skillVersion, type Level, type Question } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { CM1, CM2 } from './index.ts';

/** Lot ma-cm1-n05 : « Périmètres et aires », « Heures et durées », « Figures, symétrie et solides » du CM1 à 5 niveaux. */
const AIRES = ['perimetre', 'aire-carreaux'];
const DUREES = ['durees', 'horaire'];
const GEOMETRIE = ['figures', 'cercle', 'symetrie', 'solides', 'deplacements'];
const IDS = [...AIRES, ...DUREES, ...GEOMETRIE].map((x) => `mcm1-${x}`);
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const SEEDS = Array.from({ length: 300 }, (_, i) => i);
const all = (id: string): Question[] => LEVELS.flatMap((l) => SEEDS.map((seed) => generate(id, l, seed)));
const skill = (list: typeof CM1, id: string) => list.flatMap((c) => c.skills).find((s) => s.id === id)!;
const nombres = (texte: string) =>
  Array.from(texte.replace(/(\d)\s(?=\d{3})/g, '$1').matchAll(/\d+/g), (m) => Number(m[0]));

describe('lot ma-cm1-n05', () => {
  it.each(IDS)('%s : 5 niveaux, sourcée, glossaire complet', (id) => {
    const s = skill(CM1, id);
    expect(skillLevels(s)).toBe(5);
    expect(skillVersion(s)).toBe(2);
    expect(s.lesson.sources).toEqual(['maths-cycle3-2025']);
    expect(auditSkill({ skill: s, chapter: { subject: 'maths' } })).toEqual([]);
  });

  it.each(IDS)('%s : 300 graines valides, niveaux distincts, au moins deux pièges expliqués', (id) => {
    const questions = all(id);
    expect(validateVariants(questions)).toEqual([]);
    expect(questions.some((q) => q.traps.length >= 2)).toBe(true);
    const parNiveau = LEVELS.map((l) =>
      questions
        .filter((q) => q.level === l)
        .map((q) => q.prompt)
        .join('|'),
    );
    expect(new Set(parNiveau).size).toBe(5);
  });

  it.each(IDS)('%s : la correction tient en 3 bulles et se clôt sur la solution en gras', (id) => {
    for (const q of all(id)) {
      expect(q.steps.at(-1), q.prompt).toMatch(/\*\*[^*]+\*\*/);
      expect(q.steps.length, q.prompt).toBe(3);
      if (q.answer.kind === 'choice') expect(q.answer.options.length, q.prompt).toBeGreaterThanOrEqual(3);
    }
  });

  it('le CM2 garde ses notions à 3 niveaux ; les chapitres gardent leur ordre', () => {
    for (const id of IDS) expect(skillLevels(skill(CM2, id.replace('cm1', 'cm2')))).toBe(3);
    for (const [chapter, ids] of [
      ['mcm1-aires', AIRES],
      ['mcm1-durees', DUREES],
      ['mcm1-geometrie', GEOMETRIE],
    ] as const) {
      expect(
        CM1.find((c) => c.id === chapter)!
          .skills.slice(0, ids.length)
          .map((s) => s.id),
      ).toEqual(ids.map((x) => `mcm1-${x}`));
    }
  });
});

describe('repasse du lot ma-cm1-n05', () => {
  it.each(IDS)('%s : le détecteur ne signale plus rien, le sens est écrit', (id) => {
    const s = getSkill(id)!;
    const report = analyzeSkill(s, { id: 'c', subject: 'maths', grade: 'cm1' });
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
    expect(s.sens?.length).toBeGreaterThan(0);
    expect(sensIssues(s)).toEqual([]);
  });

  it.each(IDS)('%s : la dernière bulle donne la réponse attendue en gras', (id) => {
    for (const q of all(id)) {
      const gras = /\*\*([^*]+)\*\*/.exec(q.steps.at(-1)!)![1]!.replace(/\s/g, '');
      const a = q.answer;
      const attendu =
        a.kind === 'choice'
          ? [a.options[a.correct]!]
          : a.kind === 'number'
            ? [fmt(a.value)]
            : a.kind === 'text'
              ? [a.accepted[0]!]
              : [];
      for (const x of attendu) expect(gras.toLowerCase(), q.prompt).toContain(x.replace(/\s/g, '').toLowerCase());
    }
  });

  it('calculs : réponses recalculées depuis l’énoncé', () => {
    const verifier = (id: string, levels: readonly Level[], calcul: (n: number[], prompt: string) => number | null) => {
      let controles = 0;
      for (const q of all(id)) {
        if (!levels.includes(q.level) || q.answer.kind !== 'number') continue;
        const attendu = calcul(nombres(q.prompt), q.prompt);
        if (attendu === null) continue;
        expect(toNumber(q.answer.value), q.prompt).toBe(attendu);
        controles++;
      }
      expect(controles, id).toBeGreaterThan(0);
    };
    // Périmètre : carré, rectangle, côté manquant
    verifier('mcm1-perimetre', [3], (n, p) => (p.includes('carré') ? 4 * n[0]! : 2 * (n[0]! + n[1]!)));
    verifier('mcm1-perimetre', [4], (n, p) =>
      p.includes('triangle') ? n[0]! - n[1]! - n[2]! : (n[0]! - 2 * n[1]!) / 2,
    );
    // Aire : coin retiré, carré de périmètre donné, rectangle de carrés
    verifier('mcm1-aire-carreaux', [4], (n, p) => (p.includes('Un carré') ? (n[0]! / 4) ** 2 : n[0]! * n[1]!));
    // Durées : heures et minutes en minutes
    verifier('mcm1-durees', [3], (n) => 60 * n[0]! + n[1]!);
    verifier('mcm1-durees', [5], (n) => {
      const debut = 60 * n[0]! + n[1]!;
      const fin = 60 * n[2]! + n[3]!;
      return fin - debut;
    });
    // Cercle : diamètre et rayon
    verifier('mcm1-cercle', [3], (n, p) => (p.includes('Écris son diamètre') ? 2 * n[0]! : n[0]! / 2));
    // Solides : multiplications du niveau 5
    verifier('mcm1-solides', [5], (n, p) =>
      p.includes('ruban')
        ? 12 * n[0]!
        : p.includes('gommette')
          ? 8 * n[0]!
          : p.includes('rectangles')
            ? 3 * n[0]!
            : null,
    );
  });

  it('heures : chaque heure d’arrivée acceptée est exacte', () => {
    const horaires = (texte: string) =>
      Array.from(texte.matchAll(/(\d+) h (\d{2})/g), (m) => 60 * Number(m[1]) + Number(m[2]));
    const duree = (texte: string) => {
      const m = /(\d+) h (\d+) min/.exec(texte);
      return m ? 60 * Number(m[1]) + Number(m[2]) : Number(/(\d+) min/.exec(texte)![1]);
    };
    let controles = 0;
    for (const q of all('mcm1-horaire')) {
      const a = q.answer;
      const bon = a.kind === 'choice' ? a.options[a.correct]! : a.kind === 'text' ? a.accepted[0]! : '';
      const [h, m] = /(\d+)\s?[h:]\s?(\d+)/.exec(bon)!.slice(1).map(Number) as [number, number];
      const arrivee = 60 * h + m;
      expect(m, q.prompt).toBeLessThan(60);
      if (q.level === 1 || q.level === 2) {
        const depart = horaires(q.prompt)[0] ?? 60 * Number(/à (\d+) h\./.exec(q.prompt)?.[1]);
        expect(arrivee, q.prompt).toBe(depart + duree(q.prompt.split('. ')[1]!));
        controles++;
      }
      if (q.level === 3) {
        expect(arrivee, q.prompt).toBe(horaires(q.prompt)[0]! + duree(q.prompt.split('. ')[1]!));
        controles++;
      }
    }
    expect(controles).toBeGreaterThan(500);
  });

  it('symétrie : le symétrique est à la même distance de la droite', () => {
    let controles = 0;
    for (const q of all('mcm1-symetrie')) {
      const f = q.figure;
      if (f?.kind !== 'grid' || !f.axis || q.answer.kind !== 'point') continue;
      const a = f.points[0]!;
      const { x1, x2 } = f.axis;
      const vertical = x1 === x2;
      const k = vertical ? x1 : f.axis.y1;
      const attendu = vertical ? { x: 2 * k - a.x, y: a.y } : { x: a.x, y: 2 * k - a.y };
      expect({ x: q.answer.x, y: q.answer.y }, q.prompt).toEqual(attendu);
      controles++;
    }
    expect(controles).toBeGreaterThan(300);
  });

  it('déplacements : le point d’arrivée suit le programme', () => {
    const sens: Record<string, [number, number]> = {
      'vers la droite': [1, 0],
      'vers la gauche': [-1, 0],
      'vers le haut': [0, 1],
      'vers le bas': [0, -1],
    };
    let controles = 0;
    for (const q of all('mcm1-deplacements')) {
      const f = q.figure;
      if (f?.kind !== 'grid' || q.answer.kind !== 'point') continue;
      let { x, y } = f.points[0]!;
      for (const m of q.prompt.matchAll(/(\d+) (vers (?:la|le) (?:droite|gauche|haut|bas))/g)) {
        const [dx, dy] = sens[m[2]!]!;
        x += dx * Number(m[1]);
        y += dy * Number(m[1]);
      }
      expect({ x: q.answer.x, y: q.answer.y }, q.prompt).toEqual({ x, y });
      controles++;
    }
    expect(controles).toBeGreaterThan(300);
  });

  it('figures : le niveau 3 accepte le nom avec ou sans article', () => {
    const accepts = all('mcm1-figures')
      .filter((q) => q.level === 3)
      .map((q) => (q.answer.kind === 'text' ? q.answer.accepted : []));
    expect(accepts.every((a) => a.length >= 3)).toBe(true);
  });
});
