import { choice, distinct, num, traps } from '../../build.ts';
import { add, cmp, dec, fmt, mul, r, rawFrac, toNumber, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import { big, bossOf, NAMES } from '../kit.ts';
import { S, C, cinqNiveaux, exactDecimal, qcm, ranger } from './commun.ts';

/** Nombres entiers et décimaux (lot ma-6e-n01) : 5 niveaux par notion. */

/** Rangs, du plus grand au plus petit, avec leur valeur en millièmes. */
const RANGS = [
  { name: 'unités de mille', one: 'unité de mille', milli: 1_000_000 },
  { name: 'centaines', one: 'centaine', milli: 100_000 },
  { name: 'dizaines', one: 'dizaine', milli: 10_000 },
  { name: 'unités', one: 'unité', milli: 1000 },
  { name: 'dixièmes', one: 'dixième', milli: 100 },
  { name: 'centièmes', one: 'centième', milli: 10 },
  { name: 'millièmes', one: 'millième', milli: 1 },
] as const;
type Rang = (typeof RANGS)[number];

const chiffreDe = (milli: number, rang: Rang) => Math.floor(milli / rang.milli) % 10;

/** Nombre dont les chiffres, du rang `from` au rang `to`, sont tous différents (le premier non nul). */
function chiffresDistincts(rng: Rng, from: number, to: number) {
  const digits = rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, to - from + 1);
  if (digits[0] === 0) digits.reverse();
  // Un 0 en dernière décimale ne s’écrirait pas : on le remonte d’un rang.
  if (from + digits.length > 4 && digits.at(-1) === 0) digits.splice(-2, 2, 0, digits.at(-2) ?? 1);
  const milli = digits.reduce((sum, d, i) => sum + d * (RANGS[from + i]?.milli ?? 0), 0);
  return { milli, rangs: RANGS.slice(from, to + 1) };
}

// ——— Valeur d’un chiffre selon son rang ———

