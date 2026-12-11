import { choice, fraction, num, traps } from '../../build.ts';
import { add, dec, fmt, frac, gcd, r, rawFrac, sub } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Level, Skill } from '../../types.ts';
import { big, bossOf, NAMES } from '../kit.ts';
import { S, C, cinqNiveaux, qcm, ranger, versionDeux } from './commun.ts';

/** Fractions (lot ma-6e-n02) : 5 niveaux par notion. */

/** Erreurs typiques entières : un résultat nul ou négatif n’est pas une réponse plausible. */
const positiveTraps = (good: number, list: readonly (readonly [number, string])[]) =>
  traps(
    r(good),
    list.filter(([value]) => value > 0),
  );

/** Entier de [min, max] sans diviseur commun avec `d` (fraction irréductible). */
function coprime(rng: Rng, d: number, min: number, max: number): number {
  for (;;) {
    const n = rng.int(min, max);
    if (gcd(n, d) === 1) return n;
  }
}

// ——— Fractions ———

const fractionQuotient: Skill = {
  ...cinqNiveaux(
    S(
      'm6-fraction-quotient',
      'La fraction, un quotient',
      'Comprendre et connaître la définition du quotient d’un entier a par un entier b non nul',
      ['{3/4} est le **quotient** de 3 par 4 : {3/4} = 3 ÷ 4.', 'C’est le nombre qui, multiplié par 4, donne 3.'],
      (rng, level) => {
        if (level === 1) {
          // Niveau 1 : moins d’un gâteau par personne, petits nombres, partage que l’on peut dessiner.
          const b = rng.int(3, 8);
          const a = rng.int(1, b - 1);
          return {
            prompt: `Complète avec une fraction : ${b} × … = ${a}`,
            answer: fraction(r(a, b)),
            traps: traps(r(a, b), [
              [r(b, a), `En haut, écris ${a} (le total). En bas, ${b} (les parts).`],
              [r(b - a), 'On cherche un nombre à multiplier, pas à ajouter.'],
            ]),
            hint: `Imagine ${a} à partager en ${b} parts égales.`,
            demo: { kind: 'fraction', parts: [{ num: a, den: b }] },
            steps: [
              `Regarde : ${b} fois le nombre caché doit donner ${a}.`,
              `Partage donc ${a} en ${b} parts égales.`,
              `Écris ${a} en haut et ${b} en bas.`,
              `Vérifie : ${b} × ${rawFrac(a, b)} = ${a}. La réponse est **${rawFrac(a, b)}**.`,
            ],
            targetSeconds: 25,
          };
        }
        if (level === 2) {
          const b = rng.int(3, 9);
          const a = coprime(rng, b, b + 1, 4 * b);
          return {
            prompt: `Choisis la fraction égale à ${a} ÷ ${b}.`,
            ...qcm(rng, 4, rawFrac(a, b), [
              [rawFrac(b, a), 'Le nombre qu’on divise se place en haut.'],
              [rawFrac(a - b, b), 'On ne retire pas le diviseur du nombre partagé.'],
              [rawFrac(a, a + b), 'En bas, écris seulement le diviseur.'],
              [rawFrac(b, a + b), 'En haut, écris le nombre partagé.'],
            ]),
            hint: 'La barre de fraction veut dire « divisé par ».',
            steps: [
              `Repère le nombre qu’on partage : ${a}.`,
              `Repère le nombre de parts : ${b}.`,
              `Écris le premier en haut, le second en bas : **${rawFrac(a, b)}**.`,
            ],
            targetSeconds: 25,
          };
        }
        if (level === 3) {
          const b = rng.pick([2, 4, 5, 8, 10, 20, 25]);
          const a = coprime(rng, b, 1, 3 * b);
          const v = r(a, b);
          return {
            prompt: `Écris ${rawFrac(a, b)} avec une virgule (écriture décimale).`,
            answer: num(v),
            traps: traps(v, [
              [r(b, a), `La barre veut dire : ${a} divisé par ${b}, dans cet ordre.`],
              [dec(Number(`${a}${b}`), String(b).length), 'La barre de fraction n’est pas une virgule.'],
            ]),
            hint: 'La barre de fraction veut dire « divisé par ».',
            steps: [
              `Regarde la barre de ${rawFrac(a, b)} : elle veut dire « divisé par ».`,
              `Pose la division ${a} ÷ ${b}.`,
              `Calcule jusqu’au bout : **${fmt(v)}**.`,
            ],
            targetSeconds: 40,
          };
        }
        if (level === 4) {
          const b = rng.pick([3, 6, 7, 9, 11, 12, 13]);
          const a = coprime(rng, b, 2, 40);
          return {
            prompt: `Complète avec une valeur exacte : ${b} × … = ${a}`,
            answer: fraction(r(a, b)),
            traps: traps(r(a, b), [
              [r(b, a), 'Les deux nombres sont inversés : vérifie en multipliant.'],
              [r(Math.abs(a - b)), 'On cherche un nombre à multiplier, pas à ajouter.'],
            ]),
            hint: 'La division ne tombe pas juste : garde une fraction.',
            steps: [
              `Cherche le quotient de ${a} par ${b}.`,
              `Écris-le en fraction : ${a} en haut, ${b} en bas.`,
              `Vérifie la multiplication par ${b} : la réponse est **${rawFrac(a, b)}**.`,
            ],
            targetSeconds: 40,
          };
        }
        const b = rng.pick([3, 6, 7, 9, 11]);
        const a = coprime(rng, b, 2, 25);
        const ctx = rng.pick([
          { text: `On coupe une ficelle de ${a} m en ${b} morceaux égaux.`, ask: 'la longueur d’un morceau, en m' },
          { text: `On verse ${a} L de soupe dans ${b} bols, à parts égales.`, ask: 'le contenu d’un bol, en L' },
          { text: `On partage ${a} kg de farine en ${b} sacs égaux.`, ask: 'la masse d’un sac, en kg' },
          {
            text: `Un relais de ${a} km est partagé également entre ${b} coureurs.`,
            ask: 'la distance d’un coureur, en km',
          },
          { text: `${b} amis se partagent équitablement ${a} tartes.`, ask: 'la part d’un ami, en tartes' },
        ]);
        return {
          prompt: `${ctx.text} Écris, avec une fraction, ${ctx.ask}.`,
          answer: fraction(r(a, b)),
          traps: traps(r(a, b), [
            [r(b, a), 'On divise la quantité par le nombre de parts.'],
            [r(a * b), 'On partage : c’est une division.'],
          ]),
          hint: 'Repère la quantité partagée et le nombre de parts.',
          steps: [
            `Repère la quantité à partager : ${a}.`,
            `Divise-la par le nombre de parts : ${a} ÷ ${b}.`,
            `Garde la valeur exacte en fraction : **${rawFrac(a, b)}**.`,
          ],
          targetSeconds: 50,
        };
      },
      { mental: true },
    ),
  ),
  // Déjà reprise une fois (retours joueurs) : nouveaux énoncés, version 3.
  version: 3,
};

