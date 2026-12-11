import { num, traps } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import { add, dec, div, fmt, mul, r, sub, toNumber, type Rational } from '../../rational.ts';
import { big, bossOf } from '../kit.ts';
import { S, C, cinqNiveaux, euros, exactDecimal, qcm } from './commun.ts';

/** Division (lot ma-6e-n02) : 5 niveaux par notion. */

/** « de » ou « d’ » devant un nom d’unité ou d’objet. */
const de = (word: string) => (/^[aeiouhœ]/.test(word) ? `d’${word}` : `de ${word}`);

/** Nombre de chiffres après la virgule d’un décimal. */
function decimals(x: Rational): number {
  let k = 0;
  while (10 ** k % x.d !== 0) k++;
  return k;
}

// ——— Division euclidienne ———

/** Niveau 5 : durées et rangements en contexte. */
function euclideEnContexte(rng: Rng) {
  const ctx = rng.pick([
    {
      size: 60,
      max: 9,
      text: (n: string) => `Un trajet en train dure ${n} minutes.`,
      whole: 'heures',
      left: 'minutes',
    },
    { size: 60, max: 9, text: (n: string) => `Une vidéo dure ${n} secondes.`, whole: 'minutes', left: 'secondes' },
    {
      size: 24,
      max: 12,
      text: (n: string) => `Une mission spatiale dure ${n} heures.`,
      whole: 'jours',
      full: 'entiers',
      left: 'heures',
    },
    {
      size: 12,
      max: 40,
      text: (n: string) => `Un fermier range ${n} œufs par boîtes de 12.`,
      whole: 'boîtes pleines',
      left: 'œufs',
    },
    { size: 7, max: 40, text: (n: string) => `Un chantier dure ${n} jours.`, whole: 'semaines', left: 'jours' },
  ]);
  const q = rng.int(2, ctx.max);
  const rest = rng.int(1, ctx.size - 1);
  const n = ctx.size * q + rest;
  const askRest = rng.int(0, 1) === 1;
  const good = askRest ? rest : q;
  return {
    prompt:
      `${ctx.text(big(n))} ${askRest ? `Combien ${de(ctx.left)} reste-t-il après les ${ctx.whole} ${ctx.full ?? 'entières'} ?` : `Combien ${de(ctx.whole)} ${ctx.full ?? 'entières'} cela fait-il ?`}`.replace(
        'boîtes pleines entières',
        'boîtes pleines',
      ),
    answer: num(good),
    traps: traps(r(good), [
      [
        askRest ? q : rest,
        askRest ? `Tu as compté les ${ctx.whole}. On demande ce qui reste.` : 'Tu as donné ce qui reste.',
      ],
      [
        askRest ? ctx.size - rest : q + 1,
        askRest ? 'Tu as trouvé ce qui manque pour un groupe de plus.' : 'Le dernier groupe n’est pas complet.',
      ],
    ]),
    hint: `Fais des groupes de ${ctx.size}.`,
    steps: [
      `Repère la taille d’un groupe : ${ctx.size} ${ctx.left}.`,
      `Divise : ${big(n)} = ${ctx.size} × ${q} + ${rest}.`,
      `Lis la réponse à la question : **${good}**.`,
    ],
    targetSeconds: 60,
  };
}

