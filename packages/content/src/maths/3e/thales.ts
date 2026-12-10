import { choice, num, traps } from '../../build.ts';
import { add, dec, div, eq, fmt, frac, isDecimal, mul, r, type Rational } from '../../rational.ts';
import type { Figure } from '../../types.ts';
import { bossOf, NAMES } from '../kit.ts';
import { N2, sens } from './complements-outils.ts';
import { S, C } from './commun.ts';

// ——— Thalès ———

/** Objectif et passage exacts du programme du cycle 4 (BO n° 10) sur le théorème de Thalès. */
const THALES_OBJ =
  'Connaitre et appliquer le théorème de Thalès, sa réciproque, sa contraposée (configurations des triangles emboîtés et configuration dite du papillon)';
const THALES_CIT =
  'Connaitre et appliquer le théorème de Thalès, sa réciproque, sa contraposée (configurations des triangles emboîtés et configuration dite du papillon)';

/** Libellé d’une réponse : décimal si possible, sinon fraction {n/d}. */
const lab = (x: Rational) => (isDecimal(x) ? fmt(x) : frac(x));

const thalesFigure = (butterfly: boolean): Figure =>
  butterfly
    ? {
        // Papillon schématique : (AN) et (BP) se coupent en M, (AB) // (NP).
        kind: 'grid',
        xMin: -5,
        xMax: 5,
        yMin: -5,
        yMax: 5,
        axes: false,
        points: [
          { name: 'A', x: -2, y: 2 },
          { name: 'B', x: -2, y: -2 },
          { name: 'M', x: 0, y: 0, color: 'accent' },
          { name: 'N', x: 4, y: -4 },
          { name: 'P', x: 4, y: 4 },
        ],
        segments: [
          ['A', 'N'],
          ['B', 'P'],
          ['A', 'B'],
          ['N', 'P'],
        ],
      }
    : {
        kind: 'polygon',
        vertices: [
          { name: 'A', x: 3, y: 5 },
          { name: 'B', x: 0, y: 0 },
          { name: 'C', x: 8, y: 0 },
        ],
        // M sur [AB] et N sur [AC] à la même hauteur : (MN) // (BC).
        extra: [{ from: { x: 1.2, y: 2 }, to: { x: 6, y: 2 }, label: 'MN' }],
      };