/** Distracteurs fractionnaires : un seul par valeur (deux écritures d’un même nombre ne font qu’un choix). */
function distinctValues(list: readonly (readonly [number, number, string])[]) {
  const kept = list.filter(([n, d], i) => list.findIndex(([x, y]) => x * d === n * y) === i);
  return kept.map(([n, d, why]) => [rawFrac(n, d), why] as const);
}

const fractionsEgales = cinqNiveaux(
  S(
    'm6-fractions-egales',
    'Égalités de fractions',
    'Établir des égalités de fractions',
    [
      'Multiplie le **numérateur** et le **dénominateur** par un même nombre : la fraction reste égale.',
      'Tu peux aussi diviser les deux : {8/12} = {2/3}.',
    ],
    (rng, level) => {
      const b = rng.int(3, 9);
      const a = coprime(rng, b, 1, b - 1);
      if (level <= 2) {
        const k = level === 1 ? rng.int(2, 3) : rng.int(4, 9);
        const good = rawFrac(a * k, b * k);
        return {
          prompt:
            level === 1
              ? `Choisis la fraction égale à ${rawFrac(a, b)}.`
              : `Choisis, parmi ces quatre fractions, celle qui vaut ${rawFrac(a, b)}.`,
          ...qcm(
            rng,
            level === 1 ? 3 : 4,
            good,
            distinctValues([
              [a + k, b + k, 'Ajouter le même nombre change la valeur.'],
              [a * k, b, 'Multiplie aussi le nombre du bas.'],
              [a, b * k, 'Multiplie aussi le nombre du haut.'],
              [a * k, b * (k + 1), 'Il faut le même multiplicateur en haut et en bas.'],
              [a * k + 1, b * k, 'Vérifie la multiplication du haut.'],
              [a * k, b * k + 1, 'Vérifie la multiplication du bas.'],
            ]),
          ),
          ...(level === 1 ? { demo: { kind: 'fraction' as const, parts: [{ num: a, den: b }] } } : {}),
          hint: 'Cherche la même opération en haut et en bas.',
          steps: [
            'Regarde chaque proposition, en haut puis en bas.',
            `Multiplie ${a} et ${b} par ${k}.`,
            `Garde la fraction obtenue : **${good}**.`,
          ],
          targetSeconds: level === 1 ? 20 : 30,
        };
      }
      if (level <= 4) {
        const k = rng.int(2, 9);
        const askTop = rng.int(0, 1) === 1;
        const down = level === 4;
        const [n1, d1, n2, d2] = down ? [a * k, b * k, a, b] : [a, b, a * k, b * k];
        const missing = askTop ? n2 : d2;
        const [from, to] = askTop ? ([d1, d2] as const) : ([n1, n2] as const);
        const other = askTop ? n1 : d1;
        const op = down ? '÷' : '×';
        return {
          prompt: `Complète : ${rawFrac(n1, d1)} = ${askTop ? `{…/${d2}}` : `{${n2}/…}`}`,
          answer: num(missing),
          traps: positiveTraps(missing, [
            [other + (to - from), 'N’ajoute pas : multiplie ou divise des deux côtés.'],
            [other, 'Les deux nombres doivent changer.'],
          ]),
          hint: `Cherche comment on passe de ${from} à ${to}.`,
          steps: [
            `Compare ${from} et ${to} : trouve l’opération ${op} ${k}.`,
            `Fais la même opération avec ${other}.`,
            `Calcule : ${other} ${op} ${k} = **${missing}**.`,
          ],
          targetSeconds: level === 3 ? 30 : 40,
        };
      }
      // Niveau 5 : ni l’un ni l’autre des découpages n’est un multiple de l’autre, il faut passer par la fraction simple.
      const [k, m] = rng.pick([
        [2, 3],
        [3, 2],
        [3, 4],
        [4, 3],
        [4, 6],
        [6, 4],
        [2, 5],
        [5, 2],
      ] as const);
      const ctx = rng.pick([
        { whole: 'Deux pizzas identiques', one: 'La première est coupée', two: 'la seconde', unit: 'parts' },
        { whole: 'Deux tablettes de chocolat identiques', one: 'La première a', two: 'la seconde', unit: 'carrés' },
        { whole: 'Deux jardins de même taille', one: 'Le premier est découpé', two: 'le second', unit: 'bandes' },
        { whole: 'Deux gâteaux identiques', one: 'Le premier est coupé', two: 'le second', unit: 'parts' },
      ]);
      const who = rng.pick(NAMES);
      const first = ctx.one.endsWith(' a') ? `${ctx.one} ${b * k} ${ctx.unit}` : `${ctx.one} en ${b * k} ${ctx.unit}`;
      const good = a * m;
      return {
        prompt: `${ctx.whole}. ${first}, ${ctx.two} en a ${b * m}. ${who} prend ${a * k} ${ctx.unit} du premier découpage. Combien en faut-il dans le second pour la même quantité ?`,
        answer: num(good),
        traps: positiveTraps(good, [
          [a * k + b * m - b * k, 'N’ajoute pas la différence : compare des fractions.'],
          [a * k, 'Les parts n’ont pas la même taille.'],
        ]),
        hint: 'Écris la fraction prise, puis simplifie-la.',
        steps: [
          `Écris la fraction prise : ${rawFrac(a * k, b * k)}.`,
          `Simplifie-la en divisant par ${k} : ${rawFrac(a, b)}.`,
          `Multiplie par ${m} : ${rawFrac(a, b)} = ${rawFrac(good, b * m)}.`,
          `Compte les ${ctx.unit} à prendre : **${good}**.`,
        ],
        targetSeconds: 75,
      };
    },
    { mental: true },
  ),
);