const divisionEuclidienne = cinqNiveaux(
  S(
    'm6-division-euclidienne',
    'Division euclidienne',
    'Effectuer la division euclidienne d’un nombre entier par un nombre entier inférieur à 100',
    [
      'Cherche combien de fois le **diviseur** entre dans le nombre : c’est le **quotient**.',
      'Ce qui dépasse est le **reste**, plus petit que le diviseur : 87 = 4 × 21 + 3.',
    ],
    (rng, level) => {
      if (level <= 3) {
        const d = level === 1 ? rng.int(3, 9) : rng.int(11, 25);
        // Niveau 1 « de tête » : dividende borné (9 × 15 + 8 = 143 ≤ 150, seuil du test de progression).
        const q = level === 1 ? rng.int(5, 15) : rng.int(4, 40);
        // Au niveau 1, le reste diffère du quotient : les trois propositions restent distinctes.
        const rest = level === 1 && q <= d ? ((q + 1) % (d - 1)) + 1 : rng.int(1, d - 1);
        const n = d * q + rest;
        const find = [
          `Cherche le plus grand multiple de ${d} qui ne dépasse pas ${big(n)} : ${d} × ${q} = ${big(d * q)}.`,
          `Calcule ce qui dépasse : ${big(n)} − ${big(d * q)} = ${rest}.`,
        ];
        const hint = `Cherche le plus grand multiple de ${d} sans dépasser ${big(n)}.`;
        if (level === 1) {
          return {
            prompt: `Choisis le quotient de la division euclidienne de ${big(n)} par ${d}.`,
            ...qcm(rng, 3, String(q), [
              [String(q + 1), `${d} × ${q + 1} dépasse ${big(n)}.`],
              [String(rest), 'Tu as choisi le reste. On demande le quotient.'],
              [String(q - 1), `On peut encore faire un paquet de ${d}.`],
            ]),
            demo: { kind: 'division', dividend: n, divisor: d },
            hint,
            steps: [...find, `Vérifie que ${rest} est plus petit que ${d}. Le quotient est **${q}**.`],
            targetSeconds: 25,
          };
        }
        if (level === 2) {
          const line = (a: number, b: number) => `${big(n)} = ${d} × ${a} + ${b}`;
          return {
            prompt: `Choisis l’égalité de la division euclidienne de ${big(n)} par ${d}.`,
            ...qcm(rng, 4, line(q, rest), [
              [line(q - 1, rest + d), 'Le calcul est juste, mais le reste dépasse le diviseur.'],
              [`${big(n)} = ${d} × ${q + 1} − ${d - rest}`, 'On n’enlève rien : le reste s’ajoute.'],
              [line(q, rest + 1), 'Refais le calcul : cette égalité est fausse.'],
            ]),
            hint: 'Vérifie le calcul, puis compare le reste au diviseur.',
            steps: [
              ...find,
              `Vérifie que le reste ${rest} est plus petit que ${d}.`,
              `Écris l’égalité : **${line(q, rest)}**.`,
            ],
            targetSeconds: 40,
          };
        }
        const askRest = rng.int(0, 1) === 1;
        return {
          prompt: `Calcule le **${askRest ? 'reste' : 'quotient'}** de la division euclidienne de ${big(n)} par ${d}.`,
          answer: num(askRest ? rest : q),
          traps: traps(
            r(askRest ? rest : q),
            askRest
              ? [
                  [q, 'Tu as trouvé le quotient. On demande le reste.'],
                  [rest + d, `Le reste doit être plus petit que ${d}.`],
                ]
              : [
                  [rest, 'Tu as trouvé le reste. On demande le quotient.'],
                  [q + 1, `${d} × ${q + 1} dépasse ${big(n)}.`],
                ],
          ),
          hint,
          steps: [...find, `Donne le ${askRest ? 'reste' : 'quotient'} demandé : **${askRest ? rest : q}**.`],
          targetSeconds: 40,
        };
      }
      if (level === 4) {
        const d = rng.int(26, 99);
        const q = rng.int(11, 60);
        const biggest = rng.int(0, 1) === 1;
        const rest = biggest ? d - 1 : rng.int(1, d - 2);
        const n = d * q + rest;
        return {
          prompt: biggest
            ? `Dans une division euclidienne, le diviseur est ${d} et le quotient ${q}. Le reste est le plus grand possible. Calcule le dividende.`
            : `Dans une division euclidienne, le diviseur est ${d}, le quotient ${q} et le reste ${rest}. Calcule le dividende.`,
          answer: num(n),
          traps: traps(r(n), [
            [d * q, 'N’oublie pas d’ajouter le reste.'],
            [
              biggest ? n + 1 : d * q - rest,
              biggest ? `Le reste ne peut pas valoir ${d}.` : 'Le reste s’ajoute, on ne l’enlève pas.',
            ],
          ]),
          hint: 'Pense à l’égalité : dividende = diviseur × quotient + reste.',
          steps: [
            biggest
              ? `Trouve le reste : le plus grand nombre plus petit que ${d} est ${d - 1}.`
              : `Repère le diviseur ${d} et le quotient ${q}.`,
            `Multiplie le diviseur par le quotient : ${d} × ${q} = ${big(d * q)}.`,
            `Ajoute le reste ${rest} : le dividende est **${big(n)}**.`,
          ],
          targetSeconds: 60,
        };
      }
      return euclideEnContexte(rng);
    },
    { mental: true },
  ),
);

