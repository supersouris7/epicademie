import { choice, fraction, num, traps } from '../../build.ts';
import { add, dec, div, fmt, frac, mul, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Chapter, QuestionDraft } from '../../types.ts';
import { MINUS } from '../kit.ts';
import { sens } from './audit.ts';
import { pickChoice } from './fractionsOutils.ts';
import { lower, notion, split } from './n07Outils.ts';

/* ───────────────────────── Probabilités ───────────────────────── */

const at = <T>(list: readonly T[], i: number): T => {
  const item = list[i];
  if (item === undefined) throw new RangeError(`Élément ${i} absent`);
  return item;
};

/** Tirage de N objets numérotés de 1 à N, tous de même chance. */
const SETUPS = [
  { n: 6, text: 'On lance un dé équilibré à 6 faces.', one: 'une face' },
  { n: 8, text: 'On fait tourner une roue équilibrée à 8 secteurs numérotés de 1 à 8.', one: 'un secteur' },
  { n: 10, text: 'On tire au hasard une carte parmi 10 cartes numérotées de 1 à 10.', one: 'une carte' },
  { n: 12, text: 'On tire au hasard un jeton parmi 12 jetons numérotés de 1 à 12.', one: 'un jeton' },
] as const;

/** Évènements décrits par une propriété du numéro obtenu. */
const EVENTS: readonly { t: string; ok: (x: number, n: number) => boolean; why: (n: number) => string }[] = [
  { t: 'un nombre pair', ok: (x) => x % 2 === 0, why: () => 'les numéros pairs' },
  { t: 'un nombre impair', ok: (x) => x % 2 === 1, why: () => 'les numéros impairs' },
  { t: 'un multiple de 3', ok: (x) => x % 3 === 0, why: () => 'les multiples de 3' },
  { t: 'un multiple de 5', ok: (x) => x % 5 === 0, why: () => 'les multiples de 5' },
  { t: 'un nombre strictement supérieur à 4', ok: (x) => x > 4, why: () => 'les numéros supérieurs à 4' },
  { t: 'un nombre strictement inférieur à 3', ok: (x) => x < 3, why: () => 'les numéros inférieurs à 3' },
  { t: 'un diviseur de 6', ok: (x) => 6 % x === 0, why: () => 'les diviseurs de 6' },
];
const favorable = (e: (typeof EVENTS)[number], n: number) =>
  Array.from({ length: n }, (_, i) => i + 1).filter((x) => e.ok(x, n));

/* ——— Vocabulaire des probabilités ——— */

const KINDS = ['impossible', 'certain', 'possible, mais pas certain'] as const;

const VOCAB: readonly { text: string; right: 'impossible' | 'certain' }[] = [
  { text: 'Obtenir 7 en lançant un dé à six faces est un évènement…', right: 'impossible' },
  { text: 'Obtenir un nombre entre 1 et 6 en lançant un dé à six faces est un évènement…', right: 'certain' },
  {
    text: 'Dans un sac qui ne contient que des billes rouges, tirer une bille rouge est un évènement…',
    right: 'certain',
  },
  {
    text: 'Dans un sac qui ne contient que des billes rouges, tirer une bille bleue est un évènement…',
    right: 'impossible',
  },
  { text: 'Avec 10 jetons numérotés de 1 à 10, tirer un numéro inférieur à 11 est un évènement…', right: 'certain' },
  { text: 'Avec 10 jetons numérotés de 1 à 10, tirer le numéro 0 est un évènement…', right: 'impossible' },
  { text: 'Obtenir un nombre supérieur à 6 avec un dé à six faces est un évènement…', right: 'impossible' },
  { text: 'Obtenir un nombre inférieur à 7 avec un dé à six faces est un évènement…', right: 'certain' },
];