/** Nombre écrit comme une fraction, ou comme un entier plus une fraction. */
const mixte = (n: number, d: number) => `${Math.floor(n / d)} + ${rawFrac(n % d, d)}`;

/** Niveaux 4 et 5 : ranger quatre nombres, seuls puis en contexte. */
function rangerFractions(rng: Rng, level: Level) {
  // Niveaux 4 et 5 : quatre nombres distincts, ramenés à des douzièmes (ou vingtièmes).
  const base = rng.pick([12, 20]);
  const dens = base === 12 ? [2, 3, 4, 6, 12] : [2, 4, 5, 10, 20];
  const top = level === 4 ? 3 * base - 1 : 2 * base - 1;
  const picked: { value: number; text: string }[] = [];
  while (picked.length < 4) {
    const d = rng.pick(dens);
    const n = rng.int(1, Math.floor((top * d) / base));
    if (n % d === 0) continue;
    const value = (n * base) / d;
    if (picked.some((p) => p.value === value)) continue;
    const asMixed = n > d && picked.length % 2 === 0;
    picked.push({ value, text: asMixed ? mixte(n, d) : rawFrac(n, d) });
  }
  const down = rng.int(0, 1) === 1;
  const sorted = [...picked].sort((x, y) => (down ? y.value - x.value : x.value - y.value));
  const method = [
    `Écris chaque nombre avec le dénominateur ${base}.`,
    `Remplace : ${sorted.map((p) => `${p.text} → ${rawFrac(p.value, base)}`).join(' ; ')}.`,
  ];
  if (level === 4) {
    const { answer, list } = ranger(
      rng,
      sorted.map((p) => p.text),
    );
    return {
      prompt: `Range dans l’ordre **${down ? 'décroissant' : 'croissant'}** : ${list}.`,
      answer,
      traps: [],
      hint: `Mets tout en ${base}ᵉˢ avant de comparer.`,
      steps: [...method, `Range les numérateurs : **${sorted.map((p) => p.text).join(' ; ')}**.`],
      targetSeconds: 75,
    };
  }
  const who = rng.shuffle(NAMES).slice(0, 4);
  const ctx = rng.pick([
    {
      text: 'Quatre amis nagent à la piscine. Voici leurs distances',
      unit: 'km',
      most: 'la plus grande distance',
      least: 'la plus petite distance',
    },
    {
      text: 'Quatre élèves remplissent leur gourde. Voici les quantités d’eau',
      unit: 'L',
      most: 'la plus grande quantité',
      least: 'la plus petite quantité',
    },
    {
      text: 'Quatre amis cueillent des cerises. Voici les masses cueillies',
      unit: 'kg',
      most: 'la plus grande masse',
      least: 'la plus petite masse',
    },
    {
      text: 'Quatre élèves coupent chacun un ruban. Voici les longueurs',
      unit: 'm',
      most: 'la plus grande longueur',
      least: 'la plus petite longueur',
    },
  ]);
  const label = (p: { value: number }) => String(who[picked.findIndex((x) => x.value === p.value)]);
  const { answer } = ranger(rng, sorted.map(label));
  const shown = picked.map((p, i) => `${who[i]} ${p.text} ${ctx.unit}`).join(' ; ');
  return {
    prompt: `${ctx.text} : ${shown}. Range les prénoms, de ${down ? ctx.most : ctx.least} à ${down ? ctx.least : ctx.most}.`,
    answer,
    traps: [],
    hint: `Compare les fractions en ${base}ᵉˢ, puis reporte les prénoms.`,
    steps: [...method, `Range les prénoms : **${sorted.map(label).join(', ')}**.`],
    targetSeconds: 90,
  };
}

