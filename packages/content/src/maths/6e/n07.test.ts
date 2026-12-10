import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { check } from '../../check.ts';
import { parseDecimal } from '../../rational.ts';
import type { Level, Question } from '../../types.ts';

/** Lot ma-6e-n07 : les réponses sont recalculées ici à partir de l’énoncé et de la figure, sans le générateur. */
const NOTIONS = [
  'm6-proba-0-1',
  'm6-proba-calcul',
  'm6-frequences',
  'm6-propor-reconnaitre',
  'm6-propor-linearite',
  'm6-propor-unite',
  'm6-propor-tableau',
  'm6-echelles',
  'm6-sequence',
  'm6-repeter',
  'm6-instructions',
];
const LEVELS = [1, 2, 3, 4, 5] as const;
const questions = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));

/** Valeur d’une écriture : « {3/10} », « 12,5 € », « 40 % », « 25000 ». */
function value(text: string): number {
  const f = /\{(\d+)\/(\d+)\}/.exec(text);
  if (f) return Number(f[1]) / Number(f[2]);
  const x = parseDecimal(/\d[\d\s]*(?:,\d+)?/.exec(text)![0].replace(/\s/g, ''))!;
  return (x.n / x.d) * (text.includes('%') ? 0.01 : 1);
}
/** Nombres de l’énoncé (les échelles {1/n} donnent 1 puis n). */
const nums = (text: string) =>
  (text.match(/\d+(?:,\d+)?/g) ?? []).map((t) => {
    const x = parseDecimal(t)!;
    return x.n / x.d;
  });

/** Réponse attendue, en nombre (le pourcentage saisi reste « 40 »). */
function expected(q: Question): number {
  const a = q.answer;
  if (a.kind === 'number' || a.kind === 'fraction') return a.value.n / a.value.d;
  if (a.kind === 'choice') return value(a.options[a.correct]!);
  throw new Error(`réponse inattendue : ${q.skillId} ${a.kind}`);
}
const chosen = (q: Question) => {
  if (q.answer.kind !== 'choice') throw new Error('QCM attendu');
  return q.answer.options[q.answer.correct]!;
};
const rows = (q: Question) => {
  if (q.figure?.kind !== 'table') throw new Error('tableau attendu');
  return q.figure.rows.map((row) => row.slice(1).map((c) => (c === '?' ? NaN : value(c))));
};
const points = (q: Question) => {
  if (q.figure?.kind !== 'grid') throw new Error('quadrillage attendu');
  return new Map(q.figure.points.map((p) => [p.name, [p.x, p.y] as const]));
};
const each = (id: string, level: Level, test: (q: Question, n: number[]) => void) => {
  for (const q of questions(id, level)) test(q, nums(q.prompt));
};
const near = (q: Question, x: number) => expect(expected(q), q.prompt).toBeCloseTo(x, 9);

const DIRS: Record<string, readonly [number, number]> = { haut: [0, 1], bas: [0, -1], gauche: [-1, 0], droite: [1, 0] };
const moves = (text: string) =>
  [...text.matchAll(/avancer de (\d) vers (?:la|le) (haut|bas|gauche|droite)/g)].map((m) => {
    const [x, y] = DIRS[m[2]!]!;
    return [x * Number(m[1]), y * Number(m[1])] as const;
  });
const sum = (from: readonly [number, number], list: readonly (readonly [number, number])[], sign = 1) =>
  list.reduce<[number, number]>(([x, y], [a, b]) => [x + sign * a, y + sign * b], [from[0], from[1]]);