// ——— Division décimale par un entier ———

const divisionDecimale = cinqNiveaux(
  S(
    'm6-division-decimale',
    'Division décimale par un entier',
    'Diviser un nombre décimal par un nombre entier non nul inférieur à 10',
    [
      'Divise la partie entière, puis place la virgule au quotient avant les dixièmes.',
      'Tu peux ajouter des zéros après la virgule : 7 ÷ 4 = 7,00 ÷ 4 = 1,75.',
    ],
    (rng, level) => {
      const check = (q: Rational, d: number, n: Rational) =>
        `Vérifie : ${d} × ${fmt(q)} = ${fmt(n)}. Le quotient est **${fmt(q)}**.`;
      const entiere = (n: Rational, d: number) => {
        const e = Math.floor(toNumber(n));
        const rest = e % d;
        return `Divise d’abord la partie entière : dans ${e}, ${d} entre ${Math.floor(e / d)} fois${rest ? `, reste ${rest}` : ''}.`;
      };
      const poser = (n: Rational, d: number) => [
        entiere(n, d),
        'Place la virgule au quotient, puis divise les chiffres après la virgule.',
      ];
      if (level <= 2) {
        const d = level === 1 ? rng.int(2, 4) : rng.int(3, 9);
        let q: Rational;
        if (level === 1) {
          // Chaque chiffre du dividende se divise exactement : pas de retenue.
          const digit = () => rng.int(1, Math.floor(9 / d));
          q = dec(digit() * 100 + digit() * 10 + digit(), 1);
        } else q = exactDecimal(rng, 1, 30, 1);
        const n = mul(q, r(d));
        return {
          prompt: `Choisis le résultat de ${fmt(n)} ÷ ${d}.`,
          ...qcm(rng, level === 1 ? 3 : 4, fmt(q), [
            [fmt(mul(q, r(10))), 'La virgule est oubliée ou mal placée.'],
            [fmt(mul(q, r(1, 10))), 'La virgule est placée trop à gauche.'],
            [fmt(add(q, r(1))), 'Vérifie en multipliant par le diviseur.'],
            [fmt(add(q, dec(1, 1))), 'Vérifie les dixièmes en multipliant.'],
          ]),
          hint: `Cherche le nombre qui, multiplié par ${d}, redonne le dividende.`,
          steps: [...poser(n, d), check(q, d, n)],
          targetSeconds: level === 1 ? 25 : 35,
        };
      }
      if (level === 3 || level === 4) {
        let d: number;
        let q: Rational;
        let n: Rational;
        if (level === 3) {
          d = rng.int(3, 9);
          q = exactDecimal(rng, 1, 40, 2);
          n = mul(q, r(d));
        } else {
          // Il faut ajouter des zéros au dividende, ou écrire un zéro au quotient.
          d = rng.pick([2, 4, 5, 8]);
          do {
            n = rng.int(0, 1) === 1 ? r(rng.int(3, 99)) : exactDecimal(rng, 1, 40, 1);
            q = div(n, r(d));
          } while (decimals(q) <= decimals(n));
        }
        return {
          prompt: `Calcule ${fmt(n)} ÷ ${d}.`,
          answer: num(q),
          traps: traps(q, [
            [mul(q, r(10)), 'La virgule est mal placée : vérifie en multipliant.'],
            [mul(q, r(1, 10)), 'La virgule est trop à gauche : vérifie en multipliant.'],
          ]),
          hint:
            level === 3
              ? 'Place la virgule au quotient avant de diviser les dixièmes.'
              : 'Ajoute des zéros après la virgule et continue la division.',
          steps: [
            ...(level === 3
              ? poser(n, d)
              : [entiere(n, d), 'Place la virgule, puis ajoute des zéros tant qu’il reste quelque chose.']),
            check(q, d, n),
          ],
          targetSeconds: level === 3 ? 45 : 60,
        };
      }
      const ctx = rng.pick([
        {
          unit: '€',
          d: [3, 4, 5, 6],
          text: (d: number, a: string, b: string) =>
            `${d} amis offrent un jeu à ${a} € et une carte à ${b} €. Ils partagent la dépense également.`,
          ask: 'Combien paie chacun, en € ?',
        },
        {
          unit: 'm',
          d: [3, 4, 5, 6, 8],
          text: (d: number, a: string, b: string) =>
            `On colle un ruban de ${a} m et un ruban de ${b} m bout à bout. On coupe le tout en ${d} morceaux égaux.`,
          ask: 'Quelle est la longueur d’un morceau, en m ?',
        },
        {
          unit: 'L',
          d: [4, 5, 6, 8],
          text: (d: number, a: string, b: string) =>
            `On mélange ${a} L de jus et ${b} L d’eau. On répartit tout dans ${d} carafes identiques.`,
          ask: 'Combien de litres contient une carafe ?',
        },
        {
          unit: 'kg',
          d: [3, 4, 5, 6],
          text: (d: number, a: string, b: string) =>
            `Un sac contient ${a} kg de terre, un autre ${b} kg. On répartit tout dans ${d} pots égaux.`,
          ask: 'Quelle masse de terre reçoit un pot, en kg ?',
        },
      ]);
      const d = rng.pick(ctx.d);
      const q = dec(rng.int(5, 60) * 10 + 5, 2);
      const total = mul(q, r(d));
      const b = dec(rng.int(5, Math.max(5, Math.floor(toNumber(total) * 5))), 1);
      const a = sub(total, b);
      const show = ctx.unit === '€' ? euros : fmt;
      return {
        prompt: `${ctx.text(d, show(a), show(b))} ${ctx.ask}`,
        answer: num(q, ctx.unit),
        traps: traps(q, [
          [total, 'C’est le total. Il reste à le partager.'],
          [mul(total, r(d)), 'On partage : c’est une division.'],
        ]),
        hint: 'Trouve d’abord la quantité totale à partager.',
        steps: [
          `Additionne les deux quantités : ${show(a)} + ${show(b)} = ${show(total)}.`,
          `Divise ce total par ${d}, en continuant après la virgule.`,
          `Écris une part : **${show(q)} ${ctx.unit}**.`,
        ],
        targetSeconds: 75,
      };
    },
    { mental: true },
  ),
);