const comparerFractions = cinqNiveaux(
  S(
    'm6-comparer-fractions',
    'Comparer et ranger des fractions',
    'Comparer et encadrer des fractions',
    [
      'Avec le même **dénominateur**, compare les numérateurs : {5/8} > {3/8}.',
      'Sinon, écris d’abord les fractions avec le même dénominateur : {2/4} < {5/8} car {4/8} < {5/8}.',
    ],
    (rng, level) => {
      if (level <= 2) {
        const d1 = rng.int(3, 9);
        const k = level === 1 ? 1 : rng.int(2, 4);
        const a = rng.int(1, d1 - 1);
        const d2 = d1 * k;
        let b = rng.int(1, d2 - 1);
        const equal = level === 2 && rng.int(0, 3) === 0;
        if (equal) b = a * k;
        else if (b === a * k) b = b === 1 ? 2 : b - 1;
        const sign = equal ? '=' : a * k < b ? '<' : '>';
        const why =
          level === 1 ? 'Compare les nombres du haut.' : 'Écris d’abord les deux fractions avec le même dénominateur.';
        const wrong = (label: string) => ({ label, why });
        return {
          prompt: `Choisis le signe qui convient : ${rawFrac(a, d1)} … ${rawFrac(b, d2)}`,
          ...choice(rng, sign, ['<', '>', '='].filter((x) => x !== sign).map(wrong), true),
          hint: level === 1 ? 'Les parts ont la même taille : compte-les.' : `Découpe tout en ${d2}ᵉˢ.`,
          steps: [
            level === 1
              ? 'Regarde le bas : les parts ont la même taille.'
              : `Transforme : ${rawFrac(a, d1)} = ${rawFrac(a * k, d2)}.`,
            `Compare les numérateurs : ${a * k} ${sign} ${b}.`,
            `Écris le signe : ${rawFrac(a, d1)} **${sign}** ${rawFrac(b, d2)}.`,
          ],
          targetSeconds: level === 1 ? 15 : 30,
        };
      }
      if (level === 3) {
        const d = rng.int(3, 9);
        const lo = rng.int(1, 6);
        const n = lo * d + rng.int(1, d - 1);
        return {
          prompt: `Écris le plus grand nombre entier plus petit que ${rawFrac(n, d)}.`,
          answer: num(lo),
          traps: traps(r(lo), [
            [lo + 1, `${lo + 1} = ${rawFrac((lo + 1) * d, d)} dépasse la fraction.`],
            [n, 'Compare à l’unité : il faut plusieurs parts pour faire 1.'],
          ]),
          hint: `Cherche combien d’unités entières tiennent dans la fraction : 1 = ${rawFrac(d, d)}.`,
          steps: [
            `Cherche combien de fois ${d} entre dans ${n}.`,
            `Écris ${rawFrac(n, d)} = ${mixte(n, d)}.`,
            `Garde l’entier juste en dessous : **${lo}**.`,
          ],
          targetSeconds: 30,
        };
      }
      return rangerFractions(rng, level);
    },
    { mental: true },
  ),
);

/** Niveau 5 : deux ajouts puis un retrait, en contexte. */
function troisQuantites(rng: Rng) {
  const d = rng.pick([2, 3, 4, 5]);
  const k = rng.int(2, 4);
  const D = d * k;
  const a = rng.int(1, d - 1);
  const b = rng.int(1, D - 1);
  const c = rng.int(1, a * k + b - 1);
  const res = r(a * k + b - c, D);
  const who = rng.pick(NAMES);
  const A = rawFrac(a, d);
  const B = rawFrac(b, D);
  const Cf = rawFrac(c, D);
  const prompt = rng.pick([
    `Une carafe vide reçoit ${A} L de jus, puis ${B} L d’eau. ${who} en boit ${Cf} L. Quelle quantité reste-t-il, en L ?`,
    `Un seau vide reçoit ${A} kg de sable, puis ${B} kg. On en retire ${Cf} kg. Quelle masse reste-t-il, en kg ?`,
    `${who} assemble un ruban de ${A} m et un de ${B} m, bout à bout. On coupe ${Cf} m. Quelle longueur reste-t-il, en m ?`,
    `${who} marche tout droit ${A} km, puis ${B} km, puis recule de ${Cf} km. À quelle distance du départ est ${who}, en km ?`,
  ]);
  return {
    prompt,
    answer: fraction(res),
    traps: traps(res, [
      [r(a * k + b, D), 'N’oublie pas d’enlever la dernière quantité.'],
      [r(a * k + b + c, D), 'La dernière quantité s’enlève.'],
    ]),
    hint: 'Mets les trois fractions au même dénominateur.',
    steps: [
      `Transforme : ${A} = ${rawFrac(a * k, D)}.`,
      `Ajoute la deuxième : ${rawFrac(a * k, D)} + ${B} = ${rawFrac(a * k + b, D)}.`,
      `Enlève la dernière : ${rawFrac(a * k + b, D)} − ${Cf} = **${rawFrac(a * k + b - c, D)}**.`,
    ],
    targetSeconds: 75,
  };
}

