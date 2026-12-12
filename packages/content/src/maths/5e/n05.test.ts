import { describe, expect, it } from 'vitest';
import { createRng } from '../../rng.ts';
import type { Level, QuestionDraft, Skill } from '../../types.ts';
import { espace } from './espace.ts';
import { hasBlock, hasLine5, isCubeNet, NETS, NOT_NETS, size, type Cells } from './patronsOutils.ts';
import { reperage } from './reperage.ts';
import { symetries } from './symetries.ts';

/* Lot ma-5e-n05 : chaque réponse est refaite à partir de l'énoncé et de la figure, sans le générateur. */

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const SKILLS: readonly Skill[] = [...reperage.skills, ...espace.skills, ...symetries.skills];
const skill = (id: string) => SKILLS.find((s) => s.id === `m5-${id}`)!;
const draws = (id: string, level: Level, n = 200): QuestionDraft[] =>
  Array.from({ length: n }, (_, seed) => skill(id).generate(createRng(seed + 1), level));

/** Nombre écrit à la française (« −3,5 », « 1 250 ») ; unité et espaces ignorés. */
const read = (text: string) =>
  Number(
    text
      .replace(/−/g, '-')
      .replace(/[^\d,.-]/g, '')
      .replace(',', '.'),
  );
const numberOf = (q: QuestionDraft) => {
  if (q.answer.kind !== 'number') throw new Error(`Nombre attendu : ${q.prompt}`);
  return q.answer.value.n / q.answer.value.d;
};
const optionOf = (q: QuestionDraft) => {
  if (q.answer.kind !== 'choice') throw new Error(`Choix attendu : ${q.prompt}`);
  return q.answer.options[q.answer.correct]!;
};
const pointOf = (q: QuestionDraft) => {
  if (q.answer.kind !== 'point') throw new Error(`Point attendu : ${q.prompt}`);
  return q.answer;
};
const grid = (q: QuestionDraft) => {
  if (q.figure?.kind !== 'grid') throw new Error('Quadrillage attendu');
  return q.figure;
};
const line = (q: QuestionDraft) => {
  if (q.figure?.kind !== 'numberLine') throw new Error('Droite attendue');
  return q.figure;
};
const cells = (q: QuestionDraft): Cells => {
  if (q.figure?.kind !== 'pattern') throw new Error('Motif attendu');
  return q.figure.steps[0]!;
};
const round1 = (x: number) => Math.round(x * 10) / 10;
const at = (q: QuestionDraft, name: string) => grid(q).points.find((p) => p.name === name)!;
const pair = (text: string) => {
  const m = /\((\S+) ; (\S+)\)/.exec(text)!;
  return { x: read(m[1]!), y: read(m[2]!) };
};

describe('lot n05 : forme commune', () => {
  it('9 notions à 5 niveaux, sources, sens ; 3 ou 4 étapes dont la dernière en gras', () => {
    expect(SKILLS.map((s) => s.id)).toEqual([
      'm5-droite-decimaux',
      'm5-coordonnees',
      'm5-volumes',
      'm5-conversions-volume',
      'm5-disque',
      'm5-patron-cube',
      'm5-symetrie-axiale',
      'm5-symetrie-centrale',
      'm5-symetrie-proprietes',
    ]);
    for (const s of SKILLS) {
      expect(s.levels, s.id).toBe(5);
      expect(s.version, s.id).toBe(2);
      expect(s.lesson.sources, s.id).toContain('maths-cycle4-2026');
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      for (const level of LEVELS) {
        for (const q of draws(s.id.slice(3), level, 60)) {
          expect(q.steps.length, `${s.id} ${level}`).toBeGreaterThanOrEqual(3);
          expect(q.steps.length, `${s.id} ${level}`).toBeLessThanOrEqual(4);
          expect(q.steps.at(-1), `${s.id} ${level}`).toContain('**');
        }
      }
    }
  });
});