const thalesLongueur = N2(
  'm3-thales-longueur',
  'Thalès : calculer une longueur',
  THALES_OBJ,
  [
    'Si (MN) // (BC), le **théorème de Thalès** donne {AM/AB} = {AN/AC} = {MN/BC}.',
    'On écrit l’égalité avec les deux rapports connus, puis on fait un produit en croix.',
  ],
  sens(
    'usage',
    'Mesurer une hauteur ou une largeur sans monter ni traverser : c’est le théorème de Thalès.',
    THALES_CIT,
  ),
  (rng, level) => {
    const k = rng.pick([r(1, 2), r(1, 3), r(2, 3), r(3, 4), r(2, 5), r(3, 5)]);
    if (level === 1) {
      return {
        prompt: 'Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). Quelle égalité de Thalès est vraie ?',
        figure: thalesFigure(false),
        ...choice(rng, '{AM/AB} = {MN/BC}', [
          { label: '{AM/MB} = {MN/BC}', why: 'Thalès compare AM au côté entier AB, pas à MB.' },
          { label: '{AM/AB} = {BC/MN}', why: 'C’est le rapport petit triangle sur grand triangle.' },
        ]),
        hint: 'Compare les côtés du petit triangle AMN à ceux du grand triangle ABC.',
        steps: [
          'Regarde la figure : M est sur [AB], N est sur [AC], et (MN) // (BC).',
          'Écris le rapport des côtés du petit triangle sur ceux du grand : {AM/AB}.',
          'Conclus : **{AM/AB} = {AN/AC} = {MN/BC}**.',
        ],
        targetSeconds: 30,
      };
    }
    const ab = rng.int(2, 6) * k.d;
    const bc = rng.int(2, 8) * k.d;
    const am = mul(r(ab), k);
    const mn = mul(r(bc), k);
    if (level === 2) {
      return {
        prompt: `Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). AM = ${fmt(am)} cm, AB = ${ab} cm et BC = ${bc} cm. Choisis la longueur MN.`,
        figure: thalesFigure(false),
        ...choice(rng, `${fmt(mn)} cm`, [
          {
            label: `${lab(div(mul(r(bc), r(ab)), am))} cm`,
            why: 'Inverse le rapport : MN = BC × AM ÷ AB, pas BC × AB ÷ AM.',
          },
          {
            label: `${lab(div(mul(r(bc), am), r(ab - am.n)))} cm`,
            why: 'Compare AM à AB tout entier, pas à MB = AB − AM.',
          },
          { label: `${bc} cm`, why: 'Oubli du rapport : MN n’est pas égal à BC.' },
        ]),
        hint: 'Cherche le produit en croix dans {AM/AB} = {MN/BC}.',
        steps: [
          `Écris l’égalité de Thalès : {AM/AB} = {MN/BC}.`,
          `Remplace les nombres : {${fmt(am)}/${ab}} = {MN/${bc}}, donc MN = ${bc} × ${fmt(am)} ÷ ${ab}.`,
          `Calcule et conclus : MN = **${fmt(mn)} cm**.`,
        ],
        targetSeconds: 60,
      };
    }
    if (level === 3) {
      return {
        prompt: `Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). AM = ${fmt(am)} cm, AB = ${ab} cm et BC = ${bc} cm. Calcule MN (en cm).`,
        figure: thalesFigure(false),
        answer: num(mn, 'cm'),
        traps: traps(mn, [
          [div(mul(r(bc), r(ab)), am), 'Inverse le rapport : MN = BC × AM ÷ AB.'],
          [div(mul(r(bc), am), r(ab - am.n)), 'Compare AM à AB entier, pas à MB = AB − AM.'],
        ]),
        hint: '{AM/AB} = {MN/BC} : un produit en croix.',
        steps: [
          `Écris {AM/AB} = {MN/BC} avec les nombres de l’énoncé.`,
          `Fais le produit en croix : MN = ${bc} × ${fmt(am)} ÷ ${ab}.`,
          `Calcule et conclus : MN = **${fmt(mn)} cm**.`,
        ],
        targetSeconds: 60,
      };
    }
    if (level === 4) {
      return {
        prompt: `Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). AM = ${fmt(am)} cm, AB = ${ab} cm et MN = ${fmt(mn)} cm. Calcule BC (en cm).`,
        figure: thalesFigure(false),
        answer: num(r(bc), 'cm'),
        traps: traps(r(bc), [
          [div(mul(mn, am), r(ab)), 'Inverse le rapport : BC = MN × AB ÷ AM.'],
          [mn, 'Oubli du rapport : BC n’est pas égal à MN.'],
        ]),
        hint: 'Déduis BC dans {AM/AB} = {MN/BC}.',
        steps: [
          `Écris {AM/AB} = {MN/BC}.`,
          `Déduis BC : BC = MN × AB ÷ AM = ${fmt(mn)} × ${ab} ÷ ${fmt(am)}.`,
          `Calcule et conclus : BC = **${bc} cm**.`,
        ],
        targetSeconds: 60,
      };
    }
    const am5 = rng.int(2, 5);
    const mb = rng.int(2, 6);
    const an = am5 * rng.int(1, 3);
    const ab5 = am5 + mb;
    const nc = div(mul(r(an), r(mb)), r(am5));
    return {
      prompt: `Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). AM = ${am5} cm, MB = ${mb} cm et AN = ${an} cm. Calcule NC (en cm).`,
      figure: thalesFigure(false),
      answer: num(nc, 'cm'),
      traps: traps(nc, [
        [div(mul(r(an), r(ab5)), r(am5)), 'C’est AC que donne Thalès : il reste à enlever AN.'],
        [div(mul(r(an), r(am5)), r(ab5)), 'Inverse le rapport : {AM/AB} = {AN/AC}.'],
      ]),
      hint: 'Calcule d’abord AB = AM + MB.',
      steps: [
        `Calcule AB : AB = AM + MB = ${am5} + ${mb} = ${ab5}.`,
        `Écris {AM/AB} = {AN/AC} et trouve AC = ${an} × ${ab5} ÷ ${am5} = ${fmt(div(mul(r(an), r(ab5)), r(am5)))}.`,
        `Soustrais AN : NC = AC − AN = **${fmt(nc)} cm**.`,
      ],
      targetSeconds: 70,
    };
  },
  { advice: 'calculatrice' },
);