/** Niveaux 3 et 4 : un dénominateur est multiple de l’autre, ou un entier moins une fraction. */
function denominateursMultiples(rng: Rng, level: Level) {
  const d = rng.int(3, 10);
  const k = rng.int(2, 4);
  const a = rng.int(1, d - 1);
  const D = d * k;
  if (level === 4 && rng.int(0, 1) === 1) {
    const whole = rng.int(1, 3);
    const b = rng.int(1, D - 1);
    const res = sub(r(whole), r(b, D));
    return {
      prompt: `Calcule ${whole} − ${rawFrac(b, D)}.`,
      answer: fraction(res),
      traps: traps(res, [
        [r(Math.abs(whole - b), D), `Écris d’abord ${whole} avec le dénominateur ${D}.`],
        [add(r(whole), r(b, D)), 'Regarde bien le signe.'],
      ]),
      hint: `Combien de ${D}ᵉˢ y a-t-il dans 1 unité ?`,
      steps: [
        `Écris l’entier en fraction : ${whole} = ${rawFrac(whole * D, D)}.`,
        `Soustrais les numérateurs : ${whole * D} − ${b} = ${whole * D - b}.`,
        `Garde le dénominateur : **${rawFrac(whole * D - b, D)}**.`,
      ],
      targetSeconds: 50,
    };
  }
  const minus = level === 4;
  const b = minus ? rng.int(1, a * k - 1) : rng.int(1, D - 1);
  const raw = minus ? a * k - b : a * k + b;
  const res = r(raw, D);
  const sign = minus ? '−' : '+';
  return {
    prompt: `Calcule ${rawFrac(a, d)} ${sign} ${rawFrac(b, D)}.`,
    answer: fraction(res),
    traps: traps(res, [
      [r(minus ? Math.abs(a - b) : a + b, D), `Transforme d’abord ${rawFrac(a, d)} en ${D}ᵉˢ.`],
      [
        r(minus ? Math.abs(a - b) : a + b, D + (minus ? -d : d)),
        minus ? 'On ne soustrait pas les dénominateurs.' : 'On n’additionne pas les dénominateurs.',
      ],
    ]),
    hint: `Écris d’abord les deux fractions en ${D}ᵉˢ.`,
    steps: [
      `Transforme : ${rawFrac(a, d)} = ${rawFrac(a * k, D)}.`,
      `Calcule avec le haut : ${a * k} ${sign} ${b} = ${raw}.`,
      `Garde le dénominateur : **${rawFrac(raw, D)}**.`,
    ],
    targetSeconds: level === 3 ? 40 : 50,
  };
}

const additionFractions = cinqNiveaux(
  S(
    'm6-addition-fractions',
    'Additionner et soustraire des fractions',
    'Additionner et soustraire des fractions',
    [
      'Même **dénominateur** : calcule avec les numérateurs et garde le dénominateur : {2/7} + {3/7} = {5/7}.',
      'Sinon, écris d’abord les fractions avec le même dénominateur : {1/2} + {1/4} = {2/4} + {1/4} = {3/4}.',
    ],
    (rng, level) => {
      if (level <= 2) {
        const d = rng.int(5, 12);
        const minus = level === 2 && rng.int(0, 1) === 1;
        const a = minus ? rng.int(3, d - 1) : rng.int(1, d - 2);
        const b = minus ? rng.int(1, a - 1) : rng.int(1, level === 1 ? d - a - 1 || 1 : d - 1);
        const res = minus ? a - b : a + b;
        const sign = minus ? '−' : '+';
        const good = rawFrac(res, d);
        return {
          prompt: `Choisis le résultat de ${rawFrac(a, d)} ${sign} ${rawFrac(b, d)}.`,
          ...qcm(rng, level === 1 ? 3 : 4, good, [
            [rawFrac(res, 2 * d), minus ? 'Ne change pas le nombre du bas.' : 'On n’additionne pas les dénominateurs.'],
            [rawFrac(minus ? a + b : res + 1, d), minus ? 'Regarde bien le signe.' : 'Recompte les parts.'],
            [rawFrac(res, d * d), 'Le dénominateur ne change pas.'],
            [rawFrac(res + 2, d), 'Recompte les parts.'],
          ]),
          ...(level === 1
            ? {
                demo: {
                  kind: 'fraction' as const,
                  parts: [
                    { num: a, den: d },
                    { num: b, den: d },
                  ],
                },
              }
            : {}),
          hint: 'Les parts ont la même taille : compte-les.',
          steps: [
            `Regarde le bas : les deux fractions comptent des ${d}ᵉˢ.`,
            `Calcule avec le haut : ${a} ${sign} ${b} = ${res}.`,
            `Garde le dénominateur ${d} : **${good}**.`,
          ],
          targetSeconds: level === 1 ? 20 : 30,
        };
      }
      if (level <= 4) return denominateursMultiples(rng, level);
      return troisQuantites(rng);
    },
    { mental: true },
  ),
);

