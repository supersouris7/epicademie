import { num, traps } from '../../build.ts';
import { add, dec, fmt, mul, r, sub, type Rational } from '../../rational.ts';
import type { Figure } from '../../types.ts';
import { big, bossOf } from '../kit.ts';
import { S, C, cinqNiveaux, convert, qcm, valeurs } from './commun.ts';

const LEN = ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'] as const;
const PI = r(314, 100);

// ——— Longueurs et périmètres ———

const UNITS = (i: number) => LEN[i] ?? 'm';

const conversionsLongueur = cinqNiveaux(
  S(
    'm6-conversions-longueur',
    'Convertir des longueurs',
    'Connaître et utiliser les unités de longueur et les relations entre elles (automatisme)',
    [
      'D’une unité à sa voisine, on multiplie ou on divise par 10 : 1 m = 10 dm.',
      'Vers une unité plus petite, le nombre grandit : 3 m = 300 cm.',
    ],
    (rng, level) => {
      const explain = (x: Rational, from: number, to: number) => {
        const res = convert(x, from, to);
        const factor = big(10 ** Math.abs(to - from));
        return [
          `Compare les unités : ${UNITS(to)} est plus ${to > from ? 'petit' : 'grand'} que ${UNITS(from)}.`,
          `${to > from ? 'Multiplie' : 'Divise'} par ${factor}${Math.abs(to - from) > 1 ? ` : ${Math.abs(to - from)} rangs, donc ${Math.abs(to - from)} fois 10` : ''}.`,
          `Écris : ${fmt(x)} ${UNITS(from)} = **${fmt(res)} ${UNITS(to)}**.`,
        ];
      };
      const demo = (x: Rational, from: number, to: number) => ({
        kind: 'conversion' as const,
        table: 'longueur' as const,
        value: x,
        from: UNITS(from),
        to: UNITS(to),
      });
      if (level <= 4) {
        let from: number;
        let to: number;
        if (level <= 2) {
          from = rng.int(0, 5);
          to = from + 1;
          if (level === 2 && rng.int(0, 1) === 0) [from, to] = [to, from];
        } else if (level === 3) {
          from = rng.pick([0, 1, 2, 4, 5, 6]);
          to = 3;
          if (rng.int(0, 1) === 0) [from, to] = [to, from];
        } else {
          [from, to] = rng.pick([
            [0, 2],
            [2, 0],
            [6, 4],
            [4, 6],
            [5, 2],
            [2, 5],
            [1, 4],
            [4, 1],
          ] as const);
        }
        const x = level === 1 ? r(rng.int(2, 9)) : level === 4 ? dec(rng.int(11, 999), 1) : r(rng.int(2, 99));
        const res = convert(x, from, to);
        const wrong = convert(x, to, from);
        const uf = UNITS(from);
        const ut = UNITS(to);
        const sense = `Le sens est inversé : ${ut} est une unité plus ${to > from ? 'petite' : 'grande'}.`;
        const base = {
          hint: 'Demande-toi si la nouvelle unité est plus petite ou plus grande.',
          steps: explain(x, from, to),
          demo: demo(x, from, to),
        };
        const tooFar = 'Entre deux unités voisines, le rapport est 10, pas 100.';
        const same: [Rational, string] = [x, 'Quand l’unité change, le nombre change aussi.'];
        if (level <= 2) {
          return {
            prompt: `Choisis la longueur égale à ${fmt(x)} ${uf}.`,
            ...qcm(
              rng,
              level === 1 ? 3 : 4,
              `${fmt(res)} ${ut}`,
              valeurs(
                to > from
                  ? [[wrong, sense], [mul(res, r(10)), tooFar], same]
                  : [[wrong, sense], same, [mul(res, r(1, 10)), tooFar]],
                ` ${ut}`,
              ),
            ),
            ...base,
            targetSeconds: 20,
          };
        }
        // En multipliant, dix fois trop grand = un rang de trop ; en divisant, c’est un rang oublié.
        const extraRank = 'Compte les rangs entre les deux unités : un de trop.';
        const missingRank = 'Compte les rangs entre les deux unités : il en manque un.';
        return {
          prompt: `Complète : ${fmt(x)} ${uf} = … ${ut}`,
          answer: num(res, ut),
          traps: traps(res, [
            [wrong, sense],
            [mul(res, r(10)), to > from ? extraRank : missingRank],
            [mul(res, r(1, 10)), to > from ? missingRank : extraRank],
          ]),
          ...base,
          targetSeconds: level === 3 ? 25 : 35,
        };
      }
      const km = rng.int(2, 9);
      const m = rng.int(2, 18) * 50;
      const cm = rng.int(12, 85);
      const len = rng.int(2, 6);
      const n = rng.int(12, 40);
      const mm = rng.int(4, 9);
      const ctx = rng.pick([
        {
          text: `À vélo, Sacha roule ${km} km, puis encore ${m} m. Quelle distance parcourt Sacha, en m ?`,
          unit: 'm',
          res: r(km * 1000 + m),
          raw: km + m,
          conv: `Convertis : ${km} km = ${big(km * 1000)} m.`,
          calc: `Additionne : ${big(km * 1000)} + ${m}`,
        },
        {
          text: `Un ruban mesure ${len} m. On en coupe ${cm} cm. Quelle longueur reste-t-il, en cm ?`,
          unit: 'cm',
          res: r(len * 100 - cm),
          raw: Math.abs(len - cm),
          conv: `Convertis : ${len} m = ${len * 100} cm.`,
          calc: `Soustrais : ${len * 100} − ${cm}`,
        },
        {
          text: `On empile ${n} cahiers de ${mm} mm d’épaisseur. Quelle est la hauteur de la pile, en cm ?`,
          unit: 'cm',
          res: r(n * mm, 10),
          raw: n * mm,
          conv: `Calcule en mm : ${n} × ${mm} = ${n * mm} mm.`,
          calc: `Divise par 10 pour passer en cm : ${n * mm} ÷ 10`,
        },
      ]);
      return {
        prompt: ctx.text,
        answer: num(ctx.res, ctx.unit),
        traps: traps(ctx.res, [
          [ctx.raw, 'Mets d’abord les longueurs dans la bonne unité.'],
          [mul(ctx.res, r(10)), 'Vérifie le rapport entre les unités : dix fois trop.'],
          [mul(ctx.res, r(1, 10)), 'Vérifie le rapport entre les unités : dix fois trop peu.'],
        ]),
        hint: 'Regarde l’unité demandée avant de calculer.',
        steps: [`Lis l’unité demandée : ${ctx.unit}.`, ctx.conv, `${ctx.calc} = **${fmt(ctx.res)} ${ctx.unit}**.`],
        targetSeconds: 50,
      };
    },
    { tools: ['conversion-longueur'] },
  ),
);