const thalesPapillon = N2(
  'm3-thales-papillon',
  'Thalès : configuration papillon',
  THALES_OBJ,
  [
    'Configuration **papillon** : (AN) et (BP) se coupent en M, et (AB) // (NP).',
    'Alors {MA/MN} = {MB/MP} = {AB/NP} : on compare les côtés de part et d’autre de M.',
  ],
  sens('usage', 'Mesurer la largeur d’une rivière ou d’un bassin sans passer de l’autre côté.', THALES_CIT),
  (rng, level) => {
    if (level === 1) {
      return {
        prompt: 'Les droites (AN) et (BP) se coupent en M, et (AB) // (NP). Quelle égalité de Thalès est vraie ?',
        figure: thalesFigure(true),
        ...choice(rng, '{MA/MN} = {AB/NP}', [
          { label: '{MA/MB} = {AB/NP}', why: 'Sur la droite (AN), on compare MA à MN.' },
          { label: '{MA/MN} = {NP/AB}', why: 'C’est {MA/MN} = {AB/NP} : petit côté sur grand côté.' },
        ]),
        hint: 'Compare les côtés qui partent de M de chaque côté.',
        steps: [
          'Regarde la figure : (AN) et (BP) se coupent en M, et (AB) // (NP).',
          'Écris les rapports de part et d’autre de M : {MA/MN} et {MB/MP}.',
          'Conclus : **{MA/MN} = {MB/MP} = {AB/NP}**.',
        ],
        targetSeconds: 30,
      };
    }
    const ma = rng.int(2, 5);
    const k = rng.int(2, 4);
    const mn = ma * k;
    const ab = rng.int(2, 6);
    const np = ab * k;
    if (level === 2) {
      return {
        prompt: `Les droites (AN) et (BP) se coupent en M, et (AB) // (NP). MA = ${ma} cm, MN = ${mn} cm et AB = ${ab} cm. Choisis NP.`,
        figure: thalesFigure(true),
        ...choice(rng, `${np} cm`, [
          { label: `${lab(div(r(ab * ma), r(mn)))} cm`, why: 'Inverse le rapport : NP = AB × MN ÷ MA.' },
          { label: `${ab + ma} cm`, why: 'Thalès utilise des rapports, pas une addition.' },
        ]),
        hint: '{MA/MN} = {AB/NP}.',
        steps: [
          `Écris {MA/MN} = {AB/NP} : {${ma}/${mn}} = {${ab}/NP}.`,
          `Déduis NP : NP = ${ab} × ${mn} ÷ ${ma}.`,
          `Calcule et conclus : NP = **${np} cm**.`,
        ],
        targetSeconds: 60,
      };
    }
    if (level === 3 || level === 5) {
      const prompt =
        level === 5
          ? `Pour mesurer la largeur NP d’un bassin, ${rng.pick(NAMES)} trace deux lignes (AN) et (BP) qui se coupent en M, avec (AB) // (NP). Sur la rive, on mesure MA = ${ma} m, MN = ${mn} m et AB = ${ab} m. Calcule NP (en m).`
          : `Les droites (AN) et (BP) se coupent en M, et (AB) // (NP). MA = ${ma} cm, MN = ${mn} cm et AB = ${ab} cm. Calcule NP (en cm).`;
      return {
        prompt,
        figure: thalesFigure(true),
        answer: num(np, level === 5 ? 'm' : 'cm'),
        traps: traps(r(np), [
          [div(r(ab * ma), r(mn)), 'Inverse le rapport : NP = AB × MN ÷ MA.'],
          [ab + ma, 'Thalès utilise des rapports, pas une addition.'],
        ]),
        hint: '{MA/MN} = {AB/NP} : un produit en croix.',
        steps: [
          `Écris {MA/MN} = {AB/NP} : {${ma}/${mn}} = {${ab}/NP}.`,
          `Déduis NP : NP = ${ab} × ${mn} ÷ ${ma}.`,
          `Calcule et conclus : NP = **${np} ${level === 5 ? 'm' : 'cm'}**.`,
        ],
        targetSeconds: level === 5 ? 80 : 60,
      };
    }
    return {
      prompt: `Les droites (AN) et (BP) se coupent en M, et (AB) // (NP). MA = ${ma} cm, MN = ${mn} cm et NP = ${np} cm. Calcule AB (en cm).`,
      figure: thalesFigure(true),
      answer: num(ab, 'cm'),
      traps: traps(r(ab), [
        [div(r(np * mn), r(ma)), 'Inverse le rapport : AB = NP × MA ÷ MN.'],
        [np - ma, 'Soustraction au lieu du rapport.'],
      ]),
      hint: 'Déduis AB dans {MA/MN} = {AB/NP}.',
      steps: [
        `Écris {MA/MN} = {AB/NP} : {${ma}/${mn}} = {AB/${np}}.`,
        `Déduis AB : AB = NP × MA ÷ MN = ${np} × ${ma} ÷ ${mn}.`,
        `Calcule et conclus : AB = **${ab} cm**.`,
      ],
      targetSeconds: 60,
    };
  },
  { advice: 'calculatrice' },
);