describe('repérage', () => {
  it('abscisse : la réponse est celle du point tracé (niveaux 1 à 4)', () => {
    for (const level of LEVELS.slice(0, 4)) {
      for (const q of draws('droite-decimaux', level)) {
        const f = line(q);
        const a = f.points[0]!.at;
        expect(a % 1, q.prompt).not.toBe(0);
        expect(f.max - f.min).toBe(level === 3 ? 2 : 1);
        if (level <= 2) {
          expect(read(optionOf(q)), q.prompt).toBeCloseTo(a, 9);
          const values = q.answer.kind === 'choice' ? q.answer.options.map(read) : [];
          expect(new Set(values).size).toBe(values.length);
        } else expect(numberOf(q), q.prompt).toBeCloseTo(a, 9);
        if (level === 1) expect(f.subdivisions).toBe(10);
        if (level === 4) expect(f.subdivisions).toBe(20);
      }
    }
  });

  it('abscisse, niveau 5 : la distance est l’écart des deux abscisses, B après A', () => {
    for (const q of draws('droite-decimaux', 5)) {
      const [a, b] = line(q).points;
      expect(b!.at).toBeGreaterThan(a!.at);
      expect(numberOf(q), q.prompt).toBeCloseTo(b!.at - a!.at, 9);
      expect(q.answer.kind === 'number' && q.answer.unit).toMatch(/^(m|L|km)$/);
    }
  });

  it('coordonnées : lecture, placement et sommet manquant d’un rectangle', () => {
    for (const level of [1, 2] as const) {
      for (const q of draws('coordonnees', level)) {
        const a = at(q, 'A');
        expect(optionOf(q), q.prompt).toBe(
          `(${a.x < 0 ? '−' : ''}${Math.abs(a.x)} ; ${a.y < 0 ? '−' : ''}${Math.abs(a.y)})`,
        );
        if (level === 1) expect(a.x > 0 && a.y > 0 && a.x !== a.y).toBe(true);
      }
    }
    for (const q of draws('coordonnees', 3)) expect(pointOf(q), q.prompt).toMatchObject(pair(q.prompt));
    for (const q of draws('coordonnees', 4)) {
      const m = /d’abscisse (\S+) et d’ordonnée (\S+)\./.exec(q.prompt)!;
      expect(pointOf(q), q.prompt).toEqual({ kind: 'point', x: read(m[1]!), y: read(m[2]!) });
    }
    for (const q of draws('coordonnees', 5)) {
      const names = grid(q).points.map((p) => p.name);
      expect(names).toHaveLength(3);
      const p = pointOf(q);
      const all = [...grid(q).points.map((v) => [v.x, v.y]), [p.x, p.y]];
      expect(new Set(all.map((v) => v[0])).size).toBe(2);
      expect(new Set(all.map((v) => v[1])).size).toBe(2);
      expect(new Set(all.map((v) => v.join())).size).toBe(4);
      const hidden = /sommet (\w)\./.exec(q.prompt)![1]!;
      expect(names).not.toContain(hidden);
      // Les sommets A, B, C, D se suivent : le sommet cherché est voisin de deux sommets montrés.
      const order = ['A', 'B', 'C', 'D'];
      const pos = Object.fromEntries(all.map((v, i) => [i < 3 ? names[i]! : hidden, v]));
      for (let i = 0; i < 4; i++) {
        const [u, v] = [pos[order[i]!]!, pos[order[(i + 1) % 4]!]!];
        expect(u[0] === v[0] || u[1] === v[1], q.prompt).toBe(true);
      }
    }
  });
});