const rectangle = (width: string, height: string | null, square: boolean): Figure => ({
  kind: 'polygon',
  vertices: [
    { name: 'A', x: 0, y: 0 },
    { name: 'B', x: 6, y: 0 },
    { name: 'C', x: 6, y: square ? 6 : 3.5 },
    { name: 'D', x: 0, y: square ? 6 : 3.5 },
  ],
  sideLabels: [width, height, null, null],
  rightAngles: [0, 1, 2, 3],
  ...(square ? { ticks: [1, 1, 1, 1] } : {}),
});

const perimetreRectangle = cinqNiveaux(
  S(
    'm6-perimetre-rectangle',
    'Périmètre du carré et du rectangle',
    'L’élève sait calculer le périmètre d’un carré et d’un rectangle (automatisme)',
    [
      'Le **périmètre**, c’est la longueur du tour de la figure.',
      'Carré : 4 × côté. Rectangle : 2 × (longueur + largeur).',
    ],
    (rng, level) => {
      if (level === 1) {
        const c = rng.pick([3, 5, 6, 7, 8, 9, 11, 12, 15]);
        return {
          prompt: `Choisis le périmètre de ce carré de côté ${c} cm.`,
          figure: rectangle(`${c} cm`, null, true),
          ...qcm(
            rng,
            3,
            `${4 * c} cm`,
            valeurs(
              [
                [c * c, 'Tu as multiplié le côté par lui-même : c’est le calcul de l’aire.'],
                [2 * c, 'Un carré a 4 côtés, pas 2.'],
              ],
              ' cm',
            ),
          ),
          hint: 'Fais le tour de la figure avec ton doigt.',
          steps: [
            'Compte les côtés : un carré en a 4, tous égaux.',
            `Additionne les 4 côtés : 4 × ${c}.`,
            `Lis le résultat : **${4 * c} cm**.`,
          ],
          targetSeconds: 20,
        };
      }
      const tour = (L: Rational, l: Rational) => [
        'Fais le tour : 2 longueurs et 2 largeurs.',
        `Additionne une longueur et une largeur : ${fmt(L)} + ${fmt(l)} = ${fmt(add(L, l))}.`,
        `Multiplie par 2 : **${fmt(mul(add(L, l), r(2)))} cm**.`,
      ];
      if (level <= 3) {
        const l = r(rng.int(2, level === 2 ? 12 : 30));
        const L = add(l, r(rng.int(2, level === 2 ? 9 : 25)));
        const p = mul(add(L, l), r(2));
        const errors: [Rational, string][] = [
          [add(L, l), 'Ce n’est que la moitié du tour : il y a 4 côtés.'],
          [mul(L, l), 'Tu as multiplié les deux côtés : c’est le calcul de l’aire.'],
          [add(mul(L, r(2)), l), 'Il manque une largeur.'],
          [add(L, mul(l, r(2))), 'Il manque une longueur.'],
        ];
        const common = {
          figure: rectangle(`${fmt(L)} cm`, `${fmt(l)} cm`, false),
          hint: 'Écris la longueur de chacun des 4 côtés.',
          steps: tour(L, l),
        };
        if (level === 2) {
          return {
            prompt: `Choisis le périmètre de ce rectangle de ${fmt(L)} cm sur ${fmt(l)} cm.`,
            ...qcm(rng, 4, `${fmt(p)} cm`, valeurs(errors, ' cm')),
            ...common,
            targetSeconds: 25,
          };
        }
        return {
          prompt: `Calcule le périmètre de ce rectangle de ${fmt(L)} cm sur ${fmt(l)} cm.`,
          answer: num(p, 'cm'),
          traps: traps(p, errors),
          ...common,
          targetSeconds: 30,
        };
      }
      if (level === 4) {
        if (rng.int(0, 1) === 0) {
          const c = dec(rng.int(12, 95), 1);
          const p = mul(c, r(4));
          return {
            prompt: `Un carré a un périmètre de ${fmt(p)} cm. Calcule la longueur de son côté.`,
            answer: num(c, 'cm'),
            traps: traps(c, [
              [mul(p, r(1, 2)), 'Un carré a 4 côtés égaux, pas 2.'],
              [mul(p, r(4)), 'Un côté est plus court que le tour : divise.'],
            ]),
            hint: 'Pense au nombre de côtés égaux qui font le tour.',
            steps: [
              'Retiens que le tour est fait de 4 côtés égaux.',
              `Divise le périmètre par 4 : ${fmt(p)} ÷ 4.`,
              `Écris le côté : **${fmt(c)} cm**.`,
            ],
            targetSeconds: 45,
          };
        }
        const l = dec(rng.int(15, 85), 1);
        const L = add(l, dec(rng.int(15, 85), 1));
        const half = add(L, l);
        const p = mul(half, r(2));
        return {
          prompt: `Un rectangle a un périmètre de ${fmt(p)} cm et une longueur de ${fmt(L)} cm. Calcule sa largeur.`,
          answer: num(l, 'cm'),
          traps: traps(l, [
            [sub(p, L), 'Il y a deux longueurs et deux largeurs : prends la moitié du tour.'],
            [half, 'Il reste à enlever la longueur.'],
          ]),
          hint: 'Cherche d’abord ce que font une longueur et une largeur ensemble.',
          steps: [
            `Prends la moitié du tour : ${fmt(p)} ÷ 2 = ${fmt(half)}.`,
            `Enlève la longueur : ${fmt(half)} − ${fmt(L)}.`,
            `Écris la largeur : **${fmt(l)} cm**.`,
          ],
          targetSeconds: 60,
        };
      }
      const L = rng.int(11, 19) * 10;
      const l = rng.int(10, 19) * 5;
      const p = 2 * (L + l);
      const ctx = rng.pick([
        { thing: 'Un cadre', verb: 'On colle un galon tout autour.' },
        { thing: 'Une table', verb: 'On pose une guirlande tout autour.' },
        { thing: 'Un panneau d’affichage', verb: 'On l’entoure d’un ruban.' },
        { thing: 'Un tableau en liège', verb: 'On colle une bande tout autour.' },
      ]);
      return {
        prompt: `${ctx.thing} rectangulaire mesure ${fmt(r(L, 100))} m sur ${l} cm. ${ctx.verb} Quelle longueur faut-il, en cm ?`,
        answer: num(p, 'cm'),
        traps: traps(r(p), [
          [add(mul(r(L, 100), r(2)), r(2 * l)), 'Convertis les mètres en centimètres avant d’additionner.'],
          [L + l, 'Ce n’est que la moitié du tour.'],
          [L * l, 'Tu as calculé une aire : on demande le tour.'],
        ]),
        hint: 'Mets les deux côtés dans la même unité.',
        steps: [`Convertis : ${fmt(r(L, 100))} m = ${L} cm.`, ...tour(r(L), r(l)).slice(1)],
        targetSeconds: 60,
      };
    },
  ),
);