/** Quotient arrondi au centième, écrit en français. */
function fmt2(a: Rational, b: Rational | number) {
  const q = typeof b === 'number' ? r(b) : b;
  return fmt(r(Math.round(((a.n * q.d) / (a.d * q.n)) * 100), 100));
}

const thalesReciproque = N2(
  'm3-thales-reciproque',
  'Les droites sont-elles parallèles ?',
  THALES_OBJ,
  [
    'Pour savoir si (MN) // (BC), on compare {AM/AB} et {AN/AC}.',
    'Rapports égaux : les droites sont **parallèles** (réciproque). Différents : elles ne le sont pas (contraposée).',
  ],
  sens('usage', 'Vérifier qu’un tracé est bien parallèle avant de rendre un devoir de géométrie.', THALES_CIT),
  (rng, level) => {
    let am: Rational;
    let ab: number;
    let an: Rational;
    let ac: number;
    let parallel: boolean;
    if (level === 5) {
      am = dec(rng.int(15, 75), 1);
      const abR = mul(am, r(3));
      an = dec(rng.int(10, 60), 1);
      parallel = rng.int(0, 1) === 1;
      const acR = parallel ? mul(an, r(3)) : add(mul(an, r(3)), dec(rng.int(1, 9), 1));
      return {
        prompt: `A, M, B sont alignés dans cet ordre, ainsi que A, N, C. AM = ${fmt(am)} cm, AB = ${fmt(abR)} cm, AN = ${fmt(an)} cm et AC = ${fmt(acR)} cm. Les droites (MN) et (BC) sont-elles parallèles ?`,
        ...choice(
          rng,
          parallel ? 'Oui' : 'Non',
          [
            {
              label: parallel ? 'Non' : 'Oui',
              why: `Compare {AM/AB} = ${fmt2(am, abR)} et {AN/AC} = ${fmt2(an, acR)}.`,
            },
          ],
          true,
        ),
        hint: 'Calcule {AM/AB} et {AN/AC}, puis compare-les.',
        steps: [
          `Calcule le rapport {AM/AB} = ${fmt(am)} ÷ ${fmt(abR)} ≈ ${fmt2(am, abR)}.`,
          `Calcule le rapport {AN/AC} = ${fmt(an)} ÷ ${fmt(acR)} ≈ ${fmt2(an, acR)}.`,
          parallel
            ? 'Compare : les deux rapports sont égaux. Conclus : **oui**, les droites sont parallèles (réciproque).'
            : 'Compare : les deux rapports sont différents. Conclus : **non**, elles ne sont pas parallèles (contraposée).',
        ],
        targetSeconds: 60,
      };
    }
    if (level === 4) {
      const am4 = rng.int(2, 4);
      const mb = rng.int(2, 5);
      ab = am4 + mb;
      am = r(am4);
      an = r(am4 * rng.int(1, 3));
      parallel = rng.int(0, 1) === 1;
      const ac4 = (parallel ? an.n * ab : an.n * ab + rng.int(1, 2) * am4) / am4;
      ac = ac4;
      return {
        prompt: `A, M, B sont alignés dans cet ordre. AM = ${am4} cm, MB = ${mb} cm, AN = ${an.n} cm et AC = ${ac4} cm. Les droites (MN) et (BC) sont-elles parallèles ?`,
        ...choice(
          rng,
          parallel ? 'Oui' : 'Non',
          [
            {
              label: parallel ? 'Non' : 'Oui',
              why: `Compare {AM/AB} = ${fmt2(am, ab)} et {AN/AC} = ${fmt2(an, ac)}. AB = AM + MB = ${ab}.`,
            },
          ],
          true,
        ),
        hint: 'Calcule d’abord AB = AM + MB.',
        steps: [
          `Calcule AB : AB = AM + MB = ${am4} + ${mb} = ${ab}.`,
          `Calcule les deux rapports : {AM/AB} ≈ ${fmt2(am, ab)} et {AN/AC} ≈ ${fmt2(an, ac)}.`,
          parallel
            ? 'Compare : égaux, donc **oui**, les droites sont parallèles (réciproque de Thalès).'
            : 'Compare : différents, donc **non**, les droites ne sont pas parallèles (contraposée).',
        ],
        targetSeconds: 60,
      };
    }
    const k = level === 1 ? r(1, 2) : rng.pick([r(1, 3), r(2, 3)]);
    ab = rng.int(3, 6) * k.d;
    ac = rng.int(3, 6) * k.d;
    am = mul(r(ab), k);
    parallel = rng.int(0, 1) === 1;
    if (parallel) {
      an = mul(r(ac), k);
    } else {
      let guess = r(rng.int(1, ac - 1));
      while (eq(guess, mul(r(ac), k))) guess = r(rng.int(1, ac - 1));
      an = guess;
    }
    const prompt =
      level === 1
        ? `A, M, B sont alignés dans cet ordre, ainsi que A, N, C. AM = ${fmt(am)} cm, AB = ${ab} cm, AN = ${fmt(an)} cm et AC = ${ac} cm. Les droites (MN) et (BC) sont-elles parallèles ?`
        : level === 2
          ? `M est sur [AB] et N est sur [AC], dans cet ordre à partir de A. AM = ${fmt(am)} cm, AB = ${ab} cm, AN = ${fmt(an)} cm et AC = ${ac} cm. (MN) et (BC) sont-elles parallèles ?`
          : `Sur la figure, les points A, M, B sont alignés, et les points A, N, C aussi. AM = ${fmt(am)} cm, AB = ${ab} cm, AN = ${fmt(an)} cm et AC = ${ac} cm. Les droites (MN) et (BC) sont-elles parallèles ?`;
    return {
      prompt,
      ...choice(
        rng,
        parallel ? 'Oui' : 'Non',
        [
          {
            label: parallel ? 'Non' : 'Oui',
            why: `Compare {AM/AB} = ${fmt2(am, ab)} et {AN/AC} = ${fmt2(an, ac)}.`,
          },
        ],
        true,
      ),
      hint: 'Calcule {AM/AB} et {AN/AC}, puis compare-les.',
      steps: [
        `Calcule le rapport {AM/AB} = ${fmt(am)} ÷ ${ab} ≈ ${fmt2(am, ab)}.`,
        `Calcule le rapport {AN/AC} = ${fmt(an)} ÷ ${ac} ≈ ${fmt2(an, ac)}.`,
        parallel
          ? 'Compare : les deux rapports sont égaux. Conclus : **oui**, les droites sont parallèles (réciproque).'
          : 'Compare : les deux rapports sont différents. Conclus : **non**, elles ne sont pas parallèles (contraposée).',
      ],
      targetSeconds: 60,
    };
  },
  { advice: 'calculatrice' },
);