describe('solides et volumes', () => {
  it('volumes : cube, pavé, prisme, contenance', () => {
    for (const q of draws('volumes', 1)) {
      const a = Number(/arête (\d+) cm/.exec(q.prompt)![1]);
      expect(read(optionOf(q).replace(' cm^3', '')), q.prompt).toBe(a ** 3);
    }
    for (const q of draws('volumes', 2)) {
      if (q.figure?.kind !== 'solid') throw new Error('Solide attendu');
      const [L, l, h] = q.figure.labels.map(read);
      expect(read(optionOf(q).replace(' cm^3', '')), q.prompt).toBe(L! * l! * h!);
    }
    for (const q of draws('volumes', 3)) {
      const cube = /cube d’arête (\d+) cm/.exec(q.prompt);
      if (cube) expect(numberOf(q)).toBe(Number(cube[1]) ** 3);
      else {
        const m = /de (\d+) cm de long, (\d+) cm de large et (\d+) cm de haut/.exec(q.prompt)!;
        expect(numberOf(q)).toBe(Number(m[1]) * Number(m[2]) * Number(m[3]));
      }
    }
    for (const q of draws('volumes', 4)) {
      const h = Number(/hauteur du prisme est (\d+) cm/.exec(q.prompt)![1]);
      const m = /(?:angle droit mesurent|base) (\d+) cm et (?:de hauteur )?(\d+) cm/.exec(q.prompt)!;
      expect(numberOf(q), q.prompt).toBe((Number(m[1]) * Number(m[2]) * h) / 2);
    }
    for (const q of draws('volumes', 5)) {
      const m = /de (\d+) cm de long, (\d+) cm de large et (\d+) cm de haut/.exec(q.prompt)!;
      expect(numberOf(q), q.prompt).toBeCloseTo((Number(m[1]) * Number(m[2]) * Number(m[3])) / 1000, 9);
    }
  });

  const CM3: Record<string, number> = { 'm^3': 1e6, 'dm^3': 1e3, 'cm^3': 1, L: 1e3, cL: 10, mL: 1 };
  it('unités : tableau de conversion refait, puis problèmes de contenants', () => {
    for (const level of [1, 2, 3, 4] as const) {
      for (const q of draws('conversions-volume', level)) {
        const m = /Complète : (\S+) (\S+) = … (\S+)/.exec(q.prompt)!;
        const expected = (read(m[1]!) * CM3[m[2]!]!) / CM3[m[3]!]!;
        if (level <= 2) expect(read(optionOf(q)), q.prompt).toBeCloseTo(expected, 9);
        else expect(numberOf(q), q.prompt).toBeCloseTo(expected, 9);
        if (level === 4) expect(q.prompt).toContain('m^3');
        if (level <= 2) expect(m[2] === 'm^3' || m[3] === 'm^3').toBe(false);
      }
    }
    for (const q of draws('conversions-volume', 5)) {
      const cuve = /contient (\S+) m\^3 .* seaux de (\d+) L/.exec(q.prompt);
      const bouteille = /contient (\S+) L de jus\. .* verres de (\d+) cL/.exec(q.prompt);
      const flacon = /flacon .* contient (\S+) L\. Chaque dose mesure (\d+) mL/.exec(q.prompt);
      const [m, factor] = cuve ? [cuve, 1000] : bouteille ? [bouteille, 100] : [flacon!, 1000];
      expect(numberOf(q), q.prompt).toBeCloseTo((read(m[1]!) * factor) / Number(m[2]), 9);
      expect(Number.isInteger(numberOf(q))).toBe(true);
    }
  });

  it('disque et cylindre : arrondis au dixième, touche π ou 3,14', () => {
    const accepted = (q: QuestionDraft) =>
      q.answer.kind === 'number' ? (q.answer.accept ?? []).map((a) => a.n / a.d) : [];
    for (const q of draws('disque', 1)) {
      const r = Number(/rayon (\d+) cm/.exec(q.prompt)![1]);
      expect(numberOf(q)).toBeCloseTo(round1(Math.PI * r * r), 9);
      expect(accepted(q)).toContainEqual(expect.closeTo(round1(3.14 * r * r), 9));
    }
    for (const q of draws('disque', 2)) {
      const r = Number(/diamètre (\d+) cm/.exec(q.prompt)![1]) / 2;
      expect(numberOf(q)).toBeCloseTo(round1(Math.PI * r * r), 9);
    }
    for (const level of [3, 4] as const) {
      for (const q of draws('disque', level)) {
        const m = /de (rayon|diamètre) (\d+) cm et de hauteur (\d+) cm/.exec(q.prompt)!;
        const r = Number(m[2]) / (m[1] === 'rayon' ? 1 : 2);
        expect(m[1]).toBe(level === 3 ? 'rayon' : 'diamètre');
        expect(numberOf(q), q.prompt).toBeCloseTo(round1(Math.PI * r * r * Number(m[3])), 9);
        expect(accepted(q)).toContainEqual(expect.closeTo(round1(3.14 * r * r * Number(m[3])), 9));
      }
    }
    for (const q of draws('disque', 5)) {
      const side = Number(/de (\d+) cm de côté/.exec(q.prompt)![1]);
      const r = side / 2;
      expect(numberOf(q), q.prompt).toBeCloseTo(round1(side * side - Math.PI * r * r), 9);
      expect(accepted(q)).toContainEqual(expect.closeTo(round1(side * side - 3.14 * r * r), 9));
    }
  });

  it('patrons : exactement 11 des 35 hexaminos se plient en cube', () => {
    const all = [...NETS, ...NOT_NETS];
    const canon = (c: Cells) => {
      const forms = [
        (x: number, y: number) => [x, y],
        (x: number, y: number) => [-y, x],
        (x: number, y: number) => [-x, -y],
        (x: number, y: number) => [y, -x],
      ];
      const keys = [false, true].flatMap((mirror) =>
        forms.map((f) => {
          const moved = c.map(([x, y]) => f(mirror ? -x : x, y)) as [number, number][];
          const mx = Math.min(...moved.map((p) => p[0]));
          const my = Math.min(...moved.map((p) => p[1]));
          return JSON.stringify(moved.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0]! - b[0]! || a[1]! - b[1]!));
        }),
      );
      return keys.sort()[0];
    };
    expect(new Set(all.map(canon)).size).toBe(35);
    expect(NETS.every(isCubeNet)).toBe(true);
    expect(NOT_NETS.some(isCubeNet)).toBe(false);
    expect(NETS).toHaveLength(11);
    expect(NOT_NETS).toHaveLength(24);
  });

  it('patrons : réponses refaites à partir du dessin', () => {
    const verdict = (c: Cells) =>
      c.length < 6
        ? 'moins'
        : c.length > 6
          ? 'plus'
          : isCubeNet(c)
            ? 'patron'
            : hasBlock(c)
              ? 'bloc'
              : hasLine5(c)
                ? 'ligne'
                : 'autre';
    const expectedText = {
      patron: 'Oui',
      bloc: 'bloc de 4 carrés',
      ligne: '5 carrés (ou plus) sont alignés',
      autre: 'ni bloc 2 × 2 ni 5 alignés',
      moins: 'il manque des carrés',
      plus: 'il y a trop de carrés',
    } as const;
    for (const level of [1, 2] as const) {
      for (const q of draws('patron-cube', level)) {
        expect(optionOf(q), q.prompt).toContain(expectedText[verdict(cells(q))]);
        if (level === 2) expect(cells(q)).toHaveLength(6);
      }
    }
    for (const q of draws('patron-cube', 3)) {
      if (q.answer.kind !== 'cloze') throw new Error('Texte à trous attendu');
      const c = cells(q);
      expect(q.answer.blanks[0]).toEqual({ mode: 'text', accepted: [String(c.length)] });
      const second = q.answer.blanks[1]!;
      expect(second.mode === 'list' && second.correct).toBe(verdict(c) === 'patron' ? 0 : 1);
    }
    for (const q of draws('patron-cube', 4)) {
      const m = /mesure (\d+) cm de large et (\d+) cm de haut/.exec(q.prompt)!;
      const { cols, rows } = size(cells(q));
      expect(isCubeNet(cells(q))).toBe(true);
      expect(Number(m[1]) / cols).toBe(numberOf(q));
      expect(Number(m[2]) / rows).toBe(numberOf(q));
    }
    for (const q of draws('patron-cube', 5)) {
      const a = Number(/arête du cube mesure (\d+) cm/.exec(q.prompt)![1]);
      expect(isCubeNet(cells(q))).toBe(true);
      expect(numberOf(q)).toBe(6 * a * a);
    }
  });
});

