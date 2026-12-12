import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { createRng } from '../../rng.ts';
import type { Level, QuestionDraft } from '../../types.ts';
import { litteral } from './litteral.ts';
import { puissances } from './puissances.ts';

/* Les réponses sont refaites à partir de l'énoncé, sans le générateur. */

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const SKILLS = [...puissances.skills, ...litteral.skills];
const draws = (id: string, level: Level) => {
  const skill = SKILLS.find((s) => s.id === `m5-${id}`)!;
  return Array.from({ length: 200 }, (_, seed) => skill.generate(createRng(seed + 1), level));
};

/** Valeur d'un calcul écrit comme dans les énoncés : « 3x^2 − 4(x + 1) », virgule décimale. */
function evaluate(text: string, vars: Readonly<Record<string, number>> = {}): number {
  const js = text
    .replace(/,/g, '.')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/\^(\d)/g, '**$1')
    .replace(/(\d)\s*(?=[a-z(])/g, '$1*')
    .replace(/[a-z]/g, (letter) => {
      if (!(letter in vars)) throw new Error(`Lettre sans valeur dans « ${text} »`);
      return `(${vars[letter]})`;
    });
  return compute(js.replace(/\s/g, ''));
}

/** Petit analyseur : sommes, produits, puissances et parenthèses. */
function compute(source: string): number {
  const tokens = source.match(/\*\*|\d+(?:\.\d+)?|[-+*/()]/g) ?? [];
  if (tokens.join('') !== source) throw new Error(`Calcul illisible : ${source}`);
  let at = 0;
  const eat = (token: string) => tokens[at] === token && ++at > 0;
  const atom = (): number => {
    if (eat('-')) return -atom();
    if (!eat('(')) return Number(tokens[at++]);
    const inner = sum();
    eat(')');
    return inner;
  };
  const power = (): number => {
    const base = atom();
    return eat('**') ? base ** atom() : base;
  };
  const product = (): number => {
    let v = power();
    for (;;) {
      if (eat('*')) v *= power();
      else if (eat('/')) v /= power();
      else return v;
    }
  };
  function sum(): number {
    let v = product();
    for (;;) {
      if (eat('+')) v += product();
      else if (eat('-')) v -= product();
      else return v;
    }
  }
  return sum();
}

const numbers = (text: string) => (text.match(/\d+(?:,\d+)?/g) ?? []).map((n) => Number(n.replace(',', '.')));
const value = (q: QuestionDraft) => {
  if (q.answer.kind === 'number') return q.answer.value.n / q.answer.value.d;
  if (q.answer.kind === 'choice') return evaluate(q.answer.options[q.answer.correct]!);
  throw new Error(`Réponse inattendue : ${q.prompt}`);
};
const filled = (q: QuestionDraft) => {
  if (q.answer.kind !== 'cloze') throw new Error(`Texte à trous attendu : ${q.prompt}`);
  return q.answer.blanks.map((b) => (b.mode === 'list' ? b.options[b.correct]! : b.accepted[0]!));
};
const num = (text: string) => Number(text.replace(',', '.'));
const pairs = (q: QuestionDraft) => {
  if (q.answer.kind !== 'match') throw new Error('Association attendue');
  const { left, right, pairs: p } = q.answer;
  return left.map((l, i) => [l, right[p[i]!]!] as const);
};
const close = (q: QuestionDraft, expected: number) => expect(value(q), q.prompt).toBeCloseTo(expected, 8);
const between = (text: string, before: string, after: RegExp) => text.slice(before.length).replace(after, '');

describe('lot ma-5e-n04 : forme commune', () => {
  it('11 notions à 5 niveaux, sources, sens, 3 ou 4 étapes, réponse juste acceptée', () => {
    const lot = SKILLS.slice(0, 11);
    expect(lot).toHaveLength(11);
    for (const s of lot) {
      expect(s.levels).toBe(5);
      expect(s.version).toBe(2);
      expect(s.lesson.sources).toContain('maths-cycle4-2026');
      expect(s.sens?.every((x) => x.text.length <= 120)).toBe(true);
      for (const level of LEVELS) {
        for (const q of draws(s.id.slice(3), level)) {
          expect(q.steps.length, s.id).toBeGreaterThanOrEqual(3);
          expect(q.steps.length, s.id).toBeLessThanOrEqual(4);
          expect(q.steps.at(-1), s.id).toContain('**');
        }
      }
    }
  });

  it('les décimales se saisissent avec une virgule ou un point', () => {
    const q = draws('reduire', 4)[0]!;
    const full = { ...q, skillId: 'm5-reduire', level: 4 as const, seed: 1, traps: [], targetSeconds: 60 };
    const answers = filled(q).map((t) => t.replace(',', '.'));
    expect(check(full, { kind: 'cloze', answers }).correct).toBe(true);
  });
});

