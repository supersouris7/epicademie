import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { check } from '../../check.ts';
import { add, div, fmt, mul, parseDecimal, r, sub, toNumber, type Rational } from '../../rational.ts';
import type { Level, Question } from '../../types.ts';

/** Lot ma-6e-n02 : les réponses sont recalculées ici à partir de l’énoncé, sans le générateur. */
const NOTIONS = [
  'm6-division-euclidienne',
  'm6-division-decimale',
  'm6-problemes-division',
  'm6-fraction-quotient',
  'm6-fractions-egales',
  'm6-comparer-fractions',
  'm6-addition-fractions',
  'm6-fraction-fois-entier',
  'm6-problemes-fractions',
];

const LEVELS = [1, 2, 3, 4, 5] as const;
const questions = (id: string, level: Level) => Array.from({ length: 300 }, (_, seed) => generate(id, level, seed));

/** Nombres de l’énoncé, dans l’ordre : une fraction {a/b} compte pour un seul nombre. */
const TOKEN = /\{(\d+)\/(\d+)\}|\d+(?:\s\d{3})*(?:,\d+)?/g;
const values = (text: string): Rational[] =>
  [...text.matchAll(TOKEN)].map((m) => (m[1] ? r(Number(m[1]), Number(m[2])) : parseDecimal(m[0])!));
const fractionsOf = (text: string) => [...text.matchAll(/\{(\d+)\/(\d+)\}/g)].map((m) => r(Number(m[1]), Number(m[2])));

/** Valeur d’une proposition ou d’un élément à ranger : « 2 + {1/4} », « {3/8} », « 12,5 ». */
const valueOf = (text: string) => values(text).reduce(add, r(0));

function expected(q: Question): Rational {
  const a = q.answer;
  if (a.kind === 'number' || a.kind === 'fraction') return a.value;
  if (a.kind === 'choice') return valueOf(a.options[a.correct]!);
  throw new Error(`réponse non numérique : ${q.prompt}`);
}

const each = (id: string, levels: readonly Level[], rule: (q: Question) => Rational) => {
  for (const level of levels) {
    for (const q of questions(id, level)) expect(expected(q), q.prompt).toEqual(rule(q));
  }
};
const quo = (a: Rational, b: Rational) => Math.floor(toNumber(div(a, b)));