describe('symétries', () => {
  const imageByAxis = (q: QuestionDraft, p: { x: number; y: number }) => {
    const axis = grid(q).axis!;
    if (axis.x1 === axis.x2) return { x: 2 * axis.x1 - p.x, y: p.y };
    if (axis.y1 === axis.y2) return { x: p.x, y: 2 * axis.y1 - p.y };
    return { x: p.y, y: p.x };
  };
  const namedPoint = (q: QuestionDraft) => {
    if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
    const name = q.answer.options[q.answer.correct]!;
    return grid(q).points.find((p) => p.name === name)!;
  };

  it('axe : image au bon endroit, jamais sur l’axe, axe vertical, horizontal puis diagonal', () => {
    for (const level of LEVELS) {
      for (const q of draws('symetrie-axiale', level)) {
        const axis = grid(q).axis!;
        const kind = axis.x1 === axis.x2 ? 'v' : axis.y1 === axis.y2 ? 'h' : 'd';
        if (level === 1) expect(kind).toBe('v');
        if (level === 4) expect(kind).toBe('d');
        if (level <= 2) {
          const a = at(q, 'A');
          const right = namedPoint(q);
          expect(right).toMatchObject(imageByAxis(q, a));
          // Les autres propositions ne sont pas des images de A.
          for (const p of grid(q).points.filter((v) => v.name !== 'A' && v !== right))
            expect(p).not.toMatchObject(imageByAxis(q, a));
          expect(grid(q).points).toHaveLength(level === 1 ? 4 : 5);
        } else if (level <= 4) expect(pointOf(q)).toMatchObject(imageByAxis(q, at(q, 'A')));
        else {
          const a = pair(q.prompt);
          expect(pointOf(q)).toMatchObject(imageByAxis(q, a));
          expect(grid(q).axes).toBe(true);
        }
      }
    }
  });

  it('demi-tour : O est le milieu de [AA′]', () => {
    for (const level of LEVELS) {
      for (const q of draws('symetrie-centrale', level)) {
        const [a, o] =
          level === 5 ? [pair(q.prompt), pair(q.prompt.slice(q.prompt.indexOf('O a pour')))] : [at(q, 'A'), at(q, 'O')];
        const image = level <= 2 ? namedPoint(q) : pointOf(q);
        expect(image.x, q.prompt).toBe(2 * o.x - a.x);
        expect(image.y, q.prompt).toBe(2 * o.y - a.y);
        if (level <= 2) expect(grid(q).points).toHaveLength(level === 1 ? 5 : 6);
      }
    }
  });

  it('propriétés : conservation et milieu', () => {
    for (const q of draws('symetrie-proprietes', 1)) {
      const l = read(/mesure (\S+) cm/.exec(q.prompt)![1]!);
      expect(read(optionOf(q)), q.prompt).toBeCloseTo(l, 9);
    }
    const TRUE = [
      'conserve les longueurs',
      'conserve les mesures des angles',
      'conserve les aires',
      'est le milieu du segment',
      'à la même distance du centre',
      'est une droite parallèle',
    ];
    for (const q of draws('symetrie-proprietes', 2)) {
      if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
      const good = q.answer.options.filter((o) => TRUE.some((t) => o.includes(t)));
      expect(good, q.prompt).toEqual([optionOf(q)]);
      expect(new Set(q.answer.options).size).toBe(4);
    }
    for (const q of draws('symetrie-proprietes', 3)) {
      const first = read(/(?:mesure|aire|OA =) (\S+)/.exec(q.prompt)![1]!);
      expect(numberOf(q), q.prompt).toBeCloseTo(first, 9);
    }
    for (const q of draws('symetrie-proprietes', 4)) {
      const m = /(MM′|OM) = (\S+) cm/.exec(q.prompt)!;
      expect(numberOf(q), q.prompt).toBeCloseTo(m[1] === 'MM′' ? read(m[2]!) / 2 : read(m[2]!) * 2, 9);
    }
    for (const q of draws('symetrie-proprietes', 5)) {
      const rect = /rectangulaire de (\d+) m sur (\d+) m/.exec(q.prompt);
      if (rect) expect(numberOf(q), q.prompt).toBe(4 * (Number(rect[1]) + Number(rect[2])));
      else {
        const t = /base (\d+) cm et pour hauteur (\d+) cm/.exec(q.prompt)!;
        expect(numberOf(q), q.prompt).toBe(Number(t[1]) * Number(t[2]));
      }
    }
  });

  it('chaque niveau d’une notion produit au moins 6 questions différentes', () => {
    for (const s of SKILLS) {
      for (const level of LEVELS) {
        const prompts = new Set(
          draws(s.id.slice(3), level, 60).map((q) => JSON.stringify([q.prompt, q.figure, q.answer])),
        );
        expect(prompts.size, `${s.id} niveau ${level}`).toBeGreaterThanOrEqual(6);
      }
    }
  });
});
