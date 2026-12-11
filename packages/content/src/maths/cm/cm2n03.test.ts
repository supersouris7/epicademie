import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { auditSkill } from '../../couverture.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { fmt, rawFrac, toNumber } from '../../rational.ts';
import { sensIssues } from '../../sens.ts';
import { skillLevels, skillVersion, type Level, type Question } from '../../types.ts';
import { validateVariants } from '../../validate.ts';
import { CM1, CM2 } from './index.ts';

/** Lot ma-cm2-n03 : « Les quatre opérations » et « Résoudre des problèmes » du CM2 portés à 5 niveaux. */
const OPERATIONS = ['addition-posee', 'multiplication-posee', 'division', 'estimer', 'parentheses'];
const PROBLEMES = [
  'problemes-additifs',
  'problemes-multiplicatifs',
  'problemes-etapes',
  'denombrement',
  'optimisation',
];
const IDS = [...OPERATIONS, ...PROBLEMES].map((x) => `mcm2-${x}`);
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const SEEDS = Array.from({ length: 300 }, (_, i) => i);
const all = (id: string): Question[] => LEVELS.flatMap((l) => SEEDS.map((seed) => generate(id, l, seed)));
const skill = (list: typeof CM2, id: string) => list.flatMap((c) => c.skills).find((s) => s.id === id)!;
/** Textes lus par l'élève, correction comprise. */
const lus = (q: Question) =>
  [
    q.prompt,
    q.hint,
    ...q.steps,
    ...q.traps.map((t) => t.why),
    ...(q.answer.kind === 'choice' ? q.answer.options : []),
  ].join(' | ');
const valeur = (s: string) => Number(s.replace(/\s/g, '').replace(',', '.'));
const nombres = (texte: string) =>
  Array.from(texte.replace(/(\d)\s(?=\d{3})/g, '$1').matchAll(/\d+(?:,\d+)?/g), (m) => valeur(m[0]));

/** Évalue un calcul à parenthèses (+, −, ×) : parenthèses, puis ×, puis + et −. */
function calcule(expr: string): number {
  const jetons = expr.match(/\d+|[+−×()]/g) ?? [];
  let pos = 0;
  const facteur = (): number => {
    const t = jetons[pos++]!;
    if (t !== '(') return Number(t);
    const v = somme();
    pos++;
    return v;
  };
  const produit = (): number => {
    let v = facteur();
    while (jetons[pos] === '×') {
      pos++;
      v *= facteur();
    }
    return v;
  };
  const somme = (): number => {
    let v = produit();
    while (jetons[pos] === '+' || jetons[pos] === '−') {
      const plus = jetons[pos++] === '+';
      const w = produit();
      v = plus ? v + w : v - w;
    }
    return v;
  };
  return somme();
}

describe('lot ma-cm2-n03', () => {
  it.each(IDS)('%s : 5 niveaux, version à jour, sourcée, glossaire complet', (id) => {
    const s = skill(CM2, id);
    expect(skillLevels(s)).toBe(5);
    expect(skillVersion(s)).toBe(id === 'mcm2-estimer' ? 3 : 2);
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
    for (const q of questions) {
      if (q.answer.kind !== 'choice') continue;
      expect(q.answer.options.length, q.prompt).toBe(q.level === 1 ? 3 : 4);
    }
  });

  it.each(IDS)(
    '%s : bornes du CM2 (millièmes au plus, nombres ≤ 999 999 999), la solution clôt la correction',
    (id) => {
      for (const q of all(id)) {
        expect(lus(q), q.prompt).not.toMatch(/\d,\d{4}/);
        expect(q.steps.at(-1), q.prompt).toMatch(/\*\*[^*]+\*\*/);
        expect(q.steps.length, q.prompt).toBeGreaterThanOrEqual(3);
        expect(q.steps.length, q.prompt).toBeLessThanOrEqual(4);
        if (q.answer.kind === 'number') {
          const v = toNumber(q.answer.value);
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(999_999_999);
          expect(1000 % q.answer.value.d, q.prompt).toBe(0);
        }
      }
    },
  );

  it('le CM1 garde ses notions à 5 niveaux ; les chapitres du CM2 gardent leur ordre', () => {
    for (const id of IDS) expect(skillLevels(skill(CM1, id.replace('cm2', 'cm1')))).toBe(5);
    for (const [chapter, ids] of [
      ['mcm2-operations', OPERATIONS],
      ['mcm2-problemes', PROBLEMES],
    ] as const) {
      expect(
        CM2.find((c) => c.id === chapter)!
          .skills.slice(0, 5)
          .map((s) => s.id),
      ).toEqual(ids.map((x) => `mcm2-${x}`));
    }
  });
});

