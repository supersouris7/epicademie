import { choice, fraction, num, traps } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import { fmt, frac, r } from '../../rational.ts';
import type { Level, QuestionDraft, Rich, Sens, SensType, Skill } from '../../types.ts';
import { bossOf } from '../kit.ts';
import { S, C } from './commun.ts';

/**
 * Lot ma-3e-n04 : les notions du chapitre « Probabilités » passent à 5 niveaux.
 * Programme de 3e en vigueur pour le brevet : cycle 4 (BOEN n° 31 du 30 juillet 2020, version Éduscol),
 * extrait « Troisième — Probabilités ».
 */
const PROG = 'cycle4-2020';

/** Phrase de « sens » appuyée sur un passage exact du programme du cycle 4 (2020). */
const sens = (type: SensType, text: string, citation: string): Sens => ({ type, text, source: PROG, citation });

/** Notion existante portée à 5 niveaux : identifiant conservé, version 2, sens et sources du registre. */
const N5 = (
  id: string,
  title: string,
  objective: string,
  memo: readonly Rich[],
  why: Sens | readonly Sens[],
  generate: (rng: Rng, level: Level) => QuestionDraft,
  options?: Parameters<typeof S>[5],
): Skill => {
  const s = S(id, title, objective, memo, generate, options);
  const list: readonly Sens[] = Array.isArray(why) ? (why as readonly Sens[]) : [why as Sens];
  return { ...s, levels: 5, version: 2, sens: list, lesson: { ...s.lesson, sources: [PROG, 'maths-cycle4-2026'] } };
};

// ——— Probabilités ———

