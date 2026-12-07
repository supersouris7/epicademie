import { choice, num, traps } from '../../build.ts';
import { dec, fmt, mul, r, toNumber, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { big } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { exactDecimal } from './outils.ts';

/**
 * Lot d'audit du CM2 (ma-cm2-audit) : notions du programme du CM2 (BO n°16 du 17 avril 2025) absentes des
 * chapitres existants. Chacune a 5 niveaux (grille de docs/contenus/README.md §1) et cite sa source du registre.
 * Les notions communes au CM1 (unités de numération, encadrer une fraction…) sont dans complements.ts.
 */
const PROGRAMME = 'maths-cycle3-2025';

/** Euros avec deux décimales (« 22,50 »). */
const euros = (x: Rational) => toNumber(x).toFixed(2).replace('.', ',');
const pow10 = (k: number) => 10 ** k;
/** Propositions fausses : sans doublon, sans la bonne réponse, au nombre voulu. */
const faux = (good: number, list: readonly (readonly [number, string])[], count: number) => {
  const out: { label: string; why: string }[] = [];
  for (const [v, why] of list) {
    if (!Number.isInteger(v) || v === good || out.some((o) => o.label === big(v))) continue;
    out.push({ label: big(v), why });
  }
  return out.slice(0, count);
};

export function buildComplementsCm2({ S, id, g }: Contexte): Readonly<Record<string, readonly Skill[]>> {
  if (g !== 'cm2') return {};

  /** Notion à 5 niveaux : ajoute la source du programme et le niveau maximal. */
  const N: typeof S = (sid, title, objective, memo, generate, options) => {
    const s = S(sid, title, objective, memo, generate, options);
    return { ...s, levels: 5, lesson: { ...s.lesson, sources: [PROGRAMME] } };
  };

  // ——— Calcul mental : multiplier des dizaines, des centaines, des milliers ———

  const zeros = (u: number) => Math.round(Math.log10(u));

  const foisRangs = N(
    id('fois-rangs'),
    'Multiplier des dizaines, des centaines, des milliers',
    'Multiplier un nombre entier, inférieur à 10, de dizaines, de centaines ou de milliers par un nombre entier, inférieur à 10, de dizaines, de centaines ou de milliers',
    [
      'Pour calculer 30 × 400, multiplie 3 × 4 = 12 : ce sont 12 paquets.',
      'Compte ensuite les zéros des deux nombres : 1 + 2 = 3 zéros. Le **produit** est 12 000.',
    ],
    (rng, level) => {
      const easy = () => {
        for (;;) {
          const a = rng.int(2, 9);
          const b = rng.int(2, 9);
          // 3 × 4 est l’exemple du mémo : le niveau 5 ne le reprend pas.
          if ((a * b) % 10 !== 0 && !(level === 5 && a * b === 12)) return [a, b] as const;
        }
      };
      const units =
        level === 1
          ? [10, 10]
          : level === 2
            ? rng.pick([
                [10, 100],
                [100, 10],
                [100, 100],
              ])
            : level === 3
              ? [rng.pick([10, 100, 1000]), rng.pick([10, 100, 1000])]
              : [rng.pick([10, 100]), rng.pick([10, 100, 1000])];
      const u1 = units[0] ?? 10;
      const u2 = units[1] ?? 10;
      const z = zeros(u1) + zeros(u2);
      const steps = (a: number, b: number, p: number) => [
        `Mets de côté les zéros : ${a * u1} devient ${a}, et ${b * u2} devient ${b}.`,
        `Calcule avec la table : ${a} × ${b} = ${a * b}.`,
        `Remets les ${z} zéros des deux nombres : **${big(p)}**.`,
      ];
      if (level <= 3) {
        const [a, b] = easy();
        const p = a * b * pow10(z);
        const cand = [
          [a * b * pow10(z - 1), 'Il manque un zéro : compte ceux de chaque nombre, puis additionne.'],
          [a * b * pow10(z + 1), 'Un zéro de trop : compte bien ceux des deux nombres.'],
          [a * b, 'Tu as oublié les zéros des deux nombres.'],
        ] as const;
        if (level <= 2) {
          return {
            prompt: `Combien font ${big(a * u1)} × ${big(b * u2)} ?`,
            ...choice(rng, big(p), faux(p, cand, level === 1 ? 2 : 3)),
            hint: `Calcule ${a} × ${b}, puis compte les zéros de chaque nombre.`,
            steps: steps(a, b, p),
            targetSeconds: 20,
          };
        }
        return {
          prompt: `Calcule ${big(a * u1)} × ${big(b * u2)}.`,
          answer: num(p),
          traps: traps(
            r(p),
            cand.slice(0, 2).map(([v, why]) => [v, why]),
          ),
          hint: `Calcule ${a} × ${b}, puis compte les zéros de chaque nombre.`,
          steps: steps(a, b, p),
          targetSeconds: 20,
        };
      }
      if (level === 4) {
        if (rng.int(0, 1) === 0) {
          // Le produit des chiffres finit par 0 : un zéro de plus à écrire.
          const [a, b] = rng.pick([
            [5, 4],
            [5, 6],
            [5, 8],
            [6, 5],
            [2, 5],
            [4, 5],
            [8, 5],
            [5, 2],
          ] as const);
          const p = a * b * pow10(z);
          return {
            prompt: `Calcule ${big(a * u1)} × ${big(b * u2)}.`,
            answer: num(p),
            traps: traps(r(p), [
              [
                (a * b * pow10(z)) / 10,
                `${a} × ${b} = ${a * b} : ce résultat a déjà son propre zéro. Il reste à ajouter ceux des deux nombres.`,
              ],
              [a * b * pow10(z + 1), `${a} × ${b} = ${a * b} : ne compte pas ce zéro deux fois.`],
            ]),
            hint: `Calcule ${a} × ${b}. Garde son résultat en entier, avec son zéro.`,
            steps: [
              `Mets de côté les zéros : ${a * u1} devient ${a}, et ${b * u2} devient ${b}.`,
              `Calcule avec la table : ${a} × ${b} = ${a * b}.`,
              `Ajoute les ${z} zéros des deux nombres à ${a * b} : **${big(p)}**.`,
            ],
            targetSeconds: 25,
          };
        }
        const [a, b] = easy();
        const p = a * b * pow10(z);
        return {
          prompt: `Complète : ${big(a * u1)} × … = ${big(p)}.`,
          answer: num(b * u2),
          traps: traps(r(b * u2), [
            [b * u2 * 10, 'Trop de zéros : compte ceux du produit, puis retire ceux du premier nombre.'],
            [(b * u2) / 10, 'Il manque un zéro : compare ceux du produit et ceux du premier nombre.'],
            [b, 'Tu as trouvé le chiffre, mais il manque ses zéros.'],
          ]),
          hint: `Cherche d’abord le chiffre : ${a} × … = ${a * b}.`,
          steps: [
            `Mets de côté les zéros : ${big(p)} devient ${a * b}, et ${a * u1} devient ${a}.`,
            `Cherche dans la table de ${a} : ${a} × ${b} = ${a * b}.`,
            `Le produit a ${z} zéros, le premier nombre en a ${zeros(u1)} : ajoute ${zeros(u2)} zéro${zeros(u2) > 1 ? 's' : ''} à ${b} : **${big(b * u2)}**.`,
          ],
          targetSeconds: 30,
        };
      }
      const [a, b] = easy();
      const x = a * 10;
      const y = b * 100;
      const p = x * y;
      const scene = rng.pick([
        {
          t: `Dans un stade, il y a ${x} tribunes de ${y} places. Combien de places y a-t-il en tout ?`,
          what: 'places',
        },
        {
          t: `Un camion transporte ${x} caisses de ${y} oranges. Combien d’oranges transporte-t-il ?`,
          what: 'oranges',
        },
        { t: `Une école commande ${x} paquets de ${y} feuilles. Combien de feuilles reçoit-elle ?`, what: 'feuilles' },
      ]);
      return {
        prompt: scene.t,
        answer: num(p),
        traps: traps(r(p), [
          [x + y, 'Il y a des paquets identiques : on multiplie, on n’additionne pas.'],
          [p / 10, 'Il manque un zéro : compte ceux des deux nombres.'],
        ]),
        hint: `Calcule ${a} × ${b}, puis compte les zéros de ${x} et de ${y}.`,
        steps: [
          `Lis la question : ${x} paquets égaux de ${y}, donc une multiplication.`,
          `Mets de côté les zéros : ${a} × ${b} = ${a * b}.`,
          `Remets les 3 zéros : **${big(p)} ${scene.what}**.`,
        ],
        targetSeconds: 40,
      };
    },
    { mental: true },
  );

  // ——— Calcul mental : double et moitié d'un décimal ———

  /** Étapes d'un calcul de double ou de moitié, morceau par morceau. */
  const etapesDM = (isDouble: boolean, x: Rational, res: Rational) => {
    const ip = Math.floor(x.n / x.d);
    const fp = r(x.n - ip * x.d, x.d);
    const f = isDouble ? r(2) : r(1, 2);
    const op = isDouble ? '× 2' : '÷ 2';
    return [
      `Sépare ${fmt(x)} en deux morceaux : ${ip} et ${fmt(fp)}.`,
      `${isDouble ? 'Multiplie' : 'Prends la moitié de'} chaque morceau${isDouble ? ' par 2' : ''} : ${ip} ${op} = ${fmt(mul(r(ip), f))} et ${fmt(fp)} ${op} = ${fmt(mul(fp, f))}.`,
      `Regroupe les deux morceaux : **${fmt(res)}**.`,
    ];
  };

  /** Niveaux 1 et 2 : choisir le double ou la moitié parmi 3 ou 4 propositions. */
  const choixDoubleMoitie = (rng: Rng, level: number): QuestionDraft => {
    const x = exactDecimal(rng, 1, 9, 1);
    const isDouble = level === 1 || rng.int(0, 1) === 0;
    const base = isDouble ? x : mul(x, r(2));
    const res = isDouble ? mul(x, r(2)) : x;
    const cand = [
      {
        v: isDouble ? mul(base, r(1, 2)) : mul(base, r(2)),
        why: isDouble ? 'C’est la moitié : le double est plus grand.' : 'C’est le double : la moitié est plus petite.',
      },
      { v: mul(res, r(10)), why: 'Regarde la virgule : elle ne se déplace pas quand on double ou qu’on partage en 2.' },
      { v: mul(res, r(1, 10)), why: 'Le résultat est trop petit : estime-le avec les nombres entiers.' },
    ];
    const wrong = cand
      .filter((c) => 100 % c.v.d === 0 && fmt(c.v) !== fmt(res))
      .slice(0, level === 1 ? 2 : 3)
      .map((c) => ({ label: fmt(c.v), why: c.why }));
    return {
      prompt: `${isDouble ? 'Quel est le double' : 'Quelle est la moitié'} de ${fmt(base)} ?`,
      ...choice(rng, fmt(res), wrong),
      hint: isDouble ? 'Le double, c’est 2 fois le nombre.' : 'La moitié, c’est le partage en 2 parts égales.',
      steps: etapesDM(isDouble, base, res),
      targetSeconds: 20,
    };
  };

  /** Niveau 4 : « le double de … est y » ou « la moitié de … est y » (opération inverse). */
  const completerDoubleMoitie = (rng: Rng): QuestionDraft => {
    const x = exactDecimal(rng, 1, 9, rng.int(1, 2));
    const isDouble = rng.int(0, 1) === 0;
    // « le double de … est y » : on cherche la moitié de y ; « la moitié de … est y » : on cherche le double.
    const y = isDouble ? mul(x, r(2)) : x;
    const res = isDouble ? x : mul(x, r(2));
    return {
      prompt: `Complète : ${isDouble ? 'le double' : 'la moitié'} de … est ${fmt(y)}.`,
      answer: num(res),
      traps: traps(res, [
        [isDouble ? mul(y, r(2)) : mul(y, r(1, 2)), 'Tu as refait la même opération : ici, fais l’opération inverse.'],
        [mul(res, r(10)), 'La virgule ne se déplace pas : compare avec le nombre donné.'],
      ]),
      hint: isDouble
        ? 'Cherche le nombre dont le double est donné : partage en 2.'
        : 'Cherche le nombre dont la moitié est donnée : double-la.',
      steps: [
        isDouble
          ? `Lis bien : le double de … est ${fmt(y)}, donc le nombre cherché est plus petit.`
          : `Lis bien : la moitié de … est ${fmt(y)}, donc le nombre cherché est plus grand.`,
        isDouble
          ? `Fais l’opération inverse : prends la moitié de ${fmt(y)}.`
          : `Fais l’opération inverse : double ${fmt(y)}.`,
        `Écris le nombre : **${fmt(res)}**.`,
      ],
      targetSeconds: 30,
    };
  };

  /** Niveau 5 : un problème en contexte (double ou moitié). */
  const contexteDoubleMoitie = (rng: Rng): QuestionDraft => {
    const scene = rng.pick([
      {
        t: (x: string) =>
          `Une recette pour 2 personnes demande ${x} kg de farine. Léa la prépare pour 4 personnes. Combien de kilogrammes de farine faut-il ?`,
        up: true,
        u: 'kg',
        min: 1,
        max: 4,
      },
      {
        t: (x: string) => `Une bouteille contient ${x} L de jus. Tom en boit la moitié. Combien de litres a-t-il bu ?`,
        up: false,
        u: 'L',
        min: 1,
        max: 4,
      },
      {
        t: (x: string) =>
          `Un ruban mesure ${x} m. Inès le coupe en deux morceaux égaux. Quelle est la longueur d’un morceau, en mètres ?`,
        up: false,
        u: 'm',
        min: 2,
        max: 9,
      },
      {
        t: (x: string) => `Un gâteau pèse ${x} kg. Sa copie, deux fois plus grosse, pèse combien de kilogrammes ?`,
        up: true,
        u: 'kg',
        min: 1,
        max: 4,
      },
    ]);
    const x = exactDecimal(rng, scene.min, scene.max, 2);
    const base = scene.up ? x : mul(x, r(2));
    const res = scene.up ? mul(x, r(2)) : x;
    return {
      prompt: scene.t(fmt(base)),
      answer: num(res, scene.u),
      traps: traps(res, [
        [
          scene.up ? mul(base, r(1, 2)) : mul(base, r(2)),
          scene.up
            ? 'Il faut plus de farine ou un objet plus gros : on double.'
            : 'Il s’agit d’un partage en 2 : le résultat est plus petit.',
        ],
        [mul(res, r(10)), 'La virgule ne se déplace pas : compare avec la quantité de départ.'],
      ]),
      hint: scene.up ? 'Cherche ce qu’il faut doubler.' : 'Cherche ce qu’il faut partager en 2.',
      steps: [
        scene.up
          ? 'Lis la question : on veut 2 fois plus, donc le double.'
          : 'Lis la question : on partage en 2, donc la moitié.',
        scene.up
          ? `Multiplie chaque morceau de ${fmt(base)} par 2.`
          : `Prends la moitié de chaque morceau de ${fmt(base)}.`,
        `Écris la réponse avec son unité : **${fmt(res)} ${scene.u}**.`,
      ],
      targetSeconds: 45,
    };
  };

  const doubleMoitie = N(
    id('double-moitie'),
    'Double et moitié d’un décimal',
    'Calculer le double d’un nombre décimal dans des cas simples ; calculer la moitié d’un nombre décimal dans des cas simples',
    [
      'Le **double**, c’est 2 fois le nombre : le double de 3,5 est 7.',
      'La moitié, c’est le partage en 2 parts égales : la moitié de 3,5 est 1,75.',
      'Double chaque morceau (unités, dixièmes), puis regroupe.',
    ],
    (rng, level) => {
      const half = (d: number) => exactDecimal(rng, 1, 9, d);
      if (level <= 2) return choixDoubleMoitie(rng, level);
      if (level === 3) {
        const x = half(rng.int(1, 2));
        const isDouble = rng.int(0, 1) === 0;
        const base = isDouble ? x : mul(x, r(2));
        const res = isDouble ? mul(x, r(2)) : x;
        return {
          prompt: `Calcule ${isDouble ? 'le double' : 'la moitié'} de ${fmt(base)}.`,
          answer: num(res),
          traps: traps(res, [
            [isDouble ? mul(base, r(1, 2)) : mul(base, r(2)), isDouble ? 'C’est la moitié.' : 'C’est le double.'],
            [mul(res, r(10)), 'La virgule ne se déplace pas : compare avec le nombre de départ.'],
          ]),
          hint: isDouble ? 'Double chaque morceau du nombre.' : 'Prends la moitié de chaque morceau du nombre.',
          steps: etapesDM(isDouble, base, res),
          targetSeconds: 20,
        };
      }
      if (level === 4) return completerDoubleMoitie(rng);
      return contexteDoubleMoitie(rng);
    },
    { mental: true },
  );

  // ——— Calcul mental : diviser un entier par 4 ou par 8 ———

  const diviser48 = N(
    id('diviser-4-8'),
    'Diviser par 4 ou par 8',
    'Diviser un nombre entier par 4 ou par 8',
    [
      'Pour diviser par 4, prends la moitié, puis encore la moitié : 36 ÷ 4 = 18 ÷ 2 = 9.',
      'Pour diviser par 8, prends la moitié trois fois.',
    ],
    (rng, level) => {
      const by = level === 1 ? 4 : rng.pick([4, 8]);
      const times = by === 4 ? 2 : 3;
      const halves = (n: number) => {
        const out = [n];
        for (let i = 0; i < times; i++) out.push((out.at(-1) ?? n) / 2);
        return out;
      };
      const chain = (n: number) => halves(n).map(big).join(' → ');
      if (level <= 2) {
        const q = level === 1 ? rng.int(3, 20) : rng.int(3, 24);
        const n = q * by;
        const cand = [
          [n / 2, 'C’est la moitié seulement : il faut diviser par 2 encore.'],
          [
            by === 4 ? n / 8 : n / 4,
            by === 4
              ? 'Tu as divisé trop de fois : 4, c’est deux moitiés seulement.'
              : 'Il manque une moitié : 8, c’est trois moitiés.',
          ],
          [n - by, `Tu as enlevé ${by} : ici, il faut diviser.`],
          [q + 1, `Presque : vérifie en multipliant ta réponse par ${by}.`],
        ] as const;
        return {
          prompt: `Combien font ${big(n)} ÷ ${by} ?`,
          ...choice(rng, big(q), faux(q, cand, level === 1 ? 2 : 3)),
          hint: by === 4 ? 'Prends la moitié, puis encore la moitié.' : 'Prends la moitié, trois fois de suite.',
          steps: [
            `Regarde le diviseur : ${by}, c’est ${times} fois « diviser par 2 ».`,
            `Prends la moitié de ${big(n)}, puis recommence : ${chain(n)}.`,
            `Écris le dernier nombre : **${big(q)}**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 3) {
        const q = rng.int(12, 125);
        const n = q * by;
        return {
          prompt: `Calcule ${big(n)} ÷ ${by}.`,
          answer: num(q),
          traps: traps(r(q), [
            [n / 2, 'C’est la moitié seulement.'],
            [
              by === 4 ? r(n, 8) : r(n, 4),
              by === 4
                ? 'Tu as pris trop de moitiés : 4, c’est deux moitiés.'
                : 'Il manque une moitié : 8, c’est trois moitiés.',
            ],
          ]),
          hint: `Prends la moitié ${times} fois de suite.`,
          steps: [
            `Prends la moitié de ${big(n)}.`,
            `Continue jusqu’à avoir pris ${times} moitiés : ${chain(n)}.`,
            `Écris le dernier nombre : **${big(q)}**.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level === 4) {
        // Quotient décimal : reste 1, 2 ou 3 pour 4 (,25 ,5 ,75) ; reste 2, 4 ou 6 pour 8 (,25 ,5 ,75).
        const rest = by === 4 ? rng.int(1, 3) : rng.pick([2, 4, 6]);
        const q = rng.int(5, 40);
        const n = q * by + rest;
        const res = r(n, by);
        return {
          prompt: `Calcule ${n} ÷ ${by}. Écris le résultat avec une virgule.`,
          answer: num(res),
          traps: traps(res, [
            [q, `${by} × ${q} = ${q * by}, mais il reste ${rest} à partager aussi.`],
            [dec(q * 10 + rest, 1), `Le reste ${rest} n’est pas des dixièmes : ${rest} unités à partager en ${by}.`],
          ]),
          hint: `Divise d’abord ${q * by}, puis partage le reste ${rest}.`,
          steps: [
            `Cherche la partie entière : ${by} × ${q} = ${q * by}.`,
            `Partage le reste : ${rest} ÷ ${by} = ${fmt(r(rest, by))}.`,
            `Ajoute : ${q} + ${fmt(r(rest, by))} = **${fmt(res)}**.`,
          ],
          targetSeconds: 40,
        };
      }
      const k = rng.pick([4, 8]);
      const q = rng.int(12, 60);
      const rest = k === 4 ? rng.pick([1, 2, 3]) : rng.pick([2, 4, 6]);
      const n = q * k + rest;
      const res = r(n, k);
      const scene = rng.pick([
        { t: `${k} amis se partagent ${n} € à parts égales. Combien d’euros reçoit chaque ami ?`, u: '€' },
        {
          t: `Une corde de ${n} m est coupée en ${k} morceaux égaux. Quelle est la longueur d’un morceau, en mètres ?`,
          u: 'm',
        },
      ]);
      return {
        prompt: scene.t,
        answer: num(res, scene.u),
        traps: traps(res, [
          [q, `Il reste ${rest} à partager : le résultat n’est pas un nombre entier.`],
          [dec(q * 10 + rest, 1), `Le reste ${rest} n’est pas des dixièmes : ${rest} unités à partager en ${k}.`],
        ]),
        hint: `Divise ${q * k}, puis partage ce qui reste.`,
        steps: [
          `Lis la question : un partage en ${k} parts égales, donc une division par ${k}.`,
          `Cherche la partie entière : ${k} × ${q} = ${q * k}, et il reste ${rest}.`,
          `Partage le reste : ${rest} ÷ ${k} = ${fmt(r(rest, k))}. Réponse : **${scene.u === '€' ? euros(res) : fmt(res)} ${scene.u}**.`,
        ],
        targetSeconds: 50,
      };
    },
    { mental: true },
  );

  // ——— Calcul mental : multiplier un décimal par 5 ou par 50 ———

  const foisCinq = N(
    id('fois-5-50'),
    'Multiplier un décimal par 5 ou par 50',
    'Multiplier un nombre décimal par 5 ; multiplier un nombre décimal par 50',
    [
      'Multiplier par 5, c’est multiplier par 10, puis prendre la moitié : 2,64 × 5 = 26,4 ÷ 2 = 13,2.',
      'Multiplier par 50, c’est multiplier par 100, puis prendre la moitié.',
    ],
    (rng, level) => {
      const by = level === 1 ? 5 : rng.pick([5, 50]);
      const big10 = by === 5 ? 10 : 100;
      const x = exactDecimal(rng, level <= 2 ? 2 : 1, level === 4 ? 19 : 9, level === 4 ? 2 : 1);
      const res = mul(x, r(by));
      const stepsOf = (v: Rational, p: Rational) => [
        `Multiplie par ${big10} : ${fmt(v)} × ${big10} = ${fmt(mul(v, r(big10)))}.`,
        `Prends la moitié du résultat : ${fmt(mul(v, r(big10)))} ÷ 2 = ${fmt(p)}.`,
        `Écris le produit : **${fmt(p)}**.`,
      ];
      if (level <= 2) {
        const cand: readonly (readonly [Rational, string])[] = [
          [mul(x, r(big10)), `C’est × ${big10} : il faut ensuite prendre la moitié.`],
          [
            mul(x, r(by * 10)),
            `Un rang de trop : estime d’abord, ${Math.round(toNumber(x))} × ${by} = ${Math.round(toNumber(x)) * by}.`,
          ],
          by === 5
            ? [mul(x, r(1, 2)), 'C’est la moitié de ton nombre : multiplie d’abord par 10, puis prends la moitié.']
            : [mul(x, r(5)), 'Tu as multiplié par 5 : ici, c’est par 50 (× 100, puis la moitié).'],
        ];
        const wrong = cand
          .map(([v, why]) => ({ label: fmt(v), why, ok: !(v.n === res.n && v.d === res.d) && 100 % v.d === 0 }))
          .filter((c) => c.ok)
          .slice(0, level === 1 ? 2 : 3)
          .map(({ label, why }) => ({ label, why }));
        return {
          prompt: `Combien font ${fmt(x)} × ${by} ?`,
          ...choice(rng, fmt(res), wrong),
          hint: `Pense à ${by} = ${big10} ÷ 2.`,
          steps: stepsOf(x, res),
          targetSeconds: 20,
        };
      }
      if (level === 3) {
        return {
          prompt: `Calcule ${fmt(x)} × ${by}.`,
          answer: num(res),
          traps: traps(res, [
            [mul(x, r(big10)), `C’est × ${big10} : il faut ensuite prendre la moitié.`],
            [mul(res, r(10)), 'Un rang de trop : compare avec une estimation.'],
          ]),
          hint: `Pense à ${by} = ${big10} ÷ 2.`,
          steps: stepsOf(x, res),
          targetSeconds: 25,
        };
      }
      if (level === 4) {
        return {
          prompt: `Calcule ${fmt(x)} × ${by}.`,
          answer: num(res),
          traps: traps(res, [
            [mul(x, r(big10)), `C’est × ${big10} : il faut ensuite prendre la moitié.`],
            [mul(res, r(1, 10)), 'Un rang de trop à droite : compare avec une estimation.'],
          ]),
          hint: `Pense à ${by} = ${big10} ÷ 2, même avec des centièmes.`,
          steps: stepsOf(x, res),
          targetSeconds: 35,
        };
      }
      const scene = rng.pick([
        {
          t: (p: string, n: number) =>
            `Un stylo coûte ${p} €. Ma classe en achète ${n}. Combien d’euros la classe paie-t-elle ?`,
          u: '€',
        },
        {
          t: (p: string, n: number) =>
            `Un tuyau mesure ${p} m. On met ${n} tuyaux bout à bout. Quelle longueur obtient-on, en mètres ?`,
          u: 'm',
        },
      ]);
      const n = rng.pick([5, 50]);
      const p = exactDecimal(rng, 1, 9, 1);
      const tot = mul(p, r(n));
      return {
        prompt: scene.t(scene.u === '€' ? euros(p) : fmt(p), n),
        answer: num(tot, scene.u),
        traps: traps(tot, [
          [mul(p, r(n === 5 ? 10 : 100)), `C’est × ${n === 5 ? 10 : 100} : il faut aussi prendre la moitié.`],
          [
            mul(p, r(n === 5 ? 1 : 5)),
            n === 5
              ? 'C’est la moitié de ton nombre : multiplie d’abord par 10.'
              : 'Tu as multiplié par 5 : il y a 50 objets.',
          ],
        ]),
        hint: `Pense à ${n} = ${n === 5 ? 10 : 100} ÷ 2.`,
        steps: [
          `Lis la question : ${n} objets identiques, donc une multiplication par ${n}.`,
          `Multiplie par ${n === 5 ? 10 : 100}, puis prends la moitié : ${fmt(mul(p, r(n === 5 ? 10 : 100)))} ÷ 2.`,
          `Écris la réponse avec son unité : **${fmt(tot)} ${scene.u}**.`,
        ],
        targetSeconds: 45,
      };
    },
    { mental: true },
  );

  // ——— Les nombres entiers : diviseurs communs ———

  const diviseursDe = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
  const liste = (xs: readonly number[]) => xs.join(', ');

  const diviseursCommuns = N(
    id('diviseurs-communs'),
    'Diviseurs d’un nombre et diviseurs communs',
    'Déterminer tous les diviseurs d’un nombre entier inférieur ou égal à 30 ; déterminer les diviseurs communs à deux nombres entiers inférieurs ou égaux à 30',
    [
      'Un **diviseur** de 6 est un nombre qui tombe juste dans 6, sans reste : 1, 2, 3 et 6.',
      'Un diviseur commun à 6 et 9 divise les deux : 1 et 3.',
      'Cherche par paires : 1 × 6 et 2 × 3.',
    ],
    (rng, level) => {
      const pool = [12, 16, 18, 20, 24, 28, 30, 15, 21, 27, 25, 14, 10, 8, 9];
      const pair = () => {
        for (;;) {
          const a = rng.pick(pool);
          const b = rng.pick(pool);
          if (a < b && diviseursDe(a).filter((d) => b % d === 0).length >= 2) return [a, b] as const;
        }
      };
      if (level === 1) {
        const n = rng.pick([12, 18, 20, 24, 28, 30]);
        const ds = diviseursDe(n).filter((d) => d > 1 && d < n);
        const good = rng.pick(ds);
        const bad: number[] = [];
        for (let d = 2; d < 10 && bad.length < 2; d++) if (n % d !== 0 && d !== good) bad.push(d);
        return {
          prompt: `Lequel de ces nombres est un diviseur de ${n} ?`,
          ...choice(
            rng,
            String(good),
            bad.map((d) => ({
              label: String(d),
              why: `${n} = ${d} × ${Math.floor(n / d)} + ${n % d} : il reste ${n % d}, donc ${d} n’est pas un diviseur.`,
            })),
          ),
          hint: 'Un diviseur tombe juste : la division ne laisse pas de reste.',
          steps: [
            `Essaie chaque nombre : divise ${n} par lui.`,
            'Garde celui qui ne laisse pas de reste.',
            `Réponds : **${good}**, car ${n} = ${good} × ${n / good}.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 2) {
        const [a, b] = pair();
        const com = diviseursDe(a).filter((d) => b % d === 0 && d > 1);
        const good = rng.pick(com);
        const onlyA = diviseursDe(a).filter((d) => b % d !== 0);
        const onlyB = diviseursDe(b).filter((d) => a % d !== 0);
        const wrong = [
          onlyA[onlyA.length - 1],
          onlyB[0],
          [...Array.from({ length: 12 }, (_, i) => i + 2)].find((d) => a % d !== 0 && b % d !== 0),
        ]
          .filter((d): d is number => d !== undefined && d !== good)
          .map((d) => ({
            label: String(d),
            why:
              a % d === 0
                ? `${d} divise ${a}, mais pas ${b}.`
                : b % d === 0
                  ? `${d} divise ${b}, mais pas ${a}.`
                  : `${d} ne divise ni ${a} ni ${b}.`,
          }));
        return {
          prompt: `Lequel de ces nombres est un diviseur commun de ${a} et de ${b} ?`,
          ...choice(rng, String(good), wrong),
          hint: 'Il doit tomber juste dans les deux nombres.',
          steps: [
            `Essaie un nombre dans ${a}, puis dans ${b}.`,
            'Garde celui qui tombe juste dans les deux.',
            `Réponds : **${good}**, car ${a} = ${good} × ${a / good} et ${b} = ${good} × ${b / good}.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level === 3) {
        const n = rng.pick([12, 16, 18, 20, 24, 28, 30, 21, 25, 14, 10, 15]);
        const ds = diviseursDe(n);
        return {
          prompt: `Combien le nombre ${n} a-t-il de diviseurs ?`,
          answer: num(ds.length),
          traps: traps(r(ds.length), [
            [ds.length - 2, `Tu as oublié 1 et ${n} : ils divisent aussi ${n}.`],
            [ds.length - 1, `N’oublie pas 1 et ${n} : ils divisent aussi ${n}.`],
          ]),
          hint: 'Cherche par paires : 1 × le nombre, puis 2 ×, 3 ×…',
          steps: [
            `Cherche les paires de nombres qui font ${n} : ${ds
              .filter((d) => d * d <= n)
              .map((d) => `${d} × ${n / d}`)
              .join(', ')}.`,
            `Écris tous les diviseurs : ${liste(ds)}.`,
            `Compte-les : **${ds.length}** diviseurs.`,
          ],
          targetSeconds: 40,
        };
      }
      if (level === 4) {
        const [a, b] = pair();
        const com = diviseursDe(a).filter((d) => b % d === 0);
        const best = com.at(-1) ?? 1;
        return {
          prompt: `Quel est le plus grand diviseur commun de ${a} et de ${b} ?`,
          answer: num(best),
          traps: traps(r(best), [
            [a, `${a} ne divise pas ${b}.`],
            [
              com.length > 1 ? (com[com.length - 2] ?? 1) : 2,
              `Ce diviseur commun est plus petit : cherche le plus grand.`,
            ],
          ]),
          hint: 'Écris les diviseurs de chaque nombre, puis repère les communs.',
          steps: [
            `Écris les diviseurs de ${a} : ${liste(diviseursDe(a))}.`,
            `Écris les diviseurs de ${b} : ${liste(diviseursDe(b))}.`,
            `Garde les communs (${liste(com)}), puis le plus grand : **${best}**.`,
          ],
          targetSeconds: 50,
        };
      }
      const [a, b] = pair();
      const com = diviseursDe(a).filter((d) => b % d === 0);
      const best = com.at(-1) ?? 1;
      return {
        prompt: `Lou a ${a} billes rouges et ${b} billes bleues. Il fait des sacs identiques, sans reste, avec des billes rouges et des billes bleues dans chaque sac. Combien de sacs peut-il faire, au plus ?`,
        answer: num(best),
        traps: traps(r(best), [
          [a + b, 'Ce nombre est le total de billes, pas le nombre de sacs.'],
          [1, 'Un seul sac marche, mais on cherche le plus grand nombre de sacs possible.'],
        ]),
        hint: 'Le nombre de sacs doit diviser les deux nombres de billes.',
        steps: [
          `Cherche les diviseurs de ${a} : ${liste(diviseursDe(a))}.`,
          `Cherche ceux de ${b} : ${liste(diviseursDe(b))}.`,
          `Garde les communs (${liste(com)}), puis le plus grand : **${best} sacs**.`,
        ],
        targetSeconds: 60,
      };
    },
    { mental: true },
  );

  // ——— Probabilités : deux épreuves, tableau ou arbre ———

  const scenes = [
    {
      a: 'un fruit (pomme, poire ou banane)',
      b: 'une boisson (eau ou jus)',
      A: ['la pomme', 'la poire', 'la banane'],
      B: ['l’eau', 'le jus'],
    },
    {
      a: 'un tee-shirt (rouge, bleu ou vert)',
      b: 'un short (noir ou blanc)',
      A: ['le tee-shirt rouge', 'le tee-shirt bleu', 'le tee-shirt vert'],
      B: ['le short noir', 'le short blanc'],
    },
    {
      a: 'un parfum de glace (vanille, fraise ou chocolat)',
      b: 'un contenant (cornet ou pot)',
      A: ['la vanille', 'la fraise', 'le chocolat'],
      B: ['le cornet', 'le pot'],
    },
  ] as const;

  const deuxEpreuves = N(
    id('deux-epreuves'),
    'Deux épreuves : tableau et arbre',
    'Dans des situations d’équiprobabilité, recenser toutes les issues possibles d’une expérience aléatoire en deux étapes dans un tableau ou dans un arbre afin de déterminer des probabilités',
    [
      'Pour deux épreuves à la suite, écris les issues dans un tableau : une ligne pour la 1re épreuve, une colonne pour la 2e.',
      'Avec 2 faces de pièce et 3 couleurs, il y a 2 × 3 = 6 issues.',
      'Compte ensuite celles qui conviennent : « a chances sur b ».',
    ],
    (rng, level) => {
      if (level === 1) {
        const [n1, n2] = rng.pick([
          [2, 2],
          [2, 3],
          [2, 4],
          [3, 3],
          [2, 6],
          [3, 4],
        ] as const);
        const nom = (n: number) =>
          n === 2 ? 'une pièce (pile ou face)' : n === 3 ? 'une roue à 3 secteurs égaux' : `un dé à ${n} faces`;
        const p = n1 * n2;
        const cand = [
          [n1 + n2, 'Tu as additionné : chaque issue de la 1re épreuve se combine avec chaque issue de la 2e.'],
          [p - 1, 'Il manque une case du tableau : compte toutes les lignes et toutes les colonnes.'],
          [p + n1, 'Trop d’issues : chaque case du tableau ne compte qu’une fois.'],
          [Math.max(n1, n2), 'Ça ne compte que les issues d’une seule épreuve.'],
        ] as const;
        return {
          prompt: `On lance ${nom(n1)}, puis ${nom(n2)}. Combien d’issues possibles y a-t-il ?`,
          ...choice(rng, big(p), faux(p, cand, 2)),
          hint: 'Dessine un tableau : lignes pour la 1re épreuve, colonnes pour la 2e.',
          steps: [
            `Compte les issues de la 1re épreuve : ${n1}. Compte celles de la 2e : ${n2}.`,
            'Imagine un tableau : lignes pour la 1re épreuve, colonnes pour la 2e.',
            `Compte les cases : ${n1} × ${n2} = **${p}** issues.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 2) {
        const m = rng.pick([3, 4]);
        const s = rng.int(3, m + 2);
        const rows = [
          ['+', ...Array.from({ length: m }, (_, j) => String(j + 1))],
          ...Array.from({ length: m }, (_, i) => [
            String(i + 1),
            ...Array.from({ length: m }, (_, j) => String(i + j + 2)),
          ]),
        ];
        const count = Array.from({ length: m * m }, (_, k) => Math.floor(k / m) + (k % m) + 2).filter(
          (v) => v === s,
        ).length;
        const cand = [
          [m * m, 'C’est le nombre total de cases : on cherche seulement celles qui contiennent ce nombre.'],
          [1, 'Une seule case ? Relis tout le tableau : ce nombre apparaît peut-être ailleurs.'],
          [count + 1, 'Trop de cases : relis chaque ligne en suivant le nombre cherché.'],
          [count - 1, 'Il y en a davantage : relis chaque ligne en suivant le nombre cherché.'],
        ] as const;
        return {
          prompt: `Deux roues numérotées de 1 à ${m} tournent. Le tableau donne la somme des deux nombres obtenus. Combien de cases contiennent ${s} ?`,
          figure: { kind: 'table', header: true, rows },
          ...choice(rng, big(count), faux(count, cand, 3)),
          hint: 'Parcours le tableau ligne par ligne et repère le nombre cherché.',
          steps: [
            `Repère le nombre cherché dans la question : ${s}.`,
            'Regarde chaque ligne. Note chaque case qui contient ce nombre.',
            `Compte les cases notées : **${count}**.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level === 3) {
        const m = rng.pick([4, 6]);
        const s = rng.int(3, m + 1);
        const count = Array.from({ length: m * m }, (_, k) => Math.floor(k / m) + (k % m) + 2).filter(
          (v) => v === s,
        ).length;
        return {
          prompt: `On lance deux dés à ${m} faces numérotées de 1 à ${m}. On additionne les deux nombres. Combien d’issues donnent une somme de ${s} ?`,
          answer: num(count),
          traps: traps(r(count), [
            [m * m, `C’est le nombre total d’issues : seules celles de somme ${s} comptent.`],
            [
              1,
              `${s} s’obtient de plusieurs façons, par exemple 1 + ${s - 1} et ${s - 1} + 1 : ces deux issues sont différentes.`,
            ],
          ]),
          hint: 'Écris les paires (1er dé, 2e dé) dont la somme vaut le nombre cherché.',
          steps: [
            `Écris le 1er nombre de 1 à ${m}.`,
            `Pour chacun, cherche le 2e nombre qui donne ${s} au total, s’il existe.`,
            `Compte les paires trouvées : **${count}**.`,
          ],
          targetSeconds: 45,
        };
      }
      if (level === 4) {
        const ev = rng.pick<{ t: string; a: number; b: number; w: readonly (readonly [number, string])[] }>([
          {
            t: 'On lance deux fois une pièce. Combien de chances sur 4 d’obtenir au moins un pile ?',
            a: 3,
            b: 4,
            w: [
              [1, 'Pile-pile compte, mais pile-face et face-pile aussi.'],
              [2, 'Compte aussi l’issue pile-pile.'],
            ],
          },
          {
            t: 'On lance deux dés à 6 faces. Combien de chances sur 36 d’obtenir deux nombres identiques ?',
            a: 6,
            b: 36,
            w: [
              [1, 'Il y a un double pour chaque nombre de 1 à 6.'],
              [12, 'Chaque double (1-1, 2-2…) ne compte qu’une fois.'],
            ],
          },
          {
            t: 'On lance deux dés à 4 faces. Combien de chances sur 16 d’obtenir deux nombres identiques ?',
            a: 4,
            b: 16,
            w: [
              [1, 'Il y a un double pour chaque nombre de 1 à 4.'],
              [8, 'Chaque double (1-1, 2-2…) ne compte qu’une fois.'],
            ],
          },
          {
            t: 'On lance deux fois une pièce. Combien de chances sur 4 d’obtenir deux résultats différents ?',
            a: 2,
            b: 4,
            w: [
              [1, 'Pile-face et face-pile sont deux issues différentes.'],
              [3, 'Pile-pile et face-face ne conviennent pas.'],
            ],
          },
          {
            t: 'On lance une pièce, puis un dé à 6 faces. Combien de chances sur 12 d’obtenir pile et un nombre pair ?',
            a: 3,
            b: 12,
            w: [
              [1, 'Les nombres pairs sont 2, 4 et 6 : compte-les tous avec pile.'],
              [6, 'Six issues donnent pile, mais seules celles avec un nombre pair conviennent.'],
            ],
          },
          {
            t: 'On lance deux dés à 4 faces. Combien de chances sur 16 d’obtenir une somme égale à 5 ?',
            a: 4,
            b: 16,
            w: [
              [2, '1 + 4 et 4 + 1 sont deux issues, comme 2 + 3 et 3 + 2 : compte-les toutes.'],
              [5, '5 est la somme cherchée, pas le nombre d’issues qui conviennent.'],
            ],
          },
          {
            t: 'On lance deux fois une pièce. Combien de chances sur 4 d’obtenir deux fois face ?',
            a: 1,
            b: 4,
            w: [
              [2, 'Face-pile et pile-face ne donnent pas deux fois face.'],
              [3, 'Une seule issue donne face puis face.'],
            ],
          },
        ]);
        return {
          prompt: ev.t,
          answer: num(ev.a),
          traps: traps(r(ev.a), ev.w),
          hint: 'Écris toutes les issues dans un tableau, puis compte celles qui conviennent.',
          steps: [
            `Écris toutes les issues possibles : il y en a ${ev.b}.`,
            'Écarte les issues qui ne conviennent pas à la question.',
            `Compte celles qui restent : **${ev.a}** chances sur ${ev.b}.`,
          ],
          targetSeconds: 50,
        };
      }
      const sc = rng.pick(scenes);
      const k = rng.int(1, 2);
      const m = rng.int(1, 2);
      const A = rng.shuffle([...sc.A]).slice(0, k);
      const B = rng.shuffle([...sc.B]).slice(0, m);
      const a = k * m;
      const phrase =
        m === 2
          ? `${A.join(' ou ')} (peu importe le second choix)`
          : k === 1
            ? `${A[0]} avec ${B[0]}`
            : `${A[0]} ou ${A[1]}, et dans les deux cas ${B[0]}`;
      return {
        prompt: `Noa choisit au hasard ${sc.a} et ${sc.b}. Combien de chances sur 6 qu’elle prenne ${phrase} ?`,
        answer: num(a),
        traps: traps(r(a), [
          [1, 'Compte toutes les issues qui conviennent, pas seulement la première.'],
          [6, 'C’est le nombre total d’issues : seules celles de la question comptent.'],
          [k + m, 'Il faut multiplier les choix, pas les additionner.'],
        ]),
        hint: 'Dessine un arbre : trois branches, puis deux branches au bout de chacune.',
        steps: [
          'Dessine un arbre : 3 branches, puis 2 branches au bout de chacune. Il y a 6 issues.',
          'Suis les branches qui correspondent à la question.',
          `Compte-les : **${a}** chance${a > 1 ? 's' : ''} sur 6.`,
        ],
        targetSeconds: 60,
      };
    },
  );

  return {
    nombres: [diviseursCommuns],
    'calcul-mental': [foisRangs, doubleMoitie, diviser48, foisCinq],
    probabilites: [deuxEpreuves],
  };
}