describe('lot ma-6e-n07', () => {
  it.each(NOTIONS)('%s : 5 niveaux, version 2, source du programme, sens', (id) => {
    const s = getSkill(id)!;
    expect([s.levels, s.version, s.lesson.sources]).toEqual([5, 2, ['maths-cycle3-2025']]);
    expect(s.sens?.length).toBeGreaterThan(0);
  });

  it.each(NOTIONS)('%s : 3 puis 4 propositions, réponse en gras à la fin', (id) => {
    for (const level of LEVELS)
      for (const q of questions(id, level)) {
        const a = q.answer;
        if (a.kind === 'choice') expect(a.options.length, q.prompt).toBe(level === 1 ? 3 : 4);
        if (a.kind === 'cloze') {
          const answers = a.blanks.map((b) => (b.mode === 'text' ? b.accepted[0]! : b.options[b.correct]!));
          expect(check(q, { kind: 'cloze', answers }).correct, q.prompt).toBe(true);
        }
        expect(q.steps.at(-1), q.prompt).toContain('**');
      }
  });

  it('probabilité entre 0 et 1', () => {
    each('m6-proba-0-1', 1, (q) => {
      const impossible = /obtenir 7|obtenir 0|bille verte/.test(q.prompt);
      const certain = /plus petit que 9|toutes rouges|« pile » ou « face »/.test(q.prompt);
      expect(chosen(q), q.prompt).toBe(impossible ? '0' : certain ? '1' : 'Plus que 0 et moins que 1');
    });
    each('m6-proba-0-1', 2, (q) => {
      if (q.answer.kind !== 'choice') throw new Error('QCM attendu');
      expect(q.answer.options.filter((o) => value(o) <= 1)).toEqual([chosen(q)]);
    });
    for (const level of [3, 4] as const)
      each('m6-proba-0-1', level, (q) => {
        if (q.answer.kind !== 'order') throw new Error('rangement attendu');
        const { items, correct } = q.answer;
        expect(items).toHaveLength(level === 3 ? 4 : 5);
        const sorted = correct.map((i) => value(items[i]!));
        expect(sorted).toEqual([...sorted].sort((a, b) => a - b));
        expect(new Set(sorted).size).toBe(sorted.length);
      });
    each('m6-proba-0-1', 5, (q, [total, a, b]) => {
      if (q.answer.kind !== 'match') throw new Error('association attendue');
      const { right, pairs } = q.answer;
      expect(a! + b!).toBe(total);
      expect(pairs.map((i) => value(right[i]!))).toEqual([0, a! / total!, b! / total!, 1]);
    });
  });

  it('calculer une probabilité', () => {
    each('m6-proba-calcul', 1, (q, [a, b]) => near(q, a! / (a! + b!)));
    each('m6-proba-calcul', 2, (q) => {
      const n = Number(/dé équilibré à (\d+)/.exec(q.prompt)![1]);
      const faces = Array.from({ length: n }, (_, i) => i + 1);
      const k = Number(/(?:que|le nombre) (\d+)\.$/.exec(q.prompt)?.[1]);
      const ok = faces.filter((f) => {
        if (q.prompt.includes('plus grand que')) return f > k;
        if (q.prompt.includes('plus petit que')) return f < k;
        if (q.prompt.includes('multiple de 3')) return f % 3 === 0;
        if (q.prompt.includes('multiple de 4')) return f % 4 === 0;
        if (q.prompt.includes('un seul chiffre')) return f < 10;
        return f === k;
      }).length;
      near(q, ok / n);
    });
    each('m6-proba-calcul', 3, (q, [a, b, c]) => near(q, a! / (a! + b! + c!)));
    each('m6-proba-calcul', 4, (q, [r, v, b]) =>
      near(q, ((r! + v!) / (r! + v! + b!)) * (q.prompt.includes('pourcentage') ? 100 : 1)),
    );
    each('m6-proba-calcul', 5, (q, [total, top, den]) => near(q, (total! * top!) / den!));
  });

  it('fréquences', () => {
    each('m6-frequences', 1, (q, [n, k]) => near(q, k! / n!));
    each('m6-frequences', 2, (q, [n, face, k]) => {
      near(q, q.prompt.includes('fréquence observée') ? k! / n! : 1 / 6);
      expect(face).toBeLessThanOrEqual(6);
    });
    each('m6-frequences', 3, (q, [n, k]) => near(q, k! / n!));
    each('m6-frequences', 4, (q) => {
      const face = Number(/fréquence du (\d)/.exec(q.prompt)![1]);
      const counts = rows(q)[1]!;
      const total = counts.reduce((s, x) => s + x, 0);
      expect(counts.every((c) => c >= 1)).toBe(true);
      near(q, (counts[face - 1]! * 100) / total);
    });
    each('m6-frequences', 5, (q, [s, n, wins]) => near(q, Math.abs(wins! / n! - 1 / s!)));
  });

  it('reconnaître la proportionnalité', () => {
    /** Tarifs « q → p € » proportionnels : prix à l’unité constant. */
    const proportional = (text: string) => {
      const list = [...text.matchAll(/(\d+) → (\d+(?:,\d+)?) €/g)].map((m) => value(m[2]!) / Number(m[1]));
      return list.every((u) => Math.abs(u - list[0]!) < 1e-9);
    };
    each('m6-propor-reconnaitre', 1, (q) =>
      expect(chosen(q)).toMatch(/cahiers|pommes|carré|vitesse|vélos|robinet|livres/),
    );
    for (const level of [2, 5] as const)
      each('m6-propor-reconnaitre', level, (q) => {
        if (q.answer.kind !== 'choice') throw new Error('QCM attendu');
        expect(q.answer.options.filter(proportional), q.prompt).toEqual([chosen(q)]);
      });
    each('m6-propor-reconnaitre', 3, (q) => {
      const [xs, ys] = rows(q);
      const yes = ys!.every((y, i) => Math.abs(y / xs![i]! - ys![0]! / xs![0]!) < 1e-9);
      if (q.answer.kind !== 'text') throw new Error('saisie attendue');
      expect(q.answer.accepted).toEqual([yes ? 'oui' : 'non']);
      expect(check(q, { kind: 'text', text: yes ? 'Oui' : 'Non' }).correct).toBe(true);
    });
    each('m6-propor-reconnaitre', 4, (q) => {
      const [xs, ys] = rows(q);
      const units = ys!.map((y, i) => Math.round((y / xs![i]!) * 1e6));
      const odd = units.filter((u) => units.filter((v) => v === u).length === 1);
      expect(odd).toHaveLength(1);
      near(q, xs![units.indexOf(odd[0]!)]!);
    });
  });

  it('linéarité et retour à l’unité', () => {
    for (const level of [1, 2] as const) each('m6-propor-linearite', level, (q, [a, p, b]) => near(q, (p! / a!) * b!));
    for (const level of [3, 4] as const)
      each('m6-propor-linearite', level, (q, [a, pa, b, pb, n]) => {
        expect(pa! / a!).toBeCloseTo(pb! / b!, 9);
        near(q, (pa! / a!) * n!);
      });
    each('m6-propor-linearite', 5, (q, [need, base, people]) => near(q, (need! / base!) * people!));
    each('m6-propor-unite', 1, (q, [a, p]) => near(q, p! / a!));
    for (const level of [2, 3, 4] as const) each('m6-propor-unite', level, (q, [a, p, b]) => near(q, (p! / a!) * b!));
    each('m6-propor-unite', 5, (q, [a, pa, b, pb, want]) => near(q, Math.min(pa! / a!, pb! / b!) * want!));
  });

  it('pas de seconde réponse juste, de réponse dans l’énoncé ni de point décimal', () => {
    for (const q of questions('m6-frequences', 2)) {
      if (q.answer.kind !== 'choice') throw new Error('QCM attendu');
      const good = value(chosen(q));
      expect(
        q.answer.options.filter((o) => Math.abs(value(o) - good) < 1e-9),
        q.prompt,
      ).toHaveLength(1);
    }
    for (const q of questions('m6-propor-linearite', 4)) {
      const [a, , b, , n] = nums(q.prompt);
      expect([1, a, b], q.prompt).not.toContain(n);
    }
    for (const q of questions('m6-propor-tableau', 5)) expect(q.steps.join(' ')).not.toMatch(/\d\.\d/);
  });

  it('tableaux', () => {
    for (const level of [1, 2, 3, 5] as const)
      each('m6-propor-tableau', level, (q, n) => {
        const [xs, ys] = rows(q);
        const unit = ys![0]! / xs![0]!;
        const hidden = xs![ys!.findIndex(Number.isNaN)];
        near(q, unit * (level === 5 ? n.at(-1)! * 60 : hidden!));
      });
    each('m6-propor-tableau', 4, (q) => {
      const [xs, ys] = rows(q);
      near(q, ys![1]! / (ys![0]! / xs![0]!));
    });
  });

  it('échelles', () => {
    each('m6-echelles', 1, (q, [, k, d]) => near(q, k! * d!));
    each('m6-echelles', 2, (q, [, k, real]) => near(q, real! / k!));
    each('m6-echelles', 3, (q, [, scale, cm]) => near(q, (cm! * scale!) / 100));
    each('m6-echelles', 4, (q, [, scale, cm]) => near(q, (cm! * scale!) / 100000));
    each('m6-echelles', 5, (q, [, scale, a, b]) => near(q, ((a! + b!) * scale!) / 100000));
  });

  it('séquences d’instructions', () => {
    for (const level of [1, 2] as const)
      each('m6-sequence', level, (q) => {
        const p = points(q);
        expect(p.get(chosen(q).slice(-1))).toEqual(sum(p.get('R')!, moves(q.prompt)));
      });
    each('m6-sequence', 3, (q) =>
      expect(q.answer).toEqual({
        kind: 'point',
        x: sum(points(q).get('R')!, moves(q.prompt))[0],
        y: sum(points(q).get('R')!, moves(q.prompt))[1],
      }),
    );
    each('m6-sequence', 4, (q) => {
      const [x, y] = sum(points(q).get('F')!, moves(q.prompt), -1);
      expect(q.answer).toEqual({ kind: 'point', x, y });
    });
    each('m6-sequence', 5, (q) => {
      const order = ['haut', 'droite', 'bas', 'gauche'];
      let cap = order.indexOf(/tourné vers (?:la|le) (\w+)/.exec(q.prompt)![1]!);
      let [x, y] = points(q).get('R')!;
      for (const part of q.prompt.split('Programme : ')[1]!.split('.')[0]!.split(', ')) {
        if (part.startsWith('tourner')) cap = (cap + (part.endsWith('droite') ? 1 : 3)) % 4;
        else {
          const k = nums(part)[0]!;
          x += DIRS[order[cap]!]![0] * k;
          y += DIRS[order[cap]!]![1] * k;
        }
      }
      expect(q.answer, q.prompt).toEqual({ kind: 'point', x, y });
    });
  });

  it('répétitions', () => {
    each('m6-repeter', 1, (q, [times, step]) => near(q, times! * step!));
    each('m6-repeter', 2, (q, [times, a, b]) => near(q, times! * (a! + b!)));
    for (const level of [3, 4] as const)
      each('m6-repeter', level, (q) => {
        if (q.figure?.kind !== 'blocks') throw new Error('blocs attendus');
        let score = 0;
        const play = (blocks: typeof q.figure.program) => {
          for (const b of blocks) {
            if (b.op === 'set') score = Number(b.expr);
            if (b.op === 'change') score += Number(b.by.replace('−', '-'));
            if (b.op === 'repeat') for (let i = 0; i < b.times; i++) play(b.body);
          }
        };
        play(q.figure.program);
        near(q, score);
      });
    each('m6-repeter', 5, (q, [done, goal, step]) => near(q, (goal! - done!) / step!));
  });

  it('écrire un chemin', () => {
    for (const level of [1, 2] as const)
      each('m6-instructions', level, (q) => {
        const p = points(q);
        const m = /(\d) vers la (\w+), puis (\d) vers le (\w+)/.exec(chosen(q))!;
        const end = sum(p.get('R')!, [
          [DIRS[m[2]!]![0] * Number(m[1]), 0],
          [0, DIRS[m[4]!]![1] * Number(m[3])],
        ]);
        expect(p.get('T')).toEqual(end);
      });
    const words = (q: Question) => {
      if (q.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
      return q.answer.blanks.map((b) => (b.mode === 'text' ? b.accepted[0]! : b.options[b.correct]!));
    };
    const leg = (w: string[], i: number) =>
      [DIRS[w[i + 1]!]![0] * Number(w[i]), DIRS[w[i + 3]!]![1] * Number(w[i + 2])] as const;
    each('m6-instructions', 3, (q) => expect(points(q).get('T')).toEqual(sum(points(q).get('R')!, [leg(words(q), 0)])));
    each('m6-instructions', 4, (q) => {
      const order = ['haut', 'droite', 'bas', 'gauche'];
      const cap = order.indexOf(/regarde vers (?:la|le) (\w+)/.exec(q.prompt)![1]!);
      const [a, turn, b] = words(q);
      const side = order[(cap + (turn === 'droite' ? 1 : 3)) % 4]!;
      const end = sum(points(q).get('R')!, [
        [DIRS[order[cap]!]![0] * Number(a), DIRS[order[cap]!]![1] * Number(a)],
        [DIRS[side]![0] * Number(b), DIRS[side]![1] * Number(b)],
      ]);
      expect(points(q).get('T'), q.prompt).toEqual(end);
    });
    each('m6-instructions', 5, (q) => {
      const p = points(q);
      expect(p.get('C')).toEqual(sum(p.get('R')!, [leg(words(q), 0)]));
      expect(p.get('T')).toEqual(sum(p.get('C')!, [leg(words(q), 4)]));
    });
  });
});