// ——— Problèmes de partage et de groupements ———

const GROUPS = [
  { items: 'œufs', de: 'd’œufs', box: 'boîtes', one: 'boîte', full: 'complètes', verb: 'On range' },
  { items: 'cartes', de: 'de cartes', box: 'paquets', one: 'paquet', full: 'complets', verb: 'On trie' },
  { items: 'biscuits', de: 'de biscuits', box: 'sachets', one: 'sachet', full: 'complets', verb: 'On emballe' },
  { items: 'livres', de: 'de livres', box: 'cartons', one: 'carton', full: 'complets', verb: 'On range' },
  { items: 'photos', de: 'de photos', box: 'pages', one: 'page', full: 'complètes', verb: 'On colle' },
  { items: 'fleurs', de: 'de fleurs', box: 'bouquets', one: 'bouquet', full: 'complets', verb: 'On assemble' },
] as const;

const problemesDivision = cinqNiveaux(
  S(
    'm6-problemes-division',
    'Problèmes de partage et de groupements',
    'Résoudre des problèmes mettant en jeu des divisions euclidiennes',
    [
      'Pour partager en parts égales ou faire des groupes, tu divises.',
      'Regarde le **reste** : il faut parfois un groupe de plus, parfois non.',
    ],
    (rng, level) => {
      const g = rng.pick(GROUPS);
      if (level <= 2) {
        const size = rng.int(4, 9);
        const q = rng.int(level === 1 ? 3 : 11, level === 1 ? 10 : 25);
        const rest = level === 1 ? 0 : rng.int(1, size - 1);
        const n = size * q + rest;
        return {
          prompt: `${g.verb} ${n} ${g.items}, ${size} par ${g.one}. Choisis le nombre de ${g.box} ${g.full}.`,
          ...qcm(rng, level === 1 ? 3 : 4, String(q), [
            [String(q + 1), rest === 0 ? 'Compte à nouveau avec la table.' : 'Le dernier groupe n’est pas complet.'],
            [String(n - size), 'On ne retire pas : on cherche combien de groupes.'],
            [String(q - 1), 'On peut encore faire un groupe complet.'],
            [String(rest), 'C’est ce qui reste, pas le nombre de groupes.'],
          ]),
          hint: `Cherche combien de fois ${size} entre dans ${n}.`,
          steps: [
            `Repère la taille d’un groupe : ${size} ${g.items}.`,
            `Divise : ${n} = ${size} × ${q}${rest ? ` + ${rest}` : ''}.`,
            `Compte les groupes complets : **${q}**.`,
          ],
          targetSeconds: 35,
        };
      }
      if (level === 3) {
        const size = rng.int(4, 9);
        const q = rng.int(5, 20);
        const rest = rng.int(2, size - 1);
        const n = size * q + rest;
        const trip = rng.pick([
          {
            text: `${n} élèves partent en sortie en minibus de ${size} places.`,
            ask: 'Combien de minibus faut-il au minimum ?',
            name: 'minibus',
          },
          {
            text: `${n} personnes font une balade en barques de ${size} places.`,
            ask: 'Combien de barques faut-il au minimum ?',
            name: 'barques',
          },
          {
            text: `${n} convives s’assoient à des tables de ${size} places.`,
            ask: 'Combien de tables faut-il au minimum ?',
            name: 'tables',
          },
          undefined,
          undefined,
        ]);
        const good = trip ? q + 1 : q;
        return {
          prompt: trip
            ? `${trip.text} ${trip.ask}`
            : `${g.verb} ${n} ${g.items}, ${size} par ${g.one}. Combien de ${g.box} ${g.full} obtient-on ?`,
          answer: num(good),
          traps: traps(r(good), [
            [
              trip ? q : q + 1,
              trip ? `Il reste ${rest} personnes sans place.` : 'Le dernier groupe n’est pas complet.',
            ],
            [rest, 'C’est le reste de la division.'],
          ]),
          hint: 'Divise, puis demande-toi ce que devient le reste.',
          steps: [
            `Divise : ${n} = ${size} × ${q} + ${rest}.`,
            trip
              ? `Pense aux ${rest} personnes restantes : tout le monde doit avoir une place.`
              : `Écarte les ${rest} ${g.items} en trop.`,
            `Donne le nombre demandé : **${good}**.`,
          ],
          targetSeconds: 50,
        };
      }
      if (level === 4) {
        const size = rng.int(12, 48);
        const q = rng.int(6, 30);
        const rest = rng.int(2, size - 2);
        const n = size * q + rest;
        const missing = size - rest;
        return {
          prompt: `${g.verb} ${big(n)} ${g.items}, ${size} par ${g.one}. Combien ${g.de} manque-t-il pour compléter le dernier groupe ?`,
          answer: num(missing),
          traps: traps(r(missing), [
            [rest, 'C’est ce que contient le dernier groupe. On demande ce qui manque.'],
            [q + 1, 'C’est le nombre de groupes. On demande ce qui manque.'],
          ]),
          hint: 'Trouve le reste, puis regarde combien il faut pour un groupe.',
          steps: [
            `Divise : ${big(n)} = ${size} × ${q} + ${rest}.`,
            `Repère le dernier groupe : il contient ${rest} ${g.items}.`,
            `Calcule ce qui manque : ${size} − ${rest} = **${missing}**.`,
          ],
          targetSeconds: 60,
        };
      }
      if (rng.int(0, 1) === 1) {
        const size = rng.pick([30, 48, 52, 55, 60]);
        const q = rng.int(2, 6);
        const rest = rng.int(1, size - 1);
        const total = size * q + rest;
        const adults = rng.int(6, 16);
        const pupils = total - adults;
        const place = rng.pick(['au musée', 'au zoo', 'au théâtre', 'à la mer', 'au château']);
        return {
          prompt: `${pupils} élèves et ${adults} adultes vont ${place} en cars de ${size} places. Combien de cars faut-il au minimum ?`,
          answer: num(q + 1),
          traps: traps(r(q + 1), [
            [q, 'Il reste des personnes sans place.'],
            [Math.ceil(pupils / size), 'Les adultes ont aussi besoin d’une place.'],
          ]),
          hint: 'Compte d’abord toutes les personnes.',
          steps: [
            `Additionne les personnes : ${pupils} + ${adults} = ${total}.`,
            `Divise : ${total} = ${size} × ${q} + ${rest}.`,
            `Ajoute un car pour le reste : **${q + 1}** cars.`,
          ],
          targetSeconds: 75,
        };
      }
      const items = rng.pick(['yaourts', 'cahiers', 'balles', 'compotes', 'stylos']);
      const d = rng.pick([3, 4, 5, 6, 8]);
      const unit = dec(rng.int(5, 29) * 5, 2);
      let k = rng.int(2, 15);
      if (k === d) k += 1;
      const price = mul(unit, r(d));
      const good = mul(unit, r(k));
      return {
        prompt: `Un lot de ${d} ${items} identiques coûte ${euros(price)} €. Au même tarif, combien coûtent ${k} ${items}, en € ?`,
        answer: num(good, '€'),
        traps: traps(good, [
          [unit, 'C’est le prix d’un seul objet.'],
          [mul(price, r(k)), `${euros(price)} € est le prix de tout le lot : divise d’abord.`],
        ]),
        hint: 'Cherche d’abord le prix d’un seul objet.',
        steps: [
          `Divise le prix du lot : ${euros(price)} ÷ ${d} = ${euros(unit)} €.`,
          `Multiplie ce prix par ${k}.`,
          `Écris le prix demandé : **${euros(good)} €**.`,
        ],
        targetSeconds: 75,
      };
    },
  ),
);