const rang = S(
  'm6-rang',
  'Valeur d’un chiffre selon son rang',
  'Connaître et utiliser la valeur des chiffres selon leur rang dans l’écriture d’un nombre',
  [
    'Chaque chiffre vaut selon son **rang** : dans 4 725,38, le 7 est aux centaines.',
    'Une unité vaut 10 **dixièmes** ou 100 **centièmes**.',
  ],
  (rng, level) => {
    if (level <= 2) {
      const n = level === 1 ? chiffresDistincts(rng, rng.int(0, 1), 3) : chiffresDistincts(rng, 1, 5);
      const asked = rng.pick(level === 1 ? n.rangs : n.rangs.filter((x) => x.name !== 'unités'));
      const good = chiffreDe(n.milli, asked);
      const shown = fmt(dec(n.milli, 3));
      const others = rng.shuffle(n.rangs.filter((x) => x.name !== asked.name));
      return {
        prompt: `Choisis le chiffre des **${asked.name}** dans ${shown}.`,
        ...qcm(
          rng,
          level === 1 ? 3 : 4,
          String(good),
          others.map((o) => [String(chiffreDe(n.milli, o)), `C’est le chiffre des ${o.name}.`]),
        ),
        hint: 'Repère d’abord le chiffre des unités, puis compte les places.',
        steps: [
          'Repère le chiffre des unités : il est juste avant la virgule, ou à la fin.',
          'Avance place par place : dizaines, centaines, milliers à gauche ; dixièmes, centièmes à droite.',
          `Lis la place des ${asked.name} : le chiffre est **${good}**.`,
        ],
        targetSeconds: 15,
      };
    }
    if (level === 3) {
      const chosen = rng
        .shuffle([1, 2, 3, 4, 5, 6])
        .slice(0, 3)
        .sort((a, b) => a - b);
      const parts = chosen.map((i) => ({ rang: RANGS[i] ?? RANGS[3], d: rng.int(1, 9) }));
      const milli = parts.reduce((sum, p) => sum + p.d * p.rang.milli, 0);
      const value = dec(milli, 3);
      const stuck = Number(parts.map((p) => p.d).join(''));
      const list = parts.map((p) => `${p.d} ${p.d > 1 ? p.rang.name : p.rang.one}`);
      return {
        prompt: `Écris en chiffres le nombre formé de ${list[0]}, ${list[1]} et ${list[2]}.`,
        answer: num(value),
        traps: traps(value, [
          [stuck, 'Chaque chiffre a sa place : mets un 0 dans les rangs vides et pense à la virgule.'],
          [mul(value, r(10)), 'Vérifie le rang de chaque chiffre : ton nombre est dix fois trop grand.'],
        ]),
        hint: 'Dessine un tableau des rangs et mets un 0 dans les cases vides.',
        steps: [
          'Dessine les rangs : centaines, dizaines, unités, puis dixièmes, centièmes, millièmes.',
          `Place chaque chiffre : ${list.join(', ')}.`,
          `Complète avec des zéros et écris **${fmt(value)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      const unit = rng.pick([
        { name: 'dixièmes', per: 10 },
        { name: 'centièmes', per: 100 },
      ]);
      const x = exactDecimal(rng, 2, 99, 1);
      const answer = mul(x, r(unit.per));
      const milli = Math.round(toNumber(x) * 1000);
      const digit = chiffreDe(milli, RANGS[unit.per === 10 ? 4 : 5]);
      return {
        prompt: `Écris le **nombre** de ${unit.name} qu’il y a en tout dans ${fmt(x)}.`,
        answer: num(answer),
        traps: traps(answer, [
          [digit, `${digit} est seulement le **chiffre** des ${unit.name}. On demande le nombre total.`],
          [mul(answer, r(10)), `Une unité vaut ${unit.per} ${unit.name} : tu as compté dix fois trop.`],
        ]),
        hint: `Demande-toi combien de ${unit.name} il y a dans une seule unité.`,
        steps: [
          `Retiens le lien : 1 unité = ${unit.per} ${unit.name}.`,
          `Multiplie ${fmt(x)} par ${unit.per}.`,
          `Écris le résultat : il y a **${fmt(answer)}** ${unit.name} en tout.`,
        ],
        targetSeconds: 30,
      };
    }
    const ctx = rng.pick([
      {
        per: 10,
        scale: 1,
        text: (t: string) => `Dans un jeu, tu paies ${t} € avec des billets de 10 €.`,
        what: 'billets',
      },
      { per: 100, scale: 1, text: (t: string) => `Une mercerie range ${t} perles en sachets de 100.`, what: 'sachets' },
      {
        per: 10,
        scale: 100,
        text: (t: string) => `Tao échange ${t} € contre des pièces de 10 centimes.`,
        what: 'pièces',
      },
      {
        per: 100,
        scale: 1,
        text: (t: string) => `Dans un jeu, la banque donne ${t} € en billets de 100 €.`,
        what: 'billets',
      },
    ]);
    const count = rng.int(23, 987);
    // En centimes : `count` pièces de 10 centimes font `count / 10` euros.
    const total = ctx.scale === 100 ? dec(count, 1) : r(count * ctx.per);
    const shown = ctx.scale === 100 ? toNumber(total).toFixed(2).replace('.', ',') : fmt(total);
    const unitName = ctx.scale === 100 ? 'dixièmes d’euro' : ctx.per === 10 ? 'dizaines' : 'centaines';
    return {
      prompt: `${ctx.text(shown)} Combien de ${ctx.what} faut-il ?`,
      answer: num(count),
      traps: traps(r(count), [
        [count % 10, 'Un seul chiffre ne suffit pas : compte aussi ceux des rangs plus grands.'],
        [count * 10, 'Vérifie la valeur d’un seul billet, sachet ou pièce : c’est dix fois trop.'],
      ]),
      hint: 'Cherche quelle unité de numération représente un billet, un sachet ou une pièce.',
      steps: [
        `Remarque que compter les ${ctx.what}, c’est compter des ${unitName}.`,
        `Cherche le nombre total de ${unitName} dans ${shown}.`,
        `Écris le résultat : il faut **${big(count)}** ${ctx.what}.`,
      ],
      targetSeconds: 45,
    };
  },
  { mental: true },
);

// ——— Grands nombres ———

const MILLION = 1_000_000;
const MILLIARD = 1_000_000_000;
const pluriel = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

const grandsNombres = S(
  'm6-grands-nombres',
  'Grands nombres (jusqu’au milliard)',
  'Connaître des grands nombres entiers',
  [
    'Un million vaut mille milliers. Un milliard vaut mille millions.',
    'Fais des tranches de 3 chiffres depuis la droite : 2 450 000 se lit 2 millions 450 mille.',
  ],
  (rng, level) => {
    if (level === 1) {
      const m = rng.int(2, 9);
      const k = rng.int(101, 999);
      const u = rng.int(101, 999);
      const good = `${m} millions ${k} mille ${u}`;
      return {
        prompt: `Choisis la lecture de ${big(m * MILLION + k * 1000 + u)}.`,
        ...qcm(rng, 3, good, [
          [`${m} milliards ${k} millions ${u}`, 'Il n’y a que 7 chiffres : on ne dépasse pas les millions.'],
          [`${m} mille ${k} cent ${u}`, 'La 3e tranche depuis la droite est celle des millions.'],
        ]),
        hint: 'Fais des tranches de 3 chiffres en partant de la droite.',
        steps: [
          `Coupe le nombre en tranches depuis la droite : ${m} | ${k} | ${u}.`,
          'Nomme les tranches, de droite à gauche : unités, mille, millions.',
          `Lis de gauche à droite : **${good}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const md = rng.int(1, 3);
      const m = rng.int(2, 99);
      const value = md * MILLIARD + m * MILLION;
      const why = 'Chaque tranche a exactement 3 chiffres : complète avec des zéros.';
      return {
        prompt: `Choisis l’écriture en chiffres de ${pluriel(md, 'milliard')} ${m} millions.`,
        ...qcm(rng, 4, big(value), [
          [big(md * MILLION + m * 1000), 'Ce nombre se lit avec des millions et des mille, pas des milliards.'],
          [big(Number(`${md}${m}000000`)), why],
          [big(md * MILLIARD + m * 1000), 'Tu as placé les millions dans la tranche des mille.'],
          [big(md * MILLIARD + m), why],
        ]),
        hint: 'Un milliard s’écrit avec quatre tranches. Remplis chaque tranche avec 3 chiffres.',
        steps: [
          'Fais quatre tranches : milliards, millions, mille, unités.',
          `Place ${md} dans les milliards et ${m} dans les millions.`,
          `Complète chaque tranche avec des zéros : **${big(value)}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const m = rng.int(2, 999);
      const k = rng.int(2, 99);
      const u = rng.int(1, 99);
      const value = m * MILLION + k * 1000 + u;
      return {
        prompt: `Écris en chiffres : ${m} millions ${k} mille ${u}.`,
        answer: num(value),
        traps: traps(r(value), [
          [Number(`${m}${k}${u}`), 'Chaque tranche a 3 chiffres : ajoute les zéros qui manquent.'],
          [m * MILLION + k * 100 + u, 'Les mille forment une tranche entière de 3 chiffres.'],
        ]),
        hint: 'Écris trois tranches de 3 chiffres, avec des zéros devant si besoin.',
        steps: [
          'Fais trois tranches : millions, mille, unités.',
          `Complète les mille et les unités à 3 chiffres : ${String(k).padStart(3, '0')} et ${String(u).padStart(3, '0')}.`,
          `Écris les tranches à la suite : **${big(value)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      const kind = rng.pick(['apres', 'avant', 'millier'] as const);
      const m = rng.int(2, 999);
      const h = rng.int(1, 9) * 100;
      const start =
        kind === 'apres' ? m * MILLION + 999_999 : kind === 'avant' ? (m + 1) * MILLION : m * MILLION + 999_000 + h;
      const value = kind === 'apres' ? start + 1 : kind === 'avant' ? start - 1 : start + 1000;
      const prompt =
        kind === 'apres'
          ? `Écris le nombre entier qui vient juste après ${big(start)}.`
          : kind === 'avant'
            ? `Écris le nombre entier qui vient juste avant ${big(start)}.`
            : `Ajoute un millier à ${big(start)}. Écris le résultat.`;
      return {
        prompt,
        answer: num(value),
        traps: traps(r(value), [
          [kind === 'avant' ? start - 1000 : start + 10, 'Regarde bien de combien on avance ou on recule.'],
          [
            kind === 'apres' ? start - 999_999 : kind === 'avant' ? start - MILLION : start - 999_000 + 1000,
            'La retenue passe dans la tranche suivante : ne la perds pas.',
          ],
        ]),
        hint: 'Regarde les tranches : une tranche pleine à 999 fait changer la tranche voisine.',
        steps: [
          `Coupe ${big(start)} en tranches de 3 chiffres.`,
          kind === 'avant'
            ? 'Enlève 1 : les zéros deviennent des 9 et la tranche voisine baisse.'
            : 'Ajoute et reporte la retenue de tranche en tranche.',
          `Écris le nouveau nombre : **${big(value)}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const m = rng.int(101, 899);
    const k = rng.int(2, 998);
    const other = rng.pick([k - 1, k + 1]);
    const videos = [
      { label: `${m} millions ${k} mille`, v: m * MILLION + k * 1000 },
      rng.pick([
        { label: big(m * MILLION + k), v: m * MILLION + k },
        { label: big((m + 1) * MILLION), v: (m + 1) * MILLION },
      ]),
      { label: `${big(m * 1000 + other)} milliers`, v: (m * 1000 + other) * 1000 },
      rng.pick([
        { label: '1 milliard', v: MILLIARD },
        { label: '99 millions', v: 99 * MILLION },
      ]),
    ];
    const sorted = [...videos].sort((a, b) => a.v - b.v);
    const what = rng.pick(['les vues de quatre vidéos', 'les scores de quatre joueurs', 'les ventes de quatre jeux']);
    const order = ranger(
      rng,
      sorted.map((x) => x.label),
    );
    return {
      prompt: `Range ${what}, du plus petit nombre au plus grand : ${order.list}.`,
      answer: order.answer,
      hint: 'Écris d’abord tous les nombres en chiffres, avec des tranches de 3.',
      steps: [
        'Écris chaque nombre en chiffres, en tranches de 3 chiffres.',
        `Vérifie tes écritures : ${videos.map((x) => big(x.v)).join(' ; ')}.`,
        'Compare le nombre de chiffres, puis les tranches de gauche à droite.',
        `Range ainsi : **${sorted.map((x) => x.label).join(', puis ')}**.`,
      ],
      targetSeconds: 60,
    };
  },
  { mental: true },
);

// ——— Fractions décimales et écriture à virgule ———

const ecrituresDecimales = S(
  'm6-ecritures-decimales',
  'Fractions décimales et écriture à virgule',
  'Associer et utiliser différentes écritures d’un nombre décimal : écriture à virgule, fraction, nombre mixte, pourcentage',
  ['Retiens : {1/10} = 0,1 ; {1/100} = 0,01 ; {1/1000} = 0,001.', 'Ainsi {4107/1000} = 4 + {107/1000} = 4,107.'],
  (rng, level) => {
    if (level <= 3) {
      const den = level === 1 ? rng.pick([10, 100]) : rng.pick([100, 1000]);
      let n = level === 3 ? rng.int(den + 1, den * 40) : rng.int(2, 99);
      if (n % 10 === 0) n += 1;
      const value = r(n, den);
      const zeros = String(den).length - 1;
      const places = `${zeros} chiffre${zeros > 1 ? 's' : ''}`;
      const why = `${big(den)} a ${zeros} zéro${zeros > 1 ? 's' : ''} : il faut ${places} après la virgule.`;
      const common = {
        hint: 'Regarde le nombre de zéros du dénominateur.',
        steps: [
          `Lis la fraction : ${n} ${den === 10 ? 'dixièmes' : den === 100 ? 'centièmes' : 'millièmes'}.`,
          `Place le dernier chiffre de ${n} au rang des ${den === 10 ? 'dixièmes' : den === 100 ? 'centièmes' : 'millièmes'}.`,
          `Complète avec des zéros si besoin : **${fmt(value)}**.`,
        ],
        targetSeconds: level === 3 ? 25 : 18,
      };
      if (level === 3) {
        return {
          prompt: `Écris ${rawFrac(n, den)} avec une virgule.`,
          answer: num(value),
          traps: traps(value, [
            [r(n, den * 10), why],
            [r(n, den / 10), why],
          ]),
          ...common,
        };
      }
      return {
        prompt: `Choisis l’écriture à virgule de ${rawFrac(n, den)}.`,
        ...qcm(
          rng,
          level === 1 ? 3 : 4,
          fmt(value),
          [10, 100]
            .map((f) => r(n * f, den))
            .concat(r(n, den * 10))
            .sort((a, b) => cmp(a, b))
            .map((x) => [fmt(x), why] as const),
        ),
        ...common,
      };
    }
    if (level === 4) {
      const u = rng.int(1, 9);
      const t = rng.int(1, 9);
      let m = rng.int(11, 99);
      if (m % 10 === 0) m += 1;
      const value = add(add(r(u), r(t, 10)), r(m, 1000));
      const terms = rng.shuffle([String(u), rawFrac(t, 10), rawFrac(m, 1000)]);
      return {
        prompt: `Écris avec une virgule : ${terms.join(' + ')}.`,
        answer: num(value),
        traps: traps(value, [
          [add(add(r(u), r(t, 10)), r(m, 100)), 'Ce sont des **millièmes** : le dernier chiffre va au 3e rang.'],
          [Number(`${u}${t}${m}`), 'N’oublie pas la virgule, juste après les unités.'],
        ]),
        hint: 'Écris chaque terme en millièmes, ou place chaque chiffre dans son rang.',
        steps: [
          `Garde ${u} pour les unités.`,
          `Transforme ${rawFrac(t, 10)} en ${fmt(r(t, 10))} et ${rawFrac(m, 1000)} en ${fmt(r(m, 1000))}.`,
          `Additionne les trois : **${fmt(value)}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const ctx = rng.pick([
      { what: 'Une piste mesure', unit: 'km' },
      { what: 'Un colis pèse', unit: 'kg' },
      { what: 'Un bidon contient', unit: 'L' },
      { what: 'Un câble mesure', unit: 'm' },
      { what: 'Une randonnée fait', unit: 'km' },
    ]);
    const places = rng.int(1, 2);
    const x = exactDecimal(rng, 1, 25, places);
    const den = places === 2 ? 1000 : rng.pick([100, 1000]);
    const answer = mul(x, r(den));
    return {
      prompt: `${ctx.what} ${fmt(x)} ${ctx.unit}. Complète : ${fmt(x)} ${ctx.unit} = {…/${den}} ${ctx.unit}.`,
      answer: num(answer),
      traps: traps(answer, [
        [mul(x, r(10 ** places)), `Ce numérateur irait avec le dénominateur ${10 ** places}, pas ${den}.`],
        [mul(answer, r(10)), 'Vérifie avec la division : ton numérateur est dix fois trop grand.'],
      ]),
      hint: `Cherche combien de fois ${rawFrac(1, den)} il faut pour faire ${fmt(x)}.`,
      steps: [
        `Regarde le dénominateur demandé : on compte en ${den === 100 ? 'centièmes' : 'millièmes'}.`,
        `Multiplie ${fmt(x)} par ${big(den)} pour trouver le numérateur.`,
        `Écris le numérateur : **${big(toNumber(answer))}**.`,
      ],
      targetSeconds: 40,
    };
  },
  { mental: true },
);

// ——— Comparer et ranger des décimaux ———

const SIGNES = ['<', '>', '='] as const;

const comparerDecimaux = S(
  'm6-comparer-decimaux',
  'Comparer et ranger des décimaux',
  'Comparer deux nombres décimaux. Ordonner une liste de nombres décimaux',
  [
    'Compare d’abord les **parties entières**, puis les dixièmes, puis les centièmes.',
    'Ainsi 2,5 est plus grand que 2,15, car 2,5 = 2,50.',
  ],
  (rng, level) => {
    if (level <= 2) {
      let left: string;
      let right: string;
      let a: Rational;
      let b: Rational;
      if (level === 1) {
        const ia = rng.int(1, 19);
        const ib = ia + rng.pick([-1, 1]) * rng.int(1, 3);
        a = add(r(ia), dec(rng.int(1, 9), 1));
        b = add(r(Math.max(0, ib)), dec(rng.int(11, 99), 2));
        [left, right] = [fmt(a), fmt(b)];
      } else {
        const base = rng.int(1, 9);
        const t = rng.int(2, 8);
        a = add(r(base), dec(t, 1));
        const equal = rng.int(0, 3) === 0;
        b = equal ? a : add(r(base), dec(rng.pick([rng.int(11, t * 10 - 1), rng.int(t * 10 + 1, 99)]), 2));
        [left, right] = [fmt(a), equal ? `${fmt(a)}0` : fmt(b)];
        if (rng.int(0, 1) === 1) [left, right, a, b] = [right, left, b, a];
      }
      const c = cmp(a, b);
      const sign = c < 0 ? '<' : c > 0 ? '>' : '=';
      const why =
        level === 1
          ? 'Compare d’abord les parties entières : elles suffisent ici.'
          : 'Écris les deux nombres avec deux chiffres après la virgule, puis compare.';
      return {
        prompt: `Choisis le signe qui convient : ${left} … ${right}`,
        ...choice(
          rng,
          sign,
          SIGNES.filter((s) => s !== sign).map((label) => ({ label, why })),
        ),
        hint: 'Compare d’abord les parties entières, puis les chiffres après la virgule, rang par rang.',
        steps: [
          `Compare les parties entières de ${left} et de ${right}.`,
          level === 1
            ? 'Regarde laquelle est la plus grande : cela suffit pour conclure.'
            : 'Si elles sont égales, compare les dixièmes, puis les centièmes.',
          `Écris le signe : ${left} **${sign}** ${right}.`,
        ],
        targetSeconds: 15,
      };
    }
    if (level <= 4) {
      const base = rng.int(1, 19);
      const asc = level === 3;
      let millis: number[];
      if (asc) {
        millis = distinct(rng, 4, () => rng.pick([rng.int(1, 9) * 100, rng.int(1, 99) * 10]));
      } else {
        const t = rng.int(2, 8) * 100;
        const d = rng.int(2, 9);
        millis = [t, t + d * 10, t + d, t / 10, t + (d - 1) * 10 + d];
      }
      const sorted = [...millis].sort((a, b) => (asc ? a - b : b - a)).map((m) => fmt(add(r(base), dec(m, 3))));
      const order = ranger(rng, sorted);
      return {
        prompt: `Range dans l’ordre **${asc ? 'croissant' : 'décroissant'}** : ${order.list}`,
        answer: order.answer,
        hint: 'Ajoute des zéros pour que tous aient autant de chiffres après la virgule.',
        steps: [
          `Remarque que tous ont la même partie entière : ${base}.`,
          'Ajoute des zéros pour avoir le même nombre de chiffres après la virgule.',
          `Range ${asc ? 'du plus petit au plus grand' : 'du plus grand au plus petit'} : **${sorted.join(' ; ')}**.`,
        ],
        targetSeconds: asc ? 40 : 55,
      };
    }
    const sport = rng.pick([
      { name: 'Au saut en longueur', unit: 'm', low: false, base: [2, 4] },
      { name: 'Au lancer de balle', unit: 'm', low: false, base: [18, 35] },
      { name: 'Au sprint de 50 m', unit: 's', low: true, base: [8, 10] },
      { name: 'À la nage de 25 m', unit: 's', low: true, base: [21, 29] },
    ] as const);
    const base = rng.int(sport.base[0], sport.base[1]);
    const t = rng.int(2, 8) * 10;
    const cents = [t, t + rng.int(1, 9), rng.int(1, 9), t - 10 + rng.int(1, 9), t + 10 + rng.int(1, 9)];
    const who = distinct(rng, 5, () => rng.pick(NAMES));
    const rows = cents.map((c, i) => ({ c, label: `${who[i]} : ${fmt(add(r(base), dec(c, 2)))} ${sport.unit}` }));
    const sorted = [...rows].sort((a, b) => (sport.low ? a.c - b.c : b.c - a.c)).map((x) => x.label);
    const order = ranger(rng, sorted);
    return {
      prompt: `${sport.name}, range les résultats du premier au dernier. ${order.list}.`,
      answer: order.answer,
      hint: 'Demande-toi d’abord si le meilleur résultat est le plus petit ou le plus grand.',
      steps: [
        sport.low
          ? 'Pense à la course : le premier met le **moins** de temps.'
          : 'Pense au concours : le premier va le **plus** loin.',
        'Compare les dixièmes, puis les centièmes.',
        `Range les résultats : **${sorted.join(' ; ')}**.`,
      ],
      targetSeconds: 60,
    };
  },
  { mental: true },
);

// ——— Arrondir un décimal ———

const PLACES = [
  { au: 'à l’unité', chiffre: 'des unités' },
  { au: 'au dixième', chiffre: 'des dixièmes' },
  { au: 'au centième', chiffre: 'des centièmes' },
] as const;

/** Niveau 5 : retrouver un nombre possible à partir de son arrondi au dixième affiché. */
function depuisArrondi(rng: Rng) {
  const ctx = rng.pick([
    { tool: 'Une balance', unit: 'kg', what: 'la masse exacte' },
    { tool: 'Un compteur de vélo', unit: 'km', what: 'la distance exacte' },
    { tool: 'Un thermomètre', unit: '°C', what: 'la température exacte' },
    { tool: 'Un chronomètre', unit: 's', what: 'la durée exacte' },
  ]);
  let tenths = rng.int(31, 248);
  if (tenths % 10 === 0) tenths += 3;
  const mid = tenths * 10;
  const value = (cents: number) => `${fmt(dec(cents, 2))} ${ctx.unit}`;
  const good = mid + rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4]);
  const shown = `${fmt(dec(tenths, 1))} ${ctx.unit}`;
  return {
    prompt: `${ctx.tool} affiche ${shown}, arrondi au dixième. Choisis une valeur possible pour ${ctx.what}.`,
    ...qcm(rng, 4, value(good), [
      [value(mid + rng.int(5, 9)), `Ce nombre s’arrondit au dixième supérieur, pas à ${shown}.`],
      [value(mid - rng.int(6, 9)), `Ce nombre s’arrondit au dixième inférieur, pas à ${shown}.`],
      [value(good + 100), 'Regarde la partie entière : elle est trop grande.'],
    ]),
    hint: 'Arrondis chaque proposition au dixième et compare avec l’affichage.',
    steps: [
      'Arrondis chaque proposition au dixième, une par une.',
      'Regarde son chiffre des centièmes : garde ou monte.',
      `Choisis celle qui donne ${shown} : **${value(good)}**.`,
    ],
    targetSeconds: 50,
  };
}

const arrondir = S(
  'm6-arrondir',
  'Arrondir un décimal',
  'Donner la valeur arrondie à l’unité, au dixième ou au centième, d’un nombre décimal',
  [
    'Pour l’**arrondi**, regarde le chiffre juste après la place demandée.',
    'De 0 à 4, on garde ; de 5 à 9, on monte : 3,47 donne 3,5 au dixième.',
  ],
  (rng, level) => {
    if (level === 5) return depuisArrondi(rng);
    const place = level === 1 ? 0 : level === 2 ? 1 : level === 3 ? rng.int(0, 2) : rng.int(1, 2);
    const p = PLACES[place] ?? PLACES[0];
    // `v` : le nombre écrit sans virgule, avec `extra` chiffres après la place demandée.
    const extra = level <= 2 ? 1 : rng.int(1, 2);
    const factor = 10 ** extra;
    let kept = rng.int(2, 90) * 10 ** place + rng.int(0, 10 ** place - 1);
    let tail = rng.int(1, factor - 1);
    if (level === 4) {
      // Le chiffre à la place demandée est un 9 et l’on monte : la retenue se propage.
      kept = rng.int(2, 90) * 10 ** place + 10 ** place - 1;
      tail = rng.int(5 * (factor / 10), factor - 1);
    } else if (kept % 10 === 9) {
      kept -= 1;
    }
    if (level === 2 && kept % 10 === 0) kept += 2;
    if (tail % 10 === 0) tail += 1;
    const x = dec(kept * factor + tail, place + extra);
    const next = Math.floor(tail / (factor / 10));
    const up = next >= 5;
    const scale = 10 ** place;
    const rounded = r(up ? kept + 1 : kept, scale);
    const other = r(up ? kept : kept + 1, scale);
    const why = `Le chiffre qui suit est ${next} : ${up ? 'de 5 à 9, on monte' : 'de 0 à 4, on garde'}.`;
    const common = {
      hint: `Regarde le chiffre juste après celui ${p.chiffre}.`,
      steps: [
        `Encadre ${fmt(x)} entre ${fmt(r(kept, scale))} et ${fmt(r(kept + 1, scale))}.`,
        `Regarde le chiffre juste après la place demandée : c’est ${next}.`,
        up
          ? `Prends le nombre du haut, car ${next} est entre 5 et 9.`
          : `Prends le nombre du bas, car ${next} est entre 0 et 4.`,
        `Écris l’arrondi : **${fmt(rounded)}**.`,
      ],
      targetSeconds: level === 4 ? 30 : 18,
    };
    if (level <= 2) {
      return {
        prompt: `Choisis l’arrondi de ${fmt(x)} ${p.au}.`,
        ...qcm(rng, level === 1 ? 3 : 4, fmt(rounded), [
          [fmt(other), why],
          [fmt(r(up ? kept - 1 : kept + 2, scale)), `Cherche les deux valeurs qui entourent ${fmt(x)}.`],
          [fmt(add(rounded, r(1))), `Ce nombre est trop loin de ${fmt(x)}.`],
          [fmt(add(rounded, r(10))), `Ce nombre est trop loin de ${fmt(x)}.`],
        ]),
        ...common,
      };
    }
    return {
      prompt: `Arrondis ${fmt(x)} ${p.au}.`,
      answer: num(rounded),
      traps: traps(rounded, [
        [other, why],
        [x, 'Arrondir, c’est donner un nombre plus court : enlève les chiffres après la place demandée.'],
      ]),
      ...common,
    };
  },
  { mental: true },
);

// ——— Encadrer, intercaler, droite graduée ———

const encadrer = S(
  'm6-encadrer',
  'Encadrer, intercaler, droite graduée',
  'Encadrer un nombre décimal par deux nombres décimaux, intercaler un nombre décimal entre deux nombres décimaux',
  [
    'Entre 2,3 et 2,4, on peut intercaler 2,35 ou 2,301.',
    'Sur une droite graduée, cherche d’abord ce que vaut un petit intervalle.',
  ],
  (rng, level) => {
    if (level === 1) {
      const x = exactDecimal(rng, 2, 50, 1);
      const lo = Math.floor(toNumber(x));
      const frame = (a: number) => `${a} < ${fmt(x)} < ${a + 1}`;
      return {
        prompt: `Choisis le bon encadrement de ${fmt(x)} par deux entiers.`,
        ...qcm(rng, 3, frame(lo), [
          [frame(lo - 1), `${fmt(x)} est plus grand que ${lo}.`],
          [frame(lo + 1), `${fmt(x)} est plus petit que ${lo + 1}.`],
        ]),
        hint: 'Regarde la partie entière du nombre.',
        steps: [
          `Regarde la partie entière de ${fmt(x)} : c’est ${lo}.`,
          `Prends l’entier suivant : ${lo + 1}.`,
          `Écris l’encadrement : **${frame(lo)}**.`,
        ],
        targetSeconds: 12,
      };
    }
    if (level === 2 || level === 3) {
      const start = rng.int(0, 12);
      const tick = level === 2 ? r(1, 10) : r(1, 100);
      const origin = level === 2 ? r(start) : add(r(start), r(rng.int(1, 8), 10));
      const end = add(origin, mul(tick, r(10)));
      const k = rng.int(1, 9);
      const at = add(origin, mul(tick, r(k)));
      const why = `Un petit intervalle vaut ${fmt(tick)}.`;
      const common = {
        figure: {
          kind: 'numberLine' as const,
          min: toNumber(origin),
          max: toNumber(end),
          subdivisions: tick.d,
          labels: [toNumber(origin), toNumber(end)],
          points: [{ name: 'A', at: toNumber(at) }],
        },
        hint: `Entre ${fmt(origin)} et ${fmt(end)}, il y a 10 intervalles égaux.`,
        steps: [
          `Partage l’écart entre ${fmt(origin)} et ${fmt(end)} en 10 : un intervalle vaut ${fmt(tick)}.`,
          `Compte les intervalles de ${fmt(origin)} jusqu’au point A : il y en a ${k}.`,
          `Ajoute ${k} fois ${fmt(tick)} à ${fmt(origin)} : **${fmt(at)}**.`,
        ],
        targetSeconds: 30,
      };
      if (level === 2) {
        return {
          prompt: 'Choisis le nombre repéré par le point A.',
          ...qcm(rng, 4, fmt(at), [
            [fmt(add(origin, r(k))), why],
            [fmt(add(origin, r(k, 100))), why],
            [fmt(add(at, r(1, 10))), 'Recompte les intervalles depuis le début.'],
          ]),
          ...common,
        };
      }
      return {
        prompt: 'Écris le nombre repéré par le point A.',
        answer: num(at),
        traps: traps(at, [
          [add(origin, mul(r(k), r(1, 10))), why],
          [add(origin, r(k)), why],
        ]),
        ...common,
      };
    }
    if (level === 4) {
      const a = exactDecimal(rng, 1, 30, 2);
      const b = add(a, r(1, 100));
      const j = rng.int(1, 9);
      const good = add(a, r(j, 1000));
      return {
        prompt: `Choisis le nombre compris entre ${fmt(a)} et ${fmt(b)}.`,
        ...qcm(rng, 4, fmt(good), [
          [fmt(add(a, r(rng.int(2, 9), 100))), `Ce nombre dépasse ${fmt(b)}.`],
          [fmt(add(a, r(-j, 1000))), `Ce nombre est plus petit que ${fmt(a)}.`],
          [fmt(add(b, r(j, 1000))), `Ce nombre dépasse ${fmt(b)}.`],
        ]),
        hint: 'Ajoute un zéro à la fin des deux bornes, pour compter en millièmes.',
        steps: [
          `Écris les bornes en millièmes : ${toNumber(a).toFixed(3).replace('.', ',')} et ${toNumber(b).toFixed(3).replace('.', ',')}.`,
          'Cherche la proposition placée entre ces deux nombres.',
          `Choisis **${fmt(good)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    const ctx = rng.pick([
      { what: 'un thermomètre', unit: '°C' },
      { what: 'une balance', unit: 'kg' },
      { what: 'la jauge d’une cuve', unit: 'L' },
      { what: 'une règle', unit: 'cm' },
    ]);
    const g = rng.pick([
      { per: 5, span: 2 },
      { per: 4, span: 2 },
      { per: 20, span: 1 },
      { per: 2, span: 5 },
    ]);
    const start = rng.int(1, 30);
    const count = g.per * g.span;
    const k = rng.int(1, count - 1);
    const tick = r(1, g.per);
    const at = add(r(start), mul(tick, r(k)));
    return {
      prompt: `Sur ${ctx.what}, écris la mesure repérée par le point A, en ${ctx.unit}.`,
      figure: {
        kind: 'numberLine',
        min: start,
        max: start + g.span,
        subdivisions: g.per,
        labels: [start, start + g.span],
        points: [{ name: 'A', at: toNumber(at) }],
      },
      answer: num(at, ctx.unit),
      traps: traps(at, [
        [add(r(start), r(k, 10)), 'Un intervalle ne vaut pas toujours 0,1 : calcule sa valeur.'],
        [r(start + k), 'Un intervalle vaut moins que 1.'],
      ]),
      hint: 'Compte les intervalles entre les deux nombres écrits, puis calcule la valeur d’un seul.',
      steps: [
        `Compte les intervalles entre ${start} et ${start + g.span} : il y en a ${count}.`,
        `Divise ${g.span} par ${count} : un intervalle vaut ${fmt(tick)}.`,
        `Avance de ${k} intervalle${k > 1 ? 's' : ''} depuis ${start} : **${fmt(at)} ${ctx.unit}**.`,
      ],
      targetSeconds: 50,
    };
  },
);

export const numeration = C(
  'm6-numeration',
  'nombres',
  'Nombres entiers et décimaux',
  [rang, grandsNombres, ecrituresDecimales, comparerDecimaux, arrondir, encadrer].map(cinqNiveaux),
  bossOf(
    [
      S(
        'm6-boss-numeration-podium',
        'Problème : le podium',
        'Ordonner une liste de nombres décimaux',
        [
          'Pour classer des temps, le plus **petit** temps gagne ! Compare les parties entières, puis les dixièmes, puis les centièmes.',
        ],
        (rng) => {
          const who = distinct(rng, 3, () => rng.pick(NAMES));
          const base = rng.int(10, 14);
          const times = distinct(rng, 3, () => add(r(base), dec(rng.int(1, 99), 2)), fmt);
          const best = times.reduce((m, t) => (cmp(t, m) < 0 ? t : m));
          const winner = who[times.indexOf(best)] ?? '';
          return {
            prompt: `Au 100 m, ${who.map((w, i) => `${w} court en ${fmt(times[i] ?? r(0))} s`).join(', ')}. Qui gagne la course ?`,
            ...choice(
              rng,
              winner,
              who.filter((w) => w !== winner).map((w) => ({ label: w, why: 'Le gagnant met le **moins** de temps.' })),
            ),
            hint: 'Le gagnant est celui qui met le moins de temps : cherche le plus petit nombre.',
            steps: [
              `Tous les temps commencent par ${base} : on compare les dixièmes puis les centièmes.`,
              `Le plus petit temps est ${fmt(best)} s : **${winner}** gagne.`,
            ],
            targetSeconds: 35,
          };
        },
      ),
      S(
        'm6-boss-numeration-population',
        'Problème : les habitants',
        'Connaître des grands nombres entiers',
        ['Un million = 1 000 000. Pour écrire « 2 millions 300 mille », on écrit 2 300 000.'],
        (rng) => {
          const m = rng.int(1, 12);
          const k = rng.int(1, 9) * 100;
          const n = m * 1_000_000 + k * 1000;
          const city = rng.pick(['une région', 'un pays', 'une grande ville']);
          return {
            prompt: `${city.charAt(0).toUpperCase() + city.slice(1)} compte ${m} million${m > 1 ? 's' : ''} ${k} mille habitants. Écris ce nombre en chiffres.`,
            answer: num(n),
            traps: traps(r(n), [[m * 1_000_000 + k, `${k} mille, c’est ${big(k * 1000)}, pas ${k}.`]]),
            hint: 'Écris la tranche des millions, puis celle des milliers, puis 000 pour les unités.',
            steps: [
              `${m} million${m > 1 ? 's' : ''} = ${big(m * 1_000_000)} et ${k} mille = ${big(k * 1000)}.`,
              `En tout : **${big(n)}** habitants.`,
            ],
            targetSeconds: 35,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-numeration-piege',
        'Piège : la virgule',
        'Comparer deux nombres décimaux',
        ['Plus de chiffres après la virgule ne veut pas dire plus grand : 3,9 > 3,125.'],
        (rng) => {
          const u = rng.int(1, 9);
          const big1 = add(r(u), r(rng.int(5, 9), 10));
          const long = add(r(u), dec(rng.int(101, 499), 3));
          return {
            prompt: `Lequel est le plus grand : ${fmt(big1)} ou ${fmt(long)} ?`,
            ...choice(rng, fmt(big1), [
              { label: fmt(long), why: `${fmt(long)} a plus de chiffres, mais ses dixièmes sont plus petits.` },
            ]),
            hint: 'Compare les dixièmes, pas le nombre de chiffres.',
            steps: [
              `Les parties entières sont égales (${u}). On compare les dixièmes.`,
              `**${fmt(big1)}** a plus de dixièmes : c’est le plus grand.`,
            ],
            targetSeconds: 20,
          };
        },
      ),
    ],
  ),
);