const fractionEntier = cinqNiveaux(
  S(
    'm6-fraction-fois-entier',
    'Fraction d’un nombre, fraction × entier',
    'Utiliser une multiplication pour appliquer une fraction à un nombre entier',
    [
      'Pour {3/4} de 20, calcule {3/4} × 20 : divise par 4, puis multiplie par 3.',
      'Pour 4 × {2/9}, multiplie seulement le **numérateur** : {8/9}.',
    ],
    (rng, level) => {
      if (level <= 3) {
        const d = rng.pick([3, 4, 5, 6, 8, 10]);
        const a = level === 1 ? 1 : rng.int(2, d - 1);
        const part = level === 3 ? rng.int(11, 40) : rng.int(2, 12);
        const total = d * part;
        const good = a * part;
        const common = {
          prompt: `${level === 3 ? 'Calcule' : 'Choisis la valeur de'} ${rawFrac(a, d)} de ${total}.`,
          hint: `Partage d’abord ${total} en ${d} parts égales.`,
          steps: [
            `Partage ${total} en ${d} : une part vaut ${part}.`,
            `Prends ${a} part${a > 1 ? 's' : ''} : ${a} × ${part}.`,
            `Écris le résultat : **${good}**.`,
          ],
          targetSeconds: level * 12 + 8,
        };
        if (level === 3) {
          return {
            ...common,
            answer: num(good),
            traps: traps(r(good), [
              [part, 'C’est une seule part : il en faut plusieurs.'],
              [total * a, 'Divise aussi par le dénominateur.'],
            ]),
          };
        }
        return {
          ...common,
          ...qcm(rng, level === 1 ? 3 : 4, String(good), [
            level === 1
              ? [String(total - d), 'Prendre une part, ce n’est pas soustraire.']
              : [String(part), 'C’est une seule part : il en faut plusieurs.'],
            [String(total * a), 'La part est plus petite que le total : divise.'],
            [String(total - good), 'C’est ce qui n’est pas pris.'],
            [String(good + part), 'Compte le nombre de parts à prendre.'],
          ]),
        };
      }
      if (level === 4) {
        if (rng.int(0, 1) === 1) {
          const n = rng.int(3, 9);
          const d = rng.int(4, 12);
          const a = coprime(rng, d, 2, 2 * d);
          const res = r(n * a, d);
          return {
            prompt: `Calcule ${n} × ${rawFrac(a, d)}.`,
            answer: fraction(res),
            traps: traps(res, [
              [r(a, d), `N’oublie pas de multiplier par ${n}.`],
              [r(a, n * d), 'Multiplie le haut, pas le bas.'],
            ]),
            hint: `Compte ${n} fois les parts, sans changer leur taille.`,
            steps: [
              `Multiplie le numérateur : ${n} × ${a} = ${n * a}.`,
              `Garde le dénominateur ${d}.`,
              `Écris le résultat : **${rawFrac(n * a, d)}**.`,
            ],
            targetSeconds: 40,
          };
        }
        const d = rng.pick([2, 4, 5, 10]);
        const a = coprime(rng, d, 1, d - 1);
        let total = rng.int(3, 50);
        if (total % d === 0) total += 1;
        const res = r(a * total, d);
        return {
          prompt: `Calcule ${rawFrac(a, d)} × ${total}. Écris le résultat avec une virgule.`,
          answer: num(res),
          traps: traps(res, [
            [r(total, d), 'Il reste à multiplier par le numérateur.'],
            [r(a * total), 'Il reste à diviser par le dénominateur.'],
          ]),
          hint: 'Multiplie d’abord, puis divise : le résultat peut avoir une virgule.',
          steps: [
            `Multiplie : ${a} × ${total} = ${a * total}.`,
            `Divise par ${d} : ${a * total} ÷ ${d}.`,
            `Écris le résultat : **${fmt(res)}**.`,
          ],
          targetSeconds: 50,
        };
      }
      const ctx = rng.pick([
        {
          total: 60,
          from: 'd’heure',
          to: 'minutes',
          one: '1 h = 60 min',
          text: 'Une séance dure',
          dens: [3, 4, 5, 6, 10, 12],
        },
        {
          total: 1000,
          from: 'de kilomètre',
          to: 'mètres',
          one: '1 km = 1 000 m',
          text: 'Un sentier mesure',
          dens: [4, 5, 8, 10, 20],
        },
        {
          total: 1000,
          from: 'de kilogramme',
          to: 'grammes',
          one: '1 kg = 1 000 g',
          text: 'Un sachet pèse',
          dens: [4, 5, 8, 10, 20],
        },
        {
          total: 100,
          from: 'de mètre',
          to: 'centimètres',
          one: '1 m = 100 cm',
          text: 'Une planche mesure',
          dens: [4, 5, 10, 20, 25],
        },
        {
          total: 100,
          from: 'de litre',
          to: 'centilitres',
          one: '1 L = 100 cL',
          text: 'Un verre contient',
          dens: [4, 5, 10, 20, 25],
        },
        {
          total: 24,
          from: 'de jour',
          to: 'heures',
          one: '1 jour = 24 h',
          text: 'Une expérience dure',
          dens: [3, 4, 6, 8, 12],
        },
      ]);
      const d = rng.pick(ctx.dens);
      const a = coprime(rng, d, 1, d - 1);
      const part = ctx.total / d;
      return {
        prompt: `${ctx.text} ${rawFrac(a, d)} ${ctx.from}. Combien ${ctx.to === 'heures' ? 'd’heures' : `de ${ctx.to}`} cela fait-il ?`,
        answer: num(a * part),
        traps: traps(r(a * part), [
          [part, 'C’est une seule part : il en faut plusieurs.'],
          [ctx.total - a * part, 'C’est ce qui manque pour faire l’unité entière.'],
        ]),
        hint: `Commence par écrire l’unité entière : ${ctx.one}.`,
        steps: [
          `Écris l’unité : ${ctx.one}.`,
          `Divise : ${big(ctx.total)} ÷ ${d} = ${part}.`,
          `Multiplie : ${a} × ${part} = **${a * part}** ${ctx.to}.`,
        ],
        targetSeconds: 60,
      };
    },
    { mental: true },
  ),
);

const COLLECTIONS = [
  { items: 'billes', color: 'sont rouges', other: 'ne sont pas rouges' },
  { items: 'perles', color: 'sont bleues', other: 'ne sont pas bleues' },
  { items: 'fleurs', color: 'sont blanches', other: 'ne sont pas blanches' },
  { items: 'livres', color: 'sont des BD', other: 'ne sont pas des BD' },
  { items: 'élèves', color: 'viennent à vélo', other: 'ne viennent pas à vélo' },
  { items: 'cartes', color: 'sont dorées', other: 'ne sont pas dorées' },
] as const;

