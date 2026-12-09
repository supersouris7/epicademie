import { choice, num, traps } from '../../build.ts';
import { gcd, r } from '../../rational.ts';
import { bossOf, MINUS, par, sgn } from '../kit.ts';
import { S, C } from './commun.ts';
import { SENS, coef, lin, notion, plus } from './n02.ts';

// ——— Calcul littéral et algébrique ———

/** Entier relatif pour un facteur devant une parenthèse : 3 ou −3. */
const fac = (k: number) => (k < 0 ? `${MINUS}${-k}` : String(k));

/** Scènes du niveau 5 de « Développer » : k personnes paient chacune x € et b €. */
const GROUPES = [
  (k: number, b: number) => `${k} amis paient chacun un billet de cinéma à x € et un goûter à ${b} €.`,
  (k: number, b: number) => `${k} élèves achètent chacun un cahier à x € et un stylo à ${b} €.`,
  (k: number, b: number) => `${k} cyclistes louent chacun un vélo à x € et un casque à ${b} €.`,
];

const developper = notion(
  'm4-developper',
  'Développer avec la distributivité',
  'Connaitre et utiliser la distributivité simple pour développer et factoriser une expression algébrique',
  [
    '**Développer**, c’est transformer un produit en somme grâce à la **distributivité**.',
    'k(a + b) = ka + kb : on multiplie k par chaque terme de la parenthèse.',
    '3(x + 4) = 3x + 12 et −2(x − 5) = −2x + 10.',
  ],
  [SENS.demontrer, SENS.generaliser],
  (rng, level) => {
    const steps = (k: number, b: number, good: string): string[] => [
      `Repère le facteur ${fac(k)} devant la parenthèse.`,
      `Multiplie-le par chaque terme : ${fac(k)} × x = ${coef(k)}, puis ${fac(k)} × ${b < 0 ? `(${MINUS}${-b})` : b} = ${sgn(k * b)}.`,
      `Conclus : le résultat est **${good}**.`,
    ];
    if (level === 1) {
      const k = rng.int(2, 5);
      const b = rng.int(2, 9);
      const good = `${k}x + ${k * b}`;
      return {
        prompt: `Choisis le développement de ${k}(x + ${b}).`,
        ...choice(rng, good, [
          { label: `${k}x + ${b}`, why: `Il faut multiplier **aussi** ${b} par ${k}.` },
          { label: `x + ${k * b}`, why: `Il faut multiplier x par ${k} aussi.` },
        ]),
        hint: `Multiplie ${k} par x, puis ${k} par ${b}.`,
        steps: steps(k, b, good),
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const k = rng.int(2, 9);
      const b = rng.int(2, 9);
      const minus = rng.next() < 0.5;
      const expr = `${k}(x ${minus ? MINUS : '+'} ${b})`;
      const good = `${k}x ${minus ? MINUS : '+'} ${k * b}`;
      return {
        prompt: `Choisis le développement de ${expr}.`,
        ...choice(rng, good, [
          { label: `${k}x ${minus ? MINUS : '+'} ${b}`, why: `Il faut multiplier **aussi** ${b} par ${k}.` },
          { label: `${k}x ${minus ? '+' : MINUS} ${k * b}`, why: 'Le signe de la parenthèse ne change pas.' },
          { label: `x ${minus ? MINUS : '+'} ${k * b}`, why: `Il faut multiplier x par ${k} aussi.` },
        ]),
        hint: `Multiplie ${k} par chaque terme de la parenthèse, signe compris.`,
        steps: steps(k, minus ? -b : b, good),
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const k = rng.int(2, 9);
      const b = rng.int(2, 9);
      return {
        prompt: `Développe ${k}(x + ${b}). Quel est le nombre sans x dans le résultat ?`,
        answer: num(k * b),
        traps: traps(r(k * b), [
          [b, `Il faut multiplier **aussi** ${b} par ${k}.`],
          [k + b, `On multiplie ${b} par ${k}, on ne les additionne pas.`],
        ]),
        hint: `Multiplie ${k} par chaque terme de la parenthèse.`,
        steps: steps(k, b, `${k}x + ${k * b}`)
          .slice(0, 2)
          .concat([`Conclus : le nombre sans x est **${k * b}**.`]),
        targetSeconds: 20,
      };
    }
    if (level === 4) {
      let k = rng.int(2, 9) * rng.pick([-1, 1]);
      const b = rng.int(2, 9) * rng.pick([-1, 1]);
      if (k > 0 && b > 0) k = -k;
      return {
        prompt: `Développe ${fac(k)}(x ${plus(b)}). Quel est le nombre sans x dans le résultat ?`,
        answer: num(k * b),
        traps: traps(r(k * b), [
          [-k * b, 'Attention à la règle des signes : deux signes pareils donnent un produit positif.'],
          [b, `Il faut multiplier **aussi** ${sgn(b)} par ${sgn(k)}.`],
        ]),
        hint: `Multiplie ${sgn(k)} par ${sgn(b)} en appliquant la règle des signes.`,
        steps: steps(k, b, `${coef(k)} ${plus(k * b)}`)
          .slice(0, 2)
          .concat([`Conclus : le nombre sans x est **${sgn(k * b)}**.`]),
        targetSeconds: 30,
      };
    }
    const k = rng.int(2, 6);
    const b = rng.int(2, 9);
    if (rng.next() < 0.5) {
      const good = `${k}x + ${k * b}`;
      return {
        prompt: `${rng.pick(GROUPES)(k, b)} Choisis l’expression développée de leur dépense totale.`,
        ...choice(rng, good, [
          { label: `${k}x + ${b}`, why: `Chacun paie ${b} € : les ${k} paient ${k} × ${b} €.` },
          { label: `x + ${k * b}`, why: `Chacun paie aussi x € : ça fait ${k}x.` },
          { label: `${k + b}x`, why: 'Les x et les nombres seuls ne s’additionnent pas.' },
        ]),
        hint: 'Écris la dépense d’une personne, puis multiplie-la par leur nombre.',
        steps: [
          `Écris la dépense d’une personne : x + ${b}.`,
          `Multiplie par ${k} : ${k}(x + ${b}).`,
          `Développe : ${k}x + ${k * b}. Conclus : **${good}**.`,
        ],
        targetSeconds: 45,
      };
    }
    const good = `${k}x + ${k * b}`;
    return {
      prompt: `Un rectangle a pour largeur ${k} cm et pour longueur (x + ${b}) cm. Choisis l’expression développée de son aire.`,
      ...choice(rng, good, [
        { label: `${k}x + ${b}`, why: `La largeur ${k} multiplie toute la longueur, donc aussi ${b}.` },
        { label: `x + ${k * b}`, why: `La largeur ${k} multiplie aussi x.` },
        { label: `2x + ${2 * (k + b)}`, why: 'Ça, c’est le périmètre. L’aire est largeur × longueur.' },
      ]),
      hint: 'L’aire d’un rectangle est sa largeur multipliée par sa longueur.',
      steps: [
        `Écris l’aire : largeur × longueur = ${k}(x + ${b}).`,
        `Multiplie ${k} par chaque terme : ${k} × x = ${k}x, puis ${k} × ${b} = ${k * b}.`,
        `Conclus : l’aire vaut **${good}** cm^2.`,
      ],
      targetSeconds: 45,
    };
  },
);

/** Largeur d’un rectangle d’aire donnée (niveau 5 de « Factoriser »). */
const RECTANGLES = ['Un panneau', 'Une terrasse', 'Un tapis', 'Un jardin'] as const;

const factoriser = notion(
  'm4-factoriser',
  'Factoriser',
  'Connaitre et utiliser la distributivité simple pour développer et factoriser une expression algébrique',
  [
    '**Factoriser**, c’est transformer une somme en produit : on cherche un **facteur commun**.',
    '6x + 15 : le nombre 3 divise 6 et 15, donc 6x + 15 = 3(2x + 5).',
    'Vérifie en développant : 3(2x + 5) = 6x + 15.',
  ],
  [SENS.demontrer, SENS.generaliser],
  (rng, level) => {
    const k = rng.int(2, 9);
    const a = level === 1 ? 1 : rng.int(2, 6);
    let b = rng.int(1, 9);
    while (gcd(a, b) !== 1) b++;
    const sum = (minus = false) => `${coef(k * a)} ${minus ? MINUS : '+'} ${k * b}`;
    const steps = (good: string, minus = false): string[] => [
      `Cherche le nombre qui divise ${k * a} et ${k * b} : c’est ${k}.`,
      `Écris chaque terme avec ce facteur : ${k * a}x = ${k} × ${a === 1 ? '' : a}x et ${k * b} = ${k} × ${b}.`,
      `Conclus : ${sum(minus)} = **${good}**.`,
    ];
    if (level === 1) {
      const good = `${k}(x + ${b})`;
      return {
        prompt: `Choisis la factorisation de ${sum()}.`,
        ...choice(rng, good, [
          { label: `${k}(x + ${k * b})`, why: `Il faut diviser **les deux** termes par ${k}.` },
          { label: `x(${k} + ${b})`, why: `Le second terme ne contient pas x : x(${k} + ${b}) = ${k}x + ${b}x.` },
        ]),
        hint: `Quel nombre divise à la fois ${k} et ${k * b} ?`,
        steps: steps(good),
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      const good = `${k}(${coef(a)} + ${b})`;
      return {
        prompt: `Choisis la factorisation correcte de ${sum()}.`,
        ...choice(rng, good, [
          { label: `${k}(${coef(a)} + ${k * b})`, why: `Il faut diviser **les deux** termes par ${k}.` },
          { label: `${k * a}(x + ${k * b})`, why: `${k * a} ne divise pas ${k * b} : cherche le facteur commun.` },
          { label: `${k}x(${a} + ${b})`, why: 'Le second terme ne contient pas x.' },
        ]),
        hint: `Quel nombre divise à la fois ${k * a} et ${k * b} ?`,
        steps: steps(good),
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const minus = rng.next() < 0.5;
      return {
        prompt: `Complète : ${sum(minus)} = ${k}(${coef(a)} ${minus ? MINUS : '+'} …). Quel nombre manque ?`,
        answer: num(b),
        traps: traps(r(b), [
          [k * b, `Il faut diviser aussi ${k * b} par ${k}.`],
          [k, `${k} est le facteur commun, pas le nombre qui manque.`],
        ]),
        hint: `Divise ${k * b} par ${k}.`,
        steps: [
          `Repère le facteur commun devant la parenthèse : ${k}.`,
          `Divise le second terme par ${k} : ${k * b} ÷ ${k}.`,
          `Conclus : le nombre qui manque est **${b}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      const kk = rng.pick([4, 6, 8, 9, 10, 12]);
      const aa = rng.int(2, 5);
      let bb = rng.int(1, 7);
      while (gcd(aa, bb) !== 1) bb++;
      const smaller = [...Array(kk - 2).keys()]
        .map((i) => i + 2)
        .filter((d) => kk % d === 0 && d < kk)
        .map((d) => [d, `${d} divise bien les deux termes, mais ${kk} est un facteur commun plus grand.`] as const);
      return {
        prompt: `On factorise ${coef(kk * aa)} + ${kk * bb} avec le plus grand nombre possible devant la parenthèse. Quel est ce nombre ?`,
        answer: num(kk),
        traps: traps(r(kk), smaller),
        hint: `Cherche le plus grand nombre qui divise ${kk * aa} et ${kk * bb}.`,
        steps: [
          `Cherche les nombres qui divisent ${kk * aa} et ${kk * bb}.`,
          'Garde le plus grand : il met le maximum devant la parenthèse.',
          `Conclus : ${coef(kk * aa)} + ${kk * bb} = ${kk}(${coef(aa)} + ${bb}), le nombre est **${kk}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const good = `${coef(a)} + ${b}`;
    return {
      prompt: `${rng.pick(RECTANGLES)} rectangulaire a une aire de (${sum()}) m^2 et une largeur de ${k} m. Choisis l’expression de sa longueur.`,
      ...choice(rng, good, [
        { label: `${coef(a)} + ${k * b}`, why: `Il faut diviser **les deux** termes de l’aire par la largeur ${k}.` },
        { label: `${coef(k * a)} + ${b}`, why: `Il faut aussi diviser ${k * a}x par ${k}.` },
        {
          label: `${k}(${coef(a)} + ${b})`,
          why: 'Ça, c’est l’aire elle-même : la longueur est ce qui multiplie la largeur.',
        },
      ]),
      hint: 'L’aire est la largeur multipliée par la longueur : factorise l’aire.',
      steps: [
        `Écris l’aire sous forme d’un produit : largeur × longueur.`,
        `Écris la factorisation : ${sum()} = ${k}(${coef(a)} + ${b}).`,
        `Conclus : la longueur est le second facteur, **${good}** m.`,
      ],
      targetSeconds: 50,
    };
  },
);

const reduire = notion(
  'm4-reduire',
  'Réduire une expression',
  'Connaitre et utiliser : 1 × x = x ; x + x = 2x ; x × x = x² ; 3x + 2x = 5x ; 3x × 2x = 6x² (automatisme)',
  [
    '**Réduire** une expression, c’est l’écrire avec le moins de termes possible.',
    'On regroupe les termes en x entre eux, et les nombres entre eux : 3x + 5 + 2x − 1 = 5x + 4.',
    'Attention : 3x + 2x = 5x, mais 3x × 2x = 6x^2.',
  ],
  [SENS.formules, SENS.validation],
  (rng, level) => {
    if (level === 1) {
      const a = rng.int(2, 9);
      let b = rng.int(2, 9);
      if (a === 2 && b === 2) b = 3;
      return {
        prompt: `Choisis la forme réduite de ${a}x + ${b}x.`,
        ...choice(rng, `${a + b}x`, [
          { label: `${a * b}x`, why: `${a}x + ${b}x : on additionne ${a} et ${b}, on ne les multiplie pas.` },
          { label: `${a + b}x^2`, why: 'Additionner des x ne change pas l’exposant de x.' },
        ]),
        hint: `${a}x + ${b}x, c’est ${a} fois x plus ${b} fois x.`,
        steps: [
          `Repère les deux termes en x : ${a}x et ${b}x.`,
          `Additionne les nombres devant x : ${a} + ${b} = ${a + b}.`,
          `Conclus : ${a}x + ${b}x = **${a + b}x**.`,
        ],
        targetSeconds: 15,
      };
    }
    if (level === 2) {
      const a = rng.int(2, 6);
      const b = rng.int(2, 6) + (a === 2 ? 1 : 0);
      const good = `${a}x + ${b}x = ${a + b}x`;
      return {
        prompt: 'Choisis l’égalité vraie.',
        ...choice(rng, good, [
          { label: `${a}x × ${b}x = ${a * b}x`, why: 'x × x = x^2 : le résultat est en x^2.' },
          {
            label: `${a}x + ${b} = ${a + b}x`,
            why: `Essaie x = 3 : ${a}x + ${b} vaut ${3 * a + b}, mais ${a + b}x vaut ${3 * (a + b)}.`,
          },
          { label: 'x × x = 2x', why: 'x × x = x^2, tandis que x + x = 2x.' },
        ]),
        hint: 'Teste chaque égalité avec x = 3.',
        steps: [
          'Remplace x par 3 dans chaque égalité.',
          `Compare les deux côtés : ${a} × 3 + ${b} × 3 = ${3 * a + 3 * b} et ${a + b} × 3 = ${3 * (a + b)}.`,
          `Conclus : seule l’égalité **${good}** reste vraie.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      if (rng.next() < 0.5) {
        const a = rng.int(2, 6);
        const b = rng.int(2, 6);
        const c = rng.int(1, a + b - 1);
        return {
          prompt: `Réduis ${a}x + ${b}x ${MINUS} ${c}x. Quel nombre multiplie x dans le résultat ?`,
          answer: num(a + b - c),
          traps: traps(r(a + b - c), [
            [a + b + c, `Le dernier terme se soustrait : ${MINUS} ${c}x.`],
            [a * b - c, 'Les termes en x s’additionnent, ils ne se multiplient pas.'],
          ]),
          hint: 'Regroupe les nombres devant x, en gardant leurs signes.',
          steps: [
            `Repère les trois termes en x : ${a}x, ${b}x et ${MINUS} ${c}x.`,
            `Calcule les nombres devant x : ${a} + ${b} ${MINUS} ${c}.`,
            `Conclus : le résultat est ${coef(a + b - c)}, le nombre est **${a + b - c}**.`,
          ],
          targetSeconds: 25,
        };
      }
      const a = rng.int(2, 6);
      const c = rng.int(1, 6);
      const b = rng.int(5, 12);
      const d = rng.int(1, b - 1);
      return {
        prompt: `Réduis ${a}x + ${b} + ${c}x ${MINUS} ${d}. Quel est le nombre sans x dans le résultat ?`,
        answer: num(b - d),
        traps: traps(r(b - d), [
          [b + d, `Le dernier terme se soustrait : ${MINUS} ${d}.`],
          [a + c + b - d, 'On n’ajoute pas les termes en x aux nombres seuls.'],
        ]),
        hint: 'Regroupe les nombres seuls entre eux, en gardant leurs signes.',
        steps: [
          `Repère les nombres seuls : ${b} et ${MINUS} ${d}.`,
          `Calcule : ${b} ${MINUS} ${d}.`,
          `Conclus : le résultat est ${a + c}x + ${b - d}, le nombre est **${b - d}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      const a = rng.int(2, 6) * rng.pick([-1, 1]);
      const b = rng.int(2, 6) * rng.pick([-1, 1]);
      const second = b < 0 ? `(${coef(b)})` : coef(b);
      return {
        prompt: `Réduis ${coef(a)} × ${second}. Quel est le coefficient de x^2 dans le résultat ?`,
        answer: num(a * b),
        traps: traps(r(a * b), [
          [a + b, 'On multiplie ici : on multiplie les nombres entre eux, et x × x = x^2.'],
          [-a * b, 'Attention à la règle des signes.'],
        ]),
        hint: 'Multiplie les nombres entre eux, puis x par x.',
        steps: [
          `Repère les nombres devant x : ${sgn(a)} et ${sgn(b)}.`,
          `Multiplie-les, signe compris : ${sgn(a)} × ${sgn(b)} = ${sgn(a * b)}.`,
          `Conclus : x × x = x^2, le coefficient est **${sgn(a * b)}**.`,
        ],
        targetSeconds: 25,
      };
    }
    const a1 = rng.int(1, 4);
    const a2 = rng.int(1, 4);
    const a3 = rng.int(1, 4);
    const b1 = rng.int(2, 7);
    const b2 = -rng.int(1, 3);
    const b3 = rng.int(2, 7);
    const A = a1 + a2 + a3;
    const B = b1 + b2 + b3;
    const good = `${coef(A)} + ${B}`;
    return {
      prompt: `Un triangle a pour côtés (${lin(a1, b1)}) cm, (${lin(a2, b2)}) cm et (${lin(a3, b3)}) cm. Choisis l’expression réduite de son périmètre.`,
      ...choice(rng, good, [
        { label: `${A + B}x`, why: 'On n’additionne pas les termes en x avec les nombres seuls.' },
        { label: `${A}x^2 + ${B}`, why: 'En additionnant des longueurs, x + x donne 2x, pas x^2.' },
        {
          label: `${coef(A)} + ${b1 + b3 - b2}`,
          why: `Le signe ${MINUS} reste attaché à son nombre : ${b1} ${MINUS} ${-b2} + ${b3}.`,
        },
      ]),
      hint: 'Le périmètre est la somme des trois côtés.',
      steps: [
        `Écris la somme des trois côtés : (${lin(a1, b1)}) + (${lin(a2, b2)}) + (${lin(a3, b3)}).`,
        `Regroupe les termes en x : ${coef(a1)} + ${coef(a2)} + ${coef(a3)} = ${A}x.`,
        `Regroupe les nombres : ${b1} ${MINUS} ${-b2} + ${b3} = ${B}.`,
        `Conclus : le périmètre vaut **${good}** cm.`,
      ],
      targetSeconds: 50,
    };
  },
);

/** Contextes « une part fixe puis un prix par unité » (équations et mise en équation). */
/** « de » devant une consonne, « d’ » devant une voyelle ou un h muet. */
const de = (mot: string) => (/^[aeiouyéh]/.test(mot) ? `d’${mot}` : `de ${mot}`);

const FORFAITS = [
  { name: 'Un club de sport demande', fixed: 'd’inscription', per: 'par séance', unit: 'séances', who: 'Alex a payé' },
  { name: 'Un atelier de poterie demande', fixed: 'de matériel', per: 'par cours', unit: 'cours', who: 'Lina a payé' },
  { name: 'Un loueur de vélos demande', fixed: 'de forfait', per: 'par heure', unit: 'heures', who: 'Noah a payé' },
  {
    name: 'Un taxi demande',
    fixed: 'de prise en charge',
    per: 'par kilomètre',
    unit: 'kilomètres',
    who: 'Jade a payé',
  },
] as const;

const equationAffine = notion(
  'm4-equation',
  'Résoudre ax + b = c',
  'Résoudre une équation du premier degré du type ax + b = c',
  [
    'Résoudre une **équation** d’**inconnue** x, c’est trouver la **solution** qui rend l’égalité vraie.',
    'Pour 3x + 5 = 20 : on enlève 5 des deux côtés (3x = 15), puis on divise par 3 (x = 5).',
    'Vérifie : 3 × 5 + 5 = 20.',
  ],
  [SENS.alJabr, SENS.concret],
  (rng, level) => {
    if (level === 1) {
      const a = rng.int(2, 5);
      const x = rng.int(2, 9);
      const b = rng.int(1, 9);
      const c = a * x + b;
      return {
        prompt: `Choisis la valeur de x qui vérifie ${a}x + ${b} = ${c}.`,
        ...choice(rng, String(x), [
          {
            label: String(c - b),
            why: `${a} × ${c - b} + ${b} = ${a * (c - b) + b} : il faut aussi diviser par ${a}.`,
          },
          {
            label: String(c + b),
            why: `${a} × ${c + b} + ${b} ne vaut pas ${c} : on soustrait ${b}, on ne l’ajoute pas.`,
          },
        ]),
        hint: 'Remplace x par chaque proposition et calcule le côté gauche.',
        steps: [
          'Choisis une proposition et remplace x par cette valeur.',
          `Calcule ${a} × ${x} + ${b} : tu trouves ${c}, l’égalité est vraie.`,
          `Conclus : la valeur qui convient est **${x}** ; les autres ne donnent pas ${c}.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      const a = rng.int(2, 9);
      const b = rng.int(2, 15);
      const minus = rng.next() < 0.5;
      const x = rng.int(2, 9);
      const c = minus ? a * x - b : a * x + b;
      const [good, other] = minus ? ['Ajouter', 'Soustraire'] : ['Soustraire', 'Ajouter'];
      return {
        prompt: `Pour résoudre ${a}x ${minus ? MINUS : '+'} ${b} = ${c}, choisis l’opération qui isole ${a}x.`,
        ...choice(rng, `${good} ${b} aux deux membres`, [
          {
            label: `${other} ${b} aux deux membres`,
            why: `Ça éloigne ${a}x de l’isolement : l’opération inverse est « ${good.toLowerCase()} ».`,
          },
          { label: `Diviser les deux membres par ${a}`, why: `On divise par ${a} après avoir isolé ${a}x, pas avant.` },
          {
            label: `${good} ${b} au membre de gauche seulement`,
            why: 'L’égalité reste vraie si on fait la même opération des deux côtés.',
          },
        ]),
        hint: `Repère ce qui s’ajoute ou se retire à ${a}x, puis fais l’opération inverse.`,
        steps: [
          `Repère le terme à isoler : ${a}x.`,
          `Regarde ce qu’on lui ${minus ? 'retire' : 'ajoute'} : ${b}.`,
          `Conclus : on fait l’opération inverse des deux côtés, **${good.toLowerCase()} ${b}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const a = rng.int(2, 9);
      const x = rng.int(1, 12);
      const b = rng.int(1, 15);
      const c = a * x + b;
      return {
        prompt: `Résous ${a}x + ${b} = ${c}. Donne x.`,
        answer: num(x),
        traps: traps(r(x), [
          [c - b, `Il faut encore diviser par ${a}.`],
          [r(c + b, a), `Pour enlever ${b}, on le soustrait des deux côtés.`],
        ]),
        hint: `Enlève d’abord ${b} des deux côtés, puis divise par ${a}.`,
        steps: [
          `Soustrais ${b} des deux côtés : ${a}x = ${c} ${MINUS} ${b} = ${c - b}.`,
          `Divise les deux côtés par ${a} : x = ${c - b} ÷ ${a}.`,
          `Conclus : x = **${x}**. Vérifie : ${a} × ${x} + ${b} = ${c}.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      let a = rng.int(2, 9) * rng.pick([-1, 1]);
      let x = rng.int(1, 10) * rng.pick([-1, 1]);
      let b = rng.int(1, 15) * rng.pick([-1, 1]);
      if (a > 0 && x > 0 && b > 0) b = -b;
      if (a === 0) a = 2;
      if (x === 0) x = 1;
      const c = a * x + b;
      return {
        prompt: `Résous ${coef(a)} ${plus(b)} = ${sgn(c)}. Donne x.`,
        answer: num(x),
        traps: traps(r(x), [
          [r(c + b, a), `Pour enlever ${sgn(b)}, on fait l’opération inverse.`],
          [r(c - b), `Il faut encore diviser par ${sgn(a)}.`],
        ]),
        hint: `Fais d’abord l’opération inverse de ${plus(b)} des deux côtés, puis divise par ${sgn(a)}.`,
        steps: [
          `${b < 0 ? `Ajoute ${-b} aux` : `Soustrais ${b} aux`} deux côtés : ${coef(a)} = ${sgn(c)} ${b < 0 ? '+' : MINUS} ${Math.abs(b)} = ${sgn(c - b)}.`,
          `Divise les deux côtés par ${sgn(a)} : x = ${sgn(c - b)} ÷ ${par(a)}.`,
          `Conclus : x = **${sgn(x)}**.`,
        ],
        targetSeconds: 45,
      };
    }
    const k = rng.int(2, 6);
    const b = rng.int(1, 4);
    const x = rng.int(3, 15);
    const c = k * (x + b);
    return {
      prompt: `${rng.pick(GROUPES)(k, b)} Ils dépensent ${c} € en tout : ${k}(x + ${b}) = ${c}. Quel est le prix x ?`,
      answer: num(x, '€'),
      traps: traps(r(x), [
        [r(c, k), `Ça, c’est le prix de x + ${b} pour une personne : il reste à enlever ${b}.`],
        [r(c - b, k), `Il faut multiplier **aussi** ${b} par ${k} en développant.`],
      ]),
      hint: 'Développe la parenthèse, puis résous comme d’habitude.',
      steps: [
        `Applique la distributivité : ${k}(x + ${b}) = ${k}x + ${k * b}.`,
        `Soustrais ${k * b} des deux côtés : ${k}x = ${c} ${MINUS} ${k * b} = ${c - k * b}.`,
        `Divise par ${k} : x = **${x}** €.`,
      ],
      targetSeconds: 60,
    };
  },
  { mental: true },
);

const NOMBRES_MOTS = ['double', 'triple', 'quadruple', 'quintuple'] as const;

const mettreEnEquation = notion(
  'm4-mise-en-equation',
  'Mettre un problème en équation',
  'Mettre en équation un problème et le résoudre à l’aide d’une équation du premier degré du type ax + b = cx + d',
  [
    'Pour mettre un problème en **équation** : choisis l’**inconnue** x, puis traduis l’énoncé par une égalité.',
    'Un forfait de 10 € plus 3 € par séance, pour 31 € au total, donne 10 + 3x = 31.',
    'Résous ensuite l’équation, puis vérifie dans l’énoncé : 10 + 3 × 7 = 31.',
  ],
  [SENS.chose, SENS.concret],
  (rng, level) => {
    if (level === 1) {
      const k = rng.int(2, 5);
      const b = rng.int(2, 9);
      const first = rng.next() < 0.5;
      const text = first
        ? `le ${NOMBRES_MOTS[k - 2]} d’un nombre, plus ${b}`
        : `un nombre augmenté de ${b}, puis multiplié par ${k}`;
      const good = first ? `${k}x + ${b}` : `${k}(x + ${b})`;
      return {
        prompt: `On appelle x un nombre. Choisis l’expression qui traduit : « ${text} ».`,
        ...choice(rng, good, [
          first
            ? { label: `${k}(x + ${b})`, why: `Seul le nombre est multiplié par ${k} : on ajoute ${b} après.` }
            : { label: `${k}x + ${b}`, why: `On ajoute ${b} avant de multiplier : il faut des parenthèses.` },
          { label: `x + ${k * b}`, why: `Il faut garder ${k} et ${b} séparés, avec x.` },
        ]),
        hint: 'Traduis l’énoncé morceau par morceau, dans l’ordre des calculs.',
        steps: [
          'Repère le nombre inconnu : on l’appelle x.',
          `Traduis les opérations dans l’ordre : ${first ? `multiplier par ${k}, puis ajouter ${b}` : `ajouter ${b}, puis multiplier par ${k}`}.`,
          `Conclus : l’expression est **${good}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level <= 3) {
      const f = rng.pick(FORFAITS);
      const fixed = rng.int(2, 15);
      const per = rng.int(2, 9);
      const s = rng.int(3, 12);
      const total = fixed + per * s;
      const intro = `${f.name} ${fixed} € ${f.fixed}, puis ${per} € ${f.per}. ${f.who} ${total} €.`;
      if (level === 2) {
        const good = `${fixed} + ${per}x = ${total}`;
        return {
          prompt: `${intro} Choisis l’équation, x étant le nombre ${de(f.unit)}.`,
          ...choice(rng, good, [
            { label: `${fixed + per}x = ${total}`, why: `Les ${fixed} € ne se paient qu’une fois, pas à chaque fois.` },
            { label: `${per} + ${fixed}x = ${total}`, why: `Les ${per} € se paient à chaque fois : c’est ${per}x.` },
            { label: `${fixed}x + ${per}x = ${total}`, why: `Les ${fixed} € ne se paient qu’une fois.` },
          ]),
          hint: 'Sépare ce qu’on paie une seule fois de ce qu’on paie à chaque fois.',
          steps: [
            `Repère l’inconnue : x est le nombre ${de(f.unit)}.`,
            `Écris ce qu’on paie une fois : ${fixed}. Écris ce qu’on paie à chaque fois : ${per}x.`,
            `Conclus : le total est ${total}, donc l’équation est **${good}**.`,
          ],
          targetSeconds: 40,
        };
      }
      return {
        prompt: `${intro} Combien ${de(f.unit)} cela fait-il ?`,
        answer: num(s),
        traps: traps(r(s), [
          [r(total, per), `Les ${fixed} € payés une seule fois sont à retirer avant de diviser.`],
          [r(total - fixed, fixed + per), `Seul ${per} € se paie à chaque fois : on divise par ${per}.`],
        ]),
        hint: 'Écris l’équation, puis résous-la.',
        steps: [
          `Écris l’équation : ${fixed} + ${per}x = ${total}, x étant le nombre ${de(f.unit)}.`,
          `Soustrais ${fixed} des deux côtés : ${per}x = ${total - fixed}.`,
          `Divise par ${per} : x = **${s}** ${f.unit}.`,
        ],
        targetSeconds: 50,
      };
    }
    if (level === 4) {
      const x = rng.int(2, 12);
      const a = rng.int(3, 7);
      const c = rng.int(1, a - 2);
      const cx = coef(c);
      const droite = (d: number) =>
        c === 1 ? `que si je lui ajoute ${d}` : `que si je le multiplie par ${c} et que j’ajoute ${d}`;
      if (rng.next() < 0.5) {
        const b = rng.int(1, 15);
        const d = (a - c) * x + b;
        return {
          prompt: `Je pense à un nombre. Si je le multiplie par ${a} et que j’ajoute ${b}, j’obtiens la même chose ${droite(d)}. Quel est ce nombre ?`,
          answer: num(x),
          traps: traps(r(x), [
            [
              r(d - b, a + c),
              `On retire ${cx} des deux côtés : ${a}x ${MINUS} ${cx} = ${a - c}x, on ne les additionne pas.`,
            ],
            [d - b, `Il faut encore diviser par ${a - c}.`],
          ]),
          hint: `Écris ${a}x + ${b} = ${cx} + ${d}, puis rassemble les x d’un même côté.`,
          steps: [
            `Écris l’équation : ${a}x + ${b} = ${cx} + ${d}.`,
            `Regroupe les x à gauche et les nombres à droite : ${a - c}x = ${d - b}.`,
            `Divise par ${a - c} : x = **${x}**.`,
          ],
          targetSeconds: 60,
        };
      }
      const b = rng.int(1, (a - c) * x - 1);
      const d = (a - c) * x - b;
      return {
        prompt: `Je pense à un nombre. Si je le multiplie par ${a} et que j’en retranche ${b}, j’obtiens la même chose ${droite(d)}. Quel est ce nombre ?`,
        answer: num(x),
        traps: traps(r(x), [
          [r(d - b, a - c), `Le ${MINUS} ${b} passe de l’autre côté en devenant + ${b}.`],
          [r(d + b), `Il faut encore diviser par ${a - c}.`],
        ]),
        hint: `Écris ${a}x ${MINUS} ${b} = ${cx} + ${d}, puis rassemble les x d’un même côté.`,
        steps: [
          `Écris l’équation : ${a}x ${MINUS} ${b} = ${cx} + ${d}.`,
          `Regroupe les x à gauche et les nombres à droite : ${a - c}x = ${d + b}.`,
          `Divise par ${a - c} : x = **${x}**.`,
        ],
        targetSeconds: 60,
      };
    }
    const k = rng.pick([2, 3]);
    const age = rng.int(8, 14);
    let x = rng.int(2, 14);
    while ((k - 1) * x + k * age > 58) x--;
    const aunt = (k - 1) * x + k * age;
    const word = k === 2 ? 'le double' : 'le triple';
    return {
      prompt: `Aujourd’hui, Léo a ${age} ans et sa tante ${aunt} ans. Dans combien d’années la tante aura-t-elle exactement ${word} de l’âge de Léo ?`,
      answer: num(x),
      traps: traps(r(x), [
        [aunt - k * age, `Il faut encore diviser par ${k - 1} : on a ${coef(k - 1)} = ${aunt - k * age}.`],
        [aunt - age, 'Ça, c’est l’écart entre les deux âges, il ne change pas avec le temps.'],
      ]),
      hint: 'Dans x ans, chacun a x ans de plus : écris l’âge de chacun.',
      steps: [
        `Écris les âges dans x ans : ${aunt} + x pour la tante, ${age} + x pour Léo.`,
        `Traduis par l’équation : ${aunt} + x = ${k}(${age} + x), soit ${aunt} + x = ${k * age} + ${coef(k)}.`,
        `Regroupe : ${aunt - k * age} = ${coef(k - 1)}. Conclus : x = **${x}** ans.`,
      ],
      targetSeconds: 70,
    };
  },
);

export const litteral = C(
  'm4-litteral',
  'nombres',
  'Calcul littéral et équations',
  [developper, factoriser, reduire, equationAffine, mettreEnEquation],
  bossOf(
    [
      S(
        'm4-boss-litteral-forfaits',
        'Problème : deux forfaits',
        'Mettre en équation un problème et le résoudre à l’aide d’une équation du premier degré du type ax + b = cx + d',
        ['Forfait A : 2x + 10 ; forfait B : 4x. Même prix quand 2x + 10 = 4x, soit x = 5.'],
        (rng) => {
          const pa = rng.int(2, 5);
          const fee = rng.int(2, 6) * 5;
          const pb = pa + rng.pick([1, 2, 5].filter((k) => fee % k === 0));
          const x = fee / (pb - pa);
          return {
            prompt: `Club A : ${fee} € d’inscription puis ${pa} € par séance. Club B : ${pb} € par séance, sans inscription. Pour combien de séances les deux clubs coûtent-ils le même prix ?`,
            answer: num(x),
            traps: traps(r(x), [
              [r(fee, pb + pa), `Écris ${fee} + ${pa}x = ${pb}x : on soustrait ${pa}x des deux côtés.`],
            ]),
            hint: `Écris ${fee} + ${pa}x = ${pb}x.`,
            steps: [
              `${fee} + ${pa}x = ${pb}x, donc ${fee} = ${pb - pa}x.`,
              `x = ${fee} ÷ ${pb - pa} = **${x}** séances.`,
            ],
            targetSeconds: 60,
          };
        },
      ),
      S(
        'm4-boss-litteral-rectangle',
        'Problème : le périmètre',
        'Résoudre une équation du premier degré du type ax + b = c',
        ['Un rectangle de côtés x et x + 3 a pour périmètre 2(x + x + 3) = 4x + 6.'],
        (rng) => {
          const x = rng.int(3, 15);
          const k = rng.int(2, 6);
          const p = 2 * (x + x + k);
          return {
            prompt: `Un rectangle a une largeur x et une longueur x + ${k} (en cm). Son périmètre vaut ${p} cm. Combien vaut x ?`,
            answer: num(x, 'cm'),
            traps: traps(r(x), [[r(p - k, 2), `Le périmètre vaut 2 × (x + x + ${k}) = 4x + ${2 * k}.`]]),
            hint: `Écris 4x + ${2 * k} = ${p}.`,
            steps: [
              `2(x + x + ${k}) = 4x + ${2 * k} = ${p}, donc 4x = ${p - 2 * k}.`,
              `x = ${p - 2 * k} ÷ 4 = **${x} cm**.`,
            ],
            targetSeconds: 60,
          };
        },
      ),
    ],
    [
      S(
        'm4-boss-litteral-piege',
        'Piège : 3 + 2x',
        'Connaitre et utiliser : 1 × x = x ; x + x = 2x ; x × x = x² ; 3x + 2x = 5x ; 3x × 2x = 6x² (automatisme)',
        ['3 + 2x ne se réduit pas en 5x : on n’ajoute pas un nombre et des « x ».'],
        (rng) => {
          const a = rng.int(2, 9);
          const b = rng.int(2, 9);
          return {
            prompt: `Peut-on réduire ${a} + ${b}x ?`,
            ...choice(rng, `Non, ${a} + ${b}x est déjà réduit`, [
              { label: `Oui : ${a + b}x`, why: `Pour x = 0 : ${a} + ${b}x vaut ${a}, mais ${a + b}x vaut 0.` },
              { label: `Oui : ${a * b}x`, why: 'On ne mélange pas les nombres et les x.' },
            ]),
            hint: 'Teste avec x = 0 : les deux écritures donnent-elles la même chose ?',
            steps: [
              `Pour x = 0 : ${a} + ${b} × 0 = ${a}, alors que ${a + b} × 0 = 0.`,
              `**Non, ${a} + ${b}x est déjà réduit**.`,
            ],
            targetSeconds: 25,
          };
        },
      ),
    ],
  ),
);