export const thales = C(
  'm3-thales',
  'geometrie',
  'Théorème de Thalès',
  [thalesLongueur, thalesPapillon, thalesReciproque],
  bossOf(
    [
      S(
        'm3-boss-thales-arbre',
        'Problème : la hauteur de l’arbre',
        'Connaitre et appliquer le théorème de Thalès',
        [
          'L’ombre d’un bâton et celle d’un arbre forment deux triangles emboîtés : {hauteur arbre/hauteur bâton} = {ombre arbre/ombre bâton}.',
        ],
        (rng) => {
          const stick = rng.int(1, 2);
          const sShadow = rng.int(2, 4);
          const k = rng.int(4, 9);
          return {
            prompt: `Un bâton vertical de ${stick} m a une ombre de ${sShadow} m. Au même moment, l’ombre d’un arbre mesure ${sShadow * k} m. Quelle est la hauteur de l’arbre ?`,
            answer: num(stick * k, 'm'),
            traps: traps(r(stick * k), [
              [
                r(sShadow * k * sShadow, stick),
                'Écris bien : hauteur arbre ÷ hauteur bâton = ombre arbre ÷ ombre bâton.',
              ],
            ]),
            hint: `L’ombre de l’arbre est ${k} fois plus longue.`,
            steps: [`{h/${stick}} = {${sShadow * k}/${sShadow}} = ${k}.`, `h = ${k} × ${stick} = **${stick * k} m**.`],
            targetSeconds: 60,
          };
        },
      ),
      S(
        'm3-boss-thales-riviere',
        'Problème : la largeur de la rivière',
        'Connaitre et appliquer le théorème de Thalès (configuration dite du papillon)',
        ['Papillon : on mesure les petits côtés sur la rive accessible, Thalès donne la largeur.'],
        (rng) => {
          const a = rng.int(3, 8);
          const k = rng.int(3, 6);
          const b = rng.int(2, 6);
          return {
            prompt: `Pour mesurer une rivière, Inès forme un papillon : MA = ${a} m, MN = ${a * k} m (de l’autre côté) et AB = ${b} m avec (AB) // (NP). Quelle est la largeur NP ?`,
            figure: thalesFigure(true),
            answer: num(b * k, 'm'),
            traps: traps(r(b * k), [[b + a * k, 'Utilise les rapports de Thalès, pas une addition.']]),
            hint: '{MA/MN} = {AB/NP}.',
            steps: [`{${a}/${a * k}} = {${b}/NP}.`, `NP = ${b} × ${k} = **${b * k} m**.`],
            targetSeconds: 60,
          };
        },
      ),
    ],
    [
      S(
        'm3-boss-thales-piege',
        'Piège : le mauvais rapport',
        'Connaitre et appliquer le théorème de Thalès',
        [
          'Dans Thalès, on compare les côtés du **petit** triangle (AM, AN, MN) à ceux du **grand** (AB, AC, BC) — pas AM à MB.',
        ],
        (rng) => {
          const am = rng.int(2, 5);
          const mb = rng.int(2, 5);
          return {
            prompt: `(MN) // (BC), AM = ${am} cm et MB = ${mb} cm. Quel rapport vaut {MN/BC} ?`,
            ...choice(rng, `{${am}/${am + mb}}`, [
              { label: `{${am}/${mb}}`, why: 'On compare AM à AB (le côté entier), pas à MB.' },
              { label: `{${mb}/${am + mb}}`, why: 'Le petit triangle est AMN : on prend AM.' },
            ]),
            hint: 'AB = AM + MB.',
            steps: [`AB = ${am} + ${mb} = ${am + mb}.`, `{MN/BC} = {AM/AB} = **{${am}/${am + mb}}**.`],
            targetSeconds: 30,
          };
        },
      ),
    ],
  ),
);
