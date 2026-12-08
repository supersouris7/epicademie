import { choice, distinct, fraction, num, traps } from '../../build.ts';
import { eq, fmt, frac, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import { bossOf } from '../kit.ts';
import { S, C, cinqNiveaux, nth, qcm, ranger } from './commun.ts';

// ——— Probabilités ———

/** Probabilité écrite comme fraction, même quand elle vaut 0 ou 1. */
const sur = (n: number, d: number) => `{${n}/${d}}`;

const EVENEMENTS = [
  ['obtenir 7 avec un dé numéroté de 1 à 6', '0'],
  ['tirer une bille verte d’un sac de billes rouges', '0'],
  ['obtenir 0 avec un dé numéroté de 1 à 6', '0'],
  ['obtenir un nombre plus petit que 9 avec un dé numéroté de 1 à 6', '1'],
  ['tirer une bille rouge d’un sac de billes toutes rouges', '1'],
  ['obtenir « pile » ou « face » avec une pièce qui retombe à plat', '1'],
  ['obtenir « pile » avec une pièce équilibrée', 'entre'],
  ['obtenir 3 avec un dé équilibré numéroté de 1 à 6', 'entre'],
  ['tirer une bille bleue d’un sac de billes bleues et jaunes', 'entre'],
  ['tirer un cœur dans un jeu de 52 cartes', 'entre'],
] as const;
const LIBELLES = { '0': '0', '1': '1', entre: 'Plus que 0 et moins que 1' } as const;
const RAISONS = {
  '0': 'Cela ne peut jamais arriver',
  '1': 'Cela arrive à chaque fois',
  entre: 'Cela peut arriver, mais pas à chaque fois',
} as const;

/** Nombres entre 0 et 1, rangés du plus petit au plus grand (valeur, écriture décimale, fraction, pourcentage). */
const ECHELLE = [
  ['0,05', '{1/20}', '5 %'],
  ['0,1', '{1/10}', '10 %'],
  ['0,2', '{1/5}', '20 %'],
  ['0,25', '{1/4}', '25 %'],
  ['0,4', '{2/5}', '40 %'],
  ['0,5', '{1/2}', '50 %'],
  ['0,6', '{3/5}', '60 %'],
  ['0,75', '{3/4}', '75 %'],
  ['0,8', '{4/5}', '80 %'],
  ['0,9', '{9/10}', '90 %'],
] as const;

const probaEntre01 = cinqNiveaux(
  S(
    'm6-proba-0-1',
    'Une probabilité entre 0 et 1',
    'Savoir que la probabilité d’un évènement est un nombre compris entre 0 et 1',
    [
      'La **probabilité** mesure la chance qu’un résultat arrive, avec un nombre de 0 à 1.',
      '0 veut dire impossible et 1 veut dire certain.',
      'Exemple : « pile » avec une pièce équilibrée a la probabilité {1/2}.',
    ],
    (rng, level) => {
      if (level === 1) {
        const [event, kind] = rng.pick(EVENEMENTS);
        const why = `${RAISONS[kind]}.`;
        return {
          prompt: `Choisis la probabilité de ce résultat : ${event}.`,
          ...qcm(
            rng,
            3,
            LIBELLES[kind],
            Object.values(LIBELLES).map((l) => [l, why] as const),
          ),
          hint: 'Demande-toi si cela arrive jamais, parfois ou à chaque fois.',
          steps: [
            `Lis le résultat cherché : ${event}.`,
            `Demande-toi quand il arrive. ${RAISONS[kind]}.`,
            `Choisis la probabilité : **${LIBELLES[kind]}**.`,
          ],
          targetSeconds: 15,
        };
      }
      if (level === 2) {
        const small = rng.int(2, 8);
        const big = small + rng.int(1, 4);
        const [dec_, fra, pct] = rng.pick(ECHELLE);
        const good = rng.pick([dec_, fra, pct]);
        const trop = 'Ce nombre est plus grand que 1. Une probabilité ne dépasse jamais 1.';
        return {
          prompt: 'Choisis le seul nombre qui peut être une probabilité.',
          ...qcm(rng, 4, good, [
            [`1,${rng.int(1, 9)}`, trop],
            [sur(big, small), `${trop} Ici, le haut de la fraction dépasse le bas.`],
            [`${100 + 5 * rng.int(1, 20)} %`, `${trop} 100 % vaut 1.`],
            [String(rng.int(2, 9)), trop],
          ]),
          hint: 'Compare chaque nombre à 1.',
          steps: [
            'Cherche un nombre compris entre 0 et 1.',
            'Écarte tous les nombres plus grands que 1. Souviens-toi : 100 % vaut 1.',
            `Garde le seul nombre possible : **${good}**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 3 || level === 4) {
        const count = level === 3 ? 2 : 3;
        const chosen = distinct(rng, count, () => rng.int(0, ECHELLE.length - 1)).sort((a, b) => a - b);
        const forms = rng.shuffle([0, 1, 2]);
        const written = chosen.map((i, k) => nth(nth(ECHELLE, i), level === 3 ? 0 : nth(forms, k)));
        const sorted = ['0', ...written, '1'];
        const { answer, list } = ranger(rng, sorted);
        return {
          prompt: `Range ces probabilités, du résultat le moins probable au plus probable : ${list}.`,
          answer,
          traps: [],
          hint:
            level === 3
              ? 'Compare les chiffres après la virgule, rang par rang.'
              : 'Écris d’abord tous les nombres de la même façon.',
          steps: [
            level === 3
              ? 'Place 0 (impossible) au début et 1 (certain) à la fin.'
              : `Écris avec une virgule : ${
                  chosen
                    .map((i, k) => [written[k], nth(ECHELLE, i)[0]])
                    .filter(([from, to]) => from !== to)
                    .map(([from, to]) => `${from} = ${to}`)
                    .join(' ; ') || 'les nombres le sont déjà'
                }.`,
            `Compare les nombres du milieu : ${chosen.map((i) => nth(ECHELLE, i)[0]).join(' puis ')}.`,
            `Range du plus petit au plus grand : **${sorted.join(' ; ')}**.`,
          ],
          targetSeconds: level === 3 ? 30 : 50,
        };
      }
      const total = rng.pick([10, 20]);
      const a = rng.int(1, total / 2 - 1);
      const b = total - a;
      const scene = rng.pick([
        { box: 'Un sac', things: 'jetons', x: 'bleu', y: 'vert', z: 'rouge' },
        { box: 'Une boîte', things: 'perles', x: 'blanc', y: 'noir', z: 'doré' },
        { box: 'Un bocal', things: 'bonbons', x: 'à la menthe', y: 'au citron', z: 'à la fraise' },
        { box: 'Un chapeau', things: 'billets', x: 'gagnant', y: 'perdant', z: 'déchiré' },
      ]);
      const left = [
        `Tirer : ${scene.z}`,
        `Tirer : ${scene.x}`,
        `Tirer : ${scene.y}`,
        `Tirer : ${scene.x} ou ${scene.y}`,
      ];
      const values = ['0', fmt(r(a, total)), fmt(r(b, total)), '1'];
      let right = rng.shuffle(values);
      if (right.every((v, i) => v === values[i])) right = [...right].reverse();
      return {
        prompt: `${scene.box} contient ${total} ${scene.things} : ${a} « ${scene.x} », ${b} « ${scene.y} » et rien d’autre. On tire au hasard. Associe chaque résultat à sa probabilité.`,
        answer: { kind: 'match', left, right, pairs: values.map((v) => right.indexOf(v)) },
        traps: [],
        hint: 'Cherche d’abord ce qui est impossible, puis ce qui est certain.',
        steps: [
          `Repère l’impossible : il n’y a rien de « ${scene.z} ». Sa probabilité est 0.`,
          `Repère le certain : on tire forcément « ${scene.x} » ou « ${scene.y} ».`,
          `Calcule pour les autres : ${a} sur ${total}, puis ${b} sur ${total}.`,
          `Associe : ${scene.z} **0**, ${scene.x} **${values[1]}**, ${scene.y} **${values[2]}**, les deux **1**.`,
        ],
        targetSeconds: 60,
      };
    },
  ),
);

/** Évènements d’un dé à `n` faces : texte et nombre de faces qui conviennent. */
const faces = (rng: Rng, n: number) => {
  const k = rng.int(2, n - 3);
  return rng.pick([
    { t: `un nombre plus grand que ${k}`, c: n - k },
    { t: `un nombre plus petit que ${k + 1}`, c: k },
    { t: 'un multiple de 3', c: Math.floor(n / 3) },
    { t: 'un multiple de 4', c: Math.floor(n / 4) },
    { t: 'un nombre à un seul chiffre', c: Math.min(n, 9) },
    { t: `le nombre ${k}`, c: 1 },
  ]);
};

const probaCalcul = cinqNiveaux(
  S(
    'm6-proba-calcul',
    'Calculer une probabilité',
    'Calculer des probabilités dans des situations simples d’équiprobabilité',
    [
      'Quand tous les cas ont la même chance, compte les cas qui conviennent.',
      'La **probabilité** vaut : cas qui conviennent, sur tous les cas possibles.',
      'Exemple : 3 billes rouges sur 10 billes donnent {3/10}, soit 0,3 ou 30 %.',
    ],
    (rng, level) => {
      if (level === 1) {
        const red = rng.int(2, 8);
        let blue = rng.int(2, 8);
        if (blue === red) blue = red + 1;
        const total = red + blue;
        return {
          prompt: `Un sac contient ${red} billes rouges et ${blue} billes bleues. On tire une bille au hasard. Choisis la probabilité de tirer une rouge.`,
          ...qcm(rng, 3, sur(red, total), [
            [sur(red, blue), 'Tu as divisé les rouges par les bleues. Divise par le nombre total de billes.'],
            [sur(blue, total), 'C’est la probabilité de tirer une bille bleue.'],
          ]),
          hint: 'Compte toutes les billes du sac.',
          steps: [
            `Compte toutes les billes : ${red} + ${blue} = ${total}.`,
            `Compte les billes rouges : ${red}.`,
            `Écris les rouges sur le total : **${sur(red, total)}**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 2) {
        const n = rng.pick([10, 12, 20]);
        const e = faces(rng, n);
        const wrong = [
          [r(e.c, n - e.c), sur(e.c, n - e.c), 'En bas, écris toutes les faces, pas seulement les autres.'],
          [r(n - e.c, n), sur(n - e.c, n), 'Tu as compté les faces qui ne conviennent pas.'],
          [r(1, n), sur(1, n), 'Ce serait le cas si une seule face convenait.'],
          [r(1, e.c), sur(1, e.c), 'En bas, écris le nombre total de faces.'],
          [r(e.c + 1, n), sur(e.c + 1, n), 'Compte de nouveau les faces qui conviennent, une par une.'],
          [r(e.c + 2, n), sur(e.c + 2, n), 'Compte de nouveau les faces qui conviennent, une par une.'],
        ] as const;
        const good = sur(e.c, n);
        return {
          prompt: `On lance un dé équilibré à ${n} faces, numérotées de 1 à ${n}. Choisis la probabilité d’obtenir ${e.t}.`,
          ...qcm(
            rng,
            4,
            good,
            wrong.filter(([v]) => !eq(v, r(e.c, n))).map(([, label, why]) => [label, why] as const),
          ),
          hint: 'Écris la liste des faces qui conviennent.',
          steps: [
            `Compte toutes les faces : ${n}.`,
            `Compte les faces qui donnent ${e.t} : ${e.c}.`,
            `Écris le résultat : **${good}**.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level === 3) {
        const a = rng.int(2, 8);
        const b = rng.int(2, 8);
        const c = rng.int(2, 8);
        const total = a + b + c;
        const thing = rng.pick(['billes', 'jetons', 'perles', 'cubes']);
        const res = r(a, total);
        return {
          prompt: `Une boîte contient ${thing === 'billes' || thing === 'perles' ? `${a} ${thing} rouges, ${b} vertes et ${c} bleues` : `${a} ${thing} rouges, ${b} verts et ${c} bleus`}. Tu tires un objet au hasard. Écris, en fraction, la probabilité qu’il soit rouge.`,
          answer: fraction(res),
          traps: traps(res, [
            [r(a, b + c), `En bas, il faut tous les objets : ${total}.`],
            [r(1, 3), 'Il y a trois couleurs, mais elles n’ont pas forcément la même chance.'],
            [r(b + c, total), 'C’est la probabilité de ne pas tirer du rouge.'],
          ]),
          hint: 'Quel est le nombre total d’objets ?',
          steps: [
            `Additionne tous les objets : ${a} + ${b} + ${c} = ${total}.`,
            `Repère les objets rouges : ${a}.`,
            `Écris les rouges sur le total : **${sur(a, total)}**.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level === 4) {
        const total = rng.pick([10, 20, 25, 50]);
        const red = rng.int(2, total - 4);
        const green = rng.int(2, total - red - 2);
        const blue = total - red - green;
        const percent = rng.int(0, 1) === 1;
        const good = red + green;
        const res = percent ? r(good * 100, total) : r(good, total);
        const unit = percent ? ' %' : '';
        const write = (n: number) => (percent ? r(n * 100, total) : r(n, total));
        return {
          prompt: `Un sac contient ${red} jetons rouges, ${green} verts et ${blue} bleus. On en tire un au hasard. Calcule la probabilité qu’il ne soit pas bleu, ${percent ? 'en pourcentage' : 'en écriture décimale'}.`,
          answer: num(res, percent ? '%' : undefined),
          traps: traps(res, [
            [write(blue), 'C’est la probabilité de tirer un bleu. On cherche le contraire.'],
            [r(good), 'C’est le nombre de jetons qui conviennent. Divise-le par le total.'],
            [write(red), 'Les jetons verts ne sont pas bleus non plus.'],
          ]),
          hint: 'Quelles couleurs conviennent quand le jeton n’est pas bleu ?',
          steps: [
            `Compte les jetons qui ne sont pas bleus : ${red} + ${green} = ${good}.`,
            `Ramène sur 100 : ${good} sur ${total}, c’est ${(good * 100) / total} sur 100.`,
            `Écris ${percent ? 'le pourcentage' : 'le nombre à virgule'} : **${fmt(res)}${unit}**.`,
          ],
          targetSeconds: 45,
        };
      }
      const den = rng.pick([4, 5, 8, 10]);
      const top = rng.pick([1, 3].filter((x) => x < den));
      const k = rng.int(3, 12);
      const total = den * k;
      const res = r(top * k);
      const scene = rng.pick([
        { all: 'billets de tombola', one: 'un billet gagnant', ask: 'de billets gagnants' },
        { all: 'cartes à gratter', one: 'une carte gagnante', ask: 'de cartes gagnantes' },
        { all: 'canards dans un stand de pêche', one: 'un canard marqué', ask: 'de canards marqués' },
        { all: 'jetons dans une boîte', one: 'un jeton étoilé', ask: 'de jetons étoilés' },
        { all: 'œufs en chocolat', one: 'un œuf à surprise', ask: 'd’œufs à surprise' },
      ]);
      return {
        prompt: `Il y a ${total} ${scene.all}. On en tire un au hasard. La probabilité de tirer ${scene.one} est ${sur(top, den)}. Calcule le nombre ${scene.ask}.`,
        answer: num(res),
        traps: traps(res, [
          [k, `Tu as trouvé une seule part. Il en faut ${top}.`],
          [total - top * k, 'Tu as compté tous les autres.'],
          [top, 'Ce nombre est le haut de la fraction, pas le nombre d’objets.'],
          [den, 'Ce nombre est le bas de la fraction, pas le nombre d’objets.'],
          [total - den, 'Prends une fraction du total, sans soustraire.'],
        ]),
        hint: 'La probabilité dit quelle fraction de l’ensemble convient.',
        steps: [
          `Lis la fraction : ${sur(top, den)} des ${total} conviennent.`,
          `Partage ${total} en ${den} parts égales : ${total} ÷ ${den} = ${k}.`,
          `Prends ${top} part${top > 1 ? 's' : ''} : ${top} × ${k} = **${top * k}**.`,
        ],
        targetSeconds: 45,
      };
    },
  ),
);

const frequences = cinqNiveaux(
  S(
    'm6-frequences',
    'Fréquences et probabilité',
    'Comparer des résultats d’une expérience aléatoire répétée à une probabilité calculée',
    [
      'La **fréquence** se calcule après l’expérience : nombre de réussites, divisé par le nombre d’essais.',
      'La probabilité se calcule sans faire d’essai.',
      'Avec beaucoup d’essais, la fréquence est en général proche de la probabilité.',
    ],
    (rng, level) => {
      if (level === 1) {
        const n = rng.pick([10, 20, 30, 40, 50]);
        let k = rng.int(Math.ceil(0.3 * n), Math.floor(0.7 * n));
        if (2 * k === n) k += 1;
        return {
          prompt: `On lance une pièce ${n} fois et « pile » sort ${k} fois. Choisis la fréquence de « pile ».`,
          ...qcm(rng, 3, sur(k, n), [
            [sur(k, n - k), 'Divise par le nombre total de lancers, pas par le nombre de « face ».'],
            [sur(1, 2), 'C’est la probabilité de « pile ». La fréquence vient des lancers faits.'],
          ]),
          hint: 'La fréquence compare les réussites à tous les essais.',
          steps: [
            `Repère le nombre de lancers : ${n}.`,
            `Repère le nombre de « pile » : ${k}.`,
            `Écris les « pile » sur les lancers : **${sur(k, n)}**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 2) {
        const n = rng.pick([30, 40, 50, 60, 80, 100]);
        let k = rng.int(Math.ceil(n / 10), Math.floor(n / 4));
        // La fréquence ne doit pas valoir la probabilité : deux propositions seraient justes.
        if (6 * k === n) k += 1;
        const face = rng.int(1, 6);
        const freq = rng.int(0, 1) === 1;
        const exp = `On lance un dé équilibré ${n} fois. Le ${face} sort ${k} fois.`;
        const good = freq ? sur(k, n) : sur(1, 6);
        const other = freq ? sur(1, 6) : sur(k, n);
        const value = freq ? r(k, n) : r(1, 6);
        return {
          prompt: `${exp} Choisis ${freq ? `la fréquence observée du ${face}` : `la probabilité d’obtenir ${face}`}.`,
          ...qcm(
            rng,
            4,
            good,
            (
              [
                [
                  freq ? r(1, 6) : r(k, n),
                  other,
                  freq ? 'C’est la probabilité, calculée sans lancer.' : 'C’est la fréquence observée sur ces lancers.',
                ],
                [r(k, n - k), sur(k, n - k), 'En bas, il faut tous les lancers, réussites comprises.'],
                [r(face, n), sur(face, n), 'Le numéro de la face n’est pas un nombre de fois.'],
                [r(1, k), sur(1, k), 'Ce nombre ne compte ni les faces ni les lancers.'],
                [r(face, 6), sur(face, 6), 'Une seule face porte ce numéro.'],
              ] as const
            )
              // Aucune proposition fausse ne doit avoir la valeur de la bonne.
              .filter(([v]) => !eq(v, value))
              .map(([, label, why]) => [label, why] as const),
          ),
          hint: 'La fréquence utilise les lancers. La probabilité utilise les faces du dé.',
          steps: [
            freq
              ? 'Utilise les résultats des lancers : on cherche une fréquence.'
              : 'Regarde le dé seul : on cherche une probabilité.',
            freq ? `Compte : ${k} réussites sur ${n} lancers.` : 'Compte : une face qui convient, sur 6 faces.',
            `Choisis : **${good}**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 3) {
        const n = rng.pick([20, 25, 50, 100, 200]);
        const k = rng.int(Math.ceil(n / 5), Math.floor((4 * n) / 5));
        const res = r(k, n);
        const scene = rng.pick([
          { a: 'On lance une punaise', ok: 'elle tombe sur la pointe' },
          { a: 'On lance un bouchon', ok: 'il reste debout' },
          { a: 'Lina tire au panier', ok: 'elle marque' },
          { a: 'On tourne une roue', ok: 'elle s’arrête sur le rouge' },
        ]);
        return {
          prompt: `${scene.a} ${n} fois : ${k} fois, ${scene.ok}. Écris la fréquence de ce résultat en écriture décimale.`,
          answer: num(res),
          traps: traps(res, [
            [k, 'C’est le nombre de réussites. Divise-le par le nombre d’essais.'],
            [r(n - k, n), 'C’est la fréquence du résultat contraire.'],
            [r(k, n - k), 'Divise par le nombre total d’essais.'],
          ]),
          hint: 'Divise le nombre de réussites par le nombre d’essais.',
          steps: [
            `Repère les réussites (${k}) et les essais (${n}).`,
            `Divise les réussites par les essais : ${k} ÷ ${n}.`,
            `Écris le nombre à virgule : **${fmt(res)}**.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level === 4) {
        const n = rng.pick([20, 25, 50]);
        const counts = [0, 0, 0, 0];
        let rest = n;
        // Effectifs proches du quart, comme avec un vrai dé équilibré.
        const quart = Math.floor(n / 4);
        for (let i = 0; i < 3; i++) {
          counts[i] = rng.int(quart - 2, quart + 1);
          rest -= nth(counts, i);
        }
        counts[3] = rest;
        const face = rng.int(1, 4);
        const k = nth(counts, face - 1);
        const res = r(k * 100, n);
        return {
          prompt: `On a lancé plusieurs fois un dé équilibré à 4 faces. Le tableau donne les résultats. Calcule la fréquence du ${face}, en pourcentage.`,
          figure: {
            kind: 'table',
            header: true,
            rows: [
              ['Face', '1', '2', '3', '4'],
              ['Nombre de fois', ...counts.map(String)],
            ],
          },
          answer: num(res, '%'),
          traps: traps(res, [
            [k, `${k} est un nombre de fois. Compare-le au total des lancers.`],
            [25, '25 % est la probabilité. La fréquence vient du tableau.'],
            [r(k * 100, n - k), 'Divise par le total, y compris la face cherchée.'],
          ]),
          hint: 'Le nombre de lancers n’est pas écrit : retrouve-le avec le tableau.',
          steps: [
            `Additionne les résultats : ${counts.join(' + ')} = ${n} lancers.`,
            `Divise les sorties du ${face} par le total : ${k} ÷ ${n} = ${fmt(r(k, n))}.`,
            `Écris en pourcentage : **${fmt(res)} %**.`,
          ],
          targetSeconds: 50,
        };
      }
      const s = rng.pick([2, 4, 5, 10]);
      const n = rng.pick([40, 80, 100, 200].filter((x) => x % s === 0));
      const gap = rng.int(2, Math.min(7, n / s - 1));
      const sign = rng.pick([-1, 1]);
      const wins = n / s + sign * gap;
      const f = r(wins, n);
      const p = r(1, s);
      const res = r(gap, n);
      const scene = rng.pick([
        { obj: 'Une roue de kermesse', parts: 'secteurs égaux', verb: 'On la tourne' },
        { obj: 'Une cible tournante', parts: 'zones égales', verb: 'On la fait tourner' },
        { obj: 'Une toupie', parts: 'côtés de même chance', verb: 'On la fait tourner' },
      ]);
      return {
        prompt: `${scene.obj} a ${s} ${scene.parts}, dont un gagnant. ${scene.verb} ${n} fois et on gagne ${wins} fois. Calcule l’écart entre la fréquence de gain et la probabilité, en écriture décimale.`,
        answer: num(res),
        traps: traps(res, [
          [f, 'C’est la fréquence. Il reste à la comparer à la probabilité.'],
          [p, 'C’est la probabilité. Il reste à la comparer à la fréquence.'],
          [gap, 'C’est un écart en nombre de gains. On compare ici deux nombres entre 0 et 1.'],
        ]),
        hint: 'Calcule deux nombres, puis soustrais le plus petit du plus grand.',
        steps: [
          `Calcule la fréquence : ${wins} ÷ ${n} = ${fmt(f)}.`,
          `Calcule la probabilité : 1 ÷ ${s} = ${fmt(p)}.`,
          `Soustrais le plus petit du plus grand : l’écart vaut **${fmt(res)}**.`,
        ],
        targetSeconds: 60,
      };
    },
  ),
);

export const probabilites = C(
  'm6-probabilites',
  'donnees',
  'Probabilités',
  [probaEntre01, probaCalcul, frequences],
  bossOf(
    [
      S(
        'm6-boss-probas-roue',
        'Problème : la roue de la fête',
        'Calculer des probabilités dans des situations simples d’équiprobabilité',
        ['Roue de 8 secteurs égaux dont 2 gagnants : probabilité de gagner {2/8} = {1/4}.'],
        (rng) => {
          const n = rng.pick([6, 8, 10, 12]);
          const win = rng.int(1, n / 2);
          return {
            prompt: `Une roue est partagée en ${n} secteurs égaux. ${win} secteur${win > 1 ? 's sont gagnants' : ' est gagnant'}. Quelle est la probabilité de gagner ?`,
            answer: fraction(r(win, n)),
            traps: traps(r(win, n), [
              [r(win, n - win), `Le dénominateur, c’est le nombre **total** de secteurs (${n}).`],
            ]),
            hint: 'Secteurs gagnants ÷ nombre total de secteurs.',
            steps: [
              `${win} secteur${win > 1 ? 's' : ''} gagnant${win > 1 ? 's' : ''} sur ${n}.`,
              `Probabilité : **${frac(r(win, n))}**.`,
            ],
            targetSeconds: 30,
          };
        },
      ),
      S(
        'm6-boss-probas-sacs',
        'Problème : quel sac choisir ?',
        'Calculer des probabilités dans des situations simples d’équiprobabilité',
        ['Pour comparer deux sacs, compare les probabilités, pas le nombre de boules gagnantes.'],
        (rng) => {
          const a = [rng.int(1, 4), rng.int(5, 10)] as const;
          const b0 = rng.int(2, 8);
          let b1 = rng.int(9, 20);
          if (a[0] * b1 === b0 * a[1]) b1++;
          const b = [b0, b1] as const;
          const pa = a[0] / a[1];
          const pb = b[0] / b[1];
          const best = pa > pb ? 'Le sac A' : 'Le sac B';
          return {
            prompt: `Sac A : ${a[0]} boule${a[0] > 1 ? 's' : ''} gagnante${a[0] > 1 ? 's' : ''} sur ${a[1]}. Sac B : ${b[0]} gagnantes sur ${b[1]}. Quel sac donne le plus de chances de gagner ?`,
            ...choice(
              rng,
              best,
              [
                {
                  label: pa > pb ? 'Le sac B' : 'Le sac A',
                  why: 'Compare les fractions gagnantes ÷ total, pas les nombres de boules gagnantes.',
                },
              ],
              true,
            ),
            hint: 'Calcule la probabilité de gagner avec chaque sac.',
            steps: [
              `A : ${a[0]} ÷ ${a[1]} ≈ ${fmt(r(Math.round(pa * 100), 100))}. B : ${b[0]} ÷ ${b[1]} ≈ ${fmt(r(Math.round(pb * 100), 100))}.`,
              `**${best}** donne le plus de chances.`,
            ],
            targetSeconds: 45,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-probas-piege',
        'Piège : le dé a-t-il de la mémoire ?',
        'Comparer des résultats d’une expérience aléatoire répétée à une probabilité calculée',
        ['Le dé « ne se souvient pas » : après trois 6, la probabilité d’un 6 reste {1/6}.'],
        (rng) => ({
          prompt:
            'On a obtenu 6 trois fois de suite avec un dé équilibré. Quelle est la probabilité d’obtenir 6 au lancer suivant ?',
          ...choice(rng, '{1/6}', [
            { label: '0', why: 'Le dé ne se souvient pas des lancers précédents.' },
            { label: '{1/2}', why: 'Il y a toujours 6 faces équilibrées.' },
            { label: '{4/6}', why: 'Chaque lancer est indépendant des précédents.' },
          ]),
          hint: 'Le dé change-t-il après les lancers précédents ?',
          steps: ['Chaque lancer est indépendant : le dé ne se souvient de rien.', 'La probabilité reste **{1/6}**.'],
          targetSeconds: 20,
        }),
      ),
    ],
  ),
);