const TERMS = ['une expérience aléatoire', 'une issue', 'un évènement', 'une probabilité'] as const;
const TERM_ITEMS: readonly { text: string; right: (typeof TERMS)[number]; why: string }[] = [
  {
    text: 'Lancer une pièce de monnaie et regarder la face visible est…',
    right: 'une expérience aléatoire',
    why: 'On ne sait pas à l’avance quel côté sortira : c’est le hasard.',
  },
  {
    text: 'Tirer une carte au hasard dans un paquet et noter sa couleur est…',
    right: 'une expérience aléatoire',
    why: 'On connaît les résultats possibles, mais pas celui qui sortira.',
  },
  {
    text: 'Les résultats possibles du lancer d’un dé sont 1, 2, 3, 4, 5 et 6. Chacun d’eux est…',
    right: 'une issue',
    why: 'Un résultat possible de l’expérience s’appelle une issue.',
  },
  {
    text: 'Sur une roue de 8 secteurs numérotés, chaque numéro qui peut sortir est…',
    right: 'une issue',
    why: 'Un résultat possible de l’expérience s’appelle une issue.',
  },
  {
    text: 'Avec un dé, « obtenir un nombre pair » est…',
    right: 'un évènement',
    why: 'Il regroupe plusieurs issues : 2, 4 et 6.',
  },
  {
    text: 'Avec 10 cartes numérotées de 1 à 10, « tirer un multiple de 5 » est…',
    right: 'un évènement',
    why: 'Il regroupe plusieurs issues : 5 et 10.',
  },
  {
    text: 'Le nombre {1/6} associé à la sortie du 4 avec un dé équilibré est…',
    right: 'une probabilité',
    why: 'Un nombre entre 0 et 1 qui mesure la chance de sortir est une probabilité.',
  },
  {
    text: 'Le nombre 0,5 qui mesure la chance d’obtenir pile avec une pièce équilibrée est…',
    right: 'une probabilité',
    why: 'Un nombre entre 0 et 1 qui mesure la chance de sortir est une probabilité.',
  },
];

const IMPOSSIBLE_NUMBERS = ['1,3', `${MINUS}0,2`, '{5/4}', '150 %', '{7/6}', '2'];
const VALID_NUMBERS = ['{1/4}', '0,8', '35 %', '0', '1', '{3/5}', '{7/10}', '100 %'];

/** Évènements d'un tirage de 1 à n : impossibles, certains, ni l'un ni l'autre (n ≥ 6). */
const statements = (n: number) => ({
  impossible: [
    `obtenir un nombre supérieur à ${n}`,
    'obtenir le numéro 0',
    `obtenir un multiple de ${n + 1}`,
    `obtenir un nombre négatif`,
  ],
  certain: [
    `obtenir un nombre inférieur ou égal à ${n}`,
    `obtenir un nombre inférieur à ${n + 1}`,
    'obtenir un nombre positif',
    `obtenir un nombre entier entre 1 et ${n}`,
  ],
  possible: [
    'obtenir un nombre pair',
    'obtenir un multiple de 3',
    'obtenir un nombre supérieur à 2',
    'obtenir un nombre impair',
    `obtenir un nombre inférieur à ${n}`,
  ],
});

