import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { generate } from '../../catalog.ts';
import type { Level, Question } from '../../types.ts';
import { parallelogrammes } from './parallelogrammes.ts';
import { triangles } from './triangles.ts';

/* Lot ma-4e-n04 : chaque réponse est recalculée à partir de l'énoncé, sans le générateur. */

const SKILLS = [...triangles.skills, ...parallelogrammes.skills];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const sample = (id: string, level: Level): Question[] =>
  Array.from({ length: 200 }, (_, seed) => generate(id, level, seed + 1));

/** Nombres d'un texte (« 12,5 cm » → 12,5). */
const nums = (text: string) =>
  [...text.replace(/\^\d/g, '').matchAll(/\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));

/** Valeur numérique d'une réponse (nombre saisi, ou proposition choisie « 12 cm »). */
const value = (q: Question): number => {
  if (q.answer.kind === 'number') return q.answer.value.n / q.answer.value.d;
  if (q.answer.kind === 'choice')
    return Number(
      String(q.answer.options[q.answer.correct])
        .replace(/[^\d.,-]/g, '')
        .replace(',', '.'),
    );
  throw new Error(`Réponse inattendue : ${q.prompt}`);
};

/** Proposition juste (QCM) ou première réponse acceptée (texte). */
const goodText = (q: Question): string => {
  if (q.answer.kind === 'choice') return String(q.answer.options[q.answer.correct]);
  if (q.answer.kind === 'text') {
    const [first] = q.answer.accepted;
    if (first === undefined) throw new Error(`Réponse inattendue : ${q.prompt}`);
    return first;
  }
  throw new Error(`Réponse inattendue : ${q.prompt}`);
};

/** Nature la plus précise, déduite des propriétés lues dans l'énoncé. */
const natureOf = (prompt: string): string => {
  const equal = prompt.includes('même longueur');
  const perp = prompt.includes('et sont perpendiculaires');
  if (equal && perp) return 'un carré';
  if (equal) return 'un rectangle';
  if (perp) return 'un losange';
  return 'un parallélogramme';
};

describe('lot ma-4e-n04 : forme commune', () => {
  it('7 notions à 5 niveaux, version relevée, sourcées, avec un sens', () => {
    expect(SKILLS.map((s) => s.id)).toEqual([
      'm4-pythagore-hypotenuse',
      'm4-pythagore-cote',
      'm4-pythagore-reciproque',
      'm4-droite-milieux',
      'm4-cercle-circonscrit',
      'm4-diagonales',
      'm4-proprietes-parallelogramme',
    ]);
    for (const s of SKILLS) {
      expect(s.levels, s.id).toBe(5);
      expect(s.version, s.id).toBe(2);
      expect(s.lesson.sources, s.id).toContain('maths-cycle4-2026');
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      for (const p of s.sens ?? []) {
        expect(p.source, s.id).toBe('maths-cycle4-2026');
        expect(p.citation.trim().length, s.id).toBeGreaterThan(0);
        expect(p.text.length, s.id).toBeLessThanOrEqual(120);
      }
    }
  });

  it('3 ou 4 bulles par explication, la dernière en gras, à chaque niveau', () => {
    for (const s of SKILLS)
      for (const level of LEVELS)
        for (const q of sample(s.id, level)) {
          expect(q.steps.length, `${s.id} N${level}`).toBeGreaterThanOrEqual(3);
          expect(q.steps.length, `${s.id} N${level}`).toBeLessThanOrEqual(4);
          expect(q.steps.at(-1), `${s.id} N${level}`).toContain('**');
        }
  });

  it('au moins un piège par question, jamais égal à la bonne réponse', () => {
    for (const s of SKILLS)
      for (const level of LEVELS)
        for (const q of sample(s.id, level)) {
          expect(q.traps.length, `${s.id} N${level}`).toBeGreaterThanOrEqual(1);
          if (q.answer.kind === 'number')
            for (const t of q.traps)
              if ('value' in t)
                expect(t.value.n * q.answer.value.d === q.answer.value.n * t.value.d, `${s.id} N${level}`).toBe(false);
        }
  });
});