describe('lot ma-5e-n04 : puissances', () => {
  it('notation', () => {
    for (const q of draws('puissances-notation', 1))
      close(q, evaluate(between(q.prompt, 'Choisis l’écriture avec un exposant de ', /\.$/)));
    for (const q of draws('puissances-notation', 2))
      close(q, evaluate(between(q.prompt, 'Choisis le calcul égal à ', /\.$/)));
    for (const q of draws('puissances-notation', 3)) close(q, evaluate(between(q.prompt, 'Calcule ', /\.$/)));
    for (const q of draws('puissances-notation', 4)) {
      const [, n, e] = /(\d+) = …\^(\d)/.exec(q.prompt)!;
      expect(value(q) ** Number(e)).toBe(Number(n));
    }
    for (const q of draws('puissances-notation', 5)) {
      const [a] = numbers(q.prompt) as [number];
      close(q, a ** (/étages|de haut/.test(q.prompt) ? 3 : 2));
    }
  });

  it('notation : une seule proposition a la bonne valeur', () => {
    for (const q of draws('puissances-notation', 2)) {
      if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
      const values = q.answer.options.map((o) => evaluate(o));
      const expected = values[q.answer.correct];
      expect(
        values.filter((v) => v === expected),
        q.prompt,
      ).toHaveLength(1);
    }
  });

  it('carrés', () => {
    for (const q of draws('carres', 1)) close(q, numbers(q.prompt.split('^')[0]!)[0]! ** 2);
    for (const q of draws('carres', 2)) for (const [l, v] of pairs(q)) expect(evaluate(l)).toBe(Number(v));
    for (const q of draws('carres', 3)) close(q, evaluate(between(q.prompt, 'Calcule ', /\.$/)));
    for (const q of draws('carres', 4)) expect(value(q) ** 2).toBe(numbers(q.prompt)[0]);
    for (const q of draws('carres', 5)) close(q, 4 * Math.sqrt(numbers(q.prompt)[0]!));
  });

  it('calculs avec des puissances', () => {
    for (const level of [1, 2] as const)
      for (const q of draws('puissances-expressions', level))
        close(q, evaluate(between(q.prompt, 'Choisis la valeur de ', /\.$/)));
    for (const level of [3, 4] as const)
      for (const q of draws('puissances-expressions', level)) close(q, evaluate(between(q.prompt, 'Calcule ', /\.$/)));
    for (const q of draws('puissances-expressions', 5)) {
      const [, k, letter, e] = /(\d+)([acn])\^(\d)/.exec(q.prompt)!;
      const x = Number(new RegExp(`${letter} = (\\d+)`).exec(q.prompt)![1]);
      close(q, Number(k) * x ** Number(e));
    }
  });
});