describe('repasse du lot ma-cm2-n03', () => {
  it.each(IDS)('%s : le détecteur ne signale plus rien, le sens est écrit', (id) => {
    const s = getSkill(id)!;
    const report = analyzeSkill(s, { id: 'c', subject: 'maths', grade: 'cm2' });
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
            : a.kind === 'fraction'
              ? [rawFrac(a.value.n, a.value.d)]
              : [];
      for (const x of attendu) expect(gras, q.prompt).toContain(x.replace(/\s/g, ''));
    }
  });

  it('calculs : réponses recalculées depuis l’énoncé', () => {
    const verifier = (id: string, levels: readonly Level[], calcul: (n: number[], prompt: string) => number | null) => {
      let controles = 0;
      for (const q of all(id)) {
        if (!levels.includes(q.level)) continue;
        const a = q.answer;
        if (a.kind !== 'number' && a.kind !== 'choice') continue;
        const attendu = calcul(nombres(q.prompt), q.prompt);
        if (attendu === null) continue;
        const reponse = a.kind === 'number' ? toNumber(a.value) : valeur(a.options[a.correct]!);
        expect(reponse, q.prompt).toBeCloseTo(attendu, 8);
        controles++;
      }
      expect(controles, `${id} ${levels.join('')}`).toBeGreaterThan(0);
    };
    const arrondi = (x: number, pas: number) => Math.round(x / pas) * pas;
    const plusGrandMoinsAutres = (n: number[]) => Math.max(...n) - n.reduce((s, x) => s + x, 0) + Math.max(...n);
    // Les quatre opérations
    verifier('mcm2-addition-posee', [2, 3], (n) => n[0]! + n[1]!);
    verifier('mcm2-addition-posee', [4], (n) => n[0]! - n[1]!);
    verifier('mcm2-addition-posee', [5], plusGrandMoinsAutres);
    verifier('mcm2-multiplication-posee', [1], (n) => n[3]! * n[4]!);
    verifier('mcm2-multiplication-posee', [2, 3, 4, 5], (n) => n[0]! * n[1]!);
    verifier('mcm2-division', [1, 2, 3, 4], (n) => n[0]! / n[1]!);
    verifier('mcm2-division', [5], (n, p) => (p.includes('se partagent') ? n[1]! / n[0]! : n[0]! / n[1]!));
    verifier('mcm2-estimer', [1, 2], (n, p) =>
      p.includes('+') ? arrondi(n[0]!, 1) + arrondi(n[1]!, 1) : arrondi(n[0]!, 1) - arrondi(n[1]!, 1),
    );
    verifier('mcm2-estimer', [3], (n) => arrondi(n[0]!, 1) * arrondi(n[1]!, 10));
    verifier('mcm2-estimer', [4], (n) => arrondi(n[0]!, 100) / arrondi(n[1]!, 10));
    verifier('mcm2-estimer', [5], (n) => n[0]! * arrondi(n[1]!, 1));
    verifier('mcm2-parentheses', [2, 3, 4], (_, p) => calcule(/(?:de|Calcule) (.+?)\.$/.exec(p)![1]!));
    verifier('mcm2-parentheses', [5], (n) => n[3]! - n[0]! * (n[1]! + n[2]!));
    // Résoudre des problèmes
    verifier('mcm2-problemes-additifs', [1], (n) => n[0]! + n[1]!);
    verifier('mcm2-problemes-additifs', [2], (n) => n[0]! - n[1]!);
    verifier('mcm2-problemes-additifs', [3], (n, p) =>
      /de (plus|moins)/.test(p)
        ? p.includes('de plus')
          ? n[0]! + n[1]!
          : n[0]! - n[1]!
        : p.includes('en tout. ')
          ? n[0]! - n[1]!
          : n[0]! + n[1]!,
    );
    verifier('mcm2-problemes-additifs', [4], (n, p) => (p.includes('de plus') ? n[0]! - n[1]! : n[0]! + n[1]!));
    verifier('mcm2-problemes-additifs', [5], (n, p) => {
      const [un, deux] = [...p.matchAll(/de (plus|moins)/g)].map((m) => m[1]);
      return (un === 'plus' ? n[0]! - n[1]! : n[0]! + n[1]!) + (deux === 'plus' ? -n[2]! : n[2]!);
    });
    verifier('mcm2-problemes-multiplicatifs', [1, 2, 3], (n, p) =>
      p.includes('fois plus') ? n[0]! * n[1]! : n[0]! / n[1]!,
    );
    verifier('mcm2-problemes-multiplicatifs', [4], (n, p) => (p.includes('fois plus') ? n[0]! / n[1]! : n[0]! * n[1]!));
    verifier('mcm2-problemes-multiplicatifs', [5], (n, p) =>
      p.includes('fois plus') ? n[0]! + n[0]! * n[1]! : n[0]! + n[0]! / n[1]!,
    );
    verifier('mcm2-problemes-etapes', [2], (n) => n[0]! * n[1]! - n[2]!);
    verifier('mcm2-problemes-etapes', [3], (n) => n[2]! - n[0]! * n[1]!);
    verifier('mcm2-problemes-etapes', [4], (n) => (n[0]! * n[1]! + n[2]!) / n[3]!);
    verifier('mcm2-problemes-etapes', [5], (n) => (n[1]! + n[0]! * n[2]!) / n[0]!);
    verifier('mcm2-denombrement', [1, 2, 3], (n) => n[0]! * n[1]!);
    verifier('mcm2-denombrement', [4], (n) => n[0]! * n[1]! * n[2]!);
    verifier('mcm2-denombrement', [5], (n, p) =>
      p.includes('poignées') ? (n[0]! * (n[0]! - 1)) / 2 : n[0]! * (n[0]! - 1),
    );
    verifier('mcm2-optimisation', [1, 2, 3], (n) => Math.ceil(n[0]! / n[1]!));
    verifier('mcm2-optimisation', [4], (n) => Math.ceil(n[0]! / n[1]!) * n[2]!);
    verifier('mcm2-optimisation', [5], (n) => {
      const [p, k, q, total] = n as [number, number, number, number];
      const lots = Math.floor(total / k);
      return Math.min(lots * q + (total - lots * k) * p, (lots + 1) * q);
    });
  });

  it('division niveau 4 : le quotient est décimal, avec au plus deux chiffres après la virgule', () => {
    for (const q of all('mcm2-division')) {
      if (q.level !== 4 || q.answer.kind !== 'number') continue;
      expect(q.answer.value.d, q.prompt).toBeGreaterThan(1);
      expect(100 % q.answer.value.d, q.prompt).toBe(0);
    }
  });

  it('fois plus, fois moins : « fois moins » tombe toujours juste', () => {
    for (const q of all('mcm2-problemes-multiplicatifs')) {
      if (q.answer.kind !== 'number') continue;
      expect(toNumber(q.answer.value) * 10, q.prompt).toBeCloseTo(Math.round(toNumber(q.answer.value) * 10), 8);
    }
  });
});
