import { fraction, num, traps } from '../../build.ts';
import { gcd, r } from '../../rational.ts';
import { bossOf, NAMES } from '../kit.ts';
import { S, C, cinqNiveaux, qcm, valeurs } from './commun.ts';

// ——— Pensée algébrique ———

/** Suite de motifs : une première colonne de `start` carreaux, puis une colonne de `step` à chaque étape. */
const motif = (start: number, step: number, k: number): [number, number][] =>
  Array.from({ length: start + step * (k - 1) }, (_, i) =>
    i < start ? [0, i] : [1 + Math.floor((i - start) / step), (i - start) % step],
  );

const egaliteTrous = cinqNiveaux(
  S(
    'm6-egalites-trous',
    'Égalités à trous',
    'Compléter des égalités à trous multiplicatives',
    ['Le signe = veut dire « vaut la même chose ».', 'Dans 7 × … = 56, divise : 56 ÷ 7 = 8, car 7 × 8 = 56.'],
    (rng, level) => {
      if (level <= 3) {
        const a = rng.int(3, level === 3 ? 25 : 9);
        const x = rng.int(level === 3 ? 6 : 3, level === 3 ? 25 : 12);
        const b = a * x;
        const left = level === 1 || rng.int(0, 1) === 0;
        const equality = left ? `${a} × … = ${b}` : `… × ${a} = ${b}`;
        const steps = [
          `Cherche le nombre qui, multiplié par ${a}, donne ${b}.`,
          `Divise ${b} par ${a} : c’est l’opération qui défait la multiplication.`,
          `Vérifie : ${a} × ${x} = ${b}. Le nombre est **${x}**.`,
        ];
        if (level === 3) {
          return {
            prompt: `Complète : ${equality}`,
            answer: num(x),
            traps: traps(r(x), [
              [b - a, 'C’est une multiplication : ne soustrais pas, divise.'],
              [b * a, `Ne multiplie pas ${b} par ${a} : divise.`],
            ]),
            hint: 'Pense à l’opération qui défait une multiplication.',
            steps,
            targetSeconds: 25,
          };
        }
        return {
          prompt: `Choisis le nombre qui complète : ${equality}`,
          ...qcm(
            rng,
            level === 1 ? 3 : 4,
            String(x),
            valeurs([
              [b - a, 'C’est une multiplication : ne soustrais pas, divise.'],
              [b + a, 'C’est une multiplication : ne fais pas d’addition.'],
              [x + 1, `Vérifie : ${a} × ${x + 1} = ${a * (x + 1)}, pas ${b}.`],
              [x - 1, `Vérifie : ${a} × ${x - 1} = ${a * (x - 1)}, pas ${b}.`],
            ]),
          ),
          hint: 'Essaie chaque nombre dans l’égalité.',
          steps,
          targetSeconds: level === 1 ? 15 : 20,
        };
      }
      if (level === 4) {
        const a = rng.pick([3, 6, 7, 9, 11, 13]);
        let b = rng.int(2, 29);
        while (gcd(a, b) !== 1) b = rng.int(2, 29);
        const x = r(b, a);
        return {
          prompt: `Complète avec une fraction : ${a} × … = ${b}`,
          answer: fraction(x),
          traps: traps(x, [
            [r(a, b), `Tu as inversé : c’est ${b} divisé par ${a}.`],
            [r(b - a), 'C’est une multiplication : ne soustrais pas.'],
            [r(a * b), 'Ne multiplie pas les deux nombres : divise.'],
          ]),
          hint: 'Un quotient peut s’écrire avec une fraction.',
          steps: [
            `Cherche le nombre qui, multiplié par ${a}, donne ${b}.`,
            `Remarque que la division de ${b} par ${a} ne tombe pas juste.`,
            `Écris le quotient en fraction : **{${b}/${a}}**.`,
          ],
          targetSeconds: 35,
        };
      }
      const a = rng.pick([4, 5, 6, 8]);
      const c = a * rng.int(2, 6);
      const b = rng.pick([3, 5, 7, 9].filter((v) => v !== a));
      const total = b * c;
      const x = total / a;
      const [who = '', other = ''] = rng.shuffle(NAMES);
      const ctx = rng.pick([
        { box: 'paquets', item: 'cartes' },
        { box: 'sachets', item: 'billes' },
        { box: 'boîtes', item: 'craies' },
        { box: 'rangées', item: 'timbres' },
      ]);
      return {
        prompt: `${who} a ${a} ${ctx.box} identiques de ${ctx.item}. ${other} a ${b} ${ctx.box} de ${c} ${ctx.item}. Les deux totaux sont égaux. Complète : ${a} × … = ${b} × ${c}`,
        answer: num(x),
        traps: traps(r(x), [
          [total, `${total} est le total. Il reste à le partager en ${a}.`],
          [c, `Les deux enfants n’ont pas le même nombre de ${ctx.box}.`],
          [total - a, 'C’est une multiplication : ne soustrais pas, divise.'],
        ]),
        hint: 'Calcule d’abord le côté où tout est connu.',
        steps: [
          `Calcule le côté connu : ${b} × ${c} = ${total}.`,
          `Cherche alors le nombre manquant dans ${a} × … = ${total}.`,
          `Divise : ${total} ÷ ${a} = **${x}**.`,
        ],
        targetSeconds: 50,
      };
    },
    { mental: true },
  ),
);