describe('lot ma-6e-n02', () => {
  it.each(NOTIONS)('%s : 5 niveaux, source du programme, sens', (id) => {
    const s = getSkill(id)!;
    expect([s.levels, s.version, s.lesson.sources]).toEqual([
      5,
      id === 'm6-fraction-quotient' ? 3 : 2,
      ['maths-cycle3-2025'],
    ]);
    expect(s.sens?.length).toBeGreaterThan(0);
  });

  it.each(NOTIONS)('%s : réponse acceptée, propositions de valeurs distinctes, deux pièges', (id) => {
    let withTwoTraps = 0;
    for (const level of LEVELS) {
      for (const q of questions(id, level)) {
        const a = q.answer;
        if (a.kind === 'number') expect(check(q, { kind: 'number', text: fmt(a.value) }).correct).toBe(true);
        if (a.kind === 'choice') {
          const signs = a.options.includes('<');
          if (!signs && level <= 2) expect(a.options.length, q.prompt).toBe(level === 1 ? 3 : 4);
          // Hors égalités et signes : deux propositions n’ont jamais la même valeur.
          if (!signs && !a.options[0]!.includes('=')) {
            const seen = a.options.map((o) => toNumber(valueOf(o)));
            expect(new Set(seen).size, `${q.prompt} ${a.options.join(' | ')}`).toBe(seen.length);
          }
        }
        if (q.traps.length >= 2) withTwoTraps++;
      }
    }
    expect(withTwoTraps).toBeGreaterThan(300);
  });

  it('division euclidienne en contexte : accord de « entier »', () => {
    for (const q of questions('m6-division-euclidienne', 5)) expect(q.prompt).not.toContain('jours entières');
  });

  it('division euclidienne', () => {
    for (const q of questions('m6-division-euclidienne', 1)) {
      const [n, d] = values(q.prompt);
      expect(toNumber(expected(q))).toBe(quo(n!, d!));
    }
    for (const q of questions('m6-division-euclidienne', 2)) {
      const [n, d] = values(q.prompt);
      const a = q.answer;
      if (a.kind !== 'choice') throw new Error('QCM attendu');
      const q0 = quo(n!, d!);
      expect(a.options[a.correct]!.replace(/\s/g, '')).toBe(`${n!.n}=${d!.n}×${q0}+${n!.n - d!.n * q0}`);
    }
    for (const q of questions('m6-division-euclidienne', 3)) {
      const [n, d] = values(q.prompt);
      const q0 = quo(n!, d!);
      expect(toNumber(expected(q))).toBe(q.prompt.includes('reste') ? n!.n - d!.n * q0 : q0);
    }
    for (const q of questions('m6-division-euclidienne', 4)) {
      const [d, q0, rest = r(values(q.prompt)[0]!.n - 1)] = values(q.prompt);
      expect(expected(q)).toEqual(add(mul(d!, q0!), rest));
    }
    for (const q of questions('m6-division-euclidienne', 5)) {
      const n = values(q.prompt)[0]!.n;
      const size = /secondes|train/.test(q.prompt)
        ? 60
        : q.prompt.includes('heures.')
          ? 24
          : q.prompt.includes('œufs')
            ? 12
            : 7;
      const asksRest = q.prompt.includes('reste-t-il');
      expect(toNumber(expected(q)), q.prompt).toBe(asksRest ? n % size : Math.floor(n / size));
    }
  });

  it('division décimale', () => {
    each('m6-division-decimale', [1, 2, 3, 4], (q) => {
      const [n, d] = values(q.prompt);
      expect(d!.n).toBeLessThan(10);
      return div(n!, d!);
    });
    each('m6-division-decimale', [5], (q) => {
      const all = values(q.prompt);
      const friends = /^\d+ amis/.test(q.prompt);
      const [a, b, d] = friends ? [all[1]!, all[2]!, all[0]!] : [all[0]!, all[1]!, all[2]!];
      return div(add(a, b), d);
    });
  });

  it('problèmes de division', () => {
    each('m6-problemes-division', [1, 2], (q) => {
      const [n, size] = values(q.prompt);
      return r(quo(n!, size!));
    });
    each('m6-problemes-division', [3], (q) => {
      const [n, size] = values(q.prompt);
      return r(q.prompt.includes('minimum') ? Math.ceil(n!.n / size!.n) : quo(n!, size!));
    });
    each('m6-problemes-division', [4], (q) => {
      const [n, size] = values(q.prompt);
      return r(size!.n - (n!.n % size!.n));
    });
    each('m6-problemes-division', [5], (q) => {
      const [x, y, z] = values(q.prompt);
      return q.prompt.includes('cars') ? r(Math.ceil((x!.n + y!.n) / z!.n)) : mul(div(y!, x!), z!);
    });
  });

  it('fraction quotient', () => {
    each('m6-fraction-quotient', [1, 4], (q) => {
      const [b, a] = values(q.prompt);
      return div(a!, b!);
    });
    each('m6-fraction-quotient', [2], (q) => {
      const [a, b] = values(q.prompt);
      return div(a!, b!);
    });
    each('m6-fraction-quotient', [3], (q) => values(q.prompt)[0]!);
    each('m6-fraction-quotient', [5], (q) => {
      const [x, y] = values(q.prompt);
      return q.prompt.includes('amis') ? div(y!, x!) : div(x!, y!);
    });
  });

  it('égalités de fractions', () => {
    each('m6-fractions-egales', [1, 2], (q) => values(q.prompt)[0]!);
    for (const level of [3, 4] as const) {
      for (const q of questions('m6-fractions-egales', level)) {
        const [, n, d, top, bottom] = /\{(\d+)\/(\d+)\} = \{(\d+|…)\/(\d+|…)\}/.exec(q.prompt)!;
        const x = toNumber(expected(q));
        const [n2, d2] = [top === '…' ? x : Number(top), bottom === '…' ? x : Number(bottom)];
        expect(Number(n) * d2, q.prompt).toBe(Number(d) * n2);
      }
    }
    for (const q of questions('m6-fractions-egales', 5)) {
      const [first, second, taken] = values(q.prompt.slice(q.prompt.indexOf('.')));
      expect(div(taken!, first!), q.prompt).toEqual(div(expected(q), second!));
    }
  });

  it('comparer, encadrer, ranger', () => {
    for (const level of [1, 2] as const) {
      for (const q of questions('m6-comparer-fractions', level)) {
        const [x, y] = fractionsOf(q.prompt).map(toNumber);
        const a = q.answer;
        if (a.kind !== 'choice') throw new Error('QCM attendu');
        expect(a.options[a.correct], q.prompt).toBe(x! < y! ? '<' : x! > y! ? '>' : '=');
      }
    }
    each('m6-comparer-fractions', [3], (q) => r(Math.floor(toNumber(fractionsOf(q.prompt)[0]!))));
    for (const q of questions('m6-comparer-fractions', 4)) {
      const a = q.answer;
      if (a.kind !== 'order') throw new Error('ordre attendu');
      const sorted = a.correct.map((i) => toNumber(valueOf(a.items[i]!)));
      const down = q.prompt.includes('décroissant');
      expect(sorted, q.prompt).toEqual([...sorted].sort((x, y) => (down ? y - x : x - y)));
      expect(new Set(sorted).size).toBe(4);
    }
    for (const q of questions('m6-comparer-fractions', 5)) {
      const a = q.answer;
      if (a.kind !== 'order') throw new Error('ordre attendu');
      const sorted = a.correct.map((i) => {
        const m = new RegExp(String.raw`${a.items[i]} ((?:\d+ \+ )?\{\d+/\d+\})`).exec(q.prompt)!;
        return toNumber(valueOf(m[1]!));
      });
      const down = q.prompt.includes('de la plus grande');
      expect(sorted, q.prompt).toEqual([...sorted].sort((x, y) => (down ? y - x : x - y)));
    }
  });

  it('additions et soustractions', () => {
    each('m6-addition-fractions', [1, 2, 3, 4], (q) => {
      const [x, y] = values(q.prompt);
      return q.prompt.includes('−') ? sub(x!, y!) : add(x!, y!);
    });
    each('m6-addition-fractions', [5], (q) => {
      const [x, y, z] = fractionsOf(q.prompt);
      const res = sub(add(x!, y!), z!);
      expect(res.n).toBeGreaterThan(0);
      return res;
    });
  });

  it('fraction d’un nombre', () => {
    each('m6-fraction-fois-entier', [1, 2, 3, 4], (q) => {
      const [x, y] = values(q.prompt);
      return mul(x!, y!);
    });
    each('m6-fraction-fois-entier', [5], (q) => {
      const units: Record<string, number> = {
        minutes: 60,
        mètres: 1000,
        grammes: 1000,
        centimètres: 100,
        centilitres: 100,
        heures: 24,
      };
      const unit = /Combien (?:de |d’)(\S+)/.exec(q.prompt)![1]!;
      return mul(fractionsOf(q.prompt)[0]!, r(units[unit]!));
    });
  });

  it('problèmes de fractions', () => {
    each('m6-problemes-fractions', [1], (q) => {
      const [total, part] = values(q.prompt);
      return mul(total!, part!);
    });
    each('m6-problemes-fractions', [2, 3], (q) => {
      const [total, part] = values(q.prompt);
      return sub(total!, mul(total!, part!));
    });
    each('m6-problemes-fractions', [4], (q) => {
      const [x, y] = fractionsOf(q.prompt);
      return sub(r(1), add(x!, y!));
    });
    each('m6-problemes-fractions', [5], (q) => {
      const [total, x, y] = values(q.prompt);
      const rest = sub(total!, mul(total!, x!));
      return sub(rest, mul(rest, y!));
    });
  });
});
