import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { check } from '../../check.ts';
import { fmt, parseDecimal } from '../../rational.ts';
import type { Figure, Level, Question } from '../../types.ts';

/** Lot ma-6e-n06 : les réponses sont recalculées ici à partir de l’énoncé et de la figure, sans le générateur. */
const NOTIONS = [
  'm6-symetrique-point',
  'm6-axes-symetrie',
  'm6-proprietes-symetrie',
  'm6-solides',
  'm6-faces-aretes',
  'm6-lire-diagramme',
  'm6-filtrer-tableau',
];

const LEVELS = [1, 2, 3, 4, 5] as const;
const each = (id: string, level: Level, test: (q: Question, n: number[]) => void) => {
  for (let seed = 0; seed < 200; seed++) {
    const q = generate(id, level, seed);
    test(q, nums(q.prompt));
  }
};
const nums = (text: string): number[] =>
  (text.replace(/\^2/g, '').match(/\d+(?:,\d+)?/g) ?? []).map((t) => parseDecimal(t)!).map((x) => x.n / x.d);

function shown(q: Question): string {
  const a = q.answer;
  if (a.kind === 'choice') return a.options[a.correct]!;
  if (a.kind === 'number') return fmt(a.value);
  throw new Error(`réponse inattendue : ${q.skillId}`);
}
const expectValue = (q: Question, expected: number) =>
  expect(nums(shown(q))[0], `${q.prompt} ${JSON.stringify(q.figure)}`).toBe(expected);

const figure = <K extends Figure['kind']>(q: Question, kind: K) => {
  expect(q.figure?.kind, q.prompt).toBe(kind);
  return q.figure as Extract<Figure, { kind: K }>;
};

/** Symétrique d’un point par rapport à la droite tracée, calculé par projection. */
function mirror(f: Extract<Figure, { kind: 'grid' }>) {
  const { x1, y1, x2, y2 } = f.axis!;
  const a = f.points.find((p) => p.name === 'A')!;
  const [dx, dy] = [x2 - x1, y2 - y1];
  const t = ((a.x - x1) * dx + (a.y - y1) * dy) / (dx * dx + dy * dy);
  return { x: 2 * (x1 + t * dx) - a.x, y: 2 * (y1 + t * dy) - a.y };
}

/** Nombre d’axes d’une figure décrite par ses côtés et ses angles. */
function axesDe(text: string): number {
  const n = nums(text.slice(text.indexOf('un ')));
  if (text.includes('4 angles droits')) return text.includes('4 côtés de') ? 4 : 2;
  if (text.includes('sans angle droit')) return 2;
  const distinct = new Set(n).size;
  return distinct === 1 ? 3 : distinct === 2 ? 1 : 0;
}

/** Axes d’un carré ou d’un rectangle qui conservent l’ensemble des coins décorés. */
function axesDecor(carre: boolean, decor: string): number {
  const coins: Record<string, number[]> = {
    'au centre': [],
    'un seul coin': [0],
    'deux coins opposés': [0, 2],
    'quatre coins': [0, 1, 2, 3],
    'deux coins voisins': [0, 1],
  };
  // Coins 0 à 3 dans l’ordre du tour ; chaque axe est une permutation des coins.
  const medianes = [
    [1, 0, 3, 2],
    [3, 2, 1, 0],
  ];
  const diagonales = [
    [0, 3, 2, 1],
    [2, 1, 0, 3],
  ];
  const marked = coins[Object.keys(coins).find((k) => decor.includes(k))!]!;
  return [...medianes, ...(carre ? diagonales : [])].filter((axe) => marked.every((c) => marked.includes(axe[c]!)))
    .length;
}

const CRITERES: Record<string, (v: number, s: number) => boolean> = {
  'moins de': (v, s) => v < s,
  'plus de': (v, s) => v > s,
  'au moins': (v, s) => v >= s,
  'au plus': (v, s) => v <= s,
};

const row = (f: Extract<Figure, { kind: 'table' }>, i: number) => f.rows[i]!.slice(1).map(Number);

