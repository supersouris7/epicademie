import { choice, fraction, num, traps } from '../../build.ts';
import { dec, fmt, frac, mul, r, sub } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, SensType, Skill } from '../../types.ts';
import { bossOf } from '../kit.ts';
import { S, C } from './commun.ts';

/**
 * Lot ma-4e-n05 : chapitre Probabilités porté à 5 niveaux.
 * Chaque citation reprend mot pour mot le programme de mathématiques du cycle 4 (BO n°10 du 5 mars 2026).
 */
const PROGRAMME = 'maths-cycle4-2026';

const sens = (type: SensType, text: string, citation: string): Sens => ({ type, text, source: PROGRAMME, citation });

/** Notion à 5 niveaux (version 2) : objectif officiel, source du registre et sens. */
function notion(
  id: string,
  title: string,
  officialObjective: string,
  memo: readonly Rich[],
  why: readonly Sens[],
  generate: (rng: Rng, level: Level) => QuestionDraft,
): Skill {
  const s = S(id, title, officialObjective, memo, generate);
  return { ...s, levels: 5, version: 2, sens: why, lesson: { ...s.lesson, sources: [PROGRAMME] } };
}

// ——— Probabilités ———

const contraire = notion(
  'm4-proba-contraire',
  'Évènement contraire',
  'Calculer la probabilité d’un évènement et de l’évènement contraire',
  [
    'L’**évènement contraire** de A est « non A » : il se produit quand A ne se produit pas.',
    'P(non A) = 1 − P(A). Exemple : si P(A) = 0,3, alors P(non A) = 0,7.',
  ],
  [
    sens(
      'usage',
      'Connaître la probabilité d’un évènement, c’est aussi connaître celle de son contraire.',
      'Calculer la probabilité d’un évènement et de l’évènement contraire.',
    ),
  ],
  (rng, level): QuestionDraft => {
    if (level === 1) {
      const p = dec(rng.pick([10, 15, 20, 25, 30, 35, 40, 45, 55, 60, 65, 70, 75, 80, 85, 90]), 2);
      const q = sub(r(1), p);
      const ctx = rng.pick([
        ['qu’il pleuve demain', 'qu’il ne pleuve pas'],
        ['que la pièce tombe sur « pile »', 'qu’elle ne tombe pas sur « pile »'],
        ['de gagner à un jeu', 'de ne pas gagner'],
        ['d’obtenir un 6 avec un dé', 'd’obtenir un autre chiffre'],
        ['de tirer une boule rouge', 'de ne pas tirer de boule rouge'],
        ['que le bus soit en retard', 'que le bus soit à l’heure'],
      ]);
      return {
        prompt: `La probabilité ${ctx[0]} est ${fmt(p)}. Choisis la probabilité ${ctx[1]}.`,
        ...choice(rng, fmt(q), [
          { label: fmt(p), why: 'C’est la probabilité de l’évènement lui-même, pas de son contraire.' },
          { label: '1', why: 'P(A) + P(non A) = 1 : le contraire ne vaut pas 1 si A est possible.' },
        ]),
        hint: 'Les deux probabilités, celle de A et celle de non A, font 1 en tout.',
        steps: ['Écris la formule : P(non A) = 1 − P(A).', `Calcule : 1 − ${fmt(p)}.`, `Choisis **${fmt(q)}**.`],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const p = dec(rng.int(1, 99), 2);
      const q = sub(r(1), p);
      return {
        prompt: `La probabilité de gagner à un jeu est ${fmt(p)}. Écris la probabilité de ne pas gagner.`,
        answer: num(q),
        traps: traps(q, [
          [p, 'Ne pas gagner, c’est l’évènement contraire de « gagner ».'],
          [1, 'La somme des deux probabilités fait 1, pas chacune.'],
        ]),
        hint: 'L’évènement contraire : P(contraire) = 1 − P(gagner).',
        steps: ['Écris la formule : P(contraire) = 1 − P(gagner).', `Calcule : 1 − ${fmt(p)}.`, `Écris **${fmt(q)}**.`],
        targetSeconds: 15,
      };
    }
    if (level === 3) {
      const d = rng.int(5, 12);
      const n = rng.int(1, d - 1);
      return {
        prompt: `P(A) = ${frac(r(n, d))}. Écris la probabilité de l’évènement contraire de A, sous forme de fraction.`,
        answer: fraction(r(d - n, d)),
        traps: traps(r(d - n, d), [
          [r(n, d), 'L’évènement contraire a la probabilité 1 − P(A).'],
          [1, 'La somme P(A) + P(non A) fait 1 : chaque probabilité ne vaut pas 1.'],
        ]),
        hint: 'La probabilité du contraire vaut 1 − P(A).',
        steps: [
          `Calcule : 1 − ${frac(r(n, d))} = {${d}/${d}} − ${frac(r(n, d))}.`,
          `Simplifie le résultat.`,
          `Écris **${frac(r(d - n, d))}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 4) {
      const total = 100;
      const n = rng.pick([15, 20, 25, 30, 40, 45, 60, 70, 75, 80]);
      const pct = r(100 * n, total);
      const good = sub(r(100), pct);
      return {
        prompt: `Dans un sac de ${total} boules, ${n} sont noires. Écris en pourcentage la probabilité de ne pas tirer une boule noire.`,
        answer: num(good, '%'),
        traps: traps(good, [
          [pct, 'C’est le pourcentage de boules noires, pas de boules non noires.'],
          [n, 'Un pourcentage se ramène à 100 boules, pas au nombre de boules noires.'],
        ]),
        hint: 'Écris d’abord la probabilité de tirer une noire, en pourcentage.',
        steps: [
          `Calcule la probabilité de « noire » : ${n} ÷ ${total} × 100 = ${fmt(pct)} %.`,
          `Calcule le contraire : 100 − ${fmt(pct)}.`,
          `Écris **${fmt(good)} %**.`,
        ],
        targetSeconds: 40,
      };
    }
    const jeux = rng.pick([
      { total: 32, n: 8, nom: 'cœurs', tirer: 'un cœur' },
      { total: 52, n: 12, nom: 'figures', tirer: 'une figure' },
      { total: 32, n: 4, nom: 'as', tirer: 'un as' },
      { total: 52, n: 13, nom: 'cœurs', tirer: 'un cœur' },
      { total: 52, n: 4, nom: 'as', tirer: 'un as' },
      { total: 32, n: 12, nom: 'figures', tirer: 'une figure' },
    ] as const);
    return {
      prompt: `Un jeu de ${jeux.total} cartes contient ${jeux.n} ${jeux.nom}. Écris la probabilité de ne pas tirer ${jeux.tirer}, sous forme de fraction.`,
      answer: fraction(r(jeux.total - jeux.n, jeux.total)),
      traps: traps(r(jeux.total - jeux.n, jeux.total), [
        [r(jeux.n, jeux.total), `C’est la probabilité de tirer ${jeux.tirer}.`],
        [r(1, 2), 'Il n’y a pas la moitié de chaque sorte dans le jeu.'],
      ]),
      hint: 'La probabilité du contraire vaut 1 − P(A).',
      steps: [
        `Écris P(A) = {${jeux.n}/${jeux.total}}.`,
        `Calcule : 1 − {${jeux.n}/${jeux.total}} = {${jeux.total - jeux.n}/${jeux.total}}.`,
        `Écris **${frac(r(jeux.total - jeux.n, jeux.total))}**.`,
      ],
      targetSeconds: 40,
    };
  },
);

const deuxEpreuves = notion(
  'm4-deux-epreuves',
  'Expériences à deux épreuves',
  'Exemples simples d’expériences aléatoires à deux épreuves (par exemple, lancer de deux pièces, d’une pièce et d’un dé, de deux dés, etc.)',
  [
    'Dans une expérience à **deux épreuves**, on liste toutes les issues avec un arbre.',
    'Deux pièces : PP, PF, FP, FF, soit 4 issues **équiprobables**.',
    'Deux dés : 6 × 6 = 36 issues.',
  ],
  [
    sens(
      'usage',
      'Lancer deux pièces ou deux dés, c’est une expérience à deux épreuves.',
      'Exemples simples d’expériences aléatoires à deux épreuves',
    ),
  ],
  (rng, level): QuestionDraft => {
    if (level === 1) {
      const t = rng.pick([
        'deux « pile »',
        'deux « face »',
        '« pile » et « pile »',
        '« face » et « face »',
        '« pile » sur les deux pièces',
        '« face » sur les deux pièces',
      ]);
      return {
        prompt: `On lance deux pièces équilibrées. Écris la probabilité d’obtenir ${t}, sous forme de fraction.`,
        answer: fraction(r(1, 4)),
        traps: traps(r(1, 4), [
          [r(1, 2), 'Il y a 4 issues : PP, PF, FP, FF. Seule une convient ici.'],
          [r(1, 3), 'Deux fois la même face n’est pas une issue sur trois : liste les 4 issues.'],
        ]),
        hint: 'Liste les 4 issues : PP, PF, FP, FF.',
        steps: [
          'Écris les issues : PP, PF, FP, FF (4 issues équiprobables).',
          'Compte celles qui conviennent : une seule.',
          'Écris **{1/4}**.',
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      const target = rng.pick([
        { t: 'un « pile » et un « face »', n: 2 },
        { t: 'exactement un « pile »', n: 2 },
        { t: 'au moins un « pile »', n: 3 },
        { t: 'aucun « pile »', n: 1 },
        { t: 'deux « face »', n: 1 },
        { t: 'au plus un « face »', n: 3 },
      ]);
      return {
        prompt: `On lance deux pièces équilibrées. Écris la probabilité d’obtenir ${target.t}, sous forme de fraction.`,
        answer: fraction(r(target.n, 4)),
        traps: traps(r(target.n, 4), [
          [r(1, 3), 'Il y a 4 issues : PP, PF, FP, FF (PF et FP sont différentes).'],
          [r(1, 2), 'Compte les issues favorables sur les 4 issues.'],
        ]),
        hint: 'Liste les 4 issues : PP, PF, FP, FF.',
        steps: [
          'Écris les issues : PP, PF, FP, FF (4 issues).',
          `Compte les favorables : ${target.n}.`,
          `Écris **${frac(r(target.n, 4))}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const sum = rng.int(2, 12);
      const ways = 6 - Math.abs(7 - sum);
      return {
        prompt: `On lance deux dés équilibrés et on additionne. Écris la probabilité d’obtenir ${sum}, sous forme de fraction.`,
        answer: fraction(r(ways, 36)),
        traps: traps(r(ways, 36), [
          [r(1, 11), 'Les 11 sommes ne sont pas équiprobables : il y a 36 issues.'],
          [r(1, 6), 'Une somme ne dépend pas d’une seule face : il y a 36 issues.'],
        ]),
        hint: 'Fais un tableau 6 × 6 des sommes.',
        steps: [
          'Écris le tableau 6 × 6 des 36 issues.',
          `Compte : la somme ${sum} apparaît ${ways} fois.`,
          `Écris **${frac(r(ways, 36))}**.`,
        ],
        targetSeconds: 50,
      };
    }
    if (level === 4) {
      const face = rng.int(1, 6);
      const cote = rng.pick(['pile', 'face']);
      return {
        prompt: `On lance une pièce équilibrée puis un dé équilibré. Écris la probabilité d’obtenir « ${cote} » et un ${face}, sous forme de fraction.`,
        answer: fraction(r(1, 12)),
        traps: traps(r(1, 12), [
          [r(1, 6), 'N’oublie pas la pièce : il y a 2 × 6 = 12 issues.'],
          [r(7, 12), `« ${cote} et ${face} » n’est pas « ${cote} ou ${face} » : une seule issue convient.`],
        ]),
        hint: 'Compte d’abord toutes les issues : 2 côtés × 6 faces.',
        steps: [
          'Compte les issues : 2 × 6 = 12 issues équiprobables.',
          `Compte celles qui conviennent : une seule, « ${cote} » et ${face}.`,
          'Écris **{1/12}**.',
        ],
        targetSeconds: 50,
      };
    }
    const target = rng.pick([
      { t: 'au moins un 6', ways: 11, comment: '36 − 25 (aucun 6) = 11 issues avec au moins un 6.' },
      { t: 'au moins un 5', ways: 11, comment: '36 − 25 (aucun 5) = 11 issues avec au moins un 5.' },
      { t: 'au moins un 4', ways: 11, comment: '36 − 25 (aucun 4) = 11 issues avec au moins un 4.' },
      {
        t: 'un double (deux fois le même chiffre)',
        ways: 6,
        comment: 'Les doubles : (1,1), (2,2), …, (6,6) → 6 issues.',
      },
      { t: 'deux 6', ways: 1, comment: 'Une seule issue : (6,6).' },
      { t: 'une somme paire', ways: 18, comment: 'Dans le tableau 6 × 6, 18 sommes sur 36 sont paires.' },
    ]);
    return {
      prompt: `On lance deux dés équilibrés. Écris la probabilité d’obtenir ${target.t}, sous forme de fraction.`,
      answer: fraction(r(target.ways, 36)),
      traps: traps(r(target.ways, 36), [
        [r(1, 6), 'Il y a 36 issues, pas 6 : compte dans un tableau 6 × 6.'],
        [r(1, 3), 'Les issues ne se comptent pas sur 6 : il y a 36 couples possibles.'],
      ]),
      hint: 'Compte les issues favorables dans un tableau 6 × 6, ou utilise le contraire.',
      steps: [
        'Écris le tableau 6 × 6 : 36 issues équiprobables.',
        `Calcule les favorables : ${target.comment}`,
        `Écris **${frac(r(target.ways, 36))}**.`,
      ],
      targetSeconds: 60,
    };
  },
);

const vocabEnsembliste = notion(
  'm4-reunion-intersection',
  'Réunion, intersection, impossible',
  'Définir : complémentaire, réunion, intersection, ensemble vide (évènement impossible)',
  [
    'A ∪ B est la **réunion** (« A ou B ») : au moins l’un des deux. A ∩ B est l’**intersection** (« A et B ») : les deux à la fois.',
    'Si aucune issue ne réalise les deux, l’intersection est l’**ensemble vide** : c’est l’évènement impossible.',
  ],
  [
    sens(
      'usage',
      'Réunion et intersection décrivent une expérience avec le langage des ensembles.',
      'Au cycle 4 on formalise la notion de probabilité dans le cas fini en s’appuyant sur le langage des ensembles',
    ),
  ],
  (rng, level): QuestionDraft => {
    if (level === 1) {
      const q = rng.pick([
        {
          p: 'On lance un dé. A : « pair », B : « supérieur à 3 ». Choisis l’ensemble A ∩ B.',
          sets: 'A = {2 ; 4 ; 6}, B = {4 ; 5 ; 6}.',
          good: '{4 ; 6}',
          wrongs: [
            { label: '{2 ; 4 ; 5 ; 6}', why: 'Ce sont les issues de A ∪ B (« pair ou > 3 »).' },
            { label: 'l’ensemble vide', why: '4 et 6 sont pairs et supérieurs à 3 : l’intersection n’est pas vide.' },
          ],
        },
        {
          p: 'On lance un dé. A : « pair », B : « supérieur à 3 ». Choisis l’ensemble A ∪ B.',
          sets: 'A = {2 ; 4 ; 6}, B = {4 ; 5 ; 6}.',
          good: '{2 ; 4 ; 5 ; 6}',
          wrongs: [
            { label: '{4 ; 6}', why: 'Ce sont les issues de A ∩ B (« pair et > 3 »).' },
            { label: 'l’ensemble vide', why: '2 est pair : la réunion contient des issues.' },
          ],
        },
        {
          p: 'On lance un dé. A : « multiple de 3 », B : « inférieur à 3 ». Choisis l’ensemble A ∪ B.',
          sets: 'A = {3 ; 6}, B = {1 ; 2}.',
          good: '{1 ; 2 ; 3 ; 6}',
          wrongs: [
            { label: '{3 ; 6}', why: 'Ce sont les issues de A seul : la réunion prend aussi B.' },
            { label: 'l’ensemble vide', why: '1 et 2 réalisent B : la réunion contient des issues.' },
          ],
        },
        {
          p: 'On lance un dé. A : « multiple de 3 », B : « inférieur à 3 ». Choisis l’ensemble A ∩ B.',
          sets: 'A = {3 ; 6}, B = {1 ; 2}.',
          good: 'l’ensemble vide',
          wrongs: [
            { label: '{3 ; 6}', why: 'Ce sont les issues de A seul : aucune n’est aussi dans B.' },
            { label: '{1 ; 2}', why: 'Ce sont les issues de B seul : aucune n’est aussi dans A.' },
          ],
        },
        {
          p: 'On lance un dé. A : « impair », B : « inférieur ou égal à 3 ». Choisis l’ensemble A ∩ B.',
          sets: 'A = {1 ; 3 ; 5}, B = {1 ; 2 ; 3}.',
          good: '{1 ; 3}',
          wrongs: [
            { label: '{1 ; 2 ; 3 ; 5}', why: 'Ce sont les issues de A ∪ B (« impair ou ≤ 3 »).' },
            { label: '{5}', why: '5 est impair mais supérieur à 3 : il n’est pas dans B.' },
          ],
        },
        {
          p: 'On lance un dé. A : « impair », B : « inférieur ou égal à 3 ». Choisis l’ensemble A ∪ B.',
          sets: 'A = {1 ; 3 ; 5}, B = {1 ; 2 ; 3}.',
          good: '{1 ; 2 ; 3 ; 5}',
          wrongs: [
            { label: '{1 ; 3}', why: 'Ce sont les issues de A ∩ B (« impair et ≤ 3 »).' },
            { label: '{4 ; 6}', why: '4 et 6 ne sont ni impairs ni ≤ 3.' },
          ],
        },
      ]);
      return {
        prompt: q.p,
        ...choice(rng, q.good, q.wrongs),
        hint: '∩ : « et » (les deux à la fois) ; ∪ : « ou » (au moins un).',
        steps: [`Écris ${q.sets}`, 'Prends les issues communes, ou celles de l’un au moins.', `Choisis **${q.good}**.`],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      const q = rng.pick([
        {
          p: 'On lance un dé. A : « pair », B : « supérieur à 3 ». Combien d’issues réalisent A ∪ B ?',
          a: 4,
          w: 6,
          why: 'A ∪ B : pair ou > 3 → 2, 4, 5, 6.',
        },
        {
          p: 'On lance un dé. A : « multiple de 3 », B : « inférieur à 3 ». Combien d’issues réalisent A ∪ B ?',
          a: 4,
          w: 5,
          why: 'A ∪ B : {3, 6} ou {1, 2} → 1, 2, 3, 6.',
        },
        {
          p: 'On lance un dé. A : « impair », B : « inférieur ou égal à 3 ». Combien d’issues réalisent A ∪ B ?',
          a: 4,
          w: 6,
          why: 'A ∪ B : impair ou ≤ 3 → 1, 2, 3, 5.',
        },
        {
          p: 'On lance un dé. A : « supérieur à 4 », B : « pair ». Combien d’issues réalisent A ∪ B ?',
          a: 4,
          w: 5,
          why: 'A ∪ B : > 4 ou pair → 2, 4, 5, 6.',
        },
        {
          p: 'On lance un dé. A : « inférieur à 3 », B : « impair ». Combien d’issues réalisent A ∪ B ?',
          a: 4,
          w: 3,
          why: 'A ∪ B : < 3 ou impair → 1, 2, 3, 5 : il y a 4 issues, pas 3.',
        },
        {
          p: 'On lance un dé. A : « multiple de 4 », B : « supérieur à 4 ». Combien d’issues réalisent A ∪ B ?',
          a: 3,
          w: 2,
          why: 'A ∪ B : {4} ou {5, 6} → 4, 5, 6.',
        },
      ]);
      return {
        prompt: q.p,
        answer: num(q.a),
        traps: traps(r(q.a), [[q.w, q.why]]),
        hint: '∪ : « ou » (au moins un des deux).',
        steps: [`Écris ${q.why}`, `Compte : il y a **${q.a}** issues.`, `Écris ${q.a}.`],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const q = rng.pick([
        {
          p: 'On lance un dé. A : « pair », B : « supérieur à 3 ». Combien d’issues réalisent A ∩ B ?',
          a: 2,
          w: 4,
          why: 'A ∩ B : pair et > 3 → 4 et 6.',
        },
        {
          p: 'On lance un dé. A : « multiple de 3 », B : « inférieur à 3 ». Combien d’issues réalisent A ∩ B ?',
          a: 0,
          w: 2,
          why: 'Aucun multiple de 3 n’est inférieur à 3 : A ∩ B est vide.',
        },
        {
          p: 'On lance un dé. A : « impair », B : « inférieur ou égal à 3 ». Combien d’issues réalisent A ∩ B ?',
          a: 2,
          w: 5,
          why: 'A ∩ B : impair et ≤ 3 → 1 et 3.',
        },
        {
          p: 'On lance un dé. A : « supérieur à 4 », B : « pair ». Combien d’issues réalisent A ∩ B ?',
          a: 1,
          w: 5,
          why: 'A ∩ B : > 4 et pair → 6 seul.',
        },
        {
          p: 'On lance un dé. A : « inférieur à 3 », B : « impair ». Combien d’issues réalisent A ∩ B ?',
          a: 1,
          w: 3,
          why: 'A ∩ B : < 3 et impair → 1 seul.',
        },
        {
          p: 'On lance un dé. A : « multiple de 4 », B : « pair ». Combien d’issues réalisent A ∩ B ?',
          a: 1,
          w: 3,
          why: 'A ∩ B : multiple de 4 et pair → 4 seul.',
        },
      ]);
      return {
        prompt: q.p,
        answer: num(q.a),
        traps: traps(r(q.a), [[q.w, q.why]]),
        hint: '∩ : « et » (les deux à la fois).',
        steps: [`Écris ${q.why}`, `Compte : il y a **${q.a}** issue${q.a > 1 ? 's' : ''}.`, `Écris ${q.a}.`],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      const q = rng.pick([
        {
          a: 'obtenir 1',
          b: 'obtenir un nombre pair',
          aSet: '1',
          bSet: '2 ; 4 ; 6',
          why: '1 n’est pas pair : aucune issue ne réalise les deux.',
        },
        {
          a: 'obtenir 6',
          b: 'obtenir un nombre impair',
          aSet: '6',
          bSet: '1 ; 3 ; 5',
          why: '6 n’est pas impair : aucune issue ne réalise les deux.',
        },
        {
          a: 'obtenir 2',
          b: 'obtenir un nombre supérieur à 4',
          aSet: '2',
          bSet: '5 ; 6',
          why: '2 n’est pas supérieur à 4 : aucune issue ne réalise les deux.',
        },
        {
          a: 'obtenir 5',
          b: 'obtenir un nombre pair',
          aSet: '5',
          bSet: '2 ; 4 ; 6',
          why: '5 n’est pas pair : aucune issue ne réalise les deux.',
        },
        {
          a: 'obtenir 3',
          b: 'obtenir un multiple de 4',
          aSet: '3',
          bSet: '4',
          why: '3 n’est pas multiple de 4 : aucune issue ne réalise les deux.',
        },
        {
          a: 'obtenir 4',
          b: 'obtenir un nombre impair',
          aSet: '4',
          bSet: '1 ; 3 ; 5',
          why: '4 n’est pas impair : aucune issue ne réalise les deux.',
        },
      ]);
      return {
        prompt: `On lance un dé. A : « ${q.a} ». B : « ${q.b} ». Combien d’issues réalisent A ∩ B ?`,
        answer: num(0),
        traps: traps(r(0), [
          [1, q.why],
          [3, 'La moitié des faces vérifient B, mais aucune ne vérifie A en même temps.'],
        ]),
        hint: 'Une issue de A ∩ B doit réaliser A et B en même temps.',
        steps: [
          `Écris A = {${q.aSet}} et B = {${q.bSet}}.`,
          'Vérifie : aucun élément commun.',
          'Écris **0** : c’est l’ensemble vide, l’évènement impossible.',
        ],
        targetSeconds: 40,
      };
    }
    const foot = rng.int(10, 14);
    const basket = rng.int(7, 11);
    const lesDeux = rng.int(3, Math.min(foot, basket) - 1);
    const union = foot + basket - lesDeux;
    const total = rng.int(union + 1, union + 5);
    return {
      prompt: `Dans une classe de ${total} élèves, ${foot} font du foot (A) et ${basket} du basket (B), dont ${lesDeux} font les deux. Combien réalisent A ∪ B ?`,
      answer: num(union),
      traps: traps(r(union), [
        [foot + basket, `${foot} + ${basket} compte les ${lesDeux} élèves « les deux » deux fois.`],
        [foot - lesDeux, 'Ce sont seulement ceux qui font du foot sans basket.'],
      ]),
      hint: 'A ∪ B : ceux qui font foot ou basket, sans compter deux fois les deux.',
      steps: [
        `Compte : ${foot} + ${basket} − ${lesDeux} (ceux qui font les deux, comptés une fois).`,
        'Fais le calcul.',
        `Écris **${union}**.`,
      ],
      targetSeconds: 50,
    };
  },
);

export const probabilites = C(
  'm4-probabilites',
  'donnees',
  'Probabilités',
  [contraire, deuxEpreuves, vocabEnsembliste],
  bossOf(
    [
      S(
        'm4-boss-probas-menu',
        'Problème : le menu surprise',
        'Exemples simples d’expériences aléatoires à deux épreuves',
        ['2 entrées et 3 plats : 2 × 3 = 6 menus possibles, chacun avec la probabilité {1/6}.'],
        (rng) => {
          const e = rng.int(2, 4);
          const p = rng.int(2, 5);
          return {
            prompt: `Une cantine tire au hasard une entrée parmi ${e} et un plat parmi ${p}. Quelle est la probabilité d’avoir exactement ton entrée et ton plat préférés ?`,
            answer: fraction(r(1, e * p)),
            traps: traps(r(1, e * p), [[r(1, e + p), `On multiplie les choix : ${e} × ${p} menus.`]]),
            hint: 'Combien de menus différents sont possibles ?',
            steps: [`${e} × ${p} = ${e * p} menus équiprobables.`, `Un seul convient : **{1/${e * p}}**.`],
            targetSeconds: 40,
          };
        },
      ),
      S(
        'm4-boss-probas-sondage',
        'Problème : la loterie',
        'Calculer la probabilité d’un évènement et de l’évènement contraire',
        ['P(au moins un) = 1 − P(aucun).'],
        (rng) => {
          const p = rng.pick([r(1, 4), r(1, 5), r(2, 5)]);
          const q = r(p.d - p.n, p.d);
          const both = mul(q, q);
          const atLeast = r(both.d - both.n, both.d);
          return {
            prompt: `À chaque tirage, la probabilité de gagner est ${frac(p)}. On joue deux fois (tirages indépendants). Quelle est la probabilité de gagner au moins une fois ?`,
            answer: fraction(atLeast),
            traps: traps(atLeast, [
              [mul(p, r(2)), 'On ne double pas : calcule d’abord la probabilité de perdre les deux fois.'],
            ]),
            hint: 'Calcule la probabilité de perdre deux fois, puis prends le contraire.',
            steps: [
              `Perdre une fois : ${frac(q)} ; deux fois : ${frac(q)} × ${frac(q)} = ${frac(both)}.`,
              `Au moins une victoire : 1 − ${frac(both)} = **${frac(atLeast)}**.`,
            ],
            targetSeconds: 60,
          };
        },
      ),
    ],
    [
      S(
        'm4-boss-probas-piege',
        'Piège : 2 issues, 1 chance sur 2 ?',
        'Calculer la probabilité d’un évènement et de l’évènement contraire',
        ['Deux issues ne veut pas dire une chance sur deux : tout dépend si elles sont équiprobables.'],
        (rng) => {
          const red = rng.int(1, 3);
          const blue = rng.int(red + 2, 9);
          return {
            prompt: `Un sac contient ${red} boule${red > 1 ? 's' : ''} rouge${red > 1 ? 's' : ''} et ${blue} bleues. Tirer une rouge : est-ce une chance sur deux, puisqu’il y a deux couleurs ?`,
            ...choice(rng, `Non : ${frac(r(red, red + blue))}`, [
              { label: 'Oui : {1/2}', why: 'Les deux couleurs n’ont pas autant de boules.' },
            ]),
            hint: 'Compte les boules, pas les couleurs.',
            steps: [
              `${red} rouge${red > 1 ? 's' : ''} sur ${red + blue} boules.`,
              `**Non : ${frac(r(red, red + blue))}**.`,
            ],
            targetSeconds: 25,
          };
        },
      ),
    ],
  ),
);