const perimetreDisque = cinqNiveaux(
  S(
    'm6-perimetre-disque',
    'Périmètre d’un cercle',
    'Connaître la formule du périmètre d’un disque',
    [
      'Le périmètre d’un cercle est **proportionnel** à son diamètre : π × diamètre.',
      'Avec le rayon : 2 × π × rayon. On prend souvent π ≈ 3,14.',
    ],
    (rng, level) => {
      if (level <= 2) {
        // À partir de 3 : avec un rayon de 2, « π × 2 × 2 » vaudrait aussi 2 × π × 2.
        const v = rng.int(3, 40);
        const radius = level === 2;
        const good = radius ? `2 × π × ${v}` : `π × ${v}`;
        return {
          prompt: `Choisis le calcul du périmètre d’un cercle de ${radius ? 'rayon' : 'diamètre'} ${v} cm.`,
          figure: { kind: 'disk', radiusLabel: `${v} cm`, diameter: !radius },
          ...qcm(
            rng,
            radius ? 4 : 3,
            good,
            radius
              ? [
                  [`π × ${v}`, 'Il manque le facteur 2 : le diamètre vaut deux rayons.'],
                  [`π × ${v} × ${v}`, 'Tu multiplies le rayon par lui-même : c’est une aire.'],
                  [`2 × π + ${v}`, 'On multiplie par le rayon, on ne l’ajoute pas.'],
                ]
              : [
                  [`2 × π × ${v}`, 'Le facteur 2 sert avec le rayon, pas avec le diamètre.'],
                  [`π + ${v}`, 'On multiplie le diamètre par π, on ne l’ajoute pas.'],
                ],
          ),
          hint: 'Regarde si la longueur donnée est le rayon ou le diamètre.',
          steps: [
            `Repère la longueur donnée : c’est le ${radius ? 'rayon' : 'diamètre'}.`,
            radius ? 'Utilise la formule 2 × π × rayon.' : 'Utilise la formule π × diamètre.',
            `Choisis le calcul **${good}**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level <= 4) {
        const radius = level === 4;
        const v = radius ? dec(rng.int(15, 125), 1) : r(rng.int(3, 40));
        const d = radius ? mul(v, r(2)) : v;
        const p = mul(d, PI);
        return {
          prompt: `Calcule le périmètre d’un cercle de ${radius ? 'rayon' : 'diamètre'} ${fmt(v)} cm, avec π ≈ 3,14.`,
          figure: { kind: 'disk', radiusLabel: `${fmt(v)} cm`, diameter: !radius },
          answer: num(p, 'cm'),
          traps: traps(p, [
            radius
              ? [mul(v, PI), 'Le diamètre vaut deux rayons : il manque le facteur 2.']
              : [mul(p, r(2)), 'Avec le diamètre, ne multiplie pas par 2.'],
            [mul(mul(v, v), PI), 'Tu as multiplié la longueur par elle-même : c’est une aire.'],
            [add(d, PI), 'Multiplie par π, n’ajoute pas.'],
          ]),
          hint: radius ? 'Trouve d’abord le diamètre.' : 'Utilise la formule avec le diamètre.',
          steps: [
            radius ? `Calcule le diamètre : 2 × ${fmt(v)} = ${fmt(d)} cm.` : `Repère le diamètre : ${fmt(d)} cm.`,
            `Multiplie par 3,14 : 3,14 × ${fmt(d)}.`,
            `Écris le périmètre : **${fmt(p)} cm**.`,
          ],
          targetSeconds: radius ? 50 : 40,
        };
      }
      // Chaque objet a des diamètres réalistes (en pas de 5 cm).
      const ctx = rng.pick([
        { thing: 'Un gâteau rond', band: 'un ruban', min: 3, max: 7 },
        { thing: 'Une table ronde', band: 'un galon', min: 12, max: 30 },
        { thing: 'Un abat-jour rond', band: 'un ruban', min: 4, max: 9 },
        { thing: 'Un massif rond', band: 'une bordure', min: 20, max: 60 },
      ]);
      const d = rng.int(ctx.min, ctx.max) * 5;
      const extra = rng.int(2, 8) * 5;
      const circle = mul(r(d), PI);
      const total = add(circle, r(extra));
      return {
        prompt: `${ctx.thing} a un diamètre de ${d} cm. On en fait le tour avec ${ctx.band}, plus ${extra} cm pour bien fermer. Quelle longueur faut-il, en cm ? (π ≈ 3,14)`,
        answer: num(total, 'cm'),
        traps: traps(total, [
          [circle, `Ajoute les ${extra} cm pour fermer.`],
          [add(mul(circle, r(2)), r(extra)), 'On donne le diamètre : ne multiplie pas par 2.'],
          [mul(r(d + extra), PI), 'Les cm pour fermer ne font pas partie du cercle : ajoute-les après.'],
        ]),
        hint: 'Sépare le tour du cercle et la longueur ajoutée.',
        steps: [
          `Calcule le tour : 3,14 × ${d} = ${fmt(circle)} cm.`,
          `Ajoute les cm pour fermer : ${fmt(circle)} + ${extra}.`,
          `Écris la longueur : **${fmt(total)} cm**.`,
        ],
        targetSeconds: 70,
      };
    },
    { advice: 'calculatrice' },
  ),
);

/** Forme en L : rectangle W × H privé de son coin haut droit. */
const formeL = (W: number, H: number, w: number, h: number, hidden: boolean): Figure => ({
  kind: 'polygon',
  vertices: [
    { name: 'A', x: 0, y: 0 },
    { name: 'B', x: W, y: 0 },
    { name: 'C', x: W, y: h },
    { name: 'D', x: w, y: h },
    { name: 'E', x: w, y: H },
    { name: 'F', x: 0, y: H },
  ],
  sideLabels: [
    `${W} cm`,
    `${h} cm`,
    hidden ? null : `${W - w} cm`,
    hidden ? null : `${H - h} cm`,
    `${w} cm`,
    `${H} cm`,
  ],
  rightAngles: [0, 1, 2, 4, 5],
});

const perimetreCompose = cinqNiveaux(
  S(
    'm6-perimetre-compose',
    'Périmètre de figures composées',
    'Calculer des périmètres de figures composées',
    [
      'Suis le contour de la figure : les traits à l’intérieur ne comptent pas.',
      'S’il manque une longueur, cherche-la avec une soustraction.',
    ],
    (rng, level) => {
      if (level === 1) {
        const c = rng.int(3, 20);
        return {
          prompt: `Cette maison est un carré surmonté d’un triangle. Tous les traits mesurent ${c} cm. Choisis son périmètre.`,
          figure: {
            kind: 'polygon',
            vertices: [
              { name: 'A', x: 0, y: 0 },
              { name: 'B', x: 6, y: 0 },
              { name: 'C', x: 6, y: 6 },
              { name: 'D', x: 3, y: 11.2 },
              { name: 'E', x: 0, y: 6 },
            ],
            ticks: [1, 1, 1, 1, 1],
            extra: [{ from: { x: 0, y: 6 }, to: { x: 6, y: 6 } }],
          },
          ...qcm(
            rng,
            3,
            `${5 * c} cm`,
            valeurs(
              [
                [7 * c, 'Tu as additionné tous les côtés des deux formes, même le trait intérieur.'],
                [4 * c, 'Il manque un côté : suis tout le contour.'],
              ],
              ' cm',
            ),
          ),
          hint: 'Suis le bord de la maison avec ton doigt.',
          steps: [
            'Suis le contour et compte les côtés : il y en a 5.',
            'Oublie le trait en pointillés : il est à l’intérieur.',
            `Calcule 5 × ${c} = **${5 * c} cm**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level <= 4) {
        const w = rng.int(3, 9);
        const h = rng.int(3, 9);
        const W = w + rng.int(2, 9);
        const H = h + rng.int(2, 9);
        const sides = [W, h, W - w, H - h, w, H];
        const p = 2 * (W + H);
        const hidden = level === 4;
        const errors: [number, string][] = [
          [p - (W - w) - (H - h), 'Il manque deux côtés : le contour en a 6.'],
          [W * h + w * (H - h), 'Tu as calculé l’aire. On demande la longueur du tour.'],
          [W + H, 'Ce n’est que la moitié du contour.'],
          [p + w, 'Un côté a été compté deux fois.'],
        ];
        const steps = hidden
          ? [
              `Cherche les longueurs manquantes : ${W} − ${w} = ${W - w} et ${H} − ${h} = ${H - h}.`,
              `Additionne les 6 côtés : ${sides.join(' + ')}.`,
              `Écris le périmètre : **${p} cm**.`,
            ]
          : [
              'Pars d’un sommet et suis le contour jusqu’au retour.',
              `Additionne les 6 côtés : ${sides.join(' + ')}.`,
              `Écris le périmètre : **${p} cm**.`,
            ];
        const common = {
          figure: formeL(W, H, w, h, hidden),
          hint: hidden ? 'Compare les côtés parallèles pour trouver ce qui manque.' : 'Compte bien 6 côtés.',
          steps,
        };
        const shape = `Cette figure en L a des angles droits. Son grand côté du bas mesure ${W} cm, son côté gauche ${H} cm.`;
        if (level === 2) {
          return {
            prompt: `${shape} Choisis son périmètre.`,
            ...qcm(rng, 4, `${p} cm`, valeurs(errors, ' cm')),
            ...common,
            targetSeconds: 40,
          };
        }
        return {
          prompt: `${shape} ${hidden ? 'Deux longueurs ne sont pas écrites. ' : ''}Calcule son périmètre.`,
          answer: num(p, 'cm'),
          traps: traps(r(p), errors),
          ...common,
          targetSeconds: hidden ? 70 : 45,
        };
      }
      const l = rng.int(3, 20) * 2;
      const L = l + rng.int(5, 30);
      const half = mul(r(l / 2), PI);
      const p = add(r(2 * L + l), half);
      const place = rng.pick(['Un terrain de jeu', 'Une pelouse', 'Un bassin', 'Une scène de spectacle']);
      return {
        prompt: `${place} a la forme d’un rectangle de ${L} m sur ${l} m. Sur une largeur, on ajoute vers l’extérieur un demi-disque de diamètre ${l} m. Calcule le périmètre total. (π ≈ 3,14)`,
        answer: num(p, 'm'),
        traps: traps(p, [
          [add(r(2 * (L + l)), half), 'La largeur sous le demi-disque est à l’intérieur : ne la compte pas.'],
          [add(r(2 * L + l), mul(r(l), PI)), 'Un demi-disque : prends la moitié du tour du cercle.'],
          [r(2 * (L + l)), 'Remplace une largeur par la courbe du demi-disque.'],
        ]),
        hint: 'Dessine la figure et repasse uniquement le bord.',
        steps: [
          `Compte les côtés droits : ${L} + ${L} + ${l} = ${2 * L + l} m.`,
          `Calcule la courbe : 3,14 × ${l} ÷ 2 = ${fmt(half)} m.`,
          `Additionne : ${2 * L + l} + ${fmt(half)} = **${fmt(p)} m**.`,
        ],
        targetSeconds: 90,
      };
    },
  ),
);

export const longueurs = C(
  'm6-longueurs',
  'grandeurs',
  'Longueurs et périmètres',
  [conversionsLongueur, perimetreRectangle, perimetreDisque, perimetreCompose],
  bossOf(
    [
      S(
        'm6-boss-longueurs-cloture',
        'Problème : la clôture',
        'Résoudre des problèmes impliquant des longueurs',
        ['Une clôture fait le **tour** du terrain : c’est un périmètre. On enlève la largeur du portail.'],
        (rng) => {
          const L = rng.int(12, 40);
          const l = rng.int(8, 25);
          const gate = rng.int(2, 4);
          const p = 2 * (L + l) - gate;
          return {
            prompt: `Un jardin rectangulaire mesure ${L} m sur ${l} m. On l’entoure d’un grillage, sauf un portail de ${gate} m. Combien de mètres de grillage faut-il ?`,
            answer: num(p, 'm'),
            traps: traps(r(p), [
              [2 * (L + l), `N’oublie pas d’enlever le portail (${gate} m).`],
              [L * l, 'Ça, c’est l’aire du jardin.'],
            ]),
            hint: 'Calcule le tour du jardin, puis enlève le portail.',
            steps: [
              `Tour du jardin : 2 × (${L} + ${l}) = ${2 * (L + l)} m.`,
              `Sans le portail : ${2 * (L + l)} − ${gate} = **${p} m**.`,
            ],
            targetSeconds: 50,
          };
        },
      ),
      S(
        'm6-boss-longueurs-roue',
        'Problème : la roue du vélo',
        'Savoir que le périmètre du disque est proportionnel à son diamètre',
        ['À chaque tour, la roue avance de son périmètre : π × diamètre.'],
        (rng) => {
          const d = rng.pick([50, 60, 70]);
          const turns = rng.int(10, 50);
          const one = mul(r(d), PI);
          const total = mul(one, r(turns));
          return {
            prompt: `Une roue de vélo a un diamètre de ${d} cm. Quelle distance parcourt le vélo, en cm, quand la roue fait ${turns} tours ? (π ≈ 3,14)`,
            answer: num(total, 'cm'),
            traps: traps(total, [[one, `Ça, c’est un seul tour. La roue en fait ${turns}.`]]),
            hint: 'Un tour de roue = le périmètre de la roue.',
            steps: [
              `Un tour : 3,14 × ${d} = ${fmt(one)} cm.`,
              `${turns} tours : ${fmt(one)} × ${turns} = **${fmt(total)} cm**.`,
            ],
            targetSeconds: 60,
          };
        },
        { advice: 'calculatrice' },
      ),
    ],
    [
      S(
        'm6-boss-longueurs-piege',
        'Piège : les unités',
        'Connaître et utiliser les unités de longueur et les relations entre elles (automatisme)',
        ['Avant d’additionner des longueurs, mets-les dans la **même unité**.'],
        (rng) => {
          const m = rng.int(1, 5);
          const cm = rng.int(10, 90);
          const total = add(r(m), r(cm, 100));
          return {
            prompt: `Une planche de ${m} m et une planche de ${cm} cm sont mises bout à bout. Quelle longueur totale, en m ?`,
            answer: num(total, 'm'),
            traps: traps(total, [[m + cm, `On n’additionne pas des m et des cm : ${cm} cm = ${fmt(r(cm, 100))} m.`]]),
            hint: `Convertis d’abord ${cm} cm en m.`,
            steps: [`${cm} cm = ${fmt(r(cm, 100))} m.`, `${m} + ${fmt(r(cm, 100))} = **${fmt(total)} m**.`],
            targetSeconds: 30,
          };
        },
        { tools: ['conversion-longueur'] },
      ),
    ],
  ),
);