describe('lot ma-6e-n06', () => {
  it.each(NOTIONS)('%s : 5 niveaux, version 2, source du programme, sens', (id) => {
    const s = getSkill(id)!;
    expect([s.levels, s.version, s.lesson.sources]).toEqual([5, 2, ['maths-cycle3-2025']]);
    expect(s.sens?.length).toBeGreaterThan(0);
  });

  it.each(NOTIONS)('%s : 3 puis 4 propositions, deux pièges, réponses écrites acceptées', (id) => {
    for (const level of LEVELS) {
      each(id, level, (q) => {
        const a = q.answer;
        if (a.kind === 'choice') expect(a.options.length, q.prompt).toBe(level === 1 ? 3 : 4);
        if (a.kind === 'number') expect(check(q, { kind: 'number', text: fmt(a.value) }).correct).toBe(true);
        if (a.kind === 'text') {
          for (const text of a.accepted) expect(check(q, { kind: 'text', text }).correct).toBe(true);
        }
        if (a.kind !== 'match' && a.kind !== 'cloze') expect(q.traps.length, q.prompt).toBeGreaterThanOrEqual(2);
        expect(q.steps.at(-1), q.prompt).toContain('**');
      });
    }
  });

  it('symétrique d’un point', () => {
    for (const level of [1, 2] as const)
      each('m6-symetrique-point', level, (q) => {
        const f = figure(q, 'grid');
        const image = mirror(f);
        const hit = f.points.filter((p) => p.x === image.x && p.y === image.y);
        expect(hit).toHaveLength(1);
        expect(shown(q)).toBe(`Le point ${hit[0]!.name}`);
        expect(new Set(f.points.map((p) => `${p.x};${p.y}`)).size).toBe(f.points.length);
      });
    for (const level of [3, 4] as const)
      each('m6-symetrique-point', level, (q) => {
        const f = figure(q, 'grid');
        if (q.answer.kind !== 'point') throw new Error('point attendu');
        expect({ x: q.answer.x, y: q.answer.y }).toEqual(mirror(f));
        for (const v of [f.axis!.x1, f.axis!.y1, f.axis!.x2, f.axis!.y2]) expect(Math.abs(v)).toBeLessThanOrEqual(5);
      });
    each('m6-symetrique-point', 5, (q, [ah, ma]) => expectValue(q, 2 * ah! + 2 * ma!));
  });

  it('axes de symétrie', () => {
    const noms: Record<string, number> = {
      'un carré': 4,
      'un rectangle non carré': 2,
      'un losange non carré': 2,
      'un triangle équilatéral': 3,
      'un triangle isocèle non équilatéral': 1,
      'un triangle à trois côtés différents': 0,
    };
    for (const level of [1, 2] as const)
      each('m6-axes-symetrie', level, (q) => expectValue(q, noms[/^Voici (.+?)\./.exec(q.prompt)![1]!]!));
    each('m6-axes-symetrie', 3, (q) => expectValue(q, axesDe(q.prompt)));
    each('m6-axes-symetrie', 4, (q) => {
      if (q.answer.kind !== 'match') throw new Error('association attendue');
      const { left, right, pairs } = q.answer;
      left.forEach((text, i) => expect(nums(right[pairs[i]!]!)[0], text).toBe(axesDe(text)));
    });
    each('m6-axes-symetrie', 5, (q) => {
      const [, forme, decor] = /\((.+?)\) porte (.+?)\./.exec(q.prompt)!;
      expectValue(q, axesDecor(forme === 'carré', decor!));
    });
  });

  it('propriétés de la symétrie', () => {
    each('m6-proprietes-symetrie', 1, (q, [v]) => expectValue(q, v!));
    each('m6-proprietes-symetrie', 2, (q) =>
      expect(q.prompt).toBe(`Prends le symétrique d’${shown(q)}. Choisis ce que tu obtiens.`),
    );
    each('m6-proprietes-symetrie', 3, (q, n) => {
      if (q.prompt.includes('une aire')) {
        expectValue(q, n[0]!);
        return;
      }
      const second = /(?:l’angle|la longueur) (\S+?)\.$/.exec(q.prompt)![1]!;
      const premier = /^(?:Dans )?([A-Z]{2,3})/.exec(q.prompt)![1]!;
      const isSecond = q.prompt.includes('l’angle')
        ? second.startsWith(premier.charAt(1))
        : !second.startsWith(premier.charAt(0));
      expectValue(q, n[isSecond ? 1 : 0]!);
    });
    each('m6-proprietes-symetrie', 4, (q, [a, b, c]) =>
      expectValue(q, q.prompt.includes('périmètre') ? a! - b! - c! : 180 - a! - b!),
    );
    each('m6-proprietes-symetrie', 5, (q, [a, b]) =>
      expectValue(q, q.prompt.includes('Calcule le tour') ? 2 * (a! + b!) : 2 * a!),
    );
  });

  it('solides', () => {
    each('m6-solides', 2, (q) => {
      if (q.answer.kind !== 'choice') throw new Error('QCM attendu');
      // Un cube est aussi un pavé droit et un prisme droit : une seule proposition doit être juste.
      if (shown(q) === 'Un cube') expect(q.answer.options).not.toContain('Un pavé droit');
      if (['Un cube', 'Un pavé droit'].includes(shown(q))) expect(q.answer.options).not.toContain('Un prisme droit');
    });
    each('m6-solides', 3, (q) => {
      if (q.answer.kind !== 'text') throw new Error('saisie attendue');
      expect(q.prompt).toContain('le plus précis');
      for (const t of q.traps) expect(q.answer.accepted).not.toContain('text' in t ? t.text : '');
    });
  });

  it('faces, arêtes, sommets (relation d’Euler et valeurs)', () => {
    const compte = (text: string): Record<string, number> => {
      const n = /base a (\d)/.exec(text);
      const base = n ? Number(n[1]) : text.includes('triangulaire') ? 3 : 4;
      return text.includes('pyramide')
        ? { faces: base + 1, arêtes: 2 * base, sommets: base + 1 }
        : { faces: base + 2, arêtes: 3 * base, sommets: 2 * base };
    };
    for (const level of [1, 2, 3, 4] as const)
      each('m6-faces-aretes', level, (q) => {
        const c = compte(q.prompt);
        expect(c.sommets! - c.arêtes! + c.faces!).toBe(2);
        expectValue(q, c[/\*\*(.+?)\*\*/.exec(q.prompt)![1]!]!);
      });
    each('m6-faces-aretes', 5, (q, n) => {
      const long = Number(/mesure (\d+) cm/.exec(q.prompt)![1]);
      expectValue(q, compte(q.prompt).arêtes! * long * n[0]!);
    });
  });

  it('lecture de tableaux et de diagrammes', () => {
    each('m6-lire-diagramme', 1, (q) => {
      const f = figure(q, 'bars');
      const label = /« (.+) »/.exec(q.prompt)![1]!;
      expectValue(q, f.bars.find((b) => b.label === label)!.value);
    });
    each('m6-lire-diagramme', 2, (q) => {
      const f = figure(q, 'table');
      const [, classe, activite] = /de (6e .) inscrits à l’activité « (.+) »/.exec(q.prompt)!;
      expectValue(q, Number(f.rows.find((r) => r[0] === classe)![f.rows[0]!.indexOf(activite!)]));
    });
    each('m6-lire-diagramme', 3, (q, [h]) => expectValue(q, figure(q, 'chart').points.find((p) => p.x === h)!.y));
    each('m6-lire-diagramme', 4, (q, [total]) => {
      const [, moitie, quart] = /« (.+?) » occupe la moitié du disque, « (.+?) » le quart/.exec(q.prompt)!;
      const asked = /venant (.+)\.$/.exec(q.prompt)![1]!;
      expectValue(q, asked === moitie ? total! / 2 : total! / 4);
      expect(quart).toBeTruthy();
    });
    each('m6-lire-diagramme', 5, (q) => {
      const f = figure(q, 'table');
      const [a, c] = row(f, 1);
      const [b, d] = row(f, 2);
      expect(a! + b! - c! - d!).toBeGreaterThan(0);
      expectValue(q, a! + b! - c! - d!);
    });
  });

  it('filtrage', () => {
    const critere = (q: Question) => {
      const [, c, s] = /(moins de|plus de|au moins|au plus) (\d+)/.exec(q.prompt)!;
      return (v: number) => CRITERES[c!]!(v, Number(s));
    };
    for (const level of [1, 2] as const)
      each('m6-filtrer-tableau', level, (q) => {
        const f = figure(q, 'table');
        const ok = critere(q);
        const kept = f.rows[0]!.slice(1).filter((_, k) => ok(row(f, 1)[k]!));
        expect(kept).toEqual([shown(q)]);
      });
    each('m6-filtrer-tableau', 3, (q) => expectValue(q, row(figure(q, 'table'), 1).filter(critere(q)).length));
    each('m6-filtrer-tableau', 4, (q, [prix, duree]) => {
      const f = figure(q, 'table');
      expectValue(q, row(f, 1).filter((p, k) => p <= prix! && row(f, 2)[k]! >= duree!).length);
    });
    each('m6-filtrer-tableau', 5, (q, [eleves, duree]) => {
      const f = figure(q, 'table');
      const possibles = row(f, 1).filter((_, k) => row(f, 2)[k]! <= duree! && row(f, 3)[k]! >= eleves!);
      expect(possibles.length).toBeGreaterThan(1);
      expectValue(q, Math.min(...possibles));
    });
  });
});