const problemesFractions = cinqNiveaux(
  S(
    'm6-problemes-fractions',
    'Problèmes avec des fractions',
    'Résoudre des problèmes mettant en jeu des fractions',
    [
      'Cherche d’abord le tout : il vaut 1, par exemple {5/5}.',
      'Regarde de quoi on prend la **fraction** : du tout, ou de ce qui reste.',
    ],
    (rng, level) => {
      if (level <= 3) {
        const d = rng.pick([4, 5, 6, 8, 10]);
        let a = level === 1 ? 1 : rng.int(2, d - 1);
        // La moitié ferait coïncider ce qu’on prend et ce qui reste.
        if (2 * a === d) a += 1;
        const part = rng.int(level === 3 ? 6 : 2, level === 1 ? 8 : 12);
        const total = d * part;
        const c = rng.pick(COLLECTIONS);
        const taken = a * part;
        const good = level === 1 ? taken : total - taken;
        const common = {
          prompt: `Sur ${total} ${c.items}, ${rawFrac(a, d)} ${c.color}. Combien ${level === 1 ? c.color : c.other} ?`,
          hint: `Partage d’abord ${total} en ${d} groupes égaux.`,
          steps: [
            `Partage ${total} en ${d} : un groupe vaut ${part}.`,
            `Calcule ${rawFrac(a, d)} de ${total} : ${a} × ${part} = ${taken}.`,
            level === 1
              ? `Écris le nombre demandé : **${good}**.`
              : `Enlève-les du total : ${total} − ${taken} = **${good}**.`,
          ],
          targetSeconds: 30 + level * 10,
        };
        if (level === 3) {
          return {
            ...common,
            answer: num(good),
            traps: traps(r(good), [
              [taken, 'On demande ceux qui restent.'],
              [part, 'C’est un seul groupe.'],
            ]),
          };
        }
        return {
          ...common,
          ...qcm(rng, level === 1 ? 3 : 4, String(good), [
            level === 1
              ? [String(total - good), 'C’est le nombre des autres.']
              : [String(taken), 'On demande ceux qui restent.'],
            [String(total - d), 'Le dénominateur donne le nombre de groupes.'],
            [String(good + part), 'Recompte les groupes.'],
            [String(total - a), 'Calcule d’abord la valeur d’un groupe.'],
            [String(good + 1), 'Refais le calcul, groupe par groupe.'],
          ]),
        };
      }
      if (level === 4) {
        const d = rng.pick([3, 4, 5, 6]);
        const k = rng.int(2, 3);
        const D = d * k;
        const a = rng.int(1, d - 2);
        const b = rng.int(1, D - a * k - 1);
        const left = D - a * k - b;
        const res = r(left, D);
        const ctx = rng.pick([
          {
            whole: 'Dans un potager',
            one: 'les tomates occupent',
            two: 'les salades',
            of: 'du terrain',
            ask: 'reste libre',
          },
          {
            whole: 'Sur une étagère',
            one: 'les romans occupent',
            two: 'les BD',
            of: 'de la place',
            ask: 'reste libre',
          },
          { whole: 'Sur un mur', one: 'le bleu couvre', two: 'le vert', of: 'de la surface', ask: 'reste à peindre' },
          {
            whole: 'Dans un parking',
            one: 'les voitures occupent',
            two: 'les motos',
            of: 'des places',
            ask: 'reste libre',
          },
          {
            whole: 'Dans un film',
            one: 'la ville occupe',
            two: 'la mer',
            of: 'du temps',
            ask: 'reste pour d’autres lieux',
          },
        ]);
        return {
          prompt: `${ctx.whole}, ${ctx.one} ${rawFrac(a, d)} ${ctx.of} et ${ctx.two} ${rawFrac(b, D)}. Quelle fraction ${ctx.of} ${ctx.ask} ?`,
          answer: fraction(res),
          traps: traps(res, [
            [r(a * k + b, D), 'C’est la partie occupée. On demande le reste.'],
            [sub(r(1), r(a + b, d + D)), 'On n’additionne pas les dénominateurs.'],
          ]),
          hint: 'Écris les deux parties avec le même dénominateur.',
          steps: [
            `Transforme : ${rawFrac(a, d)} = ${rawFrac(a * k, D)}.`,
            `Additionne les deux parties : ${rawFrac(a * k + b, D)}.`,
            `Enlève ce total du tout : ${rawFrac(D, D)} − ${rawFrac(a * k + b, D)} = **${rawFrac(left, D)}**.`,
          ],
          targetSeconds: 75,
        };
      }
      const d1 = rng.pick([3, 4, 5]);
      const d2 = rng.pick([2, 3, 4]);
      const a = coprime(rng, d1, 1, d1 - 1);
      const unit = rng.int(2, 6);
      const total = d1 * d2 * unit;
      const first = (total / d1) * a;
      const rest = total - first;
      const second = rest / d2;
      const good = rest - second;
      const who = rng.pick(NAMES);
      const ctx = rng.pick([
        {
          start: `${who} a ${total} €`,
          one: 'dépense',
          two: 'en un livre',
          then: 'du reste en un jeu',
          ask: 'Combien d’euros reste-t-il ?',
        },
        {
          start: `${who} a ${total} billes`,
          one: 'donne',
          two: 'à un ami',
          then: 'du reste à sa sœur',
          ask: 'Combien de billes reste-t-il ?',
        },
        {
          start: `Un livre a ${total} pages. ${who} en lit`,
          one: '',
          two: 'lundi',
          then: 'du reste mardi',
          ask: 'Combien de pages reste-t-il à lire ?',
        },
        {
          start: `Un trajet mesure ${total} km. ${who} en parcourt`,
          one: '',
          two: 'le matin',
          then: 'du reste l’après-midi',
          ask: 'Combien de kilomètres reste-t-il ?',
        },
      ]);
      const action = ctx.one ? ` et ${ctx.one} ${rawFrac(a, d1)} ${ctx.two}` : ` ${rawFrac(a, d1)} ${ctx.two}`;
      return {
        prompt: `${ctx.start}${action}, puis ${rawFrac(1, d2)} ${ctx.then}. ${ctx.ask}`,
        answer: num(good),
        traps: positiveTraps(good, [
          [total - first - total / d2, 'La seconde fraction porte sur le reste, pas sur le total.'],
          [rest, 'Il reste encore à enlever la seconde partie.'],
        ]),
        hint: 'Calcule ce qui reste après la première étape.',
        steps: [
          `Calcule la première partie : ${rawFrac(a, d1)} de ${total}, soit ${first}.`,
          `Enlève-la du total : ${total} − ${first} = ${rest}.`,
          `Prends ${rawFrac(1, d2)} de ce reste : ${rest} ÷ ${d2} = ${second}.`,
          `Enlève cette partie : ${rest} − ${second} = **${good}**.`,
        ],
        targetSeconds: 90,
      };
    },
  ),
);

