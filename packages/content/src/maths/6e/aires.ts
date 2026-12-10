import { num, traps } from '../../build.ts';
import { add, dec, fmt, mul, r, sub, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Figure, QuestionDraft } from '../../types.ts';
import { bossOf } from '../kit.ts';
import { S, C, cinqNiveaux, convert, qcm } from './commun.ts';

// ——— Aires (lot ma-6e-n04 : 5 niveaux par notion) ———

const cm2 = (n: number) => `${fmt(n)} cm^2`;

/** Rectangle dont l’aire et le périmètre diffèrent (sinon les propositions se confondraient). */
function rectangle(rng: Rng, max: number) {
  for (;;) {
    const L = rng.int(4, max);
    const l = rng.int(2, L - 1);
    if (L * l !== 2 * (L + l)) return { L, l };
  }
}

const RECTANGLES = ['une carte', 'une affiche', 'une couverture de cahier', 'un tapis de souris', 'une étiquette'];
const SOLS = ['une chambre', 'un potager', 'une terrasse', 'un préau', 'une scène'];
const CARRES = ['un carreau de carrelage', 'un sous-verre', 'un mouchoir', 'un autocollant', 'un carton'];

const aireRectangle = cinqNiveaux(
  S(
    'm6-aire-rectangle',
    'Aire du carré et du rectangle',
    'Connaître la formule de l’aire d’un carré ou d’un rectangle',
    [
      'L’**aire** mesure la surface : rectangle = longueur × largeur, carré = côté × côté.',
      'Les deux longueurs doivent être dans la même unité, et l’aire s’écrit en cm^2, dm^2 ou m^2.',
    ],
    (rng, level) => {
      if (level === 1) {
        const square = rng.int(0, 1) === 0;
        const c = rng.int(5, 12);
        const { L, l } = rectangle(rng, 12);
        const [good, what] = square
          ? [`${c} × ${c}`, `${rng.pick(CARRES)} carré de côté ${c} cm`]
          : [`${L} × ${l}`, `${rng.pick(RECTANGLES)} rectangulaire de ${L} cm sur ${l} cm`];
        return {
          prompt: `Choisis le calcul qui donne l’aire d’${what}.`,
          ...qcm(
            rng,
            3,
            good,
            square
              ? [
                  [`4 × ${c}`, 'Ce calcul donne le périmètre, c’est-à-dire le tour du carré.'],
                  [`2 × ${c}`, 'Multiplie le côté par lui-même, pas par 2.'],
                ]
              : [
                  [`(${L} + ${l}) × 2`, 'Ce calcul donne le périmètre, c’est-à-dire le tour.'],
                  [`${L} + ${l}`, 'Une aire compte une surface : on multiplie les deux longueurs.'],
                ],
          ),
          hint: 'L’aire compte les carrés qui recouvrent l’intérieur, rangée par rangée.',
          steps: [
            'Repère la forme : un carré ou un rectangle.',
            'Pense aux carrés de 1 cm^2 rangés en lignes à l’intérieur.',
            `Multiplie le nombre par ligne par le nombre de lignes : **${good}**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 2) {
        const { L, l } = rectangle(rng, 15);
        const A = L * l;
        return {
          prompt: `Choisis l’aire d’un rectangle de longueur ${L} cm et de largeur ${l} cm.`,
          ...qcm(rng, 4, cm2(A), [
            [cm2(2 * (L + l)), 'Ce nombre vient du périmètre : tu as mesuré le tour.'],
            [`${A} cm`, 'Le calcul est bon, mais une aire s’écrit en cm^2.'],
            [cm2(L + l), 'Multiplie la longueur par la largeur au lieu d’additionner.'],
          ]),
          hint: 'Rappelle-toi la formule du rectangle, puis vérifie l’unité.',
          steps: [
            `Prends la longueur ${L} cm et la largeur ${l} cm.`,
            `Multiplie-les : ${L} × ${l} = ${A}.`,
            `Écris l’unité d’aire : **${cm2(A)}**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 3) {
        const square = rng.int(0, 2) === 0;
        const L = rng.int(6, 25);
        const l = square ? L : rng.int(2, L - 1);
        const A = L * l;
        const what = square
          ? `${rng.pick(CARRES)} carré de côté ${L} cm`
          : `${rng.pick(RECTANGLES)} de ${L} cm sur ${l} cm`;
        return {
          prompt: `Calcule l’aire, en cm^2, d’${what}.`,
          answer: num(A, 'cm^2'),
          traps: traps(r(A), [
            [2 * (L + l), 'Tu as calculé le périmètre. L’aire est le produit des deux côtés.'],
            [square ? 2 * L : L + l, square ? 'Multiplie le côté par lui-même.' : 'Multiplie au lieu d’additionner.'],
          ]),
          hint: square ? 'Pense à la formule du carré.' : 'Pense à la formule du rectangle.',
          steps: [
            square ? `Utilise la formule du carré : côté × côté.` : `Utilise la formule : longueur × largeur.`,
            `Remplace par les mesures : ${L} × ${l}.`,
            `Calcule et écris l’unité : **${cm2(A)}**.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level === 4) {
        if (rng.int(0, 1) === 0) {
          const L = dec(rng.int(2, 19) * 10 + rng.int(1, 9), 1);
          const l = rng.int(3, 9);
          const A = mul(L, r(l));
          return {
            prompt: `Calcule l’aire, en m^2, d’${rng.pick(SOLS)} rectangulaire de ${fmt(L)} m sur ${l} m.`,
            answer: num(A, 'm^2'),
            traps: traps(A, [
              [mul(add(L, r(l)), r(2)), 'Tu as calculé le périmètre. Multiplie les deux dimensions.'],
              [add(L, r(l)), 'Multiplie les deux dimensions au lieu de les additionner.'],
            ]),
            hint: 'La formule reste la même avec un nombre à virgule.',
            steps: [
              'Repère la longueur et la largeur, toutes deux en mètres.',
              `Multiplie : ${fmt(L)} × ${l}.`,
              `Écris le résultat en m^2 : **${fmt(A)} m^2**.`,
            ],
            targetSeconds: 40,
          };
        }
        const L = rng.int(6, 15);
        const l = rng.int(3, L - 1);
        const A = L * l;
        return {
          prompt: `Un rectangle a une aire de ${A} m^2 et une longueur de ${L} m. Écris sa largeur, en mètres.`,
          answer: num(l, 'm'),
          traps: traps(r(l), [
            [A - L, 'La largeur multipliée par la longueur doit donner l’aire : divise.'],
            [A * L, 'Tu cherches le facteur manquant : divise au lieu de multiplier.'],
          ]),
          hint: `Cherche le nombre qui, multiplié par ${L}, donne ${A}.`,
          steps: [
            `Écris la formule avec un trou : ${L} × … = ${A}.`,
            `Divise l’aire par la longueur : ${A} ÷ ${L} = ${l}.`,
            `Vérifie le produit, puis réponds : **${l} m**.`,
          ],
          targetSeconds: 45,
        };
      }
      const kind = rng.int(0, 2);
      if (kind === 0) {
        const L = dec(rng.int(11, 25), 1);
        const l = rng.int(3, 8) * 5;
        const Lcm = mul(L, r(100));
        const A = mul(Lcm, r(l));
        const planche = rng.pick(['une étagère', 'une planche', 'un banc', 'une tablette']);
        return {
          prompt: `Tu veux peindre le dessus d’${planche} de ${fmt(L)} m de long et ${l} cm de large. Calcule son aire en cm^2.`,
          answer: num(A, 'cm^2'),
          traps: traps(A, [
            [mul(L, r(l)), 'Les deux longueurs doivent être dans la même unité avant de multiplier.'],
            [mul(mul(L, r(10)), r(l)), 'Revois la conversion : 1 m = 100 cm.'],
          ]),
          hint: 'Mets d’abord les deux longueurs dans la même unité.',
          steps: [
            `Convertis la longueur : ${fmt(L)} m = ${fmt(Lcm)} cm.`,
            `Multiplie par la largeur : ${fmt(Lcm)} × ${l}.`,
            `Écris l’aire en cm^2 : **${fmt(A)} cm^2**.`,
          ],
          targetSeconds: 60,
        };
      }
      const L = rng.int(5, 12);
      const l = rng.int(4, 8);
      const c = rng.int(2, 3);
      if (kind === 1) {
        const A = L * l - c * c;
        return {
          prompt: `Une chambre rectangulaire mesure ${L} m sur ${l} m. Un tapis carré de ${c} m de côté est posé au sol. Calcule l’aire du sol non couverte, en m^2.`,
          answer: num(A, 'm^2'),
          traps: traps(r(A), [
            [L * l, 'Le tapis cache une partie du sol : retire son aire.'],
            [L * l - 4 * c, 'L’aire du tapis est côté × côté, pas 4 × côté.'],
          ]),
          hint: 'Calcule deux aires, puis compare ce qui reste.',
          steps: [
            `Calcule l’aire du sol : ${L} × ${l} = ${L * l} m^2.`,
            `Calcule l’aire du tapis : ${c} × ${c} = ${c * c} m^2.`,
            `Soustrais le tapis du sol : **${A} m^2**.`,
          ],
          targetSeconds: 60,
        };
      }
      const A = L * l + c * c;
      return {
        prompt: `Un jardin a une pelouse rectangulaire de ${L} m sur ${l} m et un potager carré de ${c} m de côté. Calcule l’aire de la pelouse et du potager réunis, en m^2.`,
        answer: num(A, 'm^2'),
        traps: traps(r(A), [
          [L * l + 4 * c, 'L’aire du potager est côté × côté, pas son tour.'],
          [2 * (L + l) + 4 * c, 'Tu as additionné des périmètres : calcule des aires.'],
        ]),
        hint: 'Calcule séparément l’aire de chaque partie.',
        steps: [
          `Calcule la pelouse : ${L} × ${l} = ${L * l} m^2.`,
          `Calcule le potager : ${c} × ${c} = ${c * c} m^2.`,
          `Additionne les deux aires : **${A} m^2**.`,
        ],
        targetSeconds: 60,
      };
    },
  ),
);

const UNITES = ['m', 'dm', 'cm'] as const;

/** Niveau 5 : convertir avant de calculer, en situation. */
function conversionEnSituation(rng: Rng): QuestionDraft {
  const grand = rng.int(2, 6);
  const petit = rng.int(12, 95);
  const kind = rng.pick(['reste', 'total', 'carres'] as const);
  const total = grand * 100;
  if (kind === 'carres') {
    const surface = dec(rng.int(11, 59), 1);
    const n = mul(surface, r(100));
    const objet = rng.pick(['un panneau', 'un mur', 'un sol', 'un podium']);
    return {
      prompt: `Tu recouvres ${objet} de ${fmt(surface)} m^2 avec des carrés de papier de 1 dm de côté, sans découpe. Écris le nombre de carrés.`,
      answer: num(n),
      traps: traps(n, [
        [mul(surface, r(10)), 'Un mètre carré contient 100 carrés de 1 dm de côté, pas 10.'],
        [mul(surface, r(10000)), 'Les carrés mesurent 1 dm de côté, pas 1 cm.'],
      ]),
      hint: 'Cherche l’aire d’un seul carré, puis exprime la grande surface avec la même unité.',
      steps: [
        'Remarque qu’un carré de papier a une aire de 1 dm^2.',
        `Convertis la surface : ${fmt(surface)} m^2 = ${fmt(n)} dm^2.`,
        `Compte un carré par dm^2 : **${fmt(n)}** carrés.`,
      ],
      targetSeconds: 60,
    };
  }
  const res = kind === 'reste' ? total - petit : total + petit;
  return {
    prompt:
      kind === 'reste'
        ? `Sur un mur de ${grand} m^2 à peindre, une affiche de ${petit} dm^2 reste en place. Calcule l’aire à peindre, en dm^2.`
        : `Tu couds une nappe de ${grand} m^2 et une serviette de ${petit} dm^2. Calcule l’aire totale de tissu, en dm^2.`,
    answer: num(res, 'dm^2'),
    traps: traps(r(res), [
      [kind === 'reste' ? grand * 10 - petit : grand * 10 + petit, '1 m^2 vaut 100 dm^2, pas 10.'],
      [
        kind === 'reste' ? Math.abs(grand - petit) : grand + petit,
        'Convertis avant de calculer : les unités diffèrent.',
      ],
    ]),
    hint: 'Mets les deux aires dans la même unité avant de calculer.',
    steps: [
      `Convertis ${grand} m^2 : cela fait ${total} dm^2.`,
      `${kind === 'reste' ? 'Soustrais' : 'Ajoute'} les ${petit} dm^2 : ${total} ${kind === 'reste' ? '−' : '+'} ${petit}.`,
      `Écris le résultat : **${res} dm^2**.`,
    ],
    targetSeconds: 60,
  };
}

const conversionsAire = cinqNiveaux(
  S(
    'm6-conversions-aire',
    'Convertir des aires',
    'Effectuer des conversions d’aire',
    [
      'Un carré de 1 m de côté contient 10 × 10 carrés de 1 dm de côté : 1 m^2 = 100 dm^2.',
      'D’une unité d’aire à la voisine (m^2, dm^2, cm^2), on multiplie ou on divise par 100.',
    ],
    (rng, level) => {
      const steps = (x: Rational, from: number, to: number, res: Rational) => [
        `Repère les unités : on passe des ${UNITES[from]}^2 aux ${UNITES[to]}^2.`,
        `${to > from ? 'Multiplie' : 'Divise'} par ${Math.abs(to - from) > 1 ? '100 puis encore par 100' : '100'} : l’unité d’arrivée est plus ${to > from ? 'petite' : 'grande'}.`,
        `Écris le résultat : ${fmt(x)} ${UNITES[from]}^2 = **${fmt(res)} ${UNITES[to]}^2**.`,
      ];
      const hintFor = (from: number, to: number) => {
        if (Math.abs(to - from) > 1) return 'Passe par les dm^2 : fais deux conversions, l’une après l’autre.';
        const [grand, petit] = Math.min(from, to) === 0 ? ['m', 'dm'] : ['dm', 'cm'];
        return `Dessine un carré de 1 ${grand} de côté et compte les carrés de 1 ${petit} qu’il contient.`;
      };
      const demo = (value: Rational, from: number, to: number) =>
        ({ kind: 'conversion', table: 'aire', value, from: `${UNITES[from]}^2`, to: `${UNITES[to]}^2` }) as const;
      if (level <= 2) {
        const from = level === 1 ? rng.int(0, 1) : rng.int(0, 2);
        const to = level === 1 ? from + 1 : from === 0 ? 1 : from === 2 ? 1 : rng.pick([0, 2]);
        const x = r(rng.int(2, level === 1 ? 9 : 60));
        const res = convert(x, from, to, 100);
        const show = (k: Rational) => `${fmt(mul(x, k))} ${UNITES[to]}^2`;
        const wrong: [string, string][] =
          level === 1
            ? [
                [show(r(10)), 'Un carré contient 10 rangées de 10 petits carrés : c’est 100, pas 10.'],
                [show(r(1000)), 'Compte 10 rangées de 10 petits carrés : cela fait 100.'],
              ]
            : [100, 10, 0.1, 0.01].flatMap((k) => {
                const label = show(k >= 1 ? r(k) : r(1, Math.round(1 / k)));
                const why =
                  k === 10 || k === 0.1
                    ? 'Pour les aires, le facteur est 100 et non 10.'
                    : 'Tu as pris le bon facteur, mais dans le mauvais sens.';
                return [[label, why] as [string, string]];
              });
        const good = `${fmt(res)} ${UNITES[to]}^2`;
        return {
          prompt: `Choisis l’aire égale à ${fmt(x)} ${UNITES[from]}^2.`,
          ...qcm(rng, level === 1 ? 3 : 4, good, wrong),
          hint: hintFor(from, to),
          demo: demo(x, from, to),
          steps: steps(x, from, to, res),
          targetSeconds: 25,
        };
      }
      if (level <= 4) {
        const [from, to] =
          level === 3
            ? rng.pick([
                [0, 1],
                [1, 2],
              ] as const)
            : rng.pick([
                [1, 0],
                [2, 1],
                [0, 2],
                [2, 0],
              ] as const);
        const x =
          level === 4 && to === 0 && from === 2 ? r(rng.int(2, 99) * 500) : dec(rng.int(1, 99) * 10 + rng.int(1, 9), 1);
        const res = convert(x, from, to, 100);
        return {
          prompt: `Convertis ${fmt(x)} ${UNITES[from]}^2 en ${UNITES[to]}^2.`,
          answer: num(res, `${UNITES[to]}^2`),
          traps: traps(res, [
            [convert(x, from, to, 10), 'Pour les aires, le facteur entre voisines est 100, pas 10.'],
            [convert(x, to, from, 100), 'Tu es parti dans le mauvais sens : compare la taille des unités.'],
          ]),
          hint: hintFor(from, to),
          demo: demo(x, from, to),
          steps: steps(x, from, to, res),
          targetSeconds: level === 3 ? 30 : 45,
        };
      }
      return conversionEnSituation(rng);
    },
    { tools: ['conversion-aire'] },
  ),
);

/** Figure sur quadrillage : un polygone dont les sommets sont donnés dans l’ordre. */
function quadrillage(sommets: readonly (readonly [number, number])[]): Figure {
  const points = sommets.map(([x, y], i) => ({ name: 'ABCDEFGH'.charAt(i), x, y, color: 'muted' as const }));
  return {
    kind: 'grid',
    xMin: 0,
    xMax: Math.max(...sommets.map(([x]) => x)) + 1,
    yMin: 0,
    yMax: Math.max(...sommets.map(([, y]) => y)) + 1,
    axes: false,
    points,
    segments: points.map((p, i) => [p.name, points[(i + 1) % points.length]?.name ?? 'A']),
  };
}

const CARREAUX = 'Chaque carreau mesure 1 cm de côté.';

const aireQuadrillage = cinqNiveaux(
  S(
    'm6-aire-quadrillage',
    'Aire sur un quadrillage',
    'Dans des cas simples, l’élève sait déterminer l’aire d’une surface en s’appuyant sur un quadrillage (automatisme)',
    [
      'Un carreau de 1 cm de côté a une aire de 1 cm^2 : compte les carreaux à l’intérieur.',
      'Découpe une figure compliquée en rectangles, et réunis deux demi-carreaux pour en faire un.',
    ],
    (rng, level) => {
      if (level === 1) {
        const { L, l } = rectangle(rng, 8);
        const A = L * l;
        return {
          prompt: `${CARREAUX} Choisis l’aire de ce rectangle.`,
          figure: quadrillage([
            [0, 0],
            [L, 0],
            [L, l],
            [0, l],
          ]),
          ...qcm(rng, 3, cm2(A), [
            [cm2(2 * (L + l)), 'Tu as compté le tour. Compte les carreaux à l’intérieur.'],
            [cm2(L + l), 'Compte toutes les rangées, pas seulement un côté de chaque sorte.'],
            [cm2(A + L), 'Tu as compté une rangée de trop.'],
          ]),
          hint: 'Compte les carreaux d’une rangée, puis le nombre de rangées.',
          steps: [
            `Compte les carreaux d’une rangée : il y en a ${L}.`,
            `Compte les rangées : il y en a ${l}.`,
            `Multiplie ${L} par ${l} : l’aire est **${cm2(A)}**.`,
          ],
          targetSeconds: 25,
        };
      }
      const W = rng.int(5, 8);
      const H = rng.int(4, 7);
      if (level <= 3) {
        const w = rng.int(1, W - 2);
        const h = rng.int(1, H - 2);
        const bas = W * h;
        const haut = w * (H - h);
        const A = bas + haut;
        const figure = quadrillage([
          [0, 0],
          [W, 0],
          [W, h],
          [w, h],
          [w, H],
          [0, H],
        ]);
        const base = {
          figure,
          hint: 'Découpe la figure en deux rectangles.',
          steps: [
            `Sépare en deux : le rectangle du bas contient ${W} × ${h} = ${bas} carreaux.`,
            `Compte le rectangle du haut : ${w} × ${H - h} = ${haut} carreaux.`,
            `Additionne : ${bas} + ${haut}, soit **${cm2(A)}**.`,
          ],
          targetSeconds: 40,
        };
        const faux = [
          [2 * (W + H), 'Ce nombre vient du tour de la figure. Compte l’intérieur.'],
          [W * H, 'Le coin vide en haut à droite ne fait pas partie de la figure.'],
          [bas, 'Tu as oublié la partie du haut.'],
        ] as const;
        if (level === 2) {
          return {
            ...base,
            prompt: `${CARREAUX} Choisis l’aire de cette figure.`,
            ...qcm(rng, 4, cm2(A), [
              ...faux.map(([v, why]) => [cm2(v), why] as const),
              [cm2(A + 1), 'Recompte rangée par rangée : tu as un carreau de trop.'],
              [cm2(A - 1), 'Recompte rangée par rangée : il manque un carreau.'],
            ]),
          };
        }
        return {
          ...base,
          prompt: `${CARREAUX} Écris l’aire de cette figure, en cm^2.`,
          answer: num(A, 'cm^2'),
          traps: traps(r(A), faux),
        };
      }
      if (level === 4) {
        const k = rng.int(1, 3);
        // Deux coins en haut seulement s’ils ne se croisent pas.
        const two = rng.int(0, 1) === 0 && 2 * k < W;
        const coins = two ? 2 : 1;
        const A = sub(r(W * H), r(coins * k * k, 2));
        const sommets: [number, number][] = [
          [0, 0],
          [W, 0],
          [W, H - k],
          [W - k, H],
          ...(two
            ? ([
                [k, H],
                [0, H - k],
              ] as [number, number][])
            : ([[0, H]] as [number, number][])),
        ];
        return {
          prompt: `${CARREAUX} Certains carreaux sont coupés en deux. Écris l’aire de cette figure, en cm^2.`,
          figure: quadrillage(sommets),
          answer: num(A, 'cm^2'),
          traps: traps(A, [
            [W * H, 'Les coins coupés ne font pas partie de la figure.'],
            [W * H - coins * k * k, 'Chaque coin coupé est la moitié d’un carré : retire la moitié seulement.'],
          ]),
          hint: 'Complète la figure en rectangle, puis regarde ce que représente chaque coin manquant.',
          steps: [
            `Complète en rectangle : ${W} × ${H} = ${W * H} carreaux.`,
            `Observe chaque coin coupé : c’est la moitié d’un carré de ${k} cm de côté.`,
            `Enlève ${coins === 2 ? 'les deux coins' : 'le coin'}, soit ${fmt(r(coins * k * k, 2))} cm^2. Il reste **${fmt(A)} cm^2**.`,
          ],
          targetSeconds: 60,
        };
      }
      const a = rng.int(1, 2);
      const w = rng.int(2, W - a - 1);
      const d = rng.int(1, H - 2);
      const A = W * H - w * d;
      const prix = rng.int(6, 15);
      const lieu = rng.pick([
        { quoi: 'une terrasse', pose: 'le carrelage' },
        { quoi: 'une scène', pose: 'le parquet' },
        { quoi: 'un préau', pose: 'le revêtement' },
        { quoi: 'une salle de jeux', pose: 'la moquette' },
      ]);
      return {
        prompt: `Sur ce plan d’${lieu.quoi}, un carreau représente 1 m^2. Pour ${lieu.pose}, le m^2 coûte ${prix} €. Calcule le prix total.`,
        figure: quadrillage([
          [0, 0],
          [W, 0],
          [W, H],
          [a + w, H],
          [a + w, H - d],
          [a, H - d],
          [a, H],
          [0, H],
        ]),
        answer: num(A * prix, '€'),
        traps: traps(r(A * prix), [
          [W * H * prix, 'Le creux ne fait pas partie du plan : retire ses carreaux.'],
          [A, 'Tu as trouvé l’aire. Il reste à calculer le prix.'],
        ]),
        hint: 'Trouve d’abord combien de carreaux contient la figure.',
        steps: [
          `Compte le grand rectangle : ${W} × ${H} = ${W * H} carreaux.`,
          `Enlève le creux de ${w} × ${d} carreaux : ${W * H} − ${w * d} = ${A} m^2.`,
          `Multiplie par le prix : ${A} × ${prix} = **${A * prix} €**.`,
        ],
        targetSeconds: 75,
      };
    },
  ),
);

export const aires = C(
  'm6-aires',
  'grandeurs',
  'Aires',
  [aireRectangle, conversionsAire, aireQuadrillage],
  bossOf(
    [
      S(
        'm6-boss-aires-peinture',
        'Problème : la peinture',
        'Calculer l’aire d’un carré ou d’un rectangle',
        [
          'On calcule l’aire du mur, puis combien de pots il faut : on arrondit **au-dessus** (un pot entamé est un pot acheté).',
        ],
        (rng) => {
          const L = rng.int(4, 9);
          const H = rng.int(2, 3);
          const cover = rng.pick([5, 6, 8, 10]);
          const area = L * H;
          const pots = Math.ceil(area / cover);
          return {
            prompt: `Un mur mesure ${L} m de long et ${H} m de haut. Un pot de peinture couvre ${cover} m^2. Combien de pots faut-il acheter ?`,
            answer: num(pots),
            traps: traps(r(pots), [
              [
                Math.floor(area / cover),
                'Avec ce nombre de pots, il manque un peu de peinture : il faut un pot de plus.',
              ],
              [area, `${area} m^2 est l’aire du mur, pas le nombre de pots.`],
            ]),
            hint: 'Calcule l’aire du mur, puis combien de fois un pot entre dedans.',
            steps: [
              `Aire du mur : ${L} × ${H} = ${area} m^2.`,
              `${area} ÷ ${cover} ≈ ${fmt(r(Math.round((area / cover) * 100), 100))} : il faut **${pots}** pots.`,
            ],
            targetSeconds: 60,
          };
        },
      ),
      S(
        'm6-boss-aires-gazon',
        'Problème : le gazon',
        'Calculer l’aire d’un carré ou d’un rectangle',
        ['Aire à semer = aire du terrain − aire de la terrasse.'],
        (rng) => {
          const L = rng.int(10, 20);
          const l = rng.int(6, 12);
          const c = rng.int(2, 5);
          const res = L * l - c * c;
          return {
            prompt: `Un terrain rectangulaire de ${L} m sur ${l} m contient une terrasse carrée de ${c} m de côté. Quelle aire faut-il semer de gazon, en m^2 ?`,
            answer: num(res, 'm^2'),
            traps: traps(r(res), [
              [L * l, 'Il faut enlever la terrasse.'],
              [L * l - 4 * c, 'L’aire de la terrasse est côté × côté, pas 4 × côté.'],
            ]),
            hint: 'Aire du terrain moins aire de la terrasse.',
            steps: [
              `Terrain : ${L} × ${l} = ${L * l} m^2. Terrasse : ${c} × ${c} = ${c * c} m^2.`,
              `Gazon : ${L * l} − ${c * c} = **${res} m^2**.`,
            ],
            targetSeconds: 50,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-aires-piege',
        'Piège : doubler les côtés',
        'Calculer l’aire d’un carré ou d’un rectangle',
        ['Si on double le côté d’un carré, son aire est multipliée par **4** (2 × 2), pas par 2.'],
        (rng) => {
          const c = rng.int(2, 9);
          return {
            prompt: `Un carré a un côté de ${c} cm. On double la longueur de son côté. Par combien son aire est-elle multipliée ?`,
            answer: num(4),
            traps: traps(r(4), [
              [2, `Aire avant : ${c * c} cm^2 ; après : ${4 * c * c} cm^2. Ce n’est pas le double !`],
            ]),
            hint: `Calcule l’aire avant (côté ${c}) et après (côté ${2 * c}).`,
            steps: [
              `Avant : ${c} × ${c} = ${c * c} cm^2. Après : ${2 * c} × ${2 * c} = ${4 * c * c} cm^2.`,
              `${4 * c * c} ÷ ${c * c} = **4** : l’aire est multipliée par 4.`,
            ],
            targetSeconds: 35,
          };
        },
      ),
    ],
  ),
);
