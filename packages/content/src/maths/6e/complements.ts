import { choice, fraction, num, traps, type Option } from '../../build.ts';
import { dec, fmt, r, rawFrac } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../../types.ts';
import { NAMES } from '../kit.ts';
import { DECIMAUX as D, DONNEES, FRACTIONS as F, GEOMETRIE as G, CALCUL } from '../sens-faits.ts';
import { S } from './commun.ts';

/**
 * Lot d'audit de la 6e (ma-6e-audit) : notions du programme de 6e (BO n°16 du 17 avril 2025) absentes des
 * chapitres existants. Chacune a 5 niveaux (grille de docs/contenus/README.md §1) et cite sa source du registre.
 */
const PROGRAMME = 'maths-cycle3-2025';

/** Notion à 5 niveaux : source du programme, niveau maximal et sens. */
function N(
  id: string,
  title: string,
  objective: string,
  memo: readonly Rich[],
  sens: readonly Sens[],
  generate: (rng: Rng, level: Level) => QuestionDraft,
): Skill {
  const s = S(id, title, objective, memo, generate);
  return { ...s, levels: 5, sens, lesson: { ...s.lesson, sources: [PROGRAMME] } };
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** Numérateur entre 1 et `d − 1`, premier avec `d`. */
function coprime(rng: Rng, d: number): number {
  for (;;) {
    const n = rng.int(1, d - 1);
    if (gcd(n, d) === 1) return n;
  }
}
/** Propositions numériques fausses : sans doublon ni bonne réponse, au nombre voulu. */
function wrongs(good: number, list: readonly (readonly [number, string])[], count: number, unit = ''): Option[] {
  const out: Option[] = [];
  for (const [v, why] of list) {
    const label = `${fmt(dec(Math.round(v * 1000), 3))}${unit}`;
    if (v < 0 || Math.abs(v - good) < 1e-9 || out.some((o) => o.label === label)) continue;
    out.push({ label, why });
  }
  return out.slice(0, count);
}

// ——— Nombres : reconnaître un nombre décimal ———

const NON_DECIMAL_DENOMINATORS = [3, 7, 9, 11];

const nombreDecimal = N(
  'm6-nombre-decimal',
  'Reconnaître un nombre décimal',
  'Reconnaître un nombre décimal',
  [
    'Un **nombre décimal** peut s’écrire avec une fraction décimale : {3/4} = {75/100} = 0,75.',
    'Si la division ne s’arrête jamais, le nombre n’est pas décimal : {1/3} = 0,333…',
  ],
  [D.stevin],
  (rng, level) => {
    const bad = () => {
      const d = rng.pick(NON_DECIMAL_DENOMINATORS);
      return [coprime(rng, d), d] as const;
    };
    const good = (list: readonly number[]) => {
      const d = rng.pick(list);
      return [coprime(rng, d), d] as const;
    };
    const stops = (n: number, d: number) =>
      `${n} ÷ ${d} = ${fmt(r(n, d))} : la division s’arrête, c’est un nombre décimal.`;
    if (level === 1) {
      const [n, d] = bad();
      const x = dec(rng.int(11, 99) * 10 + rng.int(1, 9), 2);
      const k = rng.int(1, 9);
      return {
        prompt: 'Choisis le nombre qui **n’est pas** décimal.',
        ...choice(rng, rawFrac(n, d), [
          { label: fmt(x), why: 'Ce nombre a une écriture à virgule qui s’arrête : il est décimal.' },
          { label: rawFrac(k, 10), why: `${rawFrac(k, 10)} est une fraction décimale.` },
        ]),
        hint: 'Cherche le nombre dont l’écriture à virgule ne s’arrête jamais.',
        steps: [
          'Regarde chaque nombre : peut-on l’écrire avec une virgule qui s’arrête ?',
          `Garde ${fmt(x)} et ${rawFrac(k, 10)} : ils sont décimaux.`,
          `Calcule ${n} ÷ ${d} : la division ne s’arrête pas. La réponse est **${rawFrac(n, d)}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const [n, d] = bad();
      const others = [good([2, 4]), good([5, 10]), good([8, 20, 25])];
      return {
        prompt: 'Choisis la fraction qui **n’est pas** un nombre décimal.',
        ...choice(
          rng,
          rawFrac(n, d),
          others.map(([a, b]) => ({ label: rawFrac(a, b), why: stops(a, b) })),
        ),
        hint: 'Pose la division de chaque fraction. Une seule ne s’arrête pas.',
        steps: [
          'Divise le numérateur par le dénominateur, fraction par fraction.',
          `Regarde : ${others.map(([a, b]) => `${a} ÷ ${b} = ${fmt(r(a, b))}`).join(' ; ')}.`,
          `Calcule ${n} ÷ ${d} : elle ne s’arrête jamais. La réponse est **${rawFrac(n, d)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      const [n, d] = good([2, 4, 5, 20, 25, 50]);
      const k = 100 / d;
      return {
        prompt: `Montre que ${rawFrac(n, d)} est décimal. Complète : ${rawFrac(n, d)} = {…/100}`,
        answer: num(n * k),
        traps: traps(r(n * k), [
          [n, 'Tu as changé le dénominateur : multiplie aussi le numérateur.'],
          [n + (100 - d), 'On multiplie en haut et en bas, on n’ajoute pas.'],
        ]),
        hint: `Par combien multiplier ${d} pour obtenir 100 ?`,
        steps: [
          `Cherche le nombre qui transforme ${d} en 100 : ${d} × ${k} = 100.`,
          `Multiplie aussi le numérateur : ${n} × ${k} = ${n * k}.`,
          `Écris ${rawFrac(n * k, 100)}. La réponse est **${n * k}**.`,
        ],
        targetSeconds: 30,
      };
    }
    // Niveaux 4 et 5 : le dénominateur trompe, il faut simplifier avant de conclure.
    const base = rng.pick([3, 6, 7, 9]);
    const factor = rng.int(2, 5);
    const num1 = coprime(rng, base);
    const trapped = [
      [rng.int(2, 9), 1],
      [rng.pick([1, 3]), 4],
      [rng.pick([1, 2, 3, 4]), 5],
    ].map(([a = 1, b = 1]) => {
      const k = rng.pick([3, 6, 7]);
      return { n: a * k, d: b * k, a, b };
    });
    if (level === 4) {
      return {
        prompt: 'Choisis la fraction qui **n’est pas** un nombre décimal. Attention aux dénominateurs trompeurs.',
        ...choice(
          rng,
          rawFrac(num1 * factor, base * factor),
          trapped.map((t) => ({
            label: rawFrac(t.n, t.d),
            why: `${rawFrac(t.n, t.d)} = ${t.b === 1 ? t.a : rawFrac(t.a, t.b)} : après simplification, c’est un nombre décimal.`,
          })),
        ),
        hint: 'Simplifie chaque fraction avant de conclure.',
        steps: [
          'Simplifie d’abord chaque fraction par un même nombre.',
          `Regarde : ${trapped.map((t) => `${rawFrac(t.n, t.d)} = ${t.b === 1 ? t.a : rawFrac(t.a, t.b)}`).join(' ; ')}.`,
          `Divise ${num1} par ${base} : cela ne s’arrête pas. La réponse est **${rawFrac(num1 * factor, base * factor)}**.`,
        ],
        targetSeconds: 50,
      };
    }
    const object = rng.pick(['un ruban', 'une corde', 'un tuyau', 'un câble', 'une ficelle', 'un grillage']);
    const label = (len: number, parts: number) => `${len} m coupés en ${parts}`;
    const decimals = trapped.map((t, i) => ({ len: t.n, parts: t.d, i }));
    const k = rng.pick([1, 2]);
    const badLen = num1 * k;
    const badParts = base * k;
    return {
      prompt: `On découpe ${object} en morceaux égaux. Choisis le découpage où un morceau n’a pas une longueur décimale en mètres.`,
      ...choice(
        rng,
        label(badLen, badParts),
        decimals.map((c) => ({
          label: label(c.len, c.parts),
          why: `${c.len} ÷ ${c.parts} = ${fmt(r(c.len, c.parts))} m : la division s’arrête.`,
        })),
      ),
      hint: 'La longueur d’un morceau est le quotient : longueur ÷ nombre de morceaux.',
      steps: [
        'Écris la longueur d’un morceau sous forme de fraction : longueur sur nombre de morceaux.',
        `Calcule les autres cas : ${decimals.map((c) => `${c.len} ÷ ${c.parts} = ${fmt(r(c.len, c.parts))}`).join(' ; ')}.`,
        `Divise ${badLen} par ${badParts} : cela ne s’arrête pas. La réponse est **${label(badLen, badParts)}**.`,
      ],
      targetSeconds: 60,
    };
  },
);

// ——— Nombres : valeur arrondie d’un nombre non décimal ———

/** Chiffres après la virgule de `n ÷ d`, par division posée (entiers exacts). */
function decimalsOf(n: number, d: number, count: number): string {
  let rest = n % d;
  let out = '';
  for (let i = 0; i < count; i++) {
    rest *= 10;
    out += String(Math.floor(rest / d));
    rest %= d;
  }
  return out;
}
const written = (n: number, d: number) => `${Math.floor(n / d)},${decimalsOf(n, d, 4)}…`;
/** Valeur arrondie de `n ÷ d` à `10^-p` près, en unités de ce rang (entier). */
const roundedUnits = (n: number, d: number, p: number) => Math.floor((2 * n * 10 ** p + d) / (2 * d));
const RANKS = ['à l’unité', 'au dixième', 'au centième'] as const;
const KEPT = ['aucun chiffre', 'un chiffre', 'deux chiffres'] as const;

const arrondiNonDecimal = N(
  'm6-arrondi-quotient',
  'Arrondir un nombre non décimal',
  'Déterminer ou connaître la valeur arrondie de certains nombres non décimaux',
  [
    '{2/3} = 0,666… ne s’arrête jamais : on en donne une **valeur arrondie**, par exemple 0,67 au centième.',
    'Regarde le chiffre suivant : à partir de 5, on monte. Pour π, retiens 3,14.',
  ],
  [CALCUL.controle],
  (rng, level) => {
    const pick = () => {
      const d = rng.pick(level === 4 || level === 5 ? [3, 6, 7, 9] : [3, 6, 7, 9, 11]);
      for (;;) {
        const n = rng.int(1, level === 5 ? 29 : level >= 3 ? 20 : d - 1);
        // Pas de nombre décimal (3 ÷ 6 = 0,5).
        if (n % (d / (d === 6 ? 2 : 1)) !== 0) return [n, d] as const;
      }
    };
    const [n, d] = pick();
    const p = level === 1 ? 1 : level === 2 || level >= 4 ? 2 : rng.pick([1, 2]);
    const good = roundedUnits(n, d, p) / 10 ** p;
    const cut = Math.floor((n * 10 ** p) / d) / 10 ** p;
    const step = 1 / 10 ** p;
    const other = roundedUnits(n, d, p === 1 ? 2 : 1) / 10 ** (p === 1 ? 2 : 1);
    const cand = [
      [cut, 'Tu as coupé le nombre : regarde le chiffre suivant avant de décider.'],
      [good + step, 'Tu es monté d’un cran de trop : regarde le chiffre suivant.'],
      [other, `On te demande l’arrondi ${RANKS[p]} : garde ${KEPT[p]} après la virgule.`],
      [good - step, 'La valeur arrondie est la plus proche : compare avec le chiffre suivant.'],
      [good * 10, 'La virgule a bougé : le nombre garde la même partie entière.'],
    ] as const;
    const show = (v: number) => fmt(dec(Math.round(v * 1000), 3));
    const steps = [
      `Écris le début de ${n} ÷ ${d} : ${written(n, d)}`,
      `Garde ${KEPT[p]} après la virgule, puis regarde le chiffre suivant : ${decimalsOf(n, d, p + 1).slice(-1)}.`,
      `Arrondis ${RANKS[p]} : **${show(good)}**.`,
    ];
    const hint = 'Le chiffre qui suit le rang demandé dit s’il faut monter ou non.';
    if (level <= 2) {
      return {
        prompt: `${rawFrac(n, d)} = ${written(n, d)} Choisis sa valeur arrondie ${RANKS[p]}.`,
        ...choice(rng, show(good), wrongs(good, cand, level === 1 ? 2 : 3)),
        hint,
        steps,
        targetSeconds: 25,
      };
    }
    const typed = traps(
      dec(Math.round(good * 1000), 3),
      cand.slice(0, 4).map(([v, why]) => [dec(Math.round(Math.max(0, v) * 1000), 3), why]),
    );
    if (level === 3 && rng.int(0, 5) === 0) {
      const q = rng.pick([0, 1, 2]);
      const value = [3, 3.1, 3.14][q] ?? 3;
      return {
        prompt: `Le nombre π commence par 3,14159… Écris sa valeur arrondie ${RANKS[q]}.`,
        answer: num(dec(Math.round(value * 100), 2)),
        traps: traps(dec(Math.round(value * 100), 2), [
          [
            dec(Math.round(value * 100) + 10 ** (2 - q), 2),
            'Le chiffre suivant est plus petit que 5 : on ne monte pas.',
          ],
          [dec(314159, 5), `On demande l’arrondi ${RANKS[q]} : écris moins de chiffres.`],
        ]),
        hint,
        steps: [
          'Écris le début de π : 3,14159…',
          `${q === 0 ? 'Ne garde aucun chiffre' : `Garde ${KEPT[q]}`} après la virgule, puis regarde le chiffre suivant.`,
          `Arrondis ${RANKS[q]} : **${fmt(dec(Math.round(value * 100), 2))}**.`,
        ],
        targetSeconds: 20,
      };
    }
    const prompt =
      level === 3
        ? `${rawFrac(n, d)} = ${written(n, d)} Écris sa valeur arrondie ${RANKS[p]}.`
        : level === 4
          ? `Écris la valeur arrondie au centième de ${rawFrac(n, d)}.`
          : `${rng.pick(NAMES)} partage ${n} ${rng.pick(['m de ruban', 'L de jus', 'kg de farine', 'm de ficelle', 'L de peinture'])} en ${d} parts égales. Écris la mesure d’une part, arrondie au centième.`;
    return {
      prompt,
      answer: num(dec(Math.round(good * 1000), 3)),
      traps: typed,
      hint: level === 3 ? hint : 'Pose la division jusqu’au troisième chiffre après la virgule.',
      steps,
      targetSeconds: level === 3 ? 25 : 60,
    };
  },
);

// ——— Fractions : demi-droite graduée ———

const fractionDroite = N(
  'm6-fraction-droite',
  'Placer une fraction sur une demi-droite graduée',
  'Placer une fraction sur une demi-droite graduée dans des cas simples',
  [
    'Compte les parts égales entre 0 et 1 : c’est le dénominateur de la **graduation**.',
    'Compte ensuite les parts depuis 0 : avec des quarts, 7 parts donnent {7/4}.',
  ],
  [F.nombre],
  (rng, level) => {
    const line = (max: number, subdivisions: number, points: readonly { name: string; at: number }[]) => ({
      kind: 'numberLine' as const,
      min: 0,
      max,
      subdivisions,
      labels: Array.from({ length: max + 1 }, (_, i) => i),
      points,
    });
    if (level <= 3) {
      const d = rng.pick(level === 1 ? [3, 5, 7, 8] : [3, 4, 5, 6]);
      const max = level === 1 ? 1 : level === 2 ? 2 : 3;
      let a = 0;
      while (a % d === 0 || a * 2 === d) a = rng.int(level === 1 ? 1 : d + 1, max * d - 1);
      const steps = [
        `Compte les parts égales entre 0 et 1 : il y en a ${d}.`,
        `Compte les parts de 0 jusqu’au point A : il y en a ${a}.`,
        `Écris ${a} sur ${d}. Le point A a pour abscisse **${rawFrac(a, d)}**.`,
      ];
      const base = {
        figure: line(max, d, [{ name: 'A', at: a / d }]),
        hint: 'Compte les parts, pas les traits. Commence à 0.',
        steps,
        targetSeconds: 25,
      };
      if (level === 3) {
        return {
          ...base,
          prompt: 'Écris sous forme de fraction l’abscisse du point A.',
          answer: fraction(r(a, d)),
          traps: traps(r(a, d), [
            [r(a, d + 1), `Il y a ${d} parts entre 0 et 1, mais ${d + 1} traits.`],
            [r(a % d, d), 'Compte les parts depuis 0, pas depuis le dernier entier.'],
          ]),
        };
      }
      const wrong: Option[] = [
        { label: rawFrac(a, d + 1), why: `Il y a ${d} parts entre 0 et 1, pas ${d + 1}.` },
        { label: rawFrac(d, a), why: 'En bas : les parts d’une unité. En haut : les parts comptées.' },
        level === 1
          ? { label: rawFrac(d - a, d), why: 'Compte les parts depuis 0, pas depuis 1.' }
          : { label: rawFrac(a % d, d), why: 'Compte les parts depuis 0, pas depuis le dernier entier.' },
        { label: rawFrac(a + 1, d), why: 'Tu as compté un trait en trop.' },
      ];
      return {
        ...base,
        prompt: level === 1 ? 'Choisis l’abscisse du point A.' : 'Choisis l’abscisse du point A, situé après 1.',
        ...choice(rng, rawFrac(a, d), wrong.slice(0, level === 1 ? 2 : 3)),
      };
    }
    if (level === 4) {
      // Graduation plus fine que la fraction : il faut une fraction égale.
      const d = rng.pick([2, 3, 4]);
      const k = rng.pick([2, 3]);
      let a = 0;
      while (a % d === 0 || gcd(a, d) !== 1) a = rng.int(1, 2 * d - 1);
      const target = a * k;
      const sub = d * k;
      const others = rng
        .shuffle(Array.from({ length: 2 * sub - 1 }, (_, i) => i + 1).filter((t) => t !== target && t !== a))
        .slice(0, 2);
      const positions = rng.shuffle([target, a, ...others]);
      const names = ['A', 'B', 'C', 'D'];
      const nameOf = (t: number) => names[positions.indexOf(t)] ?? 'A';
      return {
        prompt: `Choisis le point qui a pour abscisse ${rawFrac(a, d)}.`,
        figure: line(
          2,
          sub,
          positions.map((t, i) => ({ name: names[i] ?? 'A', at: t / sub })),
        ),
        ...choice(rng, nameOf(target), [
          {
            label: nameOf(a),
            why: `Tu as compté ${a} petite${a > 1 ? 's' : ''} part${a > 1 ? 's' : ''} : ici, chaque unité en a ${sub}.`,
          },
          ...others.map((t) => ({ label: nameOf(t), why: `Ce point est à ${rawFrac(t, sub)}.` })),
        ]),
        hint: `Compte les parts d’une unité, puis écris ${rawFrac(a, d)} avec ce dénominateur.`,
        steps: [
          `Compte les parts entre 0 et 1 : il y en a ${sub}.`,
          `Transforme la fraction : ${rawFrac(a, d)} = ${rawFrac(target, sub)}.`,
          `Compte ${target} parts depuis 0 : c’est le point **${nameOf(target)}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const d = rng.pick([3, 4, 5, 6, 8]);
    // Une part vaut au moins 2 cm : sinon la réponse serait le numérateur lui-même.
    const unit = d * rng.int(2, 4);
    let a = 0;
    while (a % d === 0) a = rng.int(2, 2 * d - 1);
    const part = unit / d;
    const good = part * a;
    return {
      prompt: `${rng.pick(NAMES)} gradue une demi-droite : une unité mesure ${unit} cm. Calcule à combien de cm de 0 placer le point d’abscisse ${rawFrac(a, d)}.`,
      answer: num(good, 'cm'),
      traps: traps(r(good), [
        [part, `${part} cm, c’est une seule part : il en faut ${a}.`],
        [unit * a, `Partage d’abord l’unité en ${d} parts égales.`],
        [a, `Le numérateur compte des parts, pas des centimètres.`],
      ]),
      hint: `Cherche d’abord la longueur d’une seule part de l’unité.`,
      steps: [
        `Partage l’unité en ${d} parts : ${unit} ÷ ${d} = ${part} cm.`,
        `Prends ${a} parts de ${part} cm : ${a} × ${part} = ${good}.`,
        `Place le point à **${good} cm** de 0.`,
      ],
      targetSeconds: 45,
    };
  },
);

// ——— Pourcentages : exprimer une proportion ———

const SURVEYS = [
  { all: 'élèves', part: 'viennent à vélo' },
  { all: 'élèves', part: 'mangent à la cantine' },
  { all: 'adhérents', part: 'jouent au basket' },
  { all: 'livres', part: 'sont des bandes dessinées' },
  { all: 'billes', part: 'sont vertes' },
  { all: 'arbres', part: 'sont des chênes' },
  { all: 'places', part: 'sont occupées' },
] as const;

/** « de » ou « d’ » devant un nom. */
const de = (word: string) => (/^[aeéèiouh]/i.test(word) ? `d’${word}` : `de ${word}`);

const proportionPourcentage = N(
  'm6-proportion-pourcentage',
  'Exprimer une proportion en pourcentage',
  'Calculer une proportion (rapport entre une partie et le tout) et l’exprimer sous forme de pourcentage dans des cas simples',
  [
    'Une **proportion** compare une partie au tout : 7 sur 20, c’est {7/20}.',
    'Pour un pourcentage, ramène le tout à 100 : {7/20} = {35/100} = 35 %.',
  ],
  [DONNEES.sujets],
  (rng, level) => {
    const s = rng.pick(SURVEYS);
    const total =
      level === 1
        ? 100
        : level === 2
          ? rng.pick([10, 50])
          : level === 3
            ? rng.pick([4, 5, 20, 25])
            : level === 4
              ? rng.pick([40, 60, 200, 300])
              : rng.pick([20, 25, 40, 50]);
    // La partie est choisie pour que le pourcentage soit un entier.
    const unitPart = total / gcd(total, 100);
    let part = 0;
    while (part < 2 || part * 2 === total) part = unitPart * rng.int(1, total / unitPart - 1);
    const p = (part * 100) / total;
    const cand = [
      [part, `${part} est le nombre ${de(s.all)}, pas le pourcentage : ramène le tout à 100.`],
      [100 - p, 'C’est le pourcentage du reste, pas de la partie demandée.'],
      [p / 10, 'Un pourcentage se compte sur 100, pas sur 10.'],
      [total - part, `${total - part} est le nombre des autres ${s.all}.`],
    ] as const;
    const g = gcd(part, total);
    const reduced = rawFrac(part / g, total / g);
    const times = 100 / (total / g);
    const toHundred =
      total === 100
        ? 'Lis le dénominateur : il vaut déjà 100.'
        : 100 % total === 0
          ? `Multiplie en haut et en bas par ${100 / total}.`
          : times === 1
            ? `Simplifie la fraction : ${rawFrac(part, total)} = ${reduced}.`
            : `Simplifie en ${reduced}, puis multiplie en haut et en bas par ${times}.`;
    const steps = [
      `Écris la proportion : ${part} sur ${total}, soit ${rawFrac(part, total)}.`,
      toHundred,
      `Écris ${rawFrac(p, 100)}. Le pourcentage est **${p} %**.`,
    ];
    if (level === 5) {
      const rest = total - part;
      const other = rng.pick([
        { a: 'filles', b: 'garçons', all: 'élèves d’un club' },
        { a: 'romans', b: 'albums', all: 'livres d’une étagère' },
        { a: 'pommiers', b: 'poiriers', all: 'arbres d’un verger' },
        { a: 'billes bleues', b: 'billes jaunes', all: 'billes d’un sac' },
      ]);
      return {
        prompt: `Parmi les ${other.all}, on compte ${part} ${other.a} et ${rest} ${other.b}. Quel pourcentage représentent les ${other.a} ?`,
        answer: num(p, '%'),
        traps: traps(r(p), [
          [total - part, `${total - part}, c’est le nombre ${de(other.b)}, pas un pourcentage.`],
          [dec(Math.round((part * 10000) / rest), 2), `Compare les ${other.a} au total, pas aux ${other.b}.`],
          [part, 'Le total ne fait pas 100 : ramène-le à 100.'],
          [100 - p, `C’est le pourcentage des ${other.b}.`],
        ]),
        hint: 'Cherche d’abord le total.',
        steps: [`Calcule le total : ${part} + ${rest} = ${total}.`, ...steps],
        targetSeconds: 60,
      };
    }
    const prompt = `Sur ${total} ${s.all}, ${part} ${s.part}. `;
    if (level <= 2) {
      return {
        prompt: `${prompt}Choisis le pourcentage qui correspond.`,
        ...choice(rng, `${p} %`, wrongs(p, cand, level === 1 ? 2 : 3, ' %')),
        hint: 'Un pourcentage, c’est une fraction sur 100.',
        steps,
        targetSeconds: 25,
      };
    }
    return {
      prompt: `${prompt}Quel pourcentage des ${s.all} ${s.part} ?`,
      answer: num(p, '%'),
      traps: traps(
        r(p),
        cand.map(([v, why]) => [dec(Math.round(v * 100), 2), why]),
      ),
      hint: 'Écris la proportion en fraction, puis ramène le dénominateur à 100.',
      steps,
      targetSeconds: level === 3 ? 30 : 45,
    };
  },
);

// ——— Angles : lexique et mesure ———

/** Quatre noms de points distincts autour du sommet O. */
const POINTS = [
  ['A', 'B', 'C', 'D'],
  ['E', 'F', 'G', 'H'],
  ['I', 'J', 'K', 'L'],
  ['M', 'N', 'P', 'Q'],
  ['R', 'S', 'T', 'U'],
  ['V', 'W', 'X', 'Y'],
] as const;

const anglesPaires = N(
  'm6-angles-paires',
  'Angles adjacents, supplémentaires, opposés par le sommet',
  'Connaître et utiliser les angles ainsi que le lexique et les notations qui s’y rapportent',
  [
    'Deux **angles supplémentaires** ont une somme de 180°. Des **angles adjacents** ont même sommet et un côté commun, sans se recouvrir.',
    'Quand deux droites se coupent, les **angles opposés par le sommet** sont égaux.',
  ],
  [G.raisonner],
  (rng, level) => {
    const [a, b, c, d] = rng.pick(POINTS);
    let x = 90;
    while (x === 90) x = rng.int(25, 155);
    const crossing = `Les segments [${a}${c}] et [${b}${d}] se croisent en O. L’angle ${a}O${b} mesure ${x}°.`;
    if (level === 1) {
      return {
        prompt: `${crossing} Choisis la mesure de l’angle ${c}O${d}, opposé par le sommet.`,
        ...choice(rng, `${x}°`, [
          { label: `${180 - x}°`, why: 'C’est l’angle voisin : l’angle opposé est égal.' },
          { label: `${360 - x}°`, why: 'On ne fait pas le tour : l’angle opposé est égal.' },
        ]),
        hint: 'Pense à des ciseaux ouverts : compare les deux ouvertures face à face.',
        steps: [
          `Repère l’angle ${c}O${d} : il est en face de ${a}O${b}.`,
          'Utilise la règle : deux angles opposés par le sommet sont égaux.',
          `Conclus : l’angle ${c}O${d} mesure **${x}°**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const acute = rng.int(15, 85);
      return {
        prompt: `Les angles ${a}O${b} et ${c}O${d} sont supplémentaires. L’angle ${a}O${b} mesure ${acute}°. Choisis la mesure de ${c}O${d}.`,
        ...choice(rng, `${180 - acute}°`, [
          { label: `${90 - acute}°`, why: 'Tu as complété à 90° : il faut compléter à 180°.' },
          { label: `${acute}°`, why: 'Supplémentaires ne veut pas dire égaux.' },
          { label: `${360 - acute}°`, why: '360° est le tour complet : supplémentaires font 180°.' },
        ]),
        hint: 'Deux angles supplémentaires forment un angle plat.',
        steps: [
          'Rappelle-toi : la somme de deux angles supplémentaires vaut 180°.',
          `Calcule : 180 − ${acute} = ${180 - acute}.`,
          `Conclus : l’angle ${c}O${d} mesure **${180 - acute}°**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      return {
        prompt: `Les points ${a}, O et ${c} sont alignés, O est entre ${a} et ${c}. L’angle ${a}O${b} mesure ${x}°. Calcule l’angle ${b}O${c}.`,
        answer: num(180 - x, '°'),
        traps: traps(r(180 - x), [
          [x, 'Ces deux angles sont adjacents, pas forcément égaux.'],
          [360 - x, 'Ensemble, ils forment un angle plat de 180°, pas un tour.'],
          [Math.abs(90 - x), 'La somme vaut 180°, pas 90°.'],
        ]),
        hint: `Quel angle forment ${a}, O et ${c} alignés ?`,
        steps: [
          `Regarde : ${a}, O, ${c} alignés forment un angle plat de 180°.`,
          `Enlève ${a}O${b} : 180 − ${x} = ${180 - x}.`,
          `Conclus : l’angle ${b}O${c} mesure **${180 - x}°**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      const ask = rng.pick([
        { name: `${c}O${d}`, value: x, why: 'il est en face de l’angle connu, donc égal' },
        { name: `${b}O${c}`, value: 180 - x, why: 'il est à côté de l’angle connu, la somme vaut 180°' },
        { name: `${a}O${d}`, value: 180 - x, why: 'il est à côté de l’angle connu, la somme vaut 180°' },
      ]);
      return {
        prompt: `${crossing} Calcule la mesure de l’angle ${ask.name}.`,
        answer: num(ask.value, '°'),
        traps: traps(r(ask.value), [
          [180 - ask.value, 'Regarde si l’angle est en face de l’angle connu ou à côté.'],
          [360 - ask.value, 'Un angle entre deux segments qui se croisent ne dépasse pas 180°.'],
        ]),
        hint: 'Fais un croquis. L’angle demandé est-il en face ou à côté ?',
        steps: [
          'Dessine les deux segments qui se croisent, puis place les points.',
          `Observe l’angle ${ask.name} : ${ask.why}.`,
          `Conclus : il mesure **${ask.value}°**.`,
        ],
        targetSeconds: 40,
      };
    }
    const first = rng.int(30, 80);
    const second = rng.int(30, 80);
    const rest = 180 - first - second;
    const scene = rng.pick([
      { line: 'une route droite', things: 'Deux chemins' },
      { line: 'une rive droite', things: 'Deux pontons' },
      { line: 'une barrière droite', things: 'Deux cordes' },
      { line: 'un mur droit', things: 'Deux fils' },
      { line: 'un trait droit', things: 'Deux demi-droites' },
      { line: 'une poutre droite', things: 'Deux câbles' },
    ]);
    return {
      prompt: `Sur ${scene.line} (${a}${c}), O est entre ${a} et ${c}. ${scene.things} partent de O, du même côté. De ${a} vers ${c}, on voit [O${b}) puis [O${d}). L’angle ${a}O${b} mesure ${first}°, l’angle ${b}O${d} mesure ${second}°. Calcule ${d}O${c}.`,
      answer: num(rest, '°'),
      traps: traps(r(rest), [
        [180 - first, `Retire aussi l’angle ${b}O${d}.`],
        [first + second, 'Tu as trouvé la partie connue : enlève-la de 180°.'],
        [360 - first - second, 'Tout est du même côté de la droite : le total vaut 180°.'],
      ]),
      hint: 'Les trois angles, côte à côte, forment un angle plat.',
      steps: [
        'Remarque que les trois angles adjacents forment un angle plat.',
        `Additionne les angles connus : ${first} + ${second} = ${first + second}.`,
        `Enlève ce total de 180 : l’angle ${d}O${c} mesure **${rest}°**.`,
      ],
      targetSeconds: 50,
    };
  },
);

const mesurerAngle = N(
  'm6-mesurer-angle',
  'Mesurer et construire un angle au rapporteur',
  'Mesurer un angle',
  [
    'Pose le centre du **rapporteur** sur le sommet, et un côté sur le zéro.',
    'Lis la même échelle que ce zéro : un angle aigu mesure moins de 90°.',
  ],
  [G.outils],
  (rng, level) => {
    const [a, b] = rng.pick(POINTS);
    const angle = `l’angle ${a}O${b}`;
    let x = 90;
    while (x === 90 || x === 45 || x === 135) x = rng.int(3, 33) * 5;
    const steps = (value: number) => [
      'Place le centre du rapporteur sur le sommet O.',
      `Suis l’échelle qui part du zéro posé sur [O${a}).`,
      `Lis la graduation sur [O${b}) : l’angle mesure **${value}°**.`,
    ];
    if (level === 1) {
      return {
        prompt: `Rapporteur centré en O : [O${a}) est sur 0, [O${b}) passe par ${x} sur la même échelle. Choisis la mesure de ${angle}.`,
        ...choice(rng, `${x}°`, [
          { label: `${180 - x}°`, why: 'C’est l’autre échelle : suis celle qui part de ton zéro.' },
          { label: `${x + 5}°`, why: 'Lis exactement la graduation indiquée.' },
        ]),
        hint: 'Lis la graduation sur la même échelle que le zéro.',
        steps: steps(x),
        targetSeconds: 20,
      };
    }
    const kind = x < 90 ? 'aigu' : 'obtus';
    const twin = `[O${b}) passe sous un trait marqué ${Math.min(x, 180 - x)} et ${Math.max(x, 180 - x)}`;
    if (level === 2) {
      return {
        prompt: `Un côté de ${angle} est sur 0, ${twin}. L’angle est ${kind}. Choisis sa mesure.`,
        ...choice(rng, `${x}°`, [
          { label: `${180 - x}°`, why: `Cette mesure ne donne pas un angle ${kind}.` },
          { label: `${Math.abs(90 - x)}°`, why: 'La mesure se lit sur le rapporteur, sans calcul avec 90.' },
          { label: `${360 - x}°`, why: 'Un rapporteur de ce type va seulement jusqu’à 180°.' },
        ]),
        hint: 'Aigu : moins de 90°. Obtus : plus de 90°.',
        steps: [
          'Regarde les deux nombres écrits sous le trait.',
          `Compare à 90 : l’angle est ${kind}.`,
          `Choisis le nombre qui convient : **${x}°**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const outer = rng.int(0, 1) === 1;
      return {
        prompt: `[O${a}) est sur le 0 de l’échelle ${outer ? 'extérieure' : 'intérieure'}. Sur [O${b}), on lit ${outer ? x : 180 - x} à l’extérieur et ${outer ? 180 - x : x} à l’intérieur. Écris la mesure de ${angle}.`,
        answer: num(x, '°'),
        traps: traps(r(x), [
          [180 - x, 'C’est l’autre échelle : garde celle de ton zéro.'],
          [Math.abs(180 - 2 * x), 'Ne soustrais pas les deux lectures : une seule est juste.'],
        ]),
        hint: 'Garde l’échelle sur laquelle se trouve le zéro.',
        steps: steps(x),
        targetSeconds: 30,
      };
    }
    const from = rng.int(2, 12) * 5;
    const open = rng.int(4, Math.floor((175 - from) / 5)) * 5;
    const to = from + open;
    if (level === 4) {
      return {
        prompt: `Aucun côté n’est sur 0. Sur la même échelle, [O${a}) passe par ${from} et [O${b}) par ${to}. Écris la mesure de ${angle}.`,
        answer: num(open, '°'),
        traps: traps(r(open), [
          [to, 'Le premier côté ne part pas de 0 : retire sa graduation.'],
          [to + from, 'La mesure est l’écart entre les deux graduations : soustrais.'],
          [180 - to, 'Calcule l’écart entre les deux côtés, sur la même échelle.'],
        ]),
        hint: 'La mesure est l’écart entre les deux graduations.',
        steps: [
          `Relève les deux graduations : ${from} et ${to}.`,
          `Calcule l’écart : ${to} − ${from} = ${open}.`,
          `Conclus : l’angle mesure **${open}°**.`,
        ],
        targetSeconds: 35,
      };
    }
    return {
      prompt: `${rng.pick(NAMES)} construit ${angle} de ${open}°. Sur une échelle, [O${a}) passe par ${from}. Écris la graduation, plus grande que ${from}, où marquer [O${b}).`,
      answer: num(to),
      traps: traps(r(to), [
        [open, `Le premier côté est à ${from}, pas à 0 : ajoute ${from}.`],
        [open - from, 'On cherche une graduation plus grande : ajoute.'],
        [180 - to, 'Reste sur la même échelle que le premier côté.'],
      ]),
      hint: 'Pars de la graduation du premier côté et avance de la mesure voulue.',
      steps: [
        `Pars de la graduation ${from} du côté [O${a}).`,
        `Avance de ${open} : ${from} + ${open} = ${to}.`,
        `Marque le point à la graduation **${to}**, puis trace [O${b}).`,
      ],
      targetSeconds: 40,
    };
  },
);

// ——— Triangles : construction ———

const TRIANGLE_NAMES = ['ABC', 'DEF', 'GHI', 'JKL', 'MNP', 'RST', 'UVW', 'XYZ'] as const;

const construireTriangle = N(
  'm6-construire-triangle',
  'Construire un triangle avec trois longueurs',
  'Construire des triangles',
  [
    'Trace le plus grand côté, puis deux arcs au **compas** avec les deux autres longueurs.',
    'Les arcs se croisent seulement si les deux petites longueurs dépassent ensemble la grande.',
  ],
  [G.outils],
  (rng, level) => {
    // Trois longueurs : constructibles ou non, jamais alignées (somme égale) pour éviter le cas plat.
    const sides = (ok: boolean): [number, number, number] => {
      const s = rng.int(2, 7);
      const m = rng.int(s, 9);
      const l = ok ? rng.int(m, s + m - 1) : s + m + rng.int(1, 4);
      return [s, m, l];
    };
    const text = (t: readonly number[]) =>
      rng
        .shuffle([...t])
        .map((v) => `${v} cm`)
        .join(', ');
    const why = ([s, m, l]: readonly number[]) =>
      `${s} + ${m} = ${(s ?? 0) + (m ?? 0)}, ${(s ?? 0) + (m ?? 0) > (l ?? 0) ? 'plus' : 'moins'} que ${l}`;
    const hint = 'Compare la somme des deux petits côtés avec le grand côté.';
    const name = rng.pick(TRIANGLE_NAMES);
    if (level === 1 || level === 3) {
      if (level === 1) {
        const [s, m, l] = sides(true);
        const bad1 = sides(false);
        let bad2 = sides(false);
        while (bad2.join() === bad1.join()) bad2 = sides(false);
        const good = `${s} cm, ${m} cm, ${l} cm`;
        return {
          prompt: `Choisis les trois longueurs qui permettent de tracer le triangle ${name}.`,
          ...choice(
            rng,
            good,
            [bad1, bad2].map((t) => ({
              label: `${t[0]} cm, ${t[1]} cm, ${t[2]} cm`,
              why: `${why(t)} : les arcs ne se croisent pas.`,
            })),
          ),
          hint,
          steps: [
            'Repère le plus grand côté dans chaque proposition.',
            'Additionne les deux autres, puis compare avec ce grand côté.',
            `Choisis **${good}**, car ${why([s, m, l])}.`,
          ],
          targetSeconds: 30,
        };
      }
      // Niveau 3 : longueur maximale entière du troisième côté.
      const a = rng.int(3, 12);
      const b = rng.int(3, 12);
      const max = a + b - 1;
      return {
        prompt: `Dans le triangle ${name}, deux côtés mesurent ${a} cm et ${b} cm. Écris la plus grande mesure entière, en cm, du troisième côté.`,
        answer: num(max, 'cm'),
        traps: traps(r(max), [
          [a + b, `Avec ${a + b} cm, les points sont alignés : ce n’est plus un triangle.`],
          [Math.max(a, b), 'Le troisième côté peut être plus long que les deux autres.'],
          [a + b + 1, 'Ce côté est trop long : les arcs ne se croisent plus.'],
        ]),
        hint: 'Le troisième côté doit rester plus petit que la somme des deux autres.',
        steps: [
          `Additionne les deux côtés connus : ${a} + ${b} = ${a + b}.`,
          'Garde une mesure plus petite que cette somme.',
          `Prends le plus grand entier possible : **${max} cm**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 2) {
      const bad = sides(false);
      const goods: [number, number, number][] = [];
      while (goods.length < 3) {
        const t = sides(true);
        if (!goods.some((g) => g.join() === t.join())) goods.push(t);
      }
      const label = (t: readonly number[]) => `${t[0]} cm, ${t[1]} cm, ${t[2]} cm`;
      return {
        prompt: `Choisis les trois longueurs avec lesquelles on **ne peut pas** tracer un triangle.`,
        ...choice(
          rng,
          label(bad),
          goods.map((t) => ({ label: label(t), why: `${why(t)} : le triangle existe.` })),
        ),
        hint,
        steps: [
          'Repère le plus grand côté de chaque proposition.',
          'Compare-le à la somme des deux autres.',
          `Choisis **${label(bad)}**, car ${why(bad)}.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      const a = rng.int(6, 14);
      const b = rng.int(2, a - 2);
      const min = a - b + 1;
      return {
        prompt: `Dans le triangle ${name}, deux côtés mesurent ${text([a, b]).replace(', ', ' et ')}. Écris la plus petite mesure entière, en cm, du troisième côté.`,
        answer: num(min, 'cm'),
        traps: traps(r(min), [
          [a - b, `Avec ${a - b} cm, tout est aligné : le triangle est plat.`],
          [1, 'Un côté trop court ne rejoint pas les deux autres.'],
          [a + b - 1, 'C’est la plus grande mesure possible, pas la plus petite.'],
        ]),
        hint: 'Le petit côté et le troisième, ensemble, doivent dépasser le grand.',
        steps: [
          `Repère le plus grand côté connu : ${a} cm.`,
          `Calcule l’écart : ${a} − ${b} = ${a - b}. Il faut dépasser cet écart.`,
          `Prends l’entier suivant : **${min} cm**.`,
        ],
        targetSeconds: 50,
      };
    }
    const a = rng.int(4, 12);
    const b = rng.int(3, 12);
    const third = a + b - 1;
    const perimeter = a + b + third;
    const scene = rng.pick([
      'un enclos',
      'un fanion',
      'un cadre en bois',
      'un massif de fleurs',
      'un panneau',
      'un bac à sable',
    ]);
    return {
      prompt: `${rng.pick(NAMES)} fabrique ${scene} en triangle. Deux côtés mesurent ${a} dm et ${b} dm, le troisième a une longueur entière en dm. Calcule le plus grand périmètre possible.`,
      answer: num(perimeter, 'dm'),
      traps: traps(r(perimeter), [
        [2 * (a + b), `Un troisième côté de ${a + b} dm aplatit le triangle.`],
        [third, 'C’est le troisième côté : ajoute les deux autres pour le périmètre.'],
        [a + b, 'Il manque le troisième côté.'],
      ]),
      hint: 'Cherche d’abord le plus long troisième côté possible.',
      steps: [
        `Trouve le troisième côté : plus petit que ${a} + ${b} = ${a + b}.`,
        `Prends le plus grand entier possible : ${third} dm.`,
        `Additionne les côtés : ${a} + ${b} + ${third} = **${perimeter} dm**.`,
      ],
      targetSeconds: 60,
    };
  },
);

// ——— Cercles : cercle circonscrit ———

const cercleCirconscrit = N(
  'm6-cercle-circonscrit',
  'Cercle circonscrit à un triangle',
  'Connaître et construire le cercle circonscrit à un triangle',
  [
    'Les trois **médiatrices** d’un triangle passent par un même point : elles sont **concourantes**.',
    'Ce point est le centre du **cercle circonscrit**, qui passe par les trois sommets.',
  ],
  [G.raisonner],
  (rng, level) => {
    const name = rng.pick(TRIANGLE_NAMES);
    const [x = 'A', y = 'B', z = 'C'] = name.split('');
    const rad = rng.int(3, 14);
    if (level === 1) {
      return {
        prompt: `On trace les trois médiatrices du triangle ${name}. Choisis ce qu’on observe.`,
        ...choice(rng, 'Elles passent par un même point', [
          { label: 'Elles sont parallèles', why: 'Trois côtés non parallèles donnent des médiatrices qui se coupent.' },
          {
            label: 'Chacune passe par deux sommets',
            why: 'Une médiatrice coupe un côté en son milieu, elle ne le suit pas.',
          },
        ]),
        hint: 'Les médiatrices d’un triangle ont une rencontre commune.',
        steps: [
          'Trace la médiatrice de chacun des trois côtés.',
          'Observe : les trois droites se rencontrent au même endroit.',
          'Conclus : **elles passent par un même point**, elles sont concourantes.',
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const good = 'Au point commun des médiatrices';
      return {
        prompt: `Le triangle ${name} a trois côtés de longueurs différentes et aucun angle droit. Choisis où planter le compas pour tracer son cercle circonscrit.`,
        ...choice(rng, good, [
          { label: `Au sommet ${x}`, why: 'Le cercle doit passer par les trois sommets, centre à égale distance.' },
          { label: `Au milieu du côté [${y}${z}]`, why: `Ce milieu n’est pas à égale distance de ${x} ici.` },
          {
            label: 'Au point commun des bissectrices',
            why: 'Il faut être à égale distance des sommets : médiatrices.',
          },
        ]),
        hint: 'Le centre doit être à la même distance des trois sommets.',
        steps: [
          'Cherche un point à égale distance des trois sommets.',
          'Utilise les médiatrices : leurs points sont à égale distance de deux sommets.',
          `Place la pointe du compas **${good.toLowerCase()}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      return {
        prompt: `O est le point commun des médiatrices du triangle ${name}. O${x} = ${rad} cm. Calcule O${y}.`,
        answer: num(rad, 'cm'),
        traps: traps(r(rad), [
          [2 * rad, 'C’est le diamètre du cercle, pas la distance au centre.'],
          [3 * rad, 'On n’additionne pas les trois distances.'],
        ]),
        hint: `${x}, ${y} et ${z} sont sur un même cercle de centre O.`,
        steps: [
          'Remarque que O est le centre du cercle circonscrit.',
          `Trace ce cercle : il passe par ${x}, ${y} et ${z}.`,
          `Compare les rayons, tous égaux : O${y} = **${rad} cm**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      const askRadius = rng.int(0, 1) === 1;
      const value = askRadius ? rad : 2 * rad;
      return {
        prompt: askRadius
          ? `Le cercle circonscrit à ${name} a un diamètre de ${2 * rad} cm, et son centre est O. Calcule O${z}.`
          : `O est le point commun des médiatrices de ${name} et O${x} = ${rad} cm. Calcule le diamètre du cercle circonscrit.`,
        answer: num(value, 'cm'),
        traps: traps(r(value), [
          [
            askRadius ? 2 * rad : rad,
            askRadius
              ? 'Tu as gardé le diamètre : le rayon est la moitié.'
              : 'C’est le rayon : le diamètre est le double.',
          ],
          [askRadius ? 4 * rad : 3 * rad, 'Regarde si la question porte sur le rayon ou sur le diamètre.'],
        ]),
        hint: 'Le centre est à un rayon de chaque sommet.',
        steps: [
          `Repère le rayon : c’est la distance de O à un sommet.`,
          'Rappelle-toi : le diamètre vaut deux rayons.',
          `Calcule : la réponse est **${value} cm**.`,
        ],
        targetSeconds: 35,
      };
    }
    const scene = rng.pick([
      { places: 'trois maisons', first: 'de la première maison', thing: 'Un puits' },
      { places: 'trois tentes', first: 'de la première tente', thing: 'Un point d’eau' },
      { places: 'trois bancs', first: 'd’un des bancs', thing: 'Une lampe' },
      { places: 'trois cabanes', first: 'de la première cabane', thing: 'Une borne wifi' },
      { places: 'trois arbres', first: 'd’un des arbres', thing: 'Un arroseur' },
      { places: 'trois fermes', first: 'de la première ferme', thing: 'Un réservoir' },
    ]);
    const m = rng.int(4, 40);
    return {
      prompt: `${scene.thing} est à égale distance de ${scene.places}, à ${m} m ${scene.first}. On relie ce point aux ${scene.places} en ligne droite. Calcule la longueur totale des liaisons.`,
      answer: num(3 * m, 'm'),
      traps: traps(r(3 * m), [
        [m, 'Il y a trois liaisons, une vers chaque lieu.'],
        [2 * m, 'Compte les trois lieux.'],
        [6 * m, 'Chaque liaison va du centre à un lieu : un rayon, pas un diamètre.'],
      ]),
      hint: 'Les trois lieux sont sur un même cercle.',
      steps: [
        'Remarque que ce point est le centre du cercle qui passe par les trois lieux.',
        `Prends trois rayons égaux de ${m} m.`,
        `Calcule : 3 × ${m} = **${3 * m} m**.`,
      ],
      targetSeconds: 45,
    };
  },
);

// ——— Espace : assemblages de cubes ———

const columnName = ['à gauche', 'au milieu', 'à droite'];

const vuesCubes = N(
  'm6-vues-cubes',
  'Lire un assemblage de cubes',
  'Voir dans l’espace des assemblages de cubes',
  [
    'Le plan d’un assemblage note, case par case, le nombre de cubes empilés.',
    'La ligne du bas est devant toi. De face, tu vois la plus haute pile de chaque colonne.',
  ],
  [G.espace],
  (rng, level) => {
    const cols = level === 1 ? 3 : level === 2 ? 2 : 3;
    const rowsCount = level === 1 ? 1 : level <= 3 ? 2 : rng.int(2, 3);
    const grid = Array.from({ length: rowsCount }, () =>
      Array.from({ length: cols }, () => rng.int(1, level === 1 ? 3 : 4)),
    );
    const total = grid.flat().reduce((s, v) => s + v, 0);
    const front = Array.from({ length: cols }, (_, c) => Math.max(...grid.map((row) => row[c] ?? 0)));
    const seen = front.reduce((s, v) => s + v, 0);
    const cells = rowsCount * cols;
    const figure = { kind: 'table' as const, rows: grid.map((row) => row.map(String)), header: false };
    const sum = `${grid.flat().join(' + ')} = ${total}`;
    const intro = 'Voici le plan d’un assemblage vu de dessus. Chaque nombre compte les cubes d’une pile.';
    if (level <= 3) {
      const steps = [
        'Lis chaque case : elle donne la hauteur d’une pile.',
        `Additionne toutes les cases : ${sum}.`,
        `Conclus : l’assemblage contient **${total} cubes**.`,
      ];
      const cand = [
        [cells, 'Tu as compté les cases : chaque case contient plusieurs cubes.'],
        [Math.max(...grid.flat()) * cells, 'Les piles n’ont pas toutes la même hauteur.'],
        [total - (grid[0]?.[0] ?? 1), 'Tu as oublié une pile.'],
        [total + 1, 'Recompte case par case.'],
      ] as const;
      const hint = 'Chaque nombre est une pile. Il faut compter toutes les piles.';
      if (level <= 2) {
        return {
          prompt:
            level === 1
              ? `${intro} Choisis le nombre total de cubes.`
              : `${intro} Il a deux rangées de piles. Choisis le nombre total de cubes.`,
          figure,
          ...choice(rng, String(total), wrongs(total, cand, level === 1 ? 2 : 3)),
          hint,
          steps,
          targetSeconds: 30,
        };
      }
      return {
        prompt: `${intro} Écris le nombre total de cubes.`,
        figure,
        answer: num(total),
        traps: traps(r(total), cand),
        hint,
        steps,
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      return {
        prompt: `${intro} La ligne du bas est devant toi. Écris le nombre de petits carrés visibles de face.`,
        figure,
        answer: num(seen),
        traps: traps(r(seen), [
          [total, 'Les cubes cachés derrière une pile plus haute ne se voient pas.'],
          [(grid[rowsCount - 1] ?? []).reduce((s, v) => s + v, 0), 'Une pile haute à l’arrière dépasse et se voit.'],
          [cols * Math.max(...front), 'Chaque colonne a sa propre hauteur visible.'],
        ]),
        hint: 'Dans chaque colonne, cherche la pile la plus haute.',
        steps: [
          'Regarde le plan colonne par colonne.',
          `Garde la plus haute pile : ${front.map((v, i) => `${v} ${columnName[i] ?? ''}`).join(', ')}.`,
          `Additionne : ${front.join(' + ')} = **${seen}**.`,
        ],
        targetSeconds: 45,
      };
    }
    const height = Math.max(...front) + rng.int(0, 1);
    const full = cells * height;
    // Au moins un cube à ajouter.
    const target = full === total ? full + cells : full;
    const h = target / cells;
    return {
      prompt: `${intro} Complète-le pour former un pavé droit de ${h} cubes de haut. Calcule le nombre de cubes à ajouter.`,
      figure,
      answer: num(target - total),
      traps: traps(r(target - total), [
        [target, `${target} est le nombre de cubes du pavé : retire ceux déjà posés.`],
        [total, 'Ce sont les cubes déjà posés.'],
        [h - Math.min(...grid.flat()), 'Complète toutes les piles, pas seulement la plus basse.'],
      ]),
      hint: 'Compte les cubes du pavé complet, puis ceux déjà posés.',
      steps: [
        `Calcule le pavé complet : ${cells} piles × ${h} = ${target} cubes.`,
        `Additionne les cubes posés : ${sum}.`,
        `Soustrais : ${target} − ${total} = **${target - total}**.`,
      ],
      targetSeconds: 60,
    };
  },
);

// ——— Données : mener une enquête ———

const TOPICS = [
  {
    topic: 'le sport préféré',
    q: 'Quel est ton sport préféré ?',
    closed: 'Aimes-tu le foot ?',
    items: ['foot', 'judo', 'danse'],
  },
  {
    topic: 'le fruit préféré',
    q: 'Quel est ton fruit préféré ?',
    closed: 'Aimes-tu les pommes ?',
    items: ['pomme', 'kiwi', 'fraise'],
  },
  {
    topic: 'le moyen de transport utilisé',
    q: 'Comment viens-tu au collège ?',
    closed: 'Viens-tu en bus ?',
    items: ['bus', 'vélo', 'à pied'],
  },
  {
    topic: 'l’animal préféré',
    q: 'Quel est ton animal préféré ?',
    closed: 'Aimes-tu les chats ?',
    items: ['chat', 'chien', 'cheval'],
  },
  {
    topic: 'la saison préférée',
    q: 'Quelle est ta saison préférée ?',
    closed: 'Aimes-tu l’été ?',
    items: ['été', 'hiver', 'printemps'],
  },
  {
    topic: 'la matière préférée',
    q: 'Quelle est ta matière préférée ?',
    closed: 'Aimes-tu les maths ?',
    items: ['maths', 'arts', 'sport'],
  },
  {
    topic: 'le jeu préféré',
    q: 'Quel est ton jeu préféré ?',
    closed: 'Aimes-tu les échecs ?',
    items: ['échecs', 'cartes', 'dames'],
  },
] as const;

const enquete = N(
  'm6-enquete',
  'Mener une enquête et ranger les données',
  'Construire un tableau simple pour présenter des données (observations, caractères)',
  [
    'Pose la même question précise à tout le monde, puis note chaque réponse.',
    'L’**effectif** d’une réponse est le nombre de fois où elle apparaît.',
  ],
  [DONNEES.enquete],
  (rng, level) => {
    const t = rng.pick(TOPICS);
    const [i0, i1, i2] = t.items;
    if (level === 1) {
      return {
        prompt: `Dans ta classe, tu enquêtes sur ${t.topic}. Choisis la question à poser.`,
        ...choice(rng, t.q, [
          { label: t.closed, why: 'On ne répond que par oui ou non : les autres choix sont perdus.' },
          { label: 'Quel âge as-tu ?', why: 'L’âge n’est pas le sujet de l’enquête.' },
        ]),
        hint: 'Les réponses doivent donner le choix de chacun sur le sujet.',
        steps: [
          'Relis le sujet de l’enquête.',
          'Cherche la question dont les réponses parlent de ce sujet.',
          `Choisis **${t.q}**`,
        ],
        targetSeconds: 20,
      };
    }
    const counts: [number, number, number] = [rng.int(2, 6), rng.int(2, 6), rng.int(2, 6)];
    const answers = rng.shuffle(t.items.flatMap((item, i) => Array.from({ length: counts[i] ?? 0 }, () => item)));
    const list = answers.join(', ');
    const total = counts[0] + counts[1] + counts[2];
    const asked = rng.int(0, 2);
    const item = t.items[asked] ?? i0;
    const value = counts[asked] ?? 0;
    const countSteps = [
      `Repère une à une les réponses « ${item} » dans la liste.`,
      'Compte les réponses repérées, sans en oublier.',
      `Conclus : l’effectif de « ${item} » est **${value}**.`,
    ];
    const cand = [
      [value + 1, 'Tu as compté une réponse en trop.'],
      [value - 1, 'Il manque une réponse : repasse la liste.'],
      [total, 'C’est le nombre de toutes les réponses.'],
      [total - value, 'Ce sont les autres réponses.'],
    ] as const;
    if (level === 2) {
      return {
        prompt: `Réponses : ${list}. Choisis l’effectif de « ${item} ».`,
        ...choice(rng, String(value), wrongs(value, cand, 3)),
        hint: 'Compte seulement les réponses demandées.',
        steps: countSteps,
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      return {
        prompt: `Réponses : ${list}. Écris l’effectif de « ${item} ».`,
        answer: num(value),
        traps: traps(r(value), cand),
        hint: 'Barre les réponses au fur et à mesure.',
        steps: countSteps,
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      return {
        prompt: `Réponses : ${list}. Complète le tableau des effectifs.`,
        answer: {
          kind: 'cloze',
          parts: [`${i0} : `, ` ; ${i1} : `, ` ; ${i2} : `, ' ; total : ', ''],
          blanks: [...counts, total].map((v) => ({ mode: 'text' as const, accepted: [String(v)] })),
        },
        traps: [],
        hint: 'Le total doit être égal à la somme des trois effectifs.',
        steps: [
          'Compte chaque réponse l’une après l’autre.',
          `Note ${counts[0]} pour ${i0}, ${counts[1]} pour ${i1}, ${counts[2]} pour ${i2}.`,
          `Vérifie le total : ${counts.join(' + ')} = **${total}**.`,
        ],
        targetSeconds: 60,
      };
    }
    const big1 = rng.int(8, 15);
    const known = rng.int(3, 7);
    const missing = rng.int(2, big1 - 1);
    const all = big1 + known + missing;
    const diff = big1 - missing;
    return {
      prompt: `Enquête sur ${t.topic} auprès de ${all} élèves. Combien d’élèves de plus ont répondu « ${i0} » que « ${i2} » ?`,
      figure: {
        kind: 'table',
        rows: [
          ['Réponse', i0, i1, i2],
          ['Effectif', String(big1), String(known), '?'],
        ],
        header: true,
      },
      answer: num(diff),
      traps: traps(r(diff), [
        [missing, `${missing} est l’effectif de « ${i2} » : calcule ensuite l’écart.`],
        [big1 - known, `Compare avec « ${i2} », la case inconnue.`],
        [all - big1, 'Retire aussi l’autre effectif connu.'],
      ]),
      hint: 'Trouve d’abord l’effectif manquant grâce au total.',
      steps: [
        `Additionne les effectifs connus : ${big1} + ${known} = ${big1 + known}.`,
        `Enlève du total : ${all} − ${big1 + known} = ${missing}.`,
        `Calcule l’écart : ${big1} − ${missing} = **${diff}**.`,
      ],
      targetSeconds: 60,
    };
  },
);

/** Notions ajoutées, par chapitre. */
export const COMPLEMENTS = {
  numeration: [nombreDecimal, arrondiNonDecimal],
  fractions: [fractionDroite],
  pourcentages: [proportionPourcentage],
  angles: [anglesPaires, mesurerAngle, construireTriangle],
  cercles: [cercleCirconscrit],
  espace: [vuesCubes],
  donnees: [enquete],
};