/** Élision devant une voyelle : « d’images », « qu’Inès ». */
const VOYELLE = /^[aeéèiouy]/i;
const de = (word: string) => (VOYELLE.test(word) ? `d’${word}` : `de ${word}`);
const que = (word: string) => (VOYELLE.test(word) ? `qu’${word}` : `que ${word}`);

const ITEMS = ['stylo', 'gomme', 'cahier', 'badge', 'ticket', 'ballon'] as const;

const problemesAlgebriques = cinqNiveaux(
  S(
    'm6-problemes-algebriques',
    'Problèmes algébriques (modèle en barres)',
    'Utiliser des modèles pré-algébriques pour résoudre des problèmes algébriques',
    [
      'Dessine un **schéma en barres** : une barre égale pour chaque quantité inconnue.',
      'Enlève d’abord ce qui est connu, puis partage entre les barres égales.',
    ],
    (rng, level) => {
      if (level <= 3) {
        const n = rng.int(3, 6);
        const unit = rng.int(2, 9);
        // Le sac ne coûte jamais autant qu’un objet : sinon « total − sac × n » donnerait aussi le bon prix.
        let extra = rng.int(2, 9);
        if (extra === unit) extra += 1;
        const item = rng.pick(ITEMS);
        const plural = `${item}s`;
        const one = item === 'gomme' ? 'une gomme' : `un ${item}`;
        const same = item === 'gomme' ? 'gommes identiques' : `${plural} identiques`;
        if (level === 1) {
          const total = n * unit;
          return {
            prompt: `${n} ${same} coûtent ${total} €. Choisis le prix d’${one}.`,
            ...qcm(
              rng,
              3,
              `${unit} €`,
              valeurs(
                [
                  [total - n, 'Les barres sont égales : partage, ne soustrais pas.'],
                  [total * n, `C’est trop grand : un seul objet coûte moins que ${total} €.`],
                  [total + n, 'N’additionne pas des euros et des objets.'],
                ],
                ' €',
              ),
            ),
            hint: `Dessine ${n} barres égales qui font le total.`,
            steps: [
              `Dessine ${n} barres égales, une par objet.`,
              `Écris le total sous les barres : ${total} €.`,
              `Partage : ${total} ÷ ${n} = **${unit} €**.`,
            ],
            targetSeconds: 25,
          };
        }
        const total = n * unit + extra;
        const prompt = `${n} ${same} et un sac à ${extra} € coûtent ${total} € en tout.`;
        const steps = [
          `Dessine ${n} barres égales et un bloc de ${extra} € pour le sac.`,
          `Enlève le sac : ${total} − ${extra} = ${total - extra} €.`,
          `Partage entre les barres : ${total - extra} ÷ ${n} = **${unit} €**.`,
        ];
        if (level === 2) {
          const good = `(${total} − ${extra}) ÷ ${n}`;
          return {
            prompt: `${prompt} Choisis le calcul qui donne le prix d’${one}.`,
            ...qcm(rng, 4, good, [
              [`${total} ÷ ${n}`, 'Le sac est compris dans le total : enlève-le d’abord.'],
              [`(${total} + ${extra}) ÷ ${n}`, 'Le sac est déjà dans le total : ne l’ajoute pas.'],
              [`${total} − ${extra} × ${n}`, `Il y a un seul sac, pas ${n}.`],
            ]),
            hint: 'Pense à enlever ce qui n’est pas une barre égale.',
            steps: [...steps.slice(0, 2), `Choisis le calcul **${good}**, qui partage ce reste.`],
            targetSeconds: 35,
          };
        }
        return {
          prompt: `${prompt} Combien coûte ${one} ?`,
          answer: num(unit, '€'),
          traps: traps(r(unit), [
            [r(total, n), `Enlève d’abord le prix du sac (${extra} €).`],
            [total - extra, `${total - extra} € est le prix de tous les objets ensemble.`],
          ]),
          hint: 'Dessine les barres et mets le sac à part.',
          steps,
          targetSeconds: 45,
        };
      }
      const [a = '', b = '', c = ''] = rng.shuffle(NAMES);
      const thing = rng.pick(['billes', 'images', 'perles', 'coquillages']);
      const x = rng.int(6, 30);
      if (level === 4) {
        const times = rng.int(0, 1) === 0;
        const k = rng.int(2, 5);
        const d = rng.int(3, 15);
        const total = times ? (k + 1) * x : 2 * x + d;
        return {
          prompt: times
            ? `${a} a ${k} fois plus ${de(thing)} ${que(b)}. En tout, cela fait ${total} ${thing}. Combien ${de(thing)} a ${b} ?`
            : `${a} a ${d} ${thing} de plus ${que(b)}. En tout, cela fait ${total} ${thing}. Combien ${de(thing)} a ${b} ?`,
          answer: num(x),
          traps: traps(
            r(x),
            times
              ? [
                  [r(total, k), `Compte aussi la barre de ${b} : il y a ${k + 1} barres.`],
                  [k * x, `C’est le nombre ${de(thing)} ${de(a)}.`],
                ]
              : [
                  [r(total, 2), `Les parts ne sont pas égales : ${a} en a ${d} de plus.`],
                  [x + d, `C’est le nombre ${de(thing)} ${de(a)}.`],
                  [total - d, 'Il reste à partager entre les deux enfants.'],
                ],
          ),
          hint: `Dessine la barre ${de(b)}, puis celle ${de(a)} juste en dessous.`,
          steps: times
            ? [
                `Dessine 1 barre pour ${b} et ${k} barres égales pour ${a}.`,
                `Compte les barres : il y en a ${k + 1} pour ${total}.`,
                `Divise : ${total} ÷ ${k + 1} = **${x}**.`,
              ]
            : [
                `Dessine 2 barres égales, et un bout de ${d} en plus pour ${a}.`,
                `Enlève le bout en plus : ${total} − ${d} = ${total - d}.`,
                `Partage en 2 : ${total - d} ÷ 2 = **${x}**.`,
              ],
          targetSeconds: 60,
        };
      }
      const d = rng.int(3, 12);
      const total = x + (x + d) + 2 * x;
      return {
        prompt: `${b} a ${d} ${thing} de plus ${que(a)}. ${c} en a 2 fois plus ${que(a)}. En tout, cela fait ${total} ${thing}. Combien ${de(thing)} a ${a} ?`,
        answer: num(x),
        traps: traps(r(x), [
          [r(total - d, 3), `${c} a deux barres : compte 4 barres égales.`],
          [r(total, 4), `Enlève d’abord les ${d} ${thing} en plus.`],
          [x + d, `C’est le nombre ${de(thing)} ${de(b)}.`],
        ]),
        hint: `Prends la part ${de(a)} pour barre de base.`,
        steps: [
          `Dessine 1 barre pour ${a}, et 2 barres pour ${c}.`,
          `Dessine pour ${b} 1 barre et un bout de ${d}.`,
          `Enlève le bout : ${total} − ${d} = ${total - d}, pour 4 barres.`,
          `Divise : ${total - d} ÷ 4 = **${x}**.`,
        ],
        targetSeconds: 80,
      };
    },
  ),
);