describe('m4-pythagore-hypotenuse : réponses refaites', () => {
  for (const level of LEVELS)
    it(`niveau ${level} : BC = √(AB^2 + AC^2)`, () => {
      for (const q of sample('m4-pythagore-hypotenuse', level)) {
        const [x, y] = nums(q.prompt);
        const expected = Math.hypot(x!, y!);
        const got = level === 4 ? Math.round(expected * 10) / 10 : expected;
        expect(Math.abs(value(q) - got), q.prompt).toBeLessThan(1e-9);
      }
    });
});

describe('m4-pythagore-cote : réponses refaites', () => {
  for (const level of LEVELS)
    it(`niveau ${level} : côté = √(hypoténuse^2 − autre^2)`, () => {
      for (const q of sample('m4-pythagore-cote', level)) {
        const [hip, leg] = nums(q.prompt);
        const expected = Math.sqrt(hip! * hip! - leg! * leg!);
        expect(Math.abs(value(q) - expected), q.prompt).toBeLessThan(1e-9);
      }
    });
});

describe('m4-pythagore-reciproque : réponses refaites', () => {
  for (const level of [1, 2, 5] as const)
    it(`niveau ${level} : oui exactement si le plus grand carré égale la somme des deux autres`, () => {
      for (const q of sample('m4-pythagore-reciproque', level)) {
        const ns = nums(q.prompt);
        const m = Math.max(...ns);
        const others = ns.reduce((s, n) => s + n * n, 0) - m * m;
        expect(goodText(q), q.prompt).toBe(m * m === others ? 'Oui' : 'Non');
      }
    });

  it('niveau 4 : conclusion selon réciproque ou contraposée', () => {
    for (const q of sample('m4-pythagore-reciproque', 4)) {
      const ns = nums(q.prompt);
      const m = Math.max(...ns);
      const others = ns.reduce((s, n) => s + n * n, 0) - m * m;
      expect(goodText(q), q.prompt).toBe(
        m * m === others
          ? 'Il est rectangle, d’après la réciproque.'
          : 'Il n’est pas rectangle, d’après la contraposée.',
      );
    }
  });

  it('niveau 3 : le test isole le carré du plus grand côté', () => {
    for (const q of sample('m4-pythagore-reciproque', 3)) {
      const prompt = nums(q.prompt);
      const [x, y, z] = nums(goodText(q));
      expect(x, q.prompt).toBe(Math.max(...prompt));
      expect(x! * x!, q.prompt).toBe(y! * y! + z! * z!);
    }
  });
});

describe('m4-droite-milieux : réponses refaites', () => {
  it('niveau 1 : IJ = moitié de BC', () => {
    for (const q of sample('m4-droite-milieux', 1)) {
      const [bc] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(bc! / 2);
    }
  });

  it('niveau 2 : (IJ) parallèle à (BC) et moitié', () => {
    for (const q of sample('m4-droite-milieux', 2)) expect(goodText(q)).toContain('parallèle à (BC)');
  });

  for (const level of [3, 4, 5] as const)
    it(`niveau ${level} : moitié ou double selon la longueur donnée`, () => {
      for (const q of sample('m4-droite-milieux', level)) {
        const bc = /BC = ([\d,]+) cm\. Calcule IJ/.exec(q.prompt);
        const ij = /IJ = ([\d,]+) cm\. Calcule BC/.exec(q.prompt);
        if (bc) expect(value(q), q.prompt).toBe(Number(bc[1]!.replace(',', '.')) / 2);
        else if (ij) expect(value(q), q.prompt).toBe(2 * Number(ij[1]!.replace(',', '.')));
        else throw new Error(`Énoncé inattendu : ${q.prompt}`);
      }
    });
});

describe('m4-cercle-circonscrit : réponses refaites', () => {
  it('niveau 1 : rayon = moitié de BC', () => {
    for (const q of sample('m4-cercle-circonscrit', 1)) {
      const [c] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(c! / 2);
    }
  });

  it('niveau 2 : le centre est le milieu de [BC]', () => {
    for (const q of sample('m4-cercle-circonscrit', 2)) expect(goodText(q)).toBe('Le milieu de [BC]');
  });

  it('niveau 3 : rayon = moitié de l’hypoténuse', () => {
    for (const q of sample('m4-cercle-circonscrit', 3)) {
      const [c] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(c! / 2);
    }
  });

  it('niveau 4 : rayon = moitié du diamètre, ou diamètre = double du rayon', () => {
    for (const q of sample('m4-cercle-circonscrit', 4)) {
      const dia = /diamètre (\d+) cm\. Calcule son rayon/.exec(q.prompt);
      const ray = /rayon ([\d,]+) cm\. Calcule son diamètre/.exec(q.prompt);
      if (dia) expect(value(q), q.prompt).toBe(Number(dia[1]) / 2);
      else if (ray) expect(value(q), q.prompt).toBe(2 * Number(ray[1]!.replace(',', '.')));
      else throw new Error(`Énoncé inattendu : ${q.prompt}`);
    }
  });

  it('niveau 5 : un angle inscrit dans un demi-cercle mesure 90°', () => {
    for (const q of sample('m4-cercle-circonscrit', 5)) expect(value(q), q.prompt).toBe(90);
  });
});