const vocab = notion(
  'm5-probas-vocab',
  'Vocabulaire des probabilités',
  'Utiliser le vocabulaire des probabilités dans des contextes concrets : expérience aléatoire, issue, évènement',
  [
    'Une **expérience aléatoire** a des résultats possibles, mais on ne sait pas lequel va sortir.',
    'Chaque résultat possible est une **issue** ; un **évènement** regroupe une ou plusieurs issues.',
    'Un évènement impossible a pour probabilité 0 ; un évènement certain a pour probabilité 1.',
  ],
  sens(
    'savais-tu',
    'Une probabilité s’écrit en fraction, en nombre décimal ou en pourcentage.',
    'compris entre 0 et 1 et qu’elle peut s’exprimer sous la forme d’une fraction, d’un nombre décimal ou d’un pourcentage',
  ),
  (rng, level) => {
    if (level === 1) {
      const it = rng.pick(VOCAB);
      return {
        prompt: `${it.text} Choisis le bon mot.`.replace('…', '…'),
        ...choice(
          rng,
          it.right,
          KINDS.filter((k) => k !== it.right).map((label) => ({
            label,
            why:
              it.right === 'impossible'
                ? 'Aucune issue ne réalise cet évènement : il ne peut jamais arriver.'
                : 'Toutes les issues réalisent cet évènement : il arrive à tous les coups.',
          })),
        ),
        hint: 'Imagine que tu fais vraiment l’expérience : qu’est-ce qui peut sortir ?',
        steps: [
          'Imagine l’expérience : liste ce qui peut sortir.',
          it.right === 'impossible'
            ? 'Regarde si une issue réalise l’évènement : aucune ne le fait.'
            : 'Regarde si toutes les issues réalisent l’évènement : toutes le font.',
          `Conclus : l’évènement est **${it.right}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const it = rng.pick(TERM_ITEMS);
      return {
        prompt: `${it.text} Choisis le bon mot.`,
        ...choice(
          rng,
          it.right,
          TERMS.filter((t) => t !== it.right).map((label) => ({
            label,
            why: `Ici, c’est ${it.right} : ${lower(it.why)}`,
          })),
        ),
        hint: 'Demande-toi : est-ce un résultat, un groupe de résultats, ou un nombre ?',
        steps: [
          'Repère ce que décrit la phrase : une expérience, un résultat, un groupe de résultats ou un nombre.',
          `Observe : ${lower(it.why)}`,
          `Conclus : le bon mot est **${it.right}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const s = rng.pick(SETUPS);
      const e = rng.pick(EVENTS.filter((ev) => favorable(ev, s.n).length >= 2));
      const fav = favorable(e, s.n);
      return {
        prompt: `${s.text} Combien d’issues réalisent l’évènement « obtenir ${e.t} » ?`,
        answer: num(fav.length),
        traps: traps(r(fav.length), [
          [s.n, `${s.n} est le nombre de toutes les issues, pas de celles qui réalisent l’évènement.`],
          [Math.max(1, fav.length - 1), `Compte bien tous les numéros : ${fav.join(', ')}.`],
        ]),
        hint: 'Parcours tous les numéros possibles, un par un, et garde ceux qui conviennent.',
        steps: [
          `Écris toutes les issues possibles : de 1 à ${s.n}.`,
          `Garde celles qui sont ${e.why(s.n)} : ${fav.join(', ')}.`,
          `Compte-les : il y en a **${fav.length}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      if (rng.next() < 0.5) {
        const bad = rng.pick(IMPOSSIBLE_NUMBERS);
        return {
          prompt: 'Choisis le nombre qui ne peut pas être une probabilité.',
          ...choice(
            rng,
            bad,
            rng
              .shuffle(VALID_NUMBERS)
              .slice(0, 3)
              .map((label) => ({
                label,
                why: `${label} est compris entre 0 et 1 : il peut être une probabilité.`,
              })),
          ),
          hint: 'Une probabilité va de 0 (jamais) à 1 (à coup sûr).',
          steps: [
            'Rappelle-toi : une probabilité est toujours comprise entre 0 et 1.',
            'Convertis chaque proposition en nombre décimal pour la comparer à 0 et à 1.',
            `Conclus : un seul nombre sort de cet intervalle : **${bad}**.`,
          ],
          targetSeconds: 30,
        };
      }
      const s = rng.pick(SETUPS);
      const k = rng.int(1, 3);
      const certain = rng.pick([true, false]);
      return {
        prompt: `${s.text} Écris la probabilité de l’évènement « obtenir un nombre ${certain ? `inférieur ou égal à ${s.n + k}` : `supérieur à ${s.n + k}`} ».`,
        answer: num(certain ? 1 : 0),
        traps: traps(r(certain ? 1 : 0), [
          [
            certain ? 0 : 1,
            certain ? 'Toutes les issues réalisent cet évènement.' : 'Aucune issue ne réalise cet évènement.',
          ],
          [r(1, s.n), 'Cet évènement ne dépend pas d’une seule issue.'],
        ]),
        hint: `Les numéros possibles vont de 1 à ${s.n} : regarde si l’évènement est toujours, ou jamais, réalisé.`,
        steps: [
          `Repère les issues possibles : les numéros de 1 à ${s.n}.`,
          certain
            ? 'Conclus : chacune réalise l’évènement, il est certain.'
            : 'Conclus : aucune ne réalise l’évènement, il est impossible.',
          `Retiens : un évènement ${certain ? 'certain' : 'impossible'} a pour probabilité **${certain ? 1 : 0}**.`,
        ],
        targetSeconds: 35,
      };
    }
    const n = rng.int(6, 12);
    const kind = rng.pick(['impossible', 'certain'] as const);
    const st = statements(n);
    const right = rng.pick(st[kind]);
    const others = kind === 'impossible' ? [...st.certain, ...st.possible] : [...st.impossible, ...st.possible];
    return {
      prompt: `On tire au hasard un jeton numéroté de 1 à ${n}. Choisis l’évènement ${kind}.`,
      ...choice(
        rng,
        right,
        rng
          .shuffle(others)
          .slice(0, 3)
          .map((label) => ({
            label,
            why: `« ${label} » n’est pas ${kind} : ${kind === 'impossible' ? 'au moins un numéro le réalise.' : 'au moins un numéro ne le réalise pas.'}`,
          })),
      ),
      hint: `Teste chaque phrase avec les numéros de 1 à ${n}.`,
      steps: [
        `Note les numéros possibles : de 1 à ${n}.`,
        `Teste chaque phrase : cherche ${kind === 'impossible' ? 'celle qu’aucun numéro ne réalise' : 'celle que tous les numéros réalisent'}.`,
        `Conclus : la bonne phrase est **${right}**.`,
      ],
      targetSeconds: 50,
    };
  },
);

/* ——— Calculer une probabilité ——— */

const COLORS: readonly (readonly [string, string])[] = [
  ['rouge', 'rouges'],
  ['bleue', 'bleues'],
  ['verte', 'vertes'],
];
const balls = (n: number, i: number) => `${n} boule${n > 1 ? 's' : ''} ${at(COLORS, i)[n > 1 ? 1 : 0]}`;

function calcul(rng: Rng, level: 1 | 2 | 3 | 4 | 5): QuestionDraft {
  if (level === 1) {
    const red = rng.int(1, 4);
    const blue = rng.int(1, 5);
    const p = r(red, red + blue);
    return {
      prompt: `Une urne contient ${balls(red, 0)} et ${balls(blue, 1)}. On tire une boule au hasard. Choisis la probabilité de tirer une boule rouge.`,
      ...pickChoice(
        rng,
        frac(p),
        p,
        [
          [
            frac(r(red, blue)),
            r(red, blue),
            `On divise par toutes les boules (${red + blue}), pas seulement par les bleues.`,
          ],
          [frac(r(blue, red + blue)), r(blue, red + blue), 'C’est la probabilité de tirer une boule bleue.'],
          [frac(r(red + blue, red)), r(red + blue, red), 'Tu as inversé : on met les cas favorables en haut.'],
        ],
        3,
      ),
      hint: 'Combien de boules te conviennent ? Combien de boules peuvent sortir en tout ?',
      steps: [
        `Compte les boules qui te conviennent : ${red} rouge${red > 1 ? 's' : ''}.`,
        `Compte toutes les boules : ${red} + ${blue} = ${red + blue}.`,
        `Écris « favorables sur possibles » : **${frac(p)}**.`,
      ],
      targetSeconds: 25,
    };
  }
  if (level === 2) {
    const s = rng.pick(SETUPS);
    const e = rng.pick(EVENTS.filter((ev) => favorable(ev, s.n).length >= 1 && favorable(ev, s.n).length < s.n - 1));
    const fav = favorable(e, s.n).length;
    const p = r(fav, s.n);
    return {
      prompt: `${s.text} Choisis la probabilité de l’évènement « obtenir ${e.t} ».`,
      ...pickChoice(
        rng,
        frac(p),
        p,
        [
          [frac(r(fav, s.n - 1)), r(fav, s.n - 1), `Il y a ${s.n} issues possibles, pas ${s.n - 1}.`],
          [frac(r(s.n - fav, s.n)), r(s.n - fav, s.n), 'Tu as compté les issues qui ne conviennent pas.'],
          [frac(r(1, s.n)), r(1, s.n), `Plusieurs issues conviennent : ${favorable(e, s.n).join(', ')}.`],
          [frac(r(fav, fav + s.n)), r(fav, fav + s.n), 'Ne l’ajoute pas : le nombre total d’issues est connu.'],
        ],
        4,
      ),
      hint: 'Compte les issues qui conviennent, puis toutes les issues possibles.',
      steps: [
        `Relève les issues qui conviennent : ${favorable(e, s.n).join(', ')}, soit ${fav}.`,
        `Compte toutes les issues : ${s.n}.`,
        `Écris « favorables sur possibles » : **${frac(p)}**.`,
      ],
      targetSeconds: 35,
    };
  }
  if (level === 3) {
    const counts = split(rng, rng.int(6, 12), 3);
    const total = counts.reduce((a, b) => a + b, 0);
    const k = rng.int(0, 2);
    const c = at(counts, k);
    const p = r(c, total);
    return {
      prompt: `Un sac contient ${balls(at(counts, 0), 0)}, ${balls(at(counts, 1), 1)} et ${balls(at(counts, 2), 2)}. On tire une boule au hasard. Quelle est la probabilité qu’elle soit ${at(COLORS, k)[0]} ? Écris une fraction.`,
      answer: fraction(p),
      traps: traps(p, [
        [r(c, total - c), `Divise par toutes les boules (${total}), pas par les autres couleurs.`],
        [r(total, c), 'Tu as inversé : les cas favorables sont en haut.'],
        [r(1, 3), 'Les trois couleurs n’ont pas le même nombre de boules.'],
      ]),
      hint: 'Additionne toutes les boules pour trouver ce qui peut sortir.',
      steps: [
        `Additionne toutes les boules : ${counts.join(' + ')} = ${total}.`,
        `Repère les boules ${at(COLORS, k)[1]} : ${c}.`,
        `Écris favorables sur possibles : **{${c}/${total}}**${p.d !== total ? ` (ou **${frac(p)}**)` : ''}.`,
      ],
      targetSeconds: 40,
    };
  }
  if (level === 4) {
    if (rng.next() < 0.5) {
      const total = rng.pick([10, 20, 25, 50]);
      const fav = rng.int(1, total - 1);
      const pct = mul(r(fav, total), r(100));
      return {
        prompt: `Une urne contient ${total} boules dont ${fav} sont rouges. On tire une boule au hasard. Écris la probabilité de tirer une rouge, en pourcentage.`,
        answer: num(pct, '%'),
        traps: traps(pct, [
          [r(fav, total), 'C’est la probabilité en décimal : en pourcentage, multiplie par 100.'],
          [fav, 'C’est le nombre de boules rouges, pas la probabilité.'],
        ]),
        hint: 'Écris la probabilité en fraction, puis passe au pourcentage.',
        steps: [
          `Écris favorables sur possibles : ${fav} sur ${total}.`,
          `Calcule la division : ${fav} ÷ ${total} = ${fmt(r(fav, total))}.`,
          `Multiplie par 100 : **${fmt(pct)} %**.`,
        ],
        targetSeconds: 45,
      };
    }
    const n = rng.pick([2, 4, 5, 10, 20, 25]);
    const p = r(1, n);
    return {
      prompt: `On a « une chance sur ${n} » de gagner à un jeu. Écris cette probabilité sous forme décimale.`,
      answer: num(p),
      traps: traps(p, [
        [r(n), `Une chance sur ${n}, c’est 1 ÷ ${n}.`],
        [mul(p, r(100)), 'C’est le pourcentage ; on demande l’écriture décimale.'],
      ]),
      hint: `« Une chance sur ${n} » s’écrit avec une fraction de numérateur 1.`,
      steps: [
        `Écris la fraction : « une chance sur ${n} » donne {1/${n}}.`,
        `Rappelle-toi : la barre de fraction est une division, donc 1 ÷ ${n}.`,
        `Calcule : **${fmt(p)}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const red = rng.int(2, 6);
  const blue = rng.int(2, 8);
  const k = rng.int(1, 4);
  const adds = rng.next() < 0.5;
  const newRed = adds ? red + k : red;
  const newTotal = adds ? red + blue + k : red + blue - Math.min(k, blue - 1);
  const removed = adds ? 0 : Math.min(k, blue - 1);
  const p = r(newRed, newTotal);
  return {
    prompt: `Une urne contient ${balls(red, 0)} et ${balls(blue, 1)}. ${adds ? `On ajoute ${balls(k, 0)}` : `On retire ${balls(removed, 1)}`}. On tire ensuite une boule au hasard. Quelle est la probabilité qu’elle soit rouge ? Écris une fraction.`,
    answer: fraction(p),
    traps: traps(p, [
      [r(red, red + blue), 'C’est la probabilité avant le changement : refais le compte des boules.'],
      adds
        ? [r(red + k, red + blue), 'Le nombre total de boules a changé aussi : ajoute aussi les nouvelles boules.']
        : [r(red, red + blue - 1), `Tu as retiré ${removed} boules, pas une seule.`],
    ]),
    hint: 'Compte de nouveau les boules rouges et toutes les boules, après le changement.',
    steps: [
      `Compte les boules rouges après le changement : ${newRed}.`,
      `Compte toutes les boules après le changement : ${newTotal}.`,
      `Écris favorables sur possibles : **${frac(p)}**.`,
    ],
    targetSeconds: 60,
  };
}

const calculProba = notion(
  'm5-probas-calcul',
  'Calculer une probabilité',
  'Attribuer des probabilités dans des cas simples (équiprobabilité)',
  [
    'Si chaque issue a la même chance, la probabilité est « cas favorables » sur « cas possibles ».',
    'Une urne a 3 boules rouges et 5 bleues : la probabilité de tirer une rouge est {3/8}.',
    '« Une chance sur 4 » s’écrit {1/4}, soit 0,25 ou 25 %.',
  ],
  sens(
    'usage',
    'Pièces, dés, tirages au hasard : ce sont des situations où tu calcules des probabilités.',
    'lancers de pièces ou de dés équilibrés, tirage au hasard dans une population',
  ),
  calcul,
  'brouillon',
);

/* ——— Échelle de probabilité et fréquences ——— */

const SCALE = [
  { t: 'obtenir 8 en lançant un dé à six faces', a: '0', why: 'Aucune face ne porte 8 : c’est impossible.' },
  {
    t: 'obtenir un nombre inférieur à 7 en lançant un dé à six faces',
    a: '1',
    why: 'Toutes les faces conviennent : c’est certain.',
  },
  {
    t: 'obtenir pile en lançant une pièce équilibrée',
    a: '{1/2}',
    why: 'Pile et face ont la même chance : une chance sur deux.',
  },
  {
    t: 'obtenir 10 fois de suite la valeur 1 en lançant un dé à six faces',
    a: 'proche de 0',
    why: 'C’est possible, mais cela n’arrive presque jamais.',
  },
  {
    t: 'ne pas gagner la tombola d’une fête avec un seul billet parmi 500',
    a: 'proche de 1',
    why: 'Perdre arrive presque toujours : la probabilité est proche de 1.',
  },
  {
    t: 'obtenir une valeur donnée en lançant un dé équilibré à six faces',
    a: '{1/6}',
    why: 'Une face sur les six : une chance sur six.',
  },
] as const;
const SCALE_VALUES = ['0', 'proche de 0', '{1/6}', '{1/2}', 'proche de 1', '1'] as const;
/** Positions voisines de la bonne : jamais proposées ensemble (une seule réponse défendable). */
const CLOSE: Readonly<Record<string, readonly string[]>> = {
  '0': ['proche de 0'],
  'proche de 0': ['0', '{1/6}'],
  '{1/6}': ['proche de 0'],
  '{1/2}': [],
  'proche de 1': ['1'],
  '1': ['proche de 1'],
};

const TRIALS = [
  {
    act: 'On lance une pièce',
    win: 'pile',
    theory: dec(5, 1),
    why: '0,5 est la probabilité théorique ; la fréquence se calcule avec les résultats obtenus.',
  },
  {
    act: 'On lance un dé',
    win: 'un 6',
    theory: r(1, 6),
    why: '{1/6} est la probabilité théorique ; la fréquence se calcule avec les résultats obtenus.',
  },
  { act: 'On tire une boule en la remettant', win: 'une boule rouge', theory: null, why: '' },
] as const;

function frequences(rng: Rng, level: 1 | 2 | 3 | 4 | 5): QuestionDraft {
  if (level <= 2) {
    const it = rng.pick(level === 1 ? SCALE.slice(0, 3) : SCALE);
    const pool = SCALE_VALUES.filter((v) => v !== it.a && !(CLOSE[it.a] ?? []).includes(v));
    const wrong = level === 1 ? ['0', '{1/2}', '1'].filter((v) => v !== it.a) : rng.shuffle(pool).slice(0, 3);
    return {
      prompt: `Choisis la position de l’évènement « ${it.t} » sur l’échelle de probabilité.`,
      ...choice(
        rng,
        it.a,
        wrong.map((label) => ({ label, why: `La bonne position est ${it.a} : ${lower(it.why)}` })),
      ),
      hint: 'L’échelle va de 0 (jamais) à 1 (toujours), avec {1/2} au milieu.',
      steps: [
        'Rappelle-toi l’échelle : 0 pour jamais, {1/2} au milieu, 1 pour toujours.',
        `Observe : ${lower(it.why)}`,
        `Place l’évènement à **${it.a}**.`,
      ],
      targetSeconds: 20,
    };
  }
  if (level === 3) {
    const t = rng.pick(TRIALS);
    const total = rng.pick([20, 25, 50]);
    const lo = t.win === 'pile' ? 0.3 : 0.1;
    const hi = t.win === 'pile' ? 0.7 : 0.35;
    const win = rng.int(Math.round(total * lo), Math.round(total * hi));
    const f = r(win, total);
    return {
      prompt: `${t.act} ${total} fois et on obtient ${win} fois ${t.win}. Calcule la fréquence de « ${t.win} » sous forme décimale.`,
      answer: num(f),
      traps: traps(f, [
        ...(t.theory ? [[t.theory, t.why] as const] : []),
        [r(total, win), 'Tu as inversé : la fréquence est le nombre de succès divisé par le nombre d’essais.'],
        [win, `${win} est un effectif ; la fréquence se rapporte au nombre d’essais.`],
      ]),
      hint: 'Divise le nombre de succès par le nombre d’essais.',
      steps: [
        `Repère le nombre de succès : ${win}.`,
        `Repère le nombre d’essais : ${total}.`,
        `Divise : ${win} ÷ ${total} = **${fmt(f)}**.`,
      ],
      targetSeconds: 30,
    };
  }
  if (level === 4) {
    const total = rng.pick([50, 100]);
    const counts = split(rng, total, 6);
    const face = rng.int(0, 5);
    const c = at(counts, face);
    const pct = mul(r(c, total), r(100));
    return {
      prompt: `On lance un dé ${total} fois et on note les résultats. Quelle est la fréquence de la face ${face + 1}, en pourcentage ?`,
      figure: {
        kind: 'table',
        header: true,
        rows: [
          ['Face', '1', '2', '3', '4', '5', '6'],
          ['Effectif', ...counts.map(String)],
        ],
      },
      answer: num(pct, '%'),
      traps: traps(pct, [
        [r(c, total), 'C’est la fréquence en décimal : en pourcentage, multiplie par 100.'],
        [mul(r(1, 6), r(100)), 'C’est la probabilité théorique ; la fréquence se calcule avec les résultats observés.'],
        [c, 'C’est l’effectif ; la fréquence se rapporte au nombre de lancers.'],
      ]),
      hint: 'Lis l’effectif de la face, divise par le nombre de lancers, puis passe en pourcentage.',
      steps: [
        `Lis l’effectif de la face ${face + 1} : ${c}.`,
        `Divise par le nombre de lancers : ${c} ÷ ${total} = ${fmt(r(c, total))}.`,
        `Multiplie par 100 : **${fmt(pct)} %**.`,
      ],
      targetSeconds: 50,
    };
  }
  const [n1, n2] = rng.pick([
    [20, 30],
    [30, 70],
    [40, 60],
    [25, 25],
    [50, 150],
    [60, 140],
  ] as const);
  const w1 = rng.int(Math.round(n1 * 0.35), Math.round(n1 * 0.65));
  const w2 = rng.int(Math.round(n2 * 0.35), Math.round(n2 * 0.65));
  const f = r(w1 + w2, n1 + n2);
  const [a, b] = rng.pick([
    ['Lina', 'Hugo'],
    ['Zoé', 'Tao'],
    ['Inès', 'Noah'],
  ] as const);
  return {
    prompt: `${a} lance une pièce ${n1} fois et obtient ${w1} fois pile. ${b} la lance ${n2} fois et obtient ${w2} fois pile. Ils regroupent leurs résultats. Calcule la fréquence de « pile » sur l’ensemble, sous forme décimale.`,
    answer: num(f),
    traps: traps(f, [
      [
        div(add(r(w1, n1), r(w2, n2)), r(2)),
        'Tu as fait la moyenne des deux fréquences : regroupe plutôt les effectifs.',
      ],
      [w1 + w2, 'C’est le nombre total de piles ; il reste à le diviser par le nombre total de lancers.'],
      [r(w1 + w2, n1), `Il y a ${n1 + n2} lancers en tout, pas ${n1}.`],
    ]),
    hint: 'Additionne les piles, additionne les lancers, puis divise.',
    steps: [
      `Additionne les piles : ${w1} + ${w2} = ${w1 + w2}.`,
      `Additionne les lancers : ${n1} + ${n2} = ${n1 + n2}.`,
      `Divise : ${w1 + w2} ÷ ${n1 + n2} = **${fmt(f)}**.`,
    ],
    targetSeconds: 60,
  };
}

const frequence = notion(
  'm5-probas-frequences',
  'Échelle de probabilité et fréquences',
  'Positionner sur une échelle de probabilité des évènements. Répéter matériellement une expérience aléatoire simple. Enregistrer les résultats observés dans un tableau d’effectifs et de fréquences',
  [
    'L’échelle des probabilités va de 0 (impossible) à 1 (certain), avec {1/2} au milieu.',
    'La **fréquence** observée est le nombre de succès divisé par le nombre d’essais.',
    'Quand on répète beaucoup une expérience, la fréquence se rapproche de la probabilité.',
  ],
  sens(
    'savais-tu',
    'On parle de stabilisation des fréquences, ou loi des grands nombres.',
    'en s’appuyant sur l’idée de stabilisation des fréquences (loi des grands nombres)',
  ),
  frequences,
);

export const probabilites: Chapter = {
  id: 'm5-probabilites',
  subject: 'maths',
  grade: '5e',
  domain: 'donnees',
  title: 'Probabilités',
  skills: [vocab, calculProba, frequence],
};