describe('lot ma-5e-n04 : motifs et formules', () => {
  /** Nombre de carreaux à l'étape n, d'après la figure seule (croissance régulière vérifiée). */
  const count = (q: QuestionDraft, n: number) => {
    if (q.figure?.kind !== 'pattern') throw new Error('Motif attendu');
    const [a, b, c] = q.figure.steps.map((s) => new Set(s.map(String)).size) as [number, number, number];
    expect(c - b).toBe(b - a);
    return a + (n - 1) * (b - a);
  };

  it('suites de motifs', () => {
    for (const level of [1, 2, 3] as const)
      for (const q of draws('motifs', level)) close(q, count(q, numbers(q.prompt).at(-1)!));
    for (const q of draws('motifs', 4)) {
      const [growth, base] = filled(q).map(num) as [number, number];
      for (const n of [1, 2, 3, 10]) expect(growth * n + base).toBe(count(q, n));
    }
    for (const q of draws('motifs', 5)) expect(count(q, value(q))).toBe(numbers(q.prompt)[0]);
  });

  it('produire une formule', () => {
    for (const q of draws('formules', 3)) {
      const [k, f] = numbers(q.prompt) as [number, number];
      expect(filled(q).map(num)).toEqual([k, f]);
    }
    for (const q of draws('formules', 4)) {
      const [a, b] = filled(q).map(num) as [number, number];
      const [m, k] = numbers(q.prompt) as [number, number];
      const n = 7;
      const expected = q.prompt.includes('produit de')
        ? m * (n + k)
        : q.prompt.includes('son successeur')
          ? n + (n + 1)
          : q.prompt.includes('de n, de n')
            ? n + n + m
            : q.prompt.includes('périmètre')
              ? 2 * (n + m)
              : m * n + (k + 1);
      expect(a * n + b, q.prompt).toBe(expected);
    }
    for (const q of draws('formules', 5)) {
      for (const [offer, formula] of pairs(q)) {
        const [k, f] = numbers(offer) as [number, number];
        const n = 3;
        const expected = offer.includes('en une fois')
          ? k * n + f
          : offer.includes(' par ')
            ? n * (k + f)
            : offer.includes('sur le total')
              ? k * n - f
              : n * (k - f);
        expect(evaluate(formula, { n }), offer).toBe(expected);
      }
    }
  });
});

describe('lot ma-5e-n04 : expressions et égalités', () => {
  it('substitution', () => {
    for (const level of LEVELS.slice(0, 4)) {
      for (const q of draws('substitution', level)) {
        const [, e, x] = /(?:de|Calcule) (.+) quand x = ([\d,]+)\./.exec(q.prompt)!;
        close(q, evaluate(e!, { x: num(x!) }));
      }
    }
    for (const q of draws('substitution', 5)) {
      const [p, n, f] = numbers(q.prompt.split('si ')[1]!) as [number, number, number];
      close(q, p * n + f);
    }
  });

  const holds = (equality: string, x: number) => {
    const [l, r] = equality.split(' = ') as [string, string];
    return evaluate(l, { x }) === evaluate(r, { x });
  };

  it('tester une égalité', () => {
    for (const q of draws('tester-egalite', 1)) {
      const [, e, x] = /égalité (.+) est-elle vraie quand x = (\d+)/.exec(q.prompt)!;
      if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
      expect(q.answer.options[q.answer.correct]).toBe(holds(e!, Number(x)) ? 'Vrai' : 'Faux');
    }
    for (const q of draws('tester-egalite', 2)) {
      if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
      const x = numbers(q.prompt)[0]!;
      expect(q.answer.options.map((o) => holds(o, x))).toEqual(q.answer.options.map((_, i) => i === correctOf(q)));
    }
    for (const q of draws('tester-egalite', 3)) {
      const [, l, r, x] = /égalité (.+) = (.+) quand x = (\d+)/.exec(q.prompt)!;
      const [a, b, truth] = filled(q);
      expect([Number(a), Number(b)]).toEqual([evaluate(l!, { x: Number(x) }), evaluate(r!, { x: Number(x) })]);
      expect(truth).toBe(a === b ? 'vraie' : 'fausse');
    }
    for (const q of draws('tester-egalite', 4)) {
      if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
      const e = between(q.prompt, 'Choisis la valeur de x qui rend vraie l’égalité ', /\.$/);
      expect(q.answer.options.map((o) => holds(e, Number(o)))).toEqual(
        q.answer.options.map((_, i) => i === correctOf(q)),
      );
    }
    for (const q of draws('tester-egalite', 5)) {
      const [, l, r, x] = /coûte (.+) € et la .+? (\d+x \+ \d+) €\. Calcule les deux prix avec x = (\d+)/.exec(
        q.prompt,
      )!;
      const [a, b, verdict] = filled(q);
      expect([Number(a), Number(b)]).toEqual([evaluate(l!, { x: Number(x) }), evaluate(r!, { x: Number(x) })]);
      expect(verdict).toBe(a === b ? 'le même' : 'différent');
    }
  });
  const correctOf = (q: QuestionDraft) => (q.answer.kind === 'choice' ? q.answer.correct : -1);

  /** Dernière opération d'une expression : un « + » hors parenthèses en fait une somme. */
  const isSum = (e: string) => {
    let depth = 0;
    for (const c of e) {
      if (c === '(') depth++;
      else if (c === ')') depth--;
      else if (c === '+' && depth === 0) return true;
    }
    return false;
  };

  it('somme ou produit', () => {
    for (const q of draws('nature-litterale', 1)) {
      if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
      const e = between(q.prompt, 'L’expression ', / est-elle.*$/);
      expect(q.answer.options[q.answer.correct]).toBe(isSum(e) ? 'Une somme' : 'Un produit');
    }
    for (const q of draws('nature-litterale', 2)) {
      if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
      const wanted = q.prompt.includes('somme');
      expect(q.answer.options.map((o) => isSum(o) === wanted)).toEqual(
        q.answer.options.map((_, i) => i === correctOf(q)),
      );
    }
    for (const q of draws('nature-litterale', 3)) {
      const sum = isSum(between(q.prompt, 'Complète à propos de l’expression ', /\.$/));
      expect(filled(q)).toEqual(sum ? ['+', 'une somme'] : ['×', 'un produit']);
    }
    for (const q of draws('nature-litterale', 4))
      for (const [e, text] of pairs(q)) expect(text.startsWith('la somme')).toBe(isSum(e));
    for (const q of draws('nature-litterale', 5)) {
      if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
      const [a, b] = numbers(q.prompt) as [number, number];
      const wanted = q.prompt.includes('somme');
      const right = q.answer.options.map((o) => isSum(o) === wanted && evaluate(o, { x: 13 }) === a * (13 + b));
      expect(right, q.prompt).toEqual(q.answer.options.map((_, i) => i === correctOf(q)));
    }
  });
});