describe('m4-diagonales : réponses refaites', () => {
  it('niveau 1 : même milieu seul → parallélogramme', () => {
    for (const q of sample('m4-diagonales', 1)) expect(goodText(q)).toBe('un parallélogramme');
  });

  it('niveau 2 : la nature la plus précise suit les propriétés lues', () => {
    for (const q of sample('m4-diagonales', 2)) expect(goodText(q), q.prompt).toBe(natureOf(q.prompt));
  });

  it('niveau 3 : l’affirmation juste reprend les propriétés de la nature donnée', () => {
    for (const q of sample('m4-diagonales', 3)) {
      const name = /ABCD est (.+)\. Choisis/.exec(q.prompt)?.[1] ?? '';
      const good = goodText(q);
      expect(good.includes('même longueur'), q.prompt).toBe(name.includes('rectangle') || name.includes('carré'));
      expect(good.includes('et sont perpendiculaires'), q.prompt).toBe(
        name.includes('losange') || name.includes('carré'),
      );
    }
  });

  for (const level of [4, 5] as const)
    it(`niveau ${level} : nature écrite, vérifiée par le vérificateur`, () => {
      for (const q of sample('m4-diagonales', level)) {
        const expected = natureOf(q.prompt);
        expect(check(q, { kind: 'text', text: expected }).correct, q.prompt).toBe(true);
        for (const other of ['un parallélogramme', 'un rectangle', 'un losange', 'un carré'])
          if (other !== expected) expect(check(q, { kind: 'text', text: other }).correct, q.prompt).toBe(false);
      }
    });
});

describe('m4-proprietes-parallelogramme : réponses refaites', () => {
  it('niveaux 1 et 2 : angle opposé égal, angle consécutif supplémentaire', () => {
    for (const q of sample('m4-proprietes-parallelogramme', 1)) {
      const [a] = nums(q.prompt);
      expect(q.prompt).toContain('angle C');
      expect(value(q), q.prompt).toBe(a);
    }
    for (const q of sample('m4-proprietes-parallelogramme', 2)) {
      const [a] = nums(q.prompt);
      expect(q.prompt).toContain('angle B');
      expect(value(q), q.prompt).toBe(180 - a!);
    }
  });

  it('niveau 3 : même calcul en saisie', () => {
    for (const q of sample('m4-proprietes-parallelogramme', 3)) {
      const m = /angle A mesure (\d+)°\. Calcule l’angle ([CB])/.exec(q.prompt);
      const a = Number(m?.[1]);
      expect(value(q), q.prompt).toBe(m?.[2] === 'C' ? a : 180 - a);
    }
  });

  it('niveau 4 : côté opposé, moitié ou double de diagonale', () => {
    for (const q of sample('m4-proprietes-parallelogramme', 4)) {
      const m = /(AB|AC|BO) = (\d+) cm\. Calcule (CD|AO|BD)/.exec(q.prompt);
      const n = Number(m?.[2]);
      const expected = m?.[1] === 'AB' ? n : m?.[3] === 'AO' ? n / 2 : 2 * n;
      expect(value(q), q.prompt).toBe(expected);
    }
  });

  it('niveau 5 : autre diagonale d’un losange (Pythagore dans un demi-losange)', () => {
    for (const q of sample('m4-proprietes-parallelogramme', 5)) {
      const m = /côté (\d+) cm\. Une diagonale mesure (\d+) cm/.exec(q.prompt);
      const c = Number(m?.[1]);
      const half = Number(m?.[2]) / 2;
      expect(Math.abs(value(q) - 2 * Math.sqrt(c * c - half * half)), q.prompt).toBeLessThan(1e-9);
    }
  });
});
