import { choice, distinct, num, traps } from '../../build.ts';
import { fmt, r } from '../../rational.ts';
import { bossOf } from '../kit.ts';
import { S, C, cinqNiveaux, euros, nth, qcm } from './commun.ts';

// ——— Proportionnalité ———

const PROPORTIONNELLES = [
  'Le prix payé et le nombre de cahiers identiques, vendus au même prix chacun',
  'Le prix payé et la masse de pommes, vendues au prix au kilo',
  'Le périmètre d’un carré et la longueur de son côté',
  'La distance parcourue et la durée, à vitesse toujours égale',
  'Le nombre de roues et le nombre de vélos à deux roues',
  'Le volume d’eau versé et la durée, avec un robinet au débit régulier',
  'La hauteur d’une pile et le nombre de livres identiques empilés',
] as const;
const NON_PROPORTIONNELLES = [
  'La taille d’un enfant et son âge',
  'L’aire d’un carré et la longueur de son côté',
  'Le prix d’un taxi et la distance, avec une somme fixe au départ',
  'La pointure d’une personne et son âge',
  'La température dehors et l’heure de la journée',
  'Le prix d’un abonnement illimité et le nombre de séances suivies',
  'Le nombre de buts marqués et la durée d’un match',
] as const;

type Tarif = readonly (readonly [number, number])[];
const lignes = (t: Tarif) => t.map(([q, p]) => `${q} → ${euros(r(p, 100))} €`).join(' ; ');