const motifs = cinqNiveaux(
  S(
    'm6-motifs',
    'Suites de motifs',
    'Identifier la structure d’un motif évolutif en repérant une régularité et en identifiant une structure',
    [
      'Dans une suite de **motifs**, regarde ce qui s’ajoute d’une étape à la suivante.',
      'De l’étape 1 à l’étape 5, il y a 4 ajouts, pas 5.',
    ],
    (rng, level) => {
      const step = rng.int(2, 5);
      let start = rng.int(2, 6);
      if (start === step) start += 1;
      const count = (k: number) => start + step * (k - 1);
      const figure = { kind: 'pattern' as const, steps: [1, 2, 3].map((k) => motif(start, step, k)) };
      const shown = `Étape 1 : ${count(1)} carreaux. Étape 2 : ${count(2)}. Étape 3 : ${count(3)}.`;
      const find = `Compare deux étapes voisines : on ajoute ${step} carreaux à chaque fois.`;
      const compute = (k: number) => `Calcule ${count(1)} + ${k - 1} × ${step} = **${count(k)}**.`;
      if (level === 1) {
        return {
          prompt: `${shown} Choisis le nombre de carreaux à l’étape 4.`,
          figure,
          ...qcm(
            rng,
            3,
            String(count(4)),
            valeurs([
              [count(3) + 1, 'On n’ajoute pas 1 : compare deux étapes voisines.'],
              [count(5), 'C’est l’étape 5 : tu as fait un ajout de trop.'],
              [count(3) * 2, 'On ne double pas : on ajoute toujours le même nombre.'],
            ]),
          ),
          hint: 'Cherche combien de carreaux arrivent à chaque étape.',
          steps: [
            find,
            `Ajoute ${step} au nombre de l’étape 3.`,
            `Lis le résultat : ${count(3)} + ${step} = **${count(4)}**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 2) {
        const k = rng.int(7, 12);
        const good = `${start} + ${k - 1} × ${step}`;
        return {
          prompt: `${shown} Choisis le calcul qui donne le nombre de carreaux à l’étape ${k}.`,
          figure,
          ...qcm(rng, 4, good, [
            [`${k} × ${step}`, `Cela oublie qu’on part de ${start} carreaux.`],
            [`${start} + ${k} × ${step}`, `Entre l’étape 1 et l’étape ${k}, il y a ${k - 1} ajouts.`],
            [`${k} × ${start}`, 'On n’ajoute pas la première étape à chaque fois.'],
            [`${start} + ${k - 1} + ${step}`, `Les ${step} carreaux s’ajoutent à chaque étape, pas une fois.`],
          ]),
          hint: 'Compte les ajouts entre la première étape et celle demandée.',
          steps: [
            find,
            `Compte les ajouts jusqu’à l’étape ${k} : il y en a ${k - 1}.`,
            `Choisis le calcul **${good}**.`,
          ],
          targetSeconds: 35,
        };
      }
      if (level <= 4) {
        const k = level === 3 ? rng.int(6, 12) : rng.int(25, 100);
        return {
          prompt: `${shown} Combien de carreaux à l’étape ${k} ?`,
          ...(level === 3 ? { figure } : {}),
          answer: num(count(k)),
          traps: traps(r(count(k)), [
            [step * k, `Au départ, il y a ${start} carreaux, pas ${step}.`],
            [count(k + 1), `Il y a ${k - 1} ajouts, pas ${k}.`],
          ]),
          hint: 'Compte les ajouts depuis la première étape.',
          steps: [find, `Compte les ajouts : il y en a ${k - 1}.`, compute(k)],
          targetSeconds: level === 3 ? 35 : 50,
        };
      }
      const k = rng.int(9, 40);
      const total = count(k);
      const ctx = rng.pick([
        { who: 'une frise', unit: 'carreaux' },
        { who: 'une décoration', unit: 'jetons' },
        { who: 'une clôture miniature', unit: 'bâtonnets' },
        { who: 'une mosaïque', unit: 'pièces' },
      ]);
      return {
        prompt: `Pour ${ctx.who}, l’étape 1 utilise ${count(1)} ${ctx.unit}. L’étape 2 en utilise ${count(2)}, l’étape 3 en utilise ${count(3)}. On continue ainsi. Quelle étape en utilise ${total} ?`,
        answer: num(k),
        traps: traps(r(k), [
          [k - 1, `${k - 1} est le nombre d’ajouts : ajoute l’étape 1.`],
          [r(total, step), `Enlève d’abord les ${start} ${ctx.unit} du départ.`],
        ]),
        hint: 'Cherche d’abord combien d’ajouts ont été faits depuis le départ.',
        steps: [
          `Trouve l’ajout : ${count(2)} − ${count(1)} = ${step}.`,
          `Enlève le départ : ${total} − ${start} = ${total - start}.`,
          `Compte les ajouts : ${total - start} ÷ ${step} = ${k - 1}.`,
          `Ajoute l’étape 1 : c’est l’étape **${k}**.`,
        ],
        targetSeconds: 70,
      };
    },
  ),
);

export const algebre = C(
  'm6-algebre',
  'nombres',
  'Pensée algébrique',
  [egaliteTrous, problemesAlgebriques, motifs],
  bossOf(
    [
      S(
        'm6-boss-algebre-cinema',
        'Problème : le cinéma',
        'Utiliser des modèles pré-algébriques pour résoudre des problèmes algébriques',
        [
          '2 adultes et 3 enfants : si une place enfant coûte 2 € de moins, dessine les barres et enlève les différences.',
        ],
        (rng) => {
          const child = rng.int(4, 8);
          const diff = rng.int(2, 4);
          const adult = child + diff;
          const total = 2 * adult + 3 * child;
          return {
            prompt: `Au cinéma, une place adulte coûte ${diff} € de plus qu’une place enfant. 2 adultes et 3 enfants paient ${total} €. Combien coûte une place enfant ?`,
            answer: num(child, '€'),
            traps: traps(r(child), [
              [r(total, 5), `Les places adulte coûtent ${diff} € de plus : enlève d’abord 2 × ${diff} €.`],
              [adult, 'Ça, c’est le prix d’une place adulte.'],
            ]),
            hint: `Si les adultes payaient le prix enfant, on paierait ${2 * diff} € de moins.`,
            steps: [
              `Sans le supplément des adultes : ${total} − 2 × ${diff} = ${total - 2 * diff} € pour 5 places enfant.`,
              `Une place enfant : ${total - 2 * diff} ÷ 5 = **${child} €**.`,
            ],
            targetSeconds: 60,
          };
        },
      ),
      S(
        'm6-boss-algebre-tables',
        'Problème : les tables de la fête',
        'Identifier la structure d’un motif évolutif en repérant une régularité et en identifiant une structure',
        ['Une table seule : 4 places. Deux tables collées : 6 places. Chaque table ajoutée apporte 2 places.'],
        (rng) => {
          const n = rng.int(5, 15);
          const seats = 2 * n + 2;
          return {
            prompt: `Une table carrée accueille 4 personnes. Quand on colle les tables en ligne, 2 tables accueillent 6 personnes, 3 tables 8 personnes. Combien de personnes avec ${n} tables ?`,
            answer: num(seats),
            traps: traps(r(seats), [[4 * n, 'En collant les tables, on perd les places entre elles.']]),
            hint: 'Chaque table ajoutée apporte 2 places.',
            steps: [
              `On part de 4 places et on ajoute 2 places pour chacune des ${n - 1} autres tables.`,
              `4 + 2 × ${n - 1} = **${seats}** personnes.`,
            ],
            targetSeconds: 50,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-algebre-piege',
        'Piège : le signe égal',
        'Compléter des égalités à trous multiplicatives',
        ['Le signe = relie deux expressions égales : dans 5 + 3 = … + 6, on cherche 2 (et pas 8).'],
        (rng) => {
          const a = rng.int(4, 12);
          const b = rng.int(3, 9);
          const c = rng.int(1, a + b - 1);
          const x = a + b - c;
          return {
            prompt: `Complète : ${a} + ${b} = … + ${c}`,
            answer: num(x),
            traps: traps(r(x), [
              [a + b, `${a} + ${b} = ${a + b}, mais à droite il y a déjà « + ${c} ».`],
              [a + b + c, 'Le signe = veut dire « vaut la même chose » des deux côtés.'],
            ]),
            hint: 'Les deux côtés doivent valoir la même chose.',
            steps: [
              `À gauche : ${a} + ${b} = ${a + b}.`,
              `À droite, il faut ${a + b} : … + ${c} = ${a + b}, donc **${x}**.`,
            ],
            targetSeconds: 20,
          };
        },
      ),
    ],
  ),
);