const reunion = N5(
  'm3-proba-reunion',
  'P(A ou B)',
  'Connaitre et savoir appliquer la relation P(A ∪ B) + P(A ∩ B) = P(A) + P(B)',
  [
    'Pour deux **événements** A et B : P(A ou B) = P(A) + P(B) − P(A et B), l’**intersection**.',
    'Si A et B sont incompatibles (ils ne peuvent pas arriver ensemble), P(A ou B) = P(A) + P(B).',
  ],
  sens(
    'usage',
    'P(A ou B) calcule la probabilité de « foot ou basket » quand on choisit un élève au hasard.',
    'Connaitre et savoir appliquer la relation 𝑃(𝐴 ∪ 𝐵) + 𝑃(𝐴 ∩ 𝐵) = 𝑃(𝐴) + 𝑃(𝐵).',
  ),
  (rng, level) => {
    if (level === 1 || level === 2) {
      const a = rng.int(2, 4);
      const b = rng.int(2, 4);
      const d = 10;
      const res = r(a + b, d);
      if (level === 1) {
        return {
          prompt: `P(A) = {${a}/${d}}, P(B) = {${b}/${d}} et A et B sont incompatibles. Choisis P(A ou B).`,
          ...choice(rng, `{${a + b}/${d}}`, [
            { label: `{${a}/${d}}`, why: 'Il manque la probabilité de B.' },
            { label: `{${b}/${d}}`, why: 'Il manque la probabilité de A.' },
          ]),
          hint: 'Incompatibles : on additionne directement.',
          steps: [
            'Vérifie que A et B sont incompatibles : pas de double compte.',
            `Additionne : {${a}/${d}} + {${b}/${d}}.`,
            `Conclus : P(A ou B) = **{${a + b}/${d}}**.`,
          ],
          targetSeconds: 30,
        };
      }
      return {
        prompt: `P(A) = {${a}/${d}}, P(B) = {${b}/${d}} et A et B sont incompatibles. Donne P(A ou B).`,
        answer: fraction(res),
        traps: traps(res, [
          [r(a, d), 'Il manque la probabilité de B.'],
          [r(a * b, d * d), 'Des événements incompatibles ne se multiplient pas : on additionne.'],
        ]),
        hint: 'Incompatibles : on additionne directement.',
        steps: [
          'Vérifie que A et B sont incompatibles : pas de double compte.',
          `Additionne : {${a}/${d}} + {${b}/${d}} = {${a + b}/${d}}.`,
          `Conclus : P(A ou B) = **{${fmt(res)}}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const a = rng.int(2, 5);
      const b = rng.int(2, 5);
      const ab = rng.int(1, Math.min(a, b) - 1 || 1);
      const d = 10;
      const res = r(a + b - ab, d);
      return {
        prompt: `P(A) = ${fmt(r(a, d))}, P(B) = ${fmt(r(b, d))} et P(A et B) = ${fmt(r(ab, d))}. Calcule P(A ou B).`,
        answer: num(res),
        traps: traps(res, [
          [r(a + b, d), 'P(A et B) a été comptée deux fois : il faut l’enlever.'],
          [r(ab, d), 'P(A et B) seule ne répond pas à « A ou B ».'],
        ]),
        hint: 'P(A ou B) = P(A) + P(B) − P(A et B).',
        steps: [
          'Additionne P(A) et P(B).',
          `Enlève ce qui est compté deux fois : − ${fmt(r(ab, d))}.`,
          `Conclus : = **${fmt(res)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      const n = 30;
      const f = rng.int(10, 18);
      const b = rng.int(6, 12);
      const both = rng.int(2, Math.min(f, b) - 1);
      const res = r(f + b - both, n);
      return {
        prompt: `Dans une classe de ${n} élèves, ${f} font du foot, ${b} du basket et ${both} les deux. On choisit un élève au hasard : probabilité qu’il fasse du foot ou du basket ?`,
        answer: fraction(res),
        traps: traps(res, [
          [r(f + b, n), `Les ${both} élèves qui font les deux sont comptés deux fois.`],
          [r(f, n), 'Il manque les basketteurs.'],
        ]),
        hint: 'Foot + basket − les deux.',
        steps: [
          `Compte les élèves concernés : ${f} + ${b} − ${both} = ${f + b - both}.`,
          `Divise par l’effectif total ${n}.`,
          `Conclus : la probabilité vaut **${frac(res)}**.`,
        ],
        targetSeconds: 50,
      };
    }
    const a = rng.int(3, 5);
    const b = rng.int(4, 6);
    const ab = rng.int(1, Math.min(a, b) - 1);
    const d = 10;
    const u = a + b - ab;
    const res = r(ab, d);
    return {
      prompt: `P(A ou B) = ${fmt(r(u, d))}, P(A) = ${fmt(r(a, d))} et P(B) = ${fmt(r(b, d))}. Que vaut P(A et B) ?`,
      answer: fraction(res),
      traps: traps(res, [
        [r(a + b, d), 'P(A et B) = P(A) + P(B) − P(A ou B), pas la somme seule.'],
        [r(u, d), 'P(A ou B) seule ne donne pas l’intersection.'],
      ]),
      hint: 'Réarrange la formule : P(A et B) = P(A) + P(B) − P(A ou B).',
      steps: [
        `Additionne P(A) et P(B) : ${fmt(r(a, d))} + ${fmt(r(b, d))}.`,
        `Soustrais P(A ou B) : − ${fmt(r(u, d))}.`,
        `Conclus : P(A et B) = **${frac(res)}**.`,
      ],
      targetSeconds: 45,
    };
  },
);

const independantes = N5(
  'm3-independantes',
  'Expériences indépendantes',
  'Simuler des expériences aléatoires indépendantes',
  [
    'Deux épreuves **indépendantes** : le résultat de l’une ne change pas l’autre, on multiplie les probabilités.',
    'Deux dés lancés : P(deux 6) = {1/6} × {1/6} = {1/36}.',
  ],
  sens(
    'usage',
    'Multiplier les probabilités sert pour les lancers successifs ou les tirages avec remise, comme un code à chiffres.',
    'Simuler des expériences aléatoires indépendantes.',
  ),
  (rng, level) => {
    if (level === 1) {
      const v = rng.int(1, 6);
      return {
        prompt: `On lance deux fois un dé équilibré. Choisis la probabilité d’obtenir deux ${v}.`,
        ...choice(rng, '{1/36}', [
          { label: '{1/6}', why: `Un seul ${v} est demandé : il en faut deux.` },
          { label: '{1/3}', why: `Il y a une seule issue « deux ${v} » sur 36, pas 1 sur 3.` },
        ]),
        hint: 'Les deux lancers sont indépendants : on multiplie.',
        steps: [
          `Cherche la probabilité d’un ${v} à un lancer : {1/6}.`,
          'Multiplie par celle du second lancer : {1/6} × {1/6}.',
          'Conclus : **{1/36}**.',
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      const q = rng.pick([
        { p: 'On lance deux fois un dé. Probabilité d’obtenir deux 6 ?', a: r(1, 36), w: r(1, 3) },
        { p: 'On lance trois fois une pièce. Probabilité d’obtenir trois « face » ?', a: r(1, 8), w: r(3, 8) },
        { p: 'On lance un dé et une pièce. Probabilité d’obtenir 6 et « pile » ?', a: r(1, 12), w: r(1, 2) },
        { p: 'On lance deux pièces. Probabilité d’obtenir « pile » puis « face » ?', a: r(1, 4), w: r(1, 2) },
        { p: 'On lance trois fois un dé. Probabilité d’obtenir trois 5 ?', a: r(1, 216), w: r(1, 36) },
        {
          p: 'On lance une pièce, un dé, une pièce. Probabilité d’obtenir « pile », 6, « pile » ?',
          a: r(1, 24),
          w: r(1, 12),
        },
      ]);
      return {
        prompt: q.p,
        answer: fraction(q.a),
        traps: traps(q.a, [[q.w, 'Pour des épreuves indépendantes à la suite, on **multiplie** les probabilités.']]),
        hint: 'Multiplie les probabilités de chaque épreuve.',
        steps: [
          'Vérifie que les deux épreuves sont bien indépendantes.',
          'Multiplie les probabilités de chaque épreuve.',
          `Conclus : **${frac(q.a)}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const piece = rng.int(0, 1) === 1;
      const cible = piece ? rng.pick(['« pile »', '« face »']) : `le ${rng.int(1, 6)}`;
      const p = piece ? r(1, 2) : r(1, 6);
      const n = piece ? 3 : rng.pick([3, 4]);
      const res = r(p.n ** n, p.d ** n);
      return {
        prompt: piece
          ? `On lance ${n} fois une pièce équilibrée. Donne la probabilité d’obtenir ${cible} à chaque lancer.`
          : `On lance ${n} fois un dé équilibré. Donne la probabilité d’obtenir ${cible} à chaque lancer.`,
        answer: fraction(res),
        traps: traps(res, [
          [r(p.n * n, p.d), 'On multiplie les probabilités des lancers, on ne les additionne pas.'],
          [p, 'Un seul lancer a cette probabilité ; il y en a ' + String(n) + '.'],
        ]),
        hint: `Multiplie ${piece ? '1/2' : '1/6'} par lui-même ${n} fois.`,
        steps: [
          `Cherche la probabilité de ${cible} à un lancer : ${piece ? '{1/2}' : '{1/6}'}.`,
          `Multiplie cette probabilité ${n} fois.`,
          `Conclus : **${frac(res)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      const rouges = rng.int(2, 4);
      const total = rouges + rng.int(2, 3);
      const res = r(rouges * rouges, total * total);
      return {
        prompt: `Une urne contient ${rouges} boules rouges et ${total - rouges} bleues. On tire une boule, on la remet, puis on tire une autre. Donne la probabilité d’avoir deux rouges.`,
        answer: fraction(res),
        traps: traps(res, [
          [
            r(rouges * (rouges - 1), total * (total - 1)),
            `Sans remise, ce serait {${rouges * (rouges - 1)}/${total * (total - 1)}} ; ici on remet la boule.`,
          ],
          [r(rouges + rouges, total + total), 'On multiplie les probabilités, on ne les additionne pas.'],
        ]),
        hint: 'La remise rend les deux tirages indépendants : même probabilité deux fois.',
        steps: [
          `Cherche la probabilité d’une rouge : {${rouges}/${total}}.`,
          `Multiplie-la par elle-même (la boule est remise).`,
          `Conclus : **${frac(res)}**.`,
        ],
        targetSeconds: 45,
      };
    }
    const ctx = rng.pick([
      { p: 'Au service, Léo réussit 3 fois sur 4 en moyenne', a: 3, b: 4, sujet: 'ses deux premiers services' },
      { p: 'Au panier, Nina marque 2 fois sur 3', a: 2, b: 3, sujet: 'ses deux premiers paniers' },
      { p: 'Aux fléchettes, Sacha touche la cible 4 fois sur 5', a: 4, b: 5, sujet: 'ses deux premiers lancers' },
      { p: 'Aux lancers francs, Maël marque 5 fois sur 8', a: 5, b: 8, sujet: 'ses deux premiers lancers francs' },
      { p: 'Aux penalties, Zoé en marque 3 fois sur 5', a: 3, b: 5, sujet: 'ses deux premiers penalties' },
      { p: 'Au bowling, Tao fait un strike 1 fois sur 2', a: 1, b: 2, sujet: 'ses deux premiers lancers' },
    ]);
    const res = r(ctx.a * ctx.a, ctx.b * ctx.b);
    return {
      prompt: `${ctx.p}. Probabilité de réussir ${ctx.sujet} ?`,
      answer: fraction(res),
      traps: traps(res, [
        [r(ctx.a, ctx.b * 2), 'On multiplie {a/b} par {a/b}, on ne divise pas.'],
        [r(ctx.a, ctx.b), 'Un seul essai a cette probabilité ; il y en a deux.'],
      ]),
      hint: `Multiplie {${ctx.a}/${ctx.b}} par {${ctx.a}/${ctx.b}}.`,
      steps: [
        `Cherche la probabilité d’un succès : {${ctx.a}/${ctx.b}}.`,
        `Multiplie-la par elle-même : deux succès indépendants.`,
        `Conclus : **${frac(res)}**.`,
      ],
      targetSeconds: 45,
    };
  },
);

const stabilisation = N5(
  'm3-stabilisation',
  'Fréquence et probabilité',
  'Observer la stabilisation des fréquences lorsqu’on augmente le nombre de répétitions de l’expérience aléatoire, faire le lien entre fréquence et probabilité selon le nombre de répétitions',
  [
    'Quand on répète beaucoup une expérience, la **fréquence** observée se **stabilise** autour de la probabilité.',
    'Avec assez de répétitions, on estime la probabilité par la fréquence observée.',
  ],
  sens(
    'savais-tu',
    'Sur 10 000 naissances, environ 5 100 garçons : la fréquence observée estime la probabilité.',
    'Dans d’autres cas, un modèle probabiliste peut être construit à partir de fréquences observées (par exemple : sexe d’un enfant à la naissance) en s’appuyant sur l’idée de stabilisation des fréquences (loi des grands nombres).',
  ),
  (rng, level) => {
    if (level === 1) {
      const n = 1000;
      const k = rng.int(460, 540);
      const f = r(k, n);
      return {
        prompt: `Une pièce équilibrée est lancée ${n} fois : ${k} « pile ». Estime la probabilité de « pile » (en décimale). Choisis.`,
        ...choice(rng, fmt(f), [
          { label: String(k), why: 'Une probabilité est entre 0 et 1 : c’est la fréquence qui vaut ce nombre.' },
          { label: '0,5', why: 'Ne réponds pas au hasard : calcule la fréquence observée.' },
        ]),
        hint: `Fréquence = ${k} ÷ ${n}.`,
        steps: [
          `Divise le nombre de « pile » par le nombre de lancers : ${k} ÷ ${n}.`,
          `Calcule la fréquence observée.`,
          `Conclus : on estime à **${fmt(f)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 2) {
      const n = rng.pick([1000, 2000]);
      const k = rng.int(Math.round(n * 0.4), Math.round(n * 0.6));
      const f = r(k, n);
      return {
        prompt: `Un dé est lancé ${n} fois : le 6 sort ${k} fois. Donne la fréquence d’apparition du 6 (en écriture décimale).`,
        answer: num(f),
        traps: traps(f, [[r(1, 6), 'La fréquence observée n’est pas forcément la probabilité théorique {1/6}.']]),
        hint: `Fréquence = ${k} ÷ ${n}.`,
        steps: [
          `Divise : ${k} ÷ ${n}.`,
          `Écris le résultat en décimale.`,
          `Conclus : la fréquence vaut **${fmt(f)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      const n = rng.pick([1000, 2000, 5000]);
      const p = rng.pick([r(1, 4), r(1, 5), r(3, 10), r(2, 5)]);
      const k = Math.round((n * p.n) / p.d) + rng.int(-Math.max(1, n / 100), Math.max(1, n / 100));
      const f = r(k, n);
      return {
        prompt: `Une punaise lancée ${n} fois tombe ${k} fois sur la pointe. Quelle probabilité peut-on estimer (en écriture décimale) ?`,
        answer: num(f),
        traps: traps(f, [[r(1, 2), 'La punaise n’est pas une pièce : on estime avec la fréquence observée.']]),
        hint: `Fréquence = ${k} ÷ ${n}.`,
        steps: [
          'Retiens : avec beaucoup de lancers, la fréquence approche la probabilité.',
          `Calcule : ${k} ÷ ${n}.`,
          `Conclus : on estime **${fmt(f)}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      const n1 = 20;
      const k1 = rng.int(8, 14);
      const n2 = 2000;
      const k2 = rng.int(940, 1060);
      const f1 = r(k1, n1);
      const f2 = r(k2, n2);
      return {
        prompt: `Deux expériences avec la même pièce : ${n1} lancers donnent ${k1} « pile » (fréquence ${fmt(f1)}) ; ${n2} lancers donnent ${k2} « pile » (fréquence ${fmt(f2)}). Laquelle estime le mieux la probabilité de « pile » ?`,
        ...choice(rng, `L’expérience à ${n2} lancers`, [
          { label: `L’expérience à ${n1} lancers`, why: 'Avec peu de répétitions, la fréquence fluctue beaucoup.' },
          { label: 'Les deux estiment aussi bien', why: 'Plus il y a de répétitions, plus la fréquence se stabilise.' },
        ]),
        hint: 'La fréquence se stabilise quand le nombre de répétitions augmente.',
        steps: [
          'Compare les nombres de répétitions : 20 contre 2000.',
          'Retiens : avec 2000 lancers, la fréquence est proche de la probabilité.',
          `Réponds : **l’expérience à ${n2} lancers**.`,
        ],
        targetSeconds: 40,
      };
    }
    const n = rng.pick([5000, 10000, 20000]);
    const k = Math.round(n / 2) + rng.int(-Math.round(n / 50), Math.round(n / 50));
    const f = r(k, n);
    return {
      prompt: `Sur ${n} naissances, ${k} sont des garçons. Donne la probabilité estimée qu’un enfant soit un garçon (en écriture décimale).`,
      answer: num(f),
      traps: traps(f, [
        [r(1, 2), 'Ne réponds pas 0,5 d’avance : estime avec la fréquence observée.'],
        [r(k), 'Une probabilité est entre 0 et 1.'],
      ]),
      hint: `Fréquence des garçons = ${k} ÷ ${n}.`,
      steps: [
        `Divise le nombre de garçons par le nombre de naissances : ${k} ÷ ${n}.`,
        'Retiens : avec tant de naissances, la fréquence estime bien la probabilité.',
        `Conclus : ≈ **${fmt(f)}**.`,
      ],
      targetSeconds: 40,
    };
  },
  { advice: 'calculatrice' },
);

export const probabilites = C(
  'm3-probabilites',
  'donnees',
  'Probabilités',
  [reunion, independantes, stabilisation],
  bossOf(
    [
      S(
        'm3-boss-probas-code',
        'Problème : le cadenas',
        'Simuler des expériences aléatoires indépendantes',
        ['Un code à 3 chiffres (de 0 à 9) : 10 × 10 × 10 = 1 000 codes possibles.'],
        (rng) => {
          const n = rng.int(2, 4);
          return {
            prompt: `Un cadenas a un code de ${n} chiffres (chacun de 0 à 9). En tapant un code au hasard, quelle est la probabilité de l’ouvrir du premier coup ?`,
            answer: fraction(r(1, 10 ** n)),
            traps: traps(r(1, 10 ** n), [[r(1, 10 * n), `Il y a 10 choix pour chaque chiffre : 10^${n} codes.`]]),
            hint: 'Combien de codes différents ?',
            steps: [`10^${n} = ${fmt(r(10 ** n))} codes, un seul est bon.`, `Probabilité : **{1/${10 ** n}}**.`],
            targetSeconds: 40,
          };
        },
      ),
      S(
        'm3-boss-probas-sport',
        'Problème : les sports',
        'Connaitre et savoir appliquer la relation P(A ∪ B) + P(A ∩ B) = P(A) + P(B)',
        ['P(foot ou basket) = P(foot) + P(basket) − P(les deux).'],
        (rng) => {
          const n = 30;
          const f = rng.int(10, 18);
          const b = rng.int(6, 12);
          const both = rng.int(2, 5);
          const res = r(f + b - both, n);
          return {
            prompt: `Dans une classe de ${n} élèves, ${f} font du foot, ${b} du basket et ${both} les deux. On choisit un élève au hasard : probabilité qu’il fasse du foot ou du basket ?`,
            answer: fraction(res),
            traps: traps(res, [[r(f + b, n), `Les ${both} élèves qui font les deux sont comptés deux fois.`]]),
            hint: 'Foot + basket − les deux.',
            steps: [`${f} + ${b} − ${both} = ${f + b - both} élèves.`, `Probabilité : **${frac(res)}**.`],
            targetSeconds: 50,
          };
        },
      ),
    ],
    [
      S(
        'm3-boss-probas-piege',
        'Piège : l’erreur de d’Alembert',
        'Simuler des expériences aléatoires indépendantes',
        ['Avec deux pièces, il y a 4 issues (PP, PF, FP, FF), pas 3 : « une de chaque » a une probabilité {1/2}.'],
        (rng) => ({
          prompt: 'On lance deux pièces. Probabilité d’obtenir un « pile » et un « face » ?',
          ...choice(rng, '{1/2}', [
            { label: '{1/3}', why: 'PF et FP sont deux issues différentes : 4 issues en tout.' },
            { label: '{1/4}', why: 'Deux issues conviennent : PF et FP.' },
          ]),
          hint: 'Liste les 4 issues : PP, PF, FP, FF.',
          steps: ['Issues : PP, PF, FP, FF.', 'PF et FP conviennent : **{1/2}**.'],
          targetSeconds: 25,
        }),
      ),
    ],
  ),
);