describe('lot ma-5e-n04 : transformer et résoudre', () => {
  const same = (a: string, b: string) => {
    for (const x of [2, 7, 11]) expect(evaluate(a, { x }), `${a} / ${b}`).toBeCloseTo(evaluate(b, { x }), 8);
  };
  const sentence = (q: QuestionDraft) => {
    if (q.answer.kind !== 'cloze') throw new Error('Texte à trous attendu');
    const { parts } = q.answer;
    const answers = filled(q);
    return parts.map((p, i) => p + (answers[i] ?? '')).join('');
  };

  it('développer et factoriser', () => {
    for (const level of [1, 2] as const) {
      for (const q of draws('developper', level)) {
        if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
        const e = between(q.prompt, 'Choisis la forme développée de ', /\.$/);
        same(e, q.answer.options[q.answer.correct]!);
      }
    }
    for (const level of [3, 4] as const) {
      for (const q of draws('developper', level)) {
        const [l, r] = sentence(q).split(' = ') as [string, string];
        same(l, r);
      }
    }
    for (const q of draws('developper', 5)) {
      const [k, m, b] = numbers(q.prompt) as [number, number, number];
      expect(filled(q).map(Number)).toEqual([k * m, k * b]);
      expect(sentence(q)).toBe(`Total = ${k * m}x + ${k * b}`);
    }
  });

  it('réduire', () => {
    for (const level of [1, 2] as const) {
      for (const q of draws('reduire', level)) {
        if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
        same(between(q.prompt, 'Choisis la forme réduite de ', /\.$/), q.answer.options[q.answer.correct]!);
      }
    }
    for (const level of [3, 4] as const)
      for (const q of draws('reduire', level))
        same(between(q.prompt, 'Complète la forme réduite de ', /\.$/), sentence(q));
    for (const q of draws('reduire', 5)) {
      const [, long, wide] = /longueur de (\d+x \+ \d+) mètres et une largeur de (x \+ \d+)/.exec(q.prompt)!;
      same(`2(${long}) + 2(${wide})`, sentence(q).replace('Périmètre = ', ''));
    }
  });

  it('équations', () => {
    for (const level of [1, 2, 3, 4] as const) {
      for (const q of draws('equations', level)) {
        const e = /équation (.+)\.$/.exec(q.prompt)![1]!;
        const [l, r] = e.split(' = ') as [string, string];
        expect(evaluate(l, { x: value(q) }), e).toBeCloseTo(evaluate(r, { x: value(q) }), 8);
      }
    }
    for (const q of draws('equations', 5)) {
      const [a, c] = numbers(q.prompt) as [number, number];
      close(q, q.prompt.includes('en tout') ? c / a : c - a);
    }
  });
});