const reconnaitre = cinqNiveaux(
  S(
    'm6-propor-reconnaitre',
    'Reconnaître la proportionnalité',
    'Identifier si une situation relève du « modèle » de la proportionnalité',
    [
      'Deux grandeurs sont **proportionnelles** si, quand l’une est multipliée par un nombre, l’autre aussi.',
      'Le prix au kilo reste alors toujours le même.',
      'Exemple : 2 kg coûtent 6 € et 4 kg coûtent 12 €.',
    ],
    (rng, level) => {
      if (level === 1) {
        const good = rng.pick(PROPORTIONNELLES);
        const wrong = rng
          .shuffle(NON_PROPORTIONNELLES)
          .map((x) => [x, 'Ici, doubler une grandeur ne double pas toujours l’autre.'] as const);
        return {
          prompt: 'Choisis la situation où les deux grandeurs sont proportionnelles.',
          ...qcm(rng, 3, good, wrong),
          hint: 'Imagine que tu doubles une grandeur. L’autre double-t-elle à coup sûr ?',
          steps: [
            'Prends chaque situation et double la deuxième grandeur citée.',
            'Regarde si la première double aussi, à coup sûr.',
            `Choisis : **${good}**.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level === 2) {
        const q = rng.int(2, 4);
        const u = 100 * rng.int(2, 6);
        const qs = [q, 2 * q] as const;
        const good = lignes(qs.map((x) => [x, x * u] as const));
        const item = rng.pick(['tickets', 'brioches', 'badges', 'cahiers']);
        return {
          prompt: `Voici des prix de ${item}, écrits « nombre → prix ». Choisis le tarif proportionnel.`,
          ...qcm(rng, 4, good, [
            [
              lignes([
                [q, q * u],
                [2 * q, q * u + q * 100],
              ]),
              'On a ajouté le même nombre des deux côtés. Il faut multiplier.',
            ],
            [
              lignes([
                [q, q * u + 200],
                [2 * q, 2 * q * u + 200],
              ]),
              'Il y a une somme fixe : le prix ne double pas.',
            ],
            [
              lignes([
                [q, q * u],
                [2 * q, 2 * q * u - 100],
              ]),
              'Il y a une remise : le prix ne double pas tout à fait.',
            ],
          ]),
          hint: 'La quantité double. Que doit faire le prix ?',
          steps: [
            `Compare les quantités : ${2 * q}, c’est 2 × ${q}.`,
            'Cherche le tarif où le prix est aussi multiplié par 2.',
            `Choisis : **${good}**.`,
          ],
          targetSeconds: 35,
        };
      }
      if (level === 3) {
        const u = rng.int(2, 9);
        const x = rng.int(2, 5);
        const yes = rng.int(0, 1) === 1;
        const xs = [x, 2 * x, 3 * x];
        const ys = yes ? xs.map((v) => v * u) : xs.map((v) => v * u + u + 1);
        const good = yes ? 'oui' : 'non';
        const scene = rng.pick([
          { q: 'Nombre de places', p: 'Prix (€)' },
          { q: 'Masse (kg)', p: 'Prix (€)' },
          { q: 'Durée (min)', p: 'Eau versée (L)' },
          { q: 'Nombre de boîtes', p: 'Masse (kg)' },
        ]);
        return {
          prompt: 'Regarde le tableau. Les deux grandeurs sont-elles proportionnelles ? Écris oui ou non.',
          figure: {
            kind: 'table',
            header: true,
            rows: [
              [scene.q, ...xs.map(String)],
              [scene.p, ...ys.map(String)],
            ],
          },
          answer: { kind: 'text', accepted: [good] },
          traps: [
            {
              text: yes ? 'non' : 'oui',
              why: yes
                ? 'Chaque colonne se multiplie de la même façon en haut et en bas.'
                : 'Les nombres montent ensemble, mais pas en étant multipliés de la même façon.',
            },
          ],
          hint: 'Passe de la première colonne à la deuxième. Fais le même calcul en haut et en bas.',
          steps: [
            `Compare le haut : de ${x} à ${2 * x}, on multiplie par 2.`,
            `Regarde le bas : le double de ${ys[0]} vaut ${2 * nth(ys, 0)}, et le tableau donne ${ys[1]}.`,
            ...(yes ? [`Vérifie la dernière colonne : ${ys[0]} × 3 = ${3 * nth(ys, 0)}, comme dans le tableau.`] : []),
            `Conclus : **${good}**.`,
          ],
          targetSeconds: 35,
        };
      }
      if (level === 4) {
        const u = rng.pick([150, 250, 300, 450, 600]);
        const xs = distinct(rng, 4, () => 2 * rng.int(1, 10)).sort((a, b) => a - b);
        const bad = rng.int(0, 3);
        const delta = rng.pick([-100, 100, 200]);
        const ys = xs.map((x, i) => x * u + (i === bad ? delta : 0));
        const res = r(nth(xs, bad));
        return {
          prompt:
            'Le prix devrait être proportionnel à la masse. Une seule colonne est fausse. Écris la masse, en kg, de cette colonne.',
          figure: {
            kind: 'table',
            header: true,
            rows: [
              ['Masse (kg)', ...xs.map(String)],
              ['Prix (€)', ...ys.map((y) => euros(r(y, 100)))],
            ],
          },
          answer: num(res, 'kg'),
          traps: traps(
            res,
            xs
              .filter((_, i) => i !== bad)
              .map((x) => [x, 'Cette colonne donne le même prix au kilo que deux autres.'] as const),
          ),
          hint: 'Calcule le prix d’un kilo pour chaque colonne.',
          steps: [
            'Divise chaque prix par sa masse.',
            `Repère le prix au kilo qui revient trois fois : ${euros(r(u, 100))} €.`,
            `Trouve la colonne différente : **${xs[bad]} kg**.`,
          ],
          targetSeconds: 60,
        };
      }
      const q = rng.pick([1, 2, 3]);
      const u = 100 * rng.int(3, 9);
      const qs = [q, 2 * q, 5 * q] as const;
      const tarif = (price: (x: number, i: number) => number) => lignes(qs.map((x, i) => [x, price(x, i)] as const));
      const good = tarif((x) => x * u);
      const scene = rng.pick([
        'À la piscine, quatre formules affichent le prix selon le nombre d’entrées.',
        'Au cinéma, quatre formules affichent le prix selon le nombre de places.',
        'À la patinoire, quatre formules affichent le prix selon le nombre d’heures.',
        'Au musée, quatre formules affichent le prix selon le nombre de visites.',
      ]);
      return {
        prompt: `${scene} Choisis la formule proportionnelle.`,
        ...qcm(rng, 4, good, [
          [
            tarif((x, i) => (i === 2 ? x * u - 100 * q : x * u)),
            'Le début est proportionnel, mais le dernier prix a une remise. Vérifie tout.',
          ],
          [tarif((x) => x * u + 300), 'Une somme fixe s’ajoute à chaque prix : ce n’est pas proportionnel.'],
          [tarif((_, i) => q * u + i * 100 * q), 'Les prix montent, mais pas en étant multipliés comme les quantités.'],
        ]),
        hint: 'Une formule proportionnelle doit marcher pour les trois prix.',
        steps: [
          `Compare les quantités : ${2 * q} est le double de ${q}, et ${5 * q} vaut 5 fois ${q}.`,
          'Vérifie que le prix est multiplié par 2, puis par 5.',
          `Choisis la formule qui passe les deux tests : **${good}**.`,
        ],
        targetSeconds: 60,
      };
    },
  ),
);

const OBJETS = ['cahiers', 'tickets', 'badges', 'carnets', 'magazines', 'porte-clés', 'affiches'] as const;

/** Prix d’une différence de lots : voulu, au pluriel, et sans redonner un lot écrit dans l’énoncé. */
const differenceLisible = (a: number, b: number, voulu: boolean) => voulu && b - a > 1 && b - a !== a;

const linearite = cinqNiveaux(
  S(
    'm6-propor-linearite',
    'Fois plus, fois moins (linéarité)',
    'Résoudre un problème de proportionnalité en choisissant une procédure adaptée : propriété de linéarité pour la multiplication ou l’addition, retour à l’unité',
    [
      'Quand c’est proportionnel, 3 fois plus d’objets coûtent 3 fois plus cher.',
      'On peut aussi additionner : le prix de 5 vaut le prix de 2 plus celui de 3.',
      'Exemple : 4 pains coûtent 7 €, donc 12 pains coûtent 21 €.',
    ],
    (rng, level) => {
      const item = rng.pick(OBJETS);
      if (level <= 2) {
        const a = rng.int(2, 6);
        const k = rng.int(2, 5);
        const price = rng.int(3, 15);
        const less = level === 2 && rng.int(0, 1) === 1;
        const from = less ? a * k : a;
        const to = less ? a : a * k;
        const total = less ? price * k : price;
        const res = less ? price : price * k;
        const wrong: [string, string][] = [
          [
            `${less ? total * k : total + (to - from)} €`,
            less
              ? 'Il y a moins d’objets : le prix doit baisser.'
              : `Ce n’est pas une addition : il y a ${k} fois plus d’objets.`,
          ],
          [`${total} €`, 'La quantité a changé, donc le prix change aussi.'],
        ];
        if (level === 2) {
          wrong.push([
            `${total + (less ? -k : k)} €`,
            'On multiplie ou on divise le prix, sans ajouter le nombre de fois.',
          ]);
          wrong.push([`${res + a} €`, 'Refais le calcul avec le nombre de fois.']);
        }
        wrong.push([`${res + total} €`, 'Vérifie le nombre de fois avant de calculer.']);
        return {
          prompt: `Le prix est proportionnel au nombre. ${from} ${item} coûtent ${total} €. Choisis le prix de ${to} ${item}.`,
          ...qcm(rng, level === 1 ? 3 : 4, `${res} €`, wrong),
          hint: 'Compare les deux nombres d’objets : combien de fois plus, ou de fois moins ?',
          steps: [
            `Compare les quantités : de ${from} à ${to}, on ${less ? 'divise' : 'multiplie'} par ${k}.`,
            `Fais pareil avec le prix : ${total} ${less ? '÷' : '×'} ${k}.`,
            `Écris le prix : **${res} €**.`,
          ],
          targetSeconds: 25,
        };
      }
      const a = rng.int(2, 6);
      const b = a + rng.int(1, 5);
      const u = rng.pick([50, 150, 250, 350]);
      const money = (cents: number) => euros(r(cents, 100));
      if (level === 3) {
        const res = r((a + b) * u, 100);
        return {
          prompt: `Le prix est proportionnel au nombre. ${a} ${item} coûtent ${money(a * u)} € et ${b} ${item} coûtent ${money(b * u)} €. Calcule le prix de ${a + b} ${item}.`,
          answer: num(res, '€'),
          traps: traps(res, [
            [r(b * u, 100), `C’est le prix de ${b} ${item} seulement.`],
            [r((b - a) * u, 100), 'Les deux lots sont réunis : on additionne, on ne soustrait pas.'],
            [r((a + b) * u + 100 * (a + b), 100), 'Additionne les deux prix, pas les quantités avec les prix.'],
          ]),
          hint: `Comment obtenir ${a + b} avec les nombres de l’énoncé ?`,
          steps: [
            `Remarque : ${a + b} = ${a} + ${b}.`,
            `Additionne les deux prix : ${money(a * u)} + ${money(b * u)}.`,
            `Écris le prix : **${euros(res)} €**.`,
          ],
          targetSeconds: 40,
        };
      }
      if (level === 4) {
        const diff = differenceLisible(a, b, rng.int(0, 1) === 1);
        const n = diff ? b - a : 2 * a + b;
        const res = r(n * u, 100);
        return {
          prompt: `Le prix est proportionnel au nombre. ${a} ${item} coûtent ${money(a * u)} € et ${b} ${item} coûtent ${money(b * u)} €. Calcule le prix de ${n} ${item}.`,
          answer: num(res, '€'),
          traps: traps(res, [
            [r((a + b) * u, 100), `Cela donne le prix de ${a + b} ${item}, pas de ${n}.`],
            [r(b * u + (n - b) * 100, 100), 'Un objet de plus ou de moins ne vaut pas forcément 1 €.'],
            [r(diff ? b * u : (a + b) * u + 100 * a, 100), 'Décompose la quantité demandée avec les deux lots.'],
          ]),
          hint: `Cherche à fabriquer ${n} avec ${a} et ${b}.`,
          steps: [
            diff ? `Remarque : ${n} = ${b} − ${a}.` : `Remarque : ${n} = ${a} + ${a} + ${b}.`,
            diff
              ? `Soustrais les prix : ${money(b * u)} − ${money(a * u)}.`
              : `Additionne les prix : ${money(a * u)} + ${money(a * u)} + ${money(b * u)}.`,
            `Écris le prix : **${euros(res)} €**.`,
          ],
          targetSeconds: 60,
        };
      }
      const base = rng.pick([4, 6]);
      const times = rng.int(2, 4);
      const people = base * times + base / 2;
      const scene = rng.pick([
        { what: 'une recette de crêpes', who: 'personnes', need: 'de farine', unit: 'g', q: 10 * rng.int(12, 36) },
        { what: 'une recette de soupe', who: 'personnes', need: 'de carottes', unit: 'g', q: 10 * rng.int(30, 60) },
        { what: 'une recette de jus', who: 'verres', need: 'de sirop', unit: 'cL', q: 2 * rng.int(6, 30) },
        { what: 'une fabrication de colliers', who: 'colliers', need: 'de fil', unit: 'cm', q: 10 * rng.int(12, 28) },
        { what: 'une préparation de pâte à sel', who: 'enfants', need: 'de sel', unit: 'g', q: 10 * rng.int(20, 50) },
      ]);
      const res = r(scene.q * times + scene.q / 2);
      return {
        prompt: `Pour ${scene.what}, il faut ${scene.q} ${scene.unit} ${scene.need} pour ${base} ${scene.who}. Les quantités sont proportionnelles. Calcule la quantité pour ${people} ${scene.who}.`,
        answer: num(res, scene.unit),
        traps: traps(res, [
          [scene.q * times, `Cela suffit pour ${base * times} ${scene.who} seulement.`],
          [scene.q + (people - base), 'Tu as ajouté la différence. Ici, il faut multiplier, pas ajouter.'],
          [scene.q * people, `${scene.q} ${scene.unit} servent pour ${base} ${scene.who}, pas pour 1.`],
        ]),
        hint: `Décompose ${people} avec des paquets de ${base} et une moitié de paquet.`,
        steps: [
          `Décompose : ${people} = ${times} × ${base} + ${base / 2}.`,
          `Multiplie pour ${base * times} : ${times} × ${scene.q} = ${times * scene.q} ${scene.unit}.`,
          `Prends la moitié pour ${base / 2} : ${scene.q / 2} ${scene.unit}.`,
          `Additionne : **${fmt(res)} ${scene.unit}**.`,
        ],
        targetSeconds: 70,
      };
    },
  ),
);

const LOTS = ['cahiers', 'carnets', 'balles', 'badges', 'cartes', 'porte-clés'] as const;

const retourUnite = cinqNiveaux(
  S(
    'm6-propor-unite',
    'Retour à l’unité',
    'Résoudre un problème de proportionnalité en choisissant une procédure adaptée : propriété de linéarité pour la multiplication ou l’addition, retour à l’unité',
    [
      'Cherche d’abord le prix d’un seul, puis multiplie.',
      'Exemple : 5 kg coûtent 15 €, donc 1 kg coûte 3 €.',
      'Alors 7 kg coûtent 21 €.',
    ],
    (rng, level) => {
      const item = rng.pick(LOTS);
      const a = rng.int(3, 9);
      const unit = rng.int(2, 9);
      let b = rng.int(2, 12);
      if (b === a) b = a + 1;
      if (level === 1) {
        return {
          prompt: `${a} ${item} identiques coûtent ${a * unit} €. Choisis le prix à l’unité.`,
          ...qcm(rng, 3, `${unit} €`, [
            [`${a * unit * a} €`, 'Un seul objet coûte moins cher que le lot. Divise.'],
            [`${a * unit - a} €`, 'Partage le prix entre les objets, sans soustraire.'],
          ]),
          hint: 'Le prix se partage en parts égales entre les objets.',
          steps: [
            `Repère le prix du lot : ${a * unit} € pour ${a} ${item}.`,
            `Partage ce prix en ${a} : ${a * unit} ÷ ${a}.`,
            `Écris le prix à l’unité : **${unit} €**.`,
          ],
          targetSeconds: 15,
        };
      }
      if (level === 2) {
        const res = b * unit;
        return {
          prompt: `${a} ${item} identiques coûtent ${a * unit} €. Choisis le prix de ${b} ${item}.`,
          ...qcm(rng, 4, `${res} €`, [
            [`${unit} €`, 'C’est le prix d’un seul. Multiplie ensuite.'],
            [`${a * unit + (b - a)} €`, 'Un objet de plus ne coûte pas 1 € de plus.'],
            [`${a * unit * b} €`, `${a * unit} € est déjà le prix de ${a} objets.`],
            [`${res + unit} €`, 'Compte bien le nombre d’objets demandé.'],
          ]),
          hint: 'Commence par le prix d’un seul objet.',
          steps: [
            `Trouve le prix d’un seul : ${a * unit} ÷ ${a} = ${unit} €.`,
            `Multiplie par ${b} : ${b} × ${unit}.`,
            `Choisis : **${res} €**.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level === 3) {
        const res = r(b * unit);
        const food = rng.pick(['cerises', 'abricots', 'noix', 'fraises', 'framboises', 'châtaignes']);
        return {
          prompt: `${a} kg de ${food} coûtent ${a * unit} €. Le prix est proportionnel à la masse. Calcule le prix de ${b} kg.`,
          answer: num(res, '€'),
          traps: traps(res, [
            [unit, 'C’est le prix d’un kilo. Il reste à multiplier.'],
            [a * unit + (b - a), 'Un kilo de plus ne coûte pas 1 € de plus.'],
            [a * unit * b, `${a * unit} € est le prix de ${a} kg, pas d’un seul.`],
          ]),
          hint: 'Combien coûte un seul kilo ?',
          steps: [
            `Trouve le prix au kilo : ${a * unit} ÷ ${a} = ${unit} €.`,
            `Multiplie par la masse : ${b} × ${unit}.`,
            `Écris le prix : **${euros(res)} €**.`,
          ],
          targetSeconds: 35,
        };
      }
      const cents = rng.pick([40, 60, 75, 80, 120, 125, 150, 160, 225]);
      const money = (c: number) => euros(r(c, 100));
      if (level === 4) {
        const res = r(b * cents, 100);
        return {
          prompt: `${a} ${item} identiques coûtent ${money(a * cents)} €. Calcule le prix de ${b} ${item}.`,
          answer: num(res, '€'),
          traps: traps(res, [
            [r(cents, 100), 'C’est le prix d’un seul. Il reste à multiplier.'],
            [r(a * cents + (b - a) * 100, 100), 'Un objet de plus ne coûte pas forcément 1 €.'],
            [r(a * cents * b, 100), 'Divise d’abord pour trouver le prix d’un seul.'],
          ]),
          hint: 'Le prix d’un seul est un nombre à virgule.',
          steps: [
            `Divise pour un seul : ${money(a * cents)} ÷ ${a} = ${money(cents)} €.`,
            `Multiplie par ${b} : ${b} × ${money(cents)}.`,
            `Écris le prix : **${euros(res)} €**.`,
          ],
          targetSeconds: 50,
        };
      }
      const packA = rng.pick([3, 4]);
      const packB = rng.pick([5, 6]);
      const other = cents + rng.pick([10, 20]);
      const aFirst = rng.int(0, 1) === 1;
      const unitA = aFirst ? cents : other;
      const unitB = aFirst ? other : cents;
      const want = rng.pick([10, 12, 15, 20]);
      const res = r(want * cents, 100);
      return {
        prompt: `Le magasin A vend ${packA} ${item} à ${money(packA * unitA)} €. Le magasin B en vend ${packB} à ${money(packB * unitB)} €. Dans chaque magasin, le prix est proportionnel au nombre. Calcule le prix de ${want} ${item} au magasin le moins cher.`,
        answer: num(res, '€'),
        traps: traps(res, [
          [r(want * other, 100), 'C’est le prix dans l’autre magasin, le plus cher.'],
          [r(cents, 100), 'C’est le prix d’un seul. Il reste à multiplier.'],
          [r(Math.min(packA * unitA, packB * unitB), 100), 'Un petit total ne veut pas dire un petit prix à l’unité.'],
        ]),
        hint: 'Compare les deux magasins avec le prix d’un seul objet.',
        steps: [
          `Calcule pour A : ${money(packA * unitA)} ÷ ${packA} = ${money(unitA)} €.`,
          `Calcule pour B : ${money(packB * unitB)} ÷ ${packB} = ${money(unitB)} €.`,
          `Garde le plus petit prix : ${money(cents)} €.`,
          `Multiplie par ${want} : **${euros(res)} €**.`,
        ],
        targetSeconds: 90,
      };
    },
  ),
);

const tableDe = (haut: string, bas: string, xs: readonly (number | string)[], ys: readonly (number | string)[]) => ({
  kind: 'table' as const,
  header: true,
  rows: [
    [haut, ...xs.map(String)],
    [bas, ...ys.map(String)],
  ],
});

const GRANDEURS = [
  { q: 'Nombre de places', p: 'Prix (€)', unit: '€' },
  { q: 'Masse (kg)', p: 'Prix (€)', unit: '€' },
  { q: 'Durée (min)', p: 'Eau versée (L)', unit: 'L' },
  { q: 'Nombre de boîtes', p: 'Masse (kg)', unit: 'kg' },
  { q: 'Durée (h)', p: 'Distance (km)', unit: 'km' },
  { q: 'Nombre de pots', p: 'Peinture (L)', unit: 'L' },
] as const;

const tableau = cinqNiveaux(
  S(
    'm6-propor-tableau',
    'Compléter un tableau de proportionnalité',
    'Représenter une situation de proportionnalité à l’aide d’un tableau ou de notations symboliques',
    [
      'Un tableau montre deux grandeurs **proportionnelles**, avec leur nom et leur unité.',
      'D’une colonne à l’autre, fais le même calcul en haut et en bas.',
      'On peut aussi additionner deux colonnes.',
    ],
    (rng, level) => {
      const g = rng.pick(GRANDEURS);
      if (level <= 2) {
        const k = rng.int(2, 5);
        const small = rng.int(2, 6);
        const u = rng.int(2, 9);
        const less = level === 2;
        const x1 = less ? small * k : small;
        const x2 = less ? small : small * k;
        const y1 = x1 * u;
        const res = x2 * u;
        const wrong: [string, string][] = [
          [
            `${less ? y1 * k : y1 + k}`,
            less ? 'La quantité diminue : la valeur doit diminuer.' : 'On multiplie, on n’ajoute pas.',
          ],
          [`${y1 + (x2 - x1)}`, 'Ajouter le même nombre en haut et en bas ne marche pas.'],
        ];
        if (less) wrong.push([`${y1 - k}`, 'On divise, on ne soustrait pas.'], [`${res + u}`, 'Vérifie la division.']);
        wrong.push([`${res + y1}`, 'Vérifie le nombre de fois avant de calculer.']);
        return {
          prompt: less
            ? 'Voici un tableau de proportionnalité. Choisis la valeur qui remplace « ? ».'
            : 'Les deux grandeurs sont proportionnelles. Choisis le nombre qui remplace « ? ».',
          figure: tableDe(g.q, g.p, [x1, x2], [y1, '?']),
          ...qcm(rng, less ? 4 : 3, String(res), wrong),
          hint: 'Regarde comment on passe, en haut, de la première colonne à la deuxième.',
          steps: [
            `Lis le haut : de ${x1} à ${x2}, on ${less ? 'divise' : 'multiplie'} par ${k}.`,
            `Fais pareil en bas : ${y1} ${less ? '÷' : '×'} ${k}.`,
            `Complète avec **${res}**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 3) {
        const u = rng.int(2, 9);
        const a = rng.int(2, 8);
        const b = a + rng.int(1, 6);
        const res = r((a + b) * u);
        return {
          prompt: `Les deux grandeurs sont proportionnelles. Calcule le nombre qui remplace « ? » (en ${g.unit}).`,
          figure: tableDe(g.q, g.p, [a, b, a + b], [a * u, b * u, '?']),
          answer: num(res, g.unit),
          traps: traps(res, [
            [b * u + a, 'Ajoute les deux nombres du bas, pas un nombre du haut.'],
            [b * u, 'Cette valeur correspond à la deuxième colonne seule.'],
            [a * b * u, 'On additionne les colonnes, on ne les multiplie pas.'],
          ]),
          hint: 'Regarde les trois nombres du haut : quel lien vois-tu ?',
          steps: [
            `Remarque en haut : ${a} + ${b} = ${a + b}.`,
            `Additionne en bas : ${a * u} + ${b * u}.`,
            `Complète avec **${fmt(res)}**.`,
          ],
          targetSeconds: 35,
        };
      }
      if (level === 4) {
        const u = rng.pick([150, 250, 350, 450]);
        const a = 2 * rng.int(1, 4);
        const x = a + rng.int(1, 9);
        const res = r(x);
        return {
          prompt: 'Le prix est proportionnel à la masse. Calcule la masse, en kg, qui remplace « ? ».',
          figure: tableDe('Masse (kg)', 'Prix (€)', [a, '?'], [euros(r(a * u, 100)), euros(r(x * u, 100))]),
          answer: num(res, 'kg'),
          traps: traps(res, [
            [r(a * 100 + (x - a) * u, 100), 'Ajouter l’écart des prix à la masse ne marche pas.'],
            [r(x * u, 100), 'C’est le prix. Divise-le par le prix d’un kilo.'],
            [r(u, 100), 'C’est le prix d’un kilo, pas la masse cherchée.'],
          ]),
          hint: 'La colonne complète donne le prix au kilo.',
          steps: [
            `Calcule le prix au kilo : ${euros(r(a * u, 100))} ÷ ${a} = ${euros(r(u, 100))} €.`,
            `Cherche combien de fois ce prix entre dans ${euros(r(x * u, 100))} € : ${x} fois.`,
            `Complète avec **${x} kg**.`,
          ],
          targetSeconds: 60,
        };
      }
      const scene = rng.pick([
        {
          text: 'On mesure les battements du cœur de Sami au repos.',
          q: 'Durée (s)',
          p: 'Battements',
          rate: 7,
          step: 6,
          out: 'le nombre de battements',
        },
        {
          text: 'Une imprimante travaille à un rythme régulier.',
          q: 'Durée (s)',
          p: 'Pages',
          rate: 1,
          step: 6,
          out: 'le nombre de pages',
        },
        {
          text: 'Un robinet coule à un débit régulier.',
          q: 'Durée (s)',
          p: 'Eau (L)',
          rate: 1,
          step: 6,
          out: 'le volume d’eau, en L',
        },
        {
          text: 'Nora marche d’un pas régulier.',
          q: 'Durée (s)',
          p: 'Pas',
          rate: 11,
          step: 6,
          out: 'le nombre de pas',
        },
        {
          text: 'Une machine remplit des bouteilles à un rythme régulier.',
          q: 'Durée (s)',
          p: 'Bouteilles',
          rate: 3,
          step: 4,
          out: 'le nombre de bouteilles',
        },
      ]);
      const part = rng.int(1, 3);
      const seconds = scene.step * 5;
      const perStep = scene.rate + rng.int(0, 3);
      const value = (s: number) => (s / scene.step) * perStep;
      const minutes = rng.int(2, 5);
      const res = r(value(minutes * 60));
      const first = scene.step * part;
      return {
        prompt: `${scene.text} Les grandeurs du tableau sont proportionnelles. Calcule ${scene.out} en ${minutes} min.`,
        figure: tableDe(scene.q, scene.p, [first, seconds], [value(first), value(seconds)]),
        answer: num(res),
        traps: traps(res, [
          [value(seconds) * minutes, `La colonne de ${seconds} s ne dure pas une minute entière.`],
          [r(value(minutes * 60), 60), 'Convertis bien les minutes en secondes.'],
          [value(seconds) + minutes * 60 - seconds, 'Ajouter des secondes à la deuxième ligne ne marche pas.'],
        ]),
        hint: 'Le tableau est en secondes. Convertis d’abord la durée demandée.',
        steps: [
          `Convertis : ${minutes} min = ${minutes * 60} s.`,
          `Compare avec la colonne ${seconds} s : ${minutes * 60} = ${(minutes * 60) / seconds} × ${seconds}.`,
          `Multiplie en bas : ${(minutes * 60) / seconds} × ${value(seconds)} = **${fmt(res)}**.`,
        ],
        targetSeconds: 90,
      };
    },
  ),
);

/** Longueur écrite dans l’unité : de `cm` centimètres. */
const enUnite = (cm: number, unit: 'm' | 'km') => r(cm, unit === 'm' ? 100 : 100000);

const echelles = cinqNiveaux(
  S(
    'm6-echelles',
    'Problèmes d’échelles',
    'S’initier à la résolution de problèmes d’échelles',
    [
      'L’**échelle** relie les longueurs d’un plan aux longueurs réelles.',
      'À l’échelle {1/1000}, 1 cm sur le plan vaut 1 000 cm en vrai.',
      'Les longueurs du plan et les longueurs réelles sont proportionnelles.',
    ],
    (rng, level) => {
      const plan = rng.int(2, 12);
      if (level === 1) {
        const k = rng.pick([2, 5, 10, 20, 50]);
        const lieu = rng.pick(['d’un parc', 'd’un quartier', 'd’un zoo', 'd’un collège']);
        return {
          prompt: `Sur le plan ${lieu}, 1 cm représente ${k} m. Choisis la distance réelle pour ${plan} cm.`,
          ...qcm(rng, 3, `${plan * k} m`, [
            [`${plan + k} m`, `Chaque centimètre vaut ${k} m : on multiplie, on n’ajoute pas.`],
            [`${k} m`, 'C’est la distance pour un seul centimètre.'],
            [`${plan * k + k} m`, 'Tu as compté un centimètre de trop.'],
          ]),
          hint: 'Chaque centimètre du plan vaut la même distance réelle.',
          steps: [
            `Lis la règle : 1 cm vaut ${k} m.`,
            `Compte les centimètres : ${plan}.`,
            `Multiplie ${plan} × ${k} : **${plan * k} m**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 2) {
        const k = rng.pick([5, 10, 20, 50]);
        const real = plan * k;
        return {
          prompt: `Sur une carte, 1 cm représente ${k} km. Deux villes sont à ${real} km. Choisis leur distance sur la carte.`,
          ...qcm(rng, 4, `${plan} cm`, [
            [`${real * k} cm`, 'La carte est plus petite que le réel : on divise.'],
            [`${real - k} cm`, 'On cherche combien de fois, pas la différence.'],
            [`${real} cm`, `Chaque centimètre représente ${k} km, pas 1 km.`],
            [`${plan + 1} cm`, 'Vérifie ta division.'],
          ]),
          hint: `Combien de fois ${k} km entre-t-il dans la distance réelle ?`,
          steps: [
            `Lis la règle : 1 cm vaut ${k} km.`,
            `Cherche combien de fois ${k} entre dans ${real}.`,
            `Calcule ${real} ÷ ${k} : **${plan} cm**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 3) {
        const scale = rng.pick([50, 100, 200, 500]);
        const realCm = plan * scale;
        const res = enUnite(realCm, 'm');
        const thing = rng.pick(['un mur', 'une allée', 'un préau', 'un couloir', 'un bassin', 'une serre']);
        return {
          prompt: `Sur un plan à l’échelle {1/${scale}}, ${thing} mesure ${plan} cm. Calcule sa longueur réelle, en m.`,
          answer: num(res, 'm'),
          traps: traps(res, [
            [realCm, 'Ce nombre est en centimètres. Convertis en mètres.'],
            [scale, 'C’est la longueur réelle de 1 cm, en centimètres.'],
            [r(plan + scale, 100), 'On multiplie par le nombre de l’échelle, on n’ajoute pas.'],
          ]),
          hint: `1 cm sur le plan vaut ${scale} cm en vrai.`,
          steps: [
            `Multiplie par l’échelle : ${plan} × ${scale} = ${fmt(realCm)} cm.`,
            'Souviens-toi : 100 cm font 1 m.',
            `Convertis en mètres : **${fmt(res)} m**.`,
          ],
          targetSeconds: 45,
        };
      }
      const scale = rng.pick([25000, 50000, 100000, 200000]);
      if (level === 4) {
        const tenths = 10 * rng.int(1, 11) + 5;
        const realCm = (tenths * scale) / 10;
        const res = enUnite(realCm, 'km');
        return {
          prompt: `Sur une carte à l’échelle {1/${scale}}, deux villages sont à ${fmt(r(tenths, 10))} cm. Calcule la distance réelle, en km.`,
          answer: num(res, 'km'),
          traps: traps(res, [
            [r(realCm, 100), 'Ce nombre est en mètres. Convertis en kilomètres.'],
            [r(realCm), 'Ce nombre est en centimètres. Convertis en kilomètres.'],
            [r(realCm, 10000), 'Un kilomètre vaut 100 000 cm.'],
          ]),
          hint: 'Calcule d’abord en centimètres, puis convertis.',
          steps: [
            `Multiplie : ${fmt(r(tenths, 10))} × ${fmt(scale)} = ${fmt(realCm)} cm.`,
            'Souviens-toi : 100 000 cm font 1 km.',
            `Convertis en kilomètres : **${fmt(res)} km**.`,
          ],
          targetSeconds: 60,
        };
      }
      const second = rng.int(2, 12);
      const total = plan + second;
      const realCm = total * scale;
      const res = enUnite(realCm, 'km');
      const trip = rng.pick([
        { who: 'Une randonnée', a: 'du refuge au lac', b: 'du lac au col' },
        { who: 'Une sortie à vélo', a: 'de la gare au pont', b: 'du pont au château' },
        { who: 'Une course', a: 'du départ à la fontaine', b: 'de la fontaine à l’arrivée' },
        { who: 'Une balade en kayak', a: 'du ponton à l’île', b: 'de l’île à la plage' },
      ]);
      return {
        prompt: `${trip.who} suit une carte à l’échelle {1/${scale}}. On mesure ${plan} cm ${trip.a}, puis ${second} cm ${trip.b}. Calcule la longueur réelle du trajet, en km.`,
        answer: num(res, 'km'),
        traps: traps(res, [
          [enUnite(plan * scale, 'km'), 'Tu as oublié la deuxième partie du trajet.'],
          [r(realCm, 100), 'Ce nombre est en mètres. Convertis en kilomètres.'],
          [total, 'C’est la longueur sur la carte, en centimètres.'],
        ]),
        hint: 'Ajoute les longueurs de la carte, puis applique l’échelle.',
        steps: [
          `Additionne sur la carte : ${plan} + ${second} = ${total} cm.`,
          `Multiplie par l’échelle : ${total} × ${fmt(scale)} = ${fmt(realCm)} cm.`,
          `Convertis en kilomètres : **${fmt(res)} km**.`,
        ],
        targetSeconds: 80,
      };
    },
    { advice: 'calculatrice' },
  ),
);

export const proportionnalite = C(
  'm6-proportionnalite',
  'fonctions',
  'Proportionnalité',
  [reconnaitre, linearite, retourUnite, tableau, echelles],
  bossOf(
    [
      S(
        'm6-boss-propor-recette',
        'Problème : la recette',
        'Résoudre un problème de proportionnalité en choisissant une procédure adaptée',
        ['Recette pour 4, on cuisine pour 6 : 6 = 4 + 2 (4 personnes et la moitié de 4).'],
        (rng) => {
          const base = 4;
          const g = 2 * rng.int(50, 150);
          const people = rng.pick([2, 6, 8, 10, 12]);
          const res = (g / base) * people;
          return {
            prompt: `Une recette pour ${base} personnes demande ${g} g de farine. Combien en faut-il pour ${people} personnes ?`,
            answer: num(res, 'g'),
            traps: traps(r(res), [
              [g + (people - base), 'Les quantités sont proportionnelles : on ne fait pas une addition de personnes.'],
            ]),
            hint: `Calcule d’abord pour 1 personne, ou pour 2 (la moitié de ${base}).`,
            steps: [
              `Pour 2 personnes : ${g} ÷ 2 = ${g / 2} g.`,
              `Pour ${people} personnes : ${people / 2} × ${g / 2} = **${res} g**.`,
            ],
            targetSeconds: 45,
          };
        },
      ),
      S(
        'm6-boss-propor-carte',
        'Problème : la carte de randonnée',
        'S’initier à la résolution de problèmes d’échelles',
        ['Échelle 1/25 000 : 1 cm sur la carte = 25 000 cm = 250 m en vrai.'],
        (rng) => {
          const cm = rng.int(2, 16);
          const m = cm * 250;
          return {
            prompt: `Sur une carte à l’échelle {1/25000}, un sentier mesure ${cm} cm. Quelle est sa longueur réelle, en m ?`,
            answer: num(m, 'm'),
            traps: traps(r(m), [[cm * 25000, `${cm * 25000} est en cm : convertis en m.`]]),
            hint: '1 cm sur la carte = 25 000 cm en vrai, soit 250 m.',
            steps: [`1 cm = 250 m en vrai.`, `${cm} × 250 = **${m} m**.`],
            targetSeconds: 45,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-propor-piege',
        'Piège : l’âge et la taille',
        'Identifier si une situation relève du « modèle » de la proportionnalité',
        ['Tout n’est pas proportionnel : un enfant de 10 ans ne mesure pas deux fois plus qu’à 5 ans.'],
        (rng) => {
          const h = rng.int(105, 115);
          return {
            prompt: `À 5 ans, Noah mesurait ${h} cm. Combien mesurera-t-il à 20 ans ?`,
            ...choice(rng, 'On ne peut pas savoir avec la proportionnalité', [
              { label: `${h * 4} cm`, why: 'La taille n’est pas proportionnelle à l’âge (personne ne mesure 4 m !).' },
              { label: `${h * 2} cm`, why: 'La taille n’est pas proportionnelle à l’âge.' },
            ]),
            hint: 'La taille double-t-elle quand l’âge double ?',
            steps: [
              `${h * 4} cm, ce serait plus de 4 m : absurde.`,
              'La taille n’est pas proportionnelle à l’âge : **on ne peut pas savoir avec la proportionnalité**.',
            ],
            targetSeconds: 25,
          };
        },
      ),
    ],
  ),
);