export const fractions = C(
  'm6-fractions',
  'nombres',
  'Fractions',
  [fractionQuotient, fractionsEgales, comparerFractions, additionFractions, fractionEntier, problemesFractions],
  bossOf(
    [
      versionDeux(
        S(
          'm6-boss-fractions-gateau',
          'Problème : le gâteau',
          'Résoudre des problèmes mettant en jeu des fractions',
          ['Le gâteau entier vaut {8/8}. Si on mange {3/8}, il reste {8/8} − {3/8} = {5/8}.'],
          (rng) => {
            const [d1, d2] = rng.pick([
              [4, 8],
              [3, 6],
              [2, 8],
              [5, 10],
              [3, 12],
            ] as const);
            const b = rng.int(1, d2 / 2 - 1 || 1);
            const k = d2 / d1;
            const eaten = add(r(1, d1), r(b, d2));
            const rest = sub(r(1), eaten);
            const left = d2 - k - b;
            const same = rawFrac(left, d2) === frac(rest);
            return {
              prompt: `Lina mange ${rawFrac(1, d1)} du gâteau. Tao en mange ${rawFrac(b, d2)}. Quelle fraction du gâteau reste-t-il ?`,
              answer: fraction(rest),
              traps: traps(rest, [[eaten, 'Ça, c’est ce qui est **mangé**. On demande ce qui reste.']]),
              hint: `Coupe le gâteau en ${d2} parts égales. Combien de parts mange chacun ?`,
              demo: {
                kind: 'fraction',
                shape: 'cake',
                parts: [
                  { num: 1, den: d1 },
                  { num: k, den: d2 },
                  { num: b, den: d2 },
                ],
              },
              steps: [
                `Coupe le gâteau en ${d2} parts : ${rawFrac(1, d1)}, c’est pareil que ${rawFrac(k, d2)}.`,
                `Compte les parts mangées : ${k} + ${b} = ${k + b}, donc ${rawFrac(k + b, d2)}.`,
                `Enlève-les du gâteau entier : ${rawFrac(d2, d2)} − ${rawFrac(k + b, d2)} = ${rawFrac(left, d2)}.`,
                same
                  ? `Écris la réponse : il reste **${frac(rest)}** du gâteau.`
                  : `Simplifie si tu veux : il reste **${frac(rest)}** du gâteau.`,
              ],
              targetSeconds: 50,
            };
          },
        ),
      ),
      S(
        'm6-boss-fractions-classe',
        'Problème : la classe',
        'Utiliser une multiplication pour appliquer une fraction à un nombre entier',
        ['{2/5} de 30 : 30 ÷ 5 = 6, puis 2 × 6 = 12.'],
        (rng) => {
          const d = rng.pick([3, 4, 5, 6]);
          const a = rng.int(1, d - 1);
          const n = d * rng.int(5, 8);
          return {
            prompt: `Il y a ${n} élèves dans le collège-club. Les ${rawFrac(a, d)} font du foot. Combien d’élèves font du foot ?`,
            answer: num((n / d) * a),
            traps: traps(r((n / d) * a), [
              [n / d, 'Ça, c’est une seule part.'],
              [n - (n / d) * a, 'Ça, ce sont ceux qui **ne** font **pas** de foot.'],
            ]),
            hint: `Partage ${n} en ${d} parts égales.`,
            steps: [`${n} ÷ ${d} = ${n / d}.`, `${a} × ${n / d} = **${(n / d) * a}** élèves.`],
            targetSeconds: 40,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-fractions-piege',
        'Piège : additionner les dénominateurs',
        'Additionner et soustraire des fractions',
        ['{1/2} + {1/2} = 1, pas {2/4} ! On ne touche pas au dénominateur quand il est le même.'],
        (rng) => {
          const d = rng.int(3, 9);
          const a = rng.int(1, d - 2);
          const b = rng.int(1, d - a - 1 || 1);
          const ok = rawFrac(a + b, d);
          return {
            prompt: `Combien font ${rawFrac(a, d)} + ${rawFrac(b, d)} ?`,
            ...choice(rng, ok, [
              {
                label: rawFrac(a + b, 2 * d),
                why: `On n’additionne pas les dénominateurs : des ${d}ᵉˢ plus des ${d}ᵉˢ donnent des ${d}ᵉˢ.`,
              },
              { label: rawFrac(a * b, d), why: 'On additionne les numérateurs, on ne les multiplie pas.' },
            ]),
            hint: `Des ${d}ᵉˢ plus des ${d}ᵉˢ, ça donne des ${d}ᵉˢ.`,
            steps: [
              `${a} ${d}ᵉˢ + ${b} ${d}ᵉˢ = ${a + b} ${d}ᵉˢ.`,
              `Donc ${rawFrac(a, d)} + ${rawFrac(b, d)} = **${ok}**.`,
            ],
            targetSeconds: 20,
          };
        },
      ),
    ],
  ),
);