export const division = C(
  'm6-division',
  'nombres',
  'Division',
  [divisionEuclidienne, divisionDecimale, problemesDivision],
  bossOf(
    [
      S(
        'm6-boss-division-pizzas',
        'Problème : la part de chacun',
        'Résoudre des problèmes mettant en jeu des divisions décimales',
        ['Partager une somme en parts égales : on divise. 25,50 € pour 3 → 25,50 ÷ 3 = 8,50 €.'],
        (rng) => {
          const n = rng.int(3, 6);
          const each = exactDecimal(rng, 4, 15, 1);
          const total = mul(each, r(n));
          return {
            prompt: `${n} amis paient ensemble une addition de ${fmt(total)} € et partagent en parts égales. Combien paie chacun ?`,
            answer: num(each, '€'),
            traps: traps(each, [[mul(total, r(n)), 'On **partage** : c’est une division.']]),
            hint: `Divise ${fmt(total)} par ${n}.`,
            steps: [`Chacun paie ${fmt(total)} ÷ ${n}.`, `${fmt(total)} ÷ ${n} = **${fmt(each)} €**.`],
            targetSeconds: 40,
          };
        },
      ),
      S(
        'm6-boss-division-rubans',
        'Problème : couper un ruban',
        'Résoudre des problèmes mettant en jeu des divisions euclidiennes',
        ['Combien de morceaux de 7 cm dans 100 cm ? 100 = 7 × 14 + 2 : 14 morceaux, et il reste 2 cm.'],
        (rng) => {
          const piece = rng.int(6, 15);
          const count = rng.int(6, 20);
          const rest = rng.int(1, piece - 1);
          const total = piece * count + rest;
          return {
            prompt: `Dans un ruban de ${total} cm, on coupe des morceaux de ${piece} cm. Quelle longueur reste-t-il à la fin, en cm ?`,
            answer: num(rest, 'cm'),
            traps: traps(r(rest), [
              [count, `${count} est le nombre de morceaux. On demande la longueur qui **reste**.`],
            ]),
            hint: `Fais la division euclidienne de ${total} par ${piece}.`,
            steps: [
              `${total} = ${piece} × ${count} + ${rest}.`,
              `On obtient ${count} morceaux et il reste **${rest} cm**.`,
            ],
            targetSeconds: 45,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-division-piege',
        'Piège : le reste',
        'Effectuer la division euclidienne d’un nombre entier par un nombre entier inférieur à 100',
        ['Le reste est toujours plus petit que le diviseur.'],
        (rng) => {
          const d = rng.int(4, 9);
          const q = rng.int(5, 12);
          const rest = rng.int(1, d - 1);
          const n = d * q + rest;
          const wrongQ = q - 1;
          return {
            prompt: `Tao écrit : ${n} = ${d} × ${wrongQ} + ${rest + d}. Est-ce la division euclidienne de ${n} par ${d} ?`,
            answer: { kind: 'choice', options: ['Oui', 'Non'], correct: 1 },
            traps: [{ option: 0, why: `L’égalité est juste, mais le reste ${rest + d} est plus grand que ${d}.` }],
            hint: 'Dans une division euclidienne, le reste doit être plus petit que le diviseur.',
            steps: [
              `Le calcul est juste, mais ${rest + d} > ${d}.`,
              `**Non** : la division euclidienne est ${n} = ${d} × ${q} + ${rest}.`,
            ],
            targetSeconds: 25,
          };
        },
      ),
    ],
  ),
);
