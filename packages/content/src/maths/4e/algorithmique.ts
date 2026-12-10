import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import type { Block } from '../../types.ts';
import { bossOf, MINUS, NAMES, sgn } from '../kit.ts';
import { S, C } from './commun.ts';
import { notion, SENS } from './n06.ts';

// ——— Algorithmique ———

const conditionnelle = notion(
  'm4-conditionnelle',
  'Instruction conditionnelle',
  'Écrire des instructions conditionnelles',
  [
    '« si condition alors X sinon Y » : le programme teste la **condition**, puis choisit X ou Y.',
    '« si réponse > 10 » est faux pour 10 : il faudrait « ≥ ».',
  ],
  [SENS.conditionnelle],
  (rng, level) => {
    if (level === 1) return condN1(rng);
    if (level === 2) return condN2(rng);
    if (level === 3) return condN3(rng);
    if (level === 4) return condN4(rng);
    return condN5(rng);
  },
);

function condN1(rng: Rng): QuestionDraft {
  {
    const limit = rng.int(10, 20);
    const n = rng.int(1, 30);
    const program: Block[] = [
      { op: 'ask', text: 'Quel nombre ?', answer: n },
      {
        op: 'if',
        cond: `réponse > ${limit}`,
        then: [{ op: 'say', expr: 'réponse − 10' }],
        else: [{ op: 'say', expr: 'réponse × 2' }],
      },
    ];
    const res = n > limit ? n - 10 : n * 2;
    return {
      prompt: `On répond ${n}. Que dit le lutin ?`,
      figure: { kind: 'blocks', program },
      answer: num(res),
      traps: traps(r(res), [
        [n > limit ? n * 2 : n - 10, `${n} > ${limit} est ${n > limit ? 'vrai' : 'faux'} : regarde le bon bloc.`],
      ]),
      hint: `Vérifie d’abord : ${n} > ${limit} ?`,
      steps: [
        `Compare : ${n} > ${limit} est ${n > limit ? 'vrai' : 'faux'}.`,
        `Choisis le bloc « ${n > limit ? 'alors' : 'sinon'} ».`,
        `Conclus : le lutin dit **${sgn(res)}**.`,
      ],
      targetSeconds: 30,
    };
  }
}

function condN2(rng: Rng): QuestionDraft {
  {
    const limit = rng.int(10, 20);
    const n = rng.int(1, 30);
    const program: Block[] = [
      { op: 'ask', text: 'Quel nombre ?', answer: n },
      {
        op: 'if',
        cond: `réponse < ${limit}`,
        then: [{ op: 'say', expr: 'réponse × 3' }],
        else: [{ op: 'say', expr: 'réponse + 7' }],
      },
    ];
    const res = n < limit ? n * 3 : n + 7;
    return {
      prompt: `Le lutin reçoit ${n}. Que répond-il ?`,
      figure: { kind: 'blocks', program },
      answer: num(res),
      traps: traps(r(res), [
        [n < limit ? n + 7 : n * 3, `${n} < ${limit} est ${n < limit ? 'vrai' : 'faux'} : regarde le bon bloc.`],
        [n, 'Le bloc « alors » calcule, il ne renvoie pas la réponse telle quelle.'],
      ]),
      hint: `Vérifie d’abord : ${n} < ${limit} ?`,
      steps: [
        `Compare : ${n} < ${limit} est ${n < limit ? 'vrai' : 'faux'}.`,
        `Choisis le bloc « ${n < limit ? 'alors' : 'sinon'} ».`,
        `Conclus : le lutin répond **${sgn(res)}**.`,
      ],
      targetSeconds: 30,
    };
  }
}

function condN3(rng: Rng): QuestionDraft {
  {
    // Test d’égalité, valeur limite atteinte.
    const limit = rng.int(5, 15);
    const program: Block[] = [
      { op: 'ask', text: 'Un nombre ?', answer: limit },
      {
        op: 'if',
        cond: `réponse = ${limit}`,
        then: [{ op: 'say', expr: `réponse × ${limit}` }],
        else: [{ op: 'say', expr: '0' }],
      },
    ];
    return {
      prompt: `On entre ${limit}. Quelle est la sortie du lutin ?`,
      figure: { kind: 'blocks', program },
      answer: num(limit * limit),
      traps: traps(r(limit * limit), [
        [0, `${limit} = ${limit} est vrai : choisis le bloc « alors », pas « sinon ».`],
        [limit, `Le bloc « alors » multiplie la réponse par ${limit}.`],
      ]),
      hint: `${limit} = ${limit} : que vaut cette condition ?`,
      steps: [
        `Vérifie : ${limit} = ${limit} est vrai.`,
        `Choisis le bloc « alors » : ${limit} × ${limit}.`,
        `Conclus : le lutin dit **${limit * limit}**.`,
      ],
      targetSeconds: 30,
    };
  }
}

function condN4(rng: Rng): QuestionDraft {
  {
    // La condition porte sur une variable, avec un piège « strictement ».
    const limit = rng.int(10, 20);
    const program: Block[] = [
      { op: 'ask', text: 'Ton âge ?', answer: limit },
      { op: 'set', variable: 'âge', expr: 'réponse' },
      {
        op: 'if',
        cond: `âge > ${limit}`,
        then: [{ op: 'say', expr: '1' }],
        else: [{ op: 'say', expr: '0' }],
      },
    ];
    return {
      prompt: `On répond ${limit} ans. Le lutin dit 1 pour « tarif plein » et 0 pour « tarif réduit ». Que dit-il ?`,
      figure: { kind: 'blocks', program },
      answer: num(0),
      traps: traps(r(0), [
        [1, `${limit} > ${limit} est faux : ${limit} n’est pas strictement plus grand que lui-même.`],
        [limit, 'Le lutin répond 1 ou 0, pas l’âge.'],
      ]),
      hint: `La condition est « strictement plus grand » : ${limit} > ${limit} ?`,
      steps: [
        `Remplace âge par ${limit} dans la condition.`,
        `Vérifie : ${limit} > ${limit} est faux.`,
        `Conclus : choisis « sinon », le lutin dit **0**.`,
      ],
      targetSeconds: 35,
    };
  }
}

// Niveau 5 : deux seuils imbriqués (tarif selon l’âge).
function condN5(rng: Rng): QuestionDraft {
  {
    const p1 = rng.int(8, 12); // enfant
    const p2 = rng.int(13, 18); // adulte
    const p3 = rng.int(5, 7); // senior
    const age = rng.pick([rng.int(3, p1 - 1), rng.int(p1, p2 - 1), rng.int(p2 + 47, p2 + 60)]);
    const program: Block[] = [
      { op: 'ask', text: 'Ton âge ?', answer: age },
      {
        op: 'if',
        cond: `réponse < ${p1}`,
        then: [{ op: 'say', expr: String(p1 - 3) }],
        else: [
          {
            op: 'if',
            cond: `réponse >= ${p2}`,
            then: [{ op: 'say', expr: String(p3) }],
            else: [{ op: 'say', expr: String(p2) }],
          },
        ],
      },
    ];
    const res = age < p1 ? p1 - 3 : age >= p2 ? p3 : p2;
    return {
      prompt: `${rng.pick(NAMES)} a ${age} ans. Quel tarif le lutin applique-t-il (${p1 - 3} €, ${p2} € ou ${p3} €) ?`,
      figure: { kind: 'blocks', program },
      answer: num(res, '€'),
      traps: traps(r(res), [
        [
          age < p1 ? p2 : res === p2 ? p3 : p2,
          `${age} < ${p1} est ${age < p1 ? 'vrai' : 'faux'} ; ${age} >= ${p2} est ${age >= p2 ? 'vrai' : 'faux'}.`,
        ],
        [age < p1 ? p3 : p1 - 3, 'Suis les blocs dans l’ordre : teste d’abord le premier « si ».'],
      ]),
      hint: `Vérifie d’abord ${age} < ${p1}, puis ${age} >= ${p2}.`,
      steps: [
        `Compare : ${age} < ${p1} est ${age < p1 ? 'vrai' : 'faux'}.`,
        age < p1
          ? `Choisis le premier bloc « alors » : le tarif est ${p1 - 3} €.`
          : `Passe au « sinon » et vérifie : ${age} >= ${p2} est ${age >= p2 ? 'vrai' : 'faux'}.`,
        `Conclus : le tarif est **${res} €**.`,
      ],
      targetSeconds: 45,
    };
  }
}

const variable = notion(
  'm4-variable',
  'Suivre une variable',
  'Manipuler une variable',
  [
    'Une **variable** est une boîte qui contient un nombre. « mettre x à 5 » remplace le contenu ; « ajouter 2 à x » l’augmente.',
    'Dans une **boucle**, la variable change à chaque tour : suis-la tour par tour.',
  ],
  [SENS.variable],
  (rng, level) => {
    if (level === 2) {
      // Boucle « répéter » avec une addition à chaque tour.
      const a = rng.int(1, 9);
      const t = rng.int(3, 8);
      const s = rng.int(2, 6);
      const program: Block[] = [
        { op: 'set', variable: 'x', expr: String(a) },
        { op: 'repeat', times: t, body: [{ op: 'change', variable: 'x', by: String(s) }] },
        { op: 'say', expr: 'x' },
      ];
      const res = a + t * s;
      return {
        prompt: 'Après la boucle, que dit le lutin ?',
        figure: { kind: 'blocks', program },
        answer: num(res),
        traps: traps(r(res), [
          [a + s, `La boucle tourne ${t} fois : x change à chaque tour.`],
          [a * t + s, `« ajouter ${s} » s’applique à chaque tour, pas une seule fois.`],
        ]),
        hint: `Suis x tour par tour : à chaque tour, ajoute ${s}.`,
        steps: [
          `Mets x à ${a} au départ.`,
          `Ajoute ${s} à chaque tour : après ${t} tours, x = ${a} + ${t} × ${s}.`,
          `Conclus : le lutin dit **${res}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      // Boucle avec une soustraction à chaque tour.
      const a = rng.int(20, 40);
      const t = rng.int(3, 6);
      const s = rng.int(2, 5);
      const program: Block[] = [
        { op: 'set', variable: 'x', expr: String(a) },
        { op: 'repeat', times: t, body: [{ op: 'change', variable: 'x', by: `${MINUS}${s}` }] },
        { op: 'say', expr: 'x' },
      ];
      const res = a - t * s;
      return {
        prompt: 'Le lutin dit x à la fin. Quelle valeur ?',
        figure: { kind: 'blocks', program },
        answer: num(res),
        traps: traps(r(res), [
          [a + t * s, `« ajouter ${MINUS}${s} », c’est soustraire ${s} à chaque tour.`],
          [a - s, `La boucle tourne ${t} fois, pas une.`],
        ]),
        hint: `À chaque tour, x diminue de ${s}.`,
        steps: [
          `Mets x à ${a} au départ.`,
          `Soustrais ${s} à chaque tour : après ${t} tours, x = ${a} − ${t} × ${s}.`,
          `Conclus : le lutin dit **${sgn(res)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      // Deux variables.
      const a = rng.int(1, 9);
      const b = rng.int(2, 5);
      const c = rng.int(1, 9);
      const program: Block[] = [
        { op: 'set', variable: 'x', expr: String(a) },
        { op: 'set', variable: 'y', expr: `x × ${b}` },
        { op: 'change', variable: 'x', by: String(c) },
        { op: 'change', variable: 'y', by: 'x' },
        { op: 'say', expr: 'y' },
      ];
      const res = a * b + (a + c);
      return {
        prompt: 'Le lutin termine par « dire y ». Que vaut y ?',
        figure: { kind: 'blocks', program },
        answer: num(res),
        traps: traps(r(res), [
          [a * b + a, `La 4e ligne ajoute la **nouvelle** valeur de x (${a + c}), pas l’ancienne.`],
          [a * b + c, 'x a changé entre-temps : relis les lignes dans l’ordre.'],
        ]),
        hint: 'Suis x et y ligne par ligne, dans l’ordre.',
        steps: [
          `Suis les lignes : x = ${a}, puis y = ${a} × ${b} = ${a * b}.`,
          `Ajoute : x = ${a} + ${c} = ${a + c}, donc y = ${a * b} + ${a + c}.`,
          `Conclus : y vaut **${res}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 5) {
      // Programme plus long : boucle puis ajustement final.
      const a = rng.int(1, 5);
      const t = rng.int(3, 6);
      const c = rng.int(2, 6);
      const d = rng.int(1, 9);
      const program: Block[] = [
        { op: 'set', variable: 'x', expr: String(a) },
        { op: 'repeat', times: t, body: [{ op: 'change', variable: 'x', by: String(c) }] },
        { op: 'change', variable: 'x', by: String(d) },
        { op: 'say', expr: 'x' },
      ];
      const res = a + t * c + d;
      return {
        prompt: 'Que dit le lutin à la fin du programme ?',
        figure: { kind: 'blocks', program },
        answer: num(res),
        traps: traps(r(res), [
          [a + t * c, `N’oublie pas la dernière ligne : on ajoute encore ${d}.`],
          [a * t * c + d, `« ajouter ${c} » à chaque tour, ce n’est pas multiplier.`],
        ]),
        hint: 'Compte les tours de boucle, puis applique la dernière ligne.',
        steps: [
          `Mets x à ${a} au départ.`,
          `Ajoute ${c} à chaque tour : après ${t} tours, x = ${a + t * c}.`,
          `Ajoute encore ${d} : x = **${res}**.`,
        ],
        targetSeconds: 45,
      };
    }
    const a = rng.int(1, 9);
    const b = rng.int(2, 5);
    const c = rng.int(1, 9);
    const program: Block[] = [
      { op: 'set', variable: 'x', expr: String(a) },
      { op: 'set', variable: 'x', expr: `x × ${b}` },
      { op: 'change', variable: 'x', by: String(c) },
      { op: 'say', expr: 'x' },
    ];
    const res = a * b + c;
    return {
      prompt: 'Que dit le lutin à la fin ?',
      figure: { kind: 'blocks', program },
      answer: num(res),
      traps: traps(r(res), [
        [a + c, `La 2e ligne change x : x devient ${a} × ${b}.`],
        [(a + c) * b, 'Suis l’ordre des blocs.'],
      ]),
      hint: 'Suis la valeur de x ligne par ligne.',
      steps: [
        `Suis les lignes : x = ${a}, puis x = ${a} × ${b} = ${a * b}.`,
        `Ajoute ${c} : x = ${a * b} + ${c}.`,
        `Conclus : le lutin dit **${res}**.`,
      ],
      targetSeconds: 30,
    };
  },
);

const modifierProgramme = notion(
  'm4-modifier-programme',
  'Modifier un programme',
  'Modifier un programme donné pour changer son comportement',
  [
    'Pour changer le résultat d’un programme, on modifie un **paramètre** : le nombre de répétitions, la valeur ajoutée à chaque tour, la valeur de départ…',
    'Dans une boucle, la variable change à chaque tour : « ajouter p » répété t fois ajoute p × t.',
  ],
  [SENS.modifier],
  (rng, level) => {
    if (level === 2) {
      // Modifier le pas de la boucle.
      const t = rng.int(4, 10);
      const target = t * rng.int(3, 9);
      return {
        prompt: `Le programme part de 0, puis répète ${t} fois « ajouter ? à total ». Il doit finir à ${target}. Quel nombre faut-il ajouter à chaque tour ?`,
        figure: {
          kind: 'blocks',
          program: [
            { op: 'set', variable: 'total', expr: '0' },
            { op: 'repeat', times: t, body: [{ op: 'change', variable: 'total', by: '?' }] },
            { op: 'say', expr: 'total' },
          ],
        },
        answer: num(target / t),
        traps: traps(r(target / t), [
          [r(target, t + 1), `À chaque tour, on ajoute le même nombre : ${target} ÷ ${t}.`],
          [target, 'Le total final n’est pas le nombre ajouté à chaque tour.'],
        ]),
        hint: `Combien de fois ce nombre dans ${target} ? Il y a ${t} tours.`,
        steps: [
          `Remarque : le total ${target} est atteint en ${t} tours égaux.`,
          `Divise : ${target} ÷ ${t} = ${target / t}.`,
          `Conclus : il faut ajouter **${target / t}** à chaque tour.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      // Modifier la valeur de départ.
      const t = rng.int(3, 8);
      const s = rng.int(2, 6);
      const start = rng.int(2, 9);
      const target = t * s + start;
      return {
        prompt: `Le programme met total à ?, puis répète ${t} fois « ajouter ${s} à total ». Il doit finir à ${target}. Quelle valeur de départ faut-il ?`,
        figure: {
          kind: 'blocks',
          program: [
            { op: 'set', variable: 'total', expr: '?' },
            { op: 'repeat', times: t, body: [{ op: 'change', variable: 'total', by: String(s) }] },
            { op: 'say', expr: 'total' },
          ],
        },
        answer: num(start),
        traps: traps(r(start), [
          [target, 'Le total final comprend les ajouts de la boucle : retire-les.'],
          [target - s, `La boucle ajoute ${s} à chaque tour, ${t} fois : retire ${t * s}.`],
        ]),
        hint: `Retire d’abord ce que la boucle ajoute : ${t} × ${s}.`,
        steps: [
          `Calcule ce que la boucle ajoute : ${t} × ${s} = ${t * s}.`,
          `Soustrais : ${target} − ${t * s} = ${start}.`,
          `Conclus : il faut partir de **${start}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      // Boucle qui multiplie : retrouver le départ.
      const x = rng.int(2, 9);
      const t = rng.int(3, 5);
      const final = x * 2 ** t;
      return {
        prompt: `Le programme met total à ?, puis répète ${t} fois « multiplier total par 2 ». Il dit ${final}. Quelle valeur de départ faut-il ?`,
        figure: {
          kind: 'blocks',
          program: [
            { op: 'set', variable: 'total', expr: '?' },
            { op: 'repeat', times: t, body: [{ op: 'set', variable: 'total', expr: 'total × 2' }] },
            { op: 'say', expr: 'total' },
          ],
        },
        answer: num(x),
        traps: traps(r(x), [
          [r(final, 2 * t), `Chaque tour multiplie par 2 : après ${t} tours, on a multiplié par 2^${t} = ${2 ** t}.`],
          [final / 2, `Un seul tour divise par 2 : il y en a ${t}.`],
        ]),
        hint: `Après ${t} tours, le départ a été multiplié par 2^${t} = ${2 ** t}.`,
        steps: [
          `Calcule le facteur total : 2^${t} = ${2 ** t}.`,
          `Divise le résultat final : ${final} ÷ ${2 ** t} = ${x}.`,
          `Conclus : il faut partir de **${x}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 5) {
      // Modifier une condition pour changer le comportement.
      const limit = rng.int(10, 20);
      const program: Block[] = [
        { op: 'ask', text: 'Score ?', answer: limit },
        {
          op: 'if',
          cond: `réponse > ${limit}`,
          then: [{ op: 'say', expr: '1' }],
          else: [{ op: 'say', expr: '0' }],
        },
      ];
      return {
        prompt: `Le lutin répond ${limit}, donc le programme dit 0. On veut qu’il dise 1 dès que le score atteint ${limit} (et au-delà). Choisis la nouvelle condition du bloc « si ».`,
        figure: { kind: 'blocks', program },
        ...choice(rng, `réponse >= ${limit}`, [
          {
            label: `réponse > ${limit}`,
            why: `${limit} > ${limit} est faux : le « strictement plus grand » exclut la valeur ${limit}.`,
          },
          {
            label: `réponse = ${limit}`,
            why: `Avec un score de ${limit + 1}, la condition serait fausse : il faut accepter ${limit} et tous les scores au-delà.`,
          },
          {
            label: `réponse < ${limit + 1}`,
            why: `Avec un score de ${limit + 1}, la condition serait fausse : il faut accepter tous les scores au-delà de ${limit}.`,
          },
        ]),
        hint: `Il faut que ${limit} passe le test, et aussi tous les scores plus grands.`,
        steps: [
          `Vérifie le test actuel : « > ${limit} » est faux pour ${limit}.`,
          `Remplace « > » par « >= » pour accepter ${limit}.`,
          `Conclus : la condition est **réponse >= ${limit}**.`,
        ],
        targetSeconds: 45,
      };
    }
    const step = rng.int(2, 6);
    const target = step * rng.int(4, 12);
    const times = target / step;
    return {
      prompt: `Le programme part de 0 et répète « ajouter ${step} » (la case « répéter … fois » du bloc est à compléter). Combien de répétitions faut-il pour finir à ${target} ?`,
      figure: {
        kind: 'blocks',
        program: [
          { op: 'set', variable: 'total', expr: '0' },
          { op: 'repeat', times: 0, body: [{ op: 'change', variable: 'total', by: String(step) }] },
          { op: 'say', expr: 'total' },
        ],
      },
      answer: num(times),
      traps: traps(r(times), [[target, `Chaque tour ajoute ${step} : combien de tours pour ${target} ?`]]),
      hint: `Combien de fois ${step} dans ${target} ?`,
      steps: [
        `Compte les tours : chaque tour ajoute ${step} au total.`,
        `Divise : ${target} ÷ ${step} = ${times}.`,
        `Conclus : **${times}** répétitions.`,
      ],
      targetSeconds: 25,
    };
  },
);

export const algorithmique = C(
  'm4-algorithmique',
  'informatique',
  'Algorithmique',
  [conditionnelle, variable, modifierProgramme],
  bossOf(
    [
      S(
        'm4-boss-algo-ticket',
        'Problème : le prix du billet',
        'Représenter des conditions simples',
        ['Un programme de tarif : si l’âge est inférieur à 12, demi-tarif, sinon plein tarif.'],
        (rng) => {
          const full = rng.int(8, 16) * 2;
          const age = rng.int(5, 40);
          const program: Block[] = [
            { op: 'ask', text: 'Ton âge ?', answer: age },
            {
              op: 'if',
              cond: 'réponse < 12',
              then: [{ op: 'say', expr: `${full} ÷ 2` }],
              else: [{ op: 'say', expr: String(full) }],
            },
          ];
          const res = age < 12 ? full / 2 : full;
          return {
            prompt: `${rng.pick(NAMES)} a ${age} ans. Combien paie-t-il ?`,
            figure: { kind: 'blocks', program },
            answer: num(res, '€'),
            traps: traps(r(res), [[age < 12 ? full : full / 2, `${age} < 12 est ${age < 12 ? 'vrai' : 'faux'}.`]]),
            hint: `Teste ${age} < 12.`,
            steps: [`${age} < 12 est ${age < 12 ? 'vrai' : 'faux'}.`, `Il paie **${res} €**.`],
            targetSeconds: 30,
          };
        },
      ),
      S(
        'm4-boss-algo-compteur',
        'Problème : le compteur de points',
        'Manipuler une variable',
        ['Dans une boucle, la variable change à chaque tour : suis-la tour par tour.'],
        (rng) => {
          const times = rng.int(3, 6);
          const start = rng.int(1, 3);
          let v = start;
          for (let i = 0; i < times; i++) v *= 2;
          return {
            prompt: 'Que dit le lutin ?',
            figure: {
              kind: 'blocks',
              program: [
                { op: 'set', variable: 'points', expr: String(start) },
                { op: 'repeat', times, body: [{ op: 'set', variable: 'points', expr: 'points × 2' }] },
                { op: 'say', expr: 'points' },
              ],
            },
            answer: num(v),
            traps: traps(r(v), [[start * 2 * times, `On double à chaque tour : ce n’est pas × 2 × ${times}.`]]),
            hint: 'Double la valeur à chaque tour.',
            steps: [`${start} doublé ${times} fois : ${start} × 2^${times}.`, `= **${v}**.`],
            targetSeconds: 35,
          };
        },
      ),
    ],
    [
      S(
        'm4-boss-algo-piege',
        'Piège : strictement ou pas ?',
        'Représenter des conditions simples',
        ['« réponse > 10 » est **faux** si la réponse vaut 10 : il faudrait « ≥ ».'],
        (rng) => {
          const limit = rng.int(10, 20);
          const program: Block[] = [
            { op: 'ask', text: 'Score ?', answer: limit },
            {
              op: 'if',
              cond: `réponse > ${limit}`,
              then: [{ op: 'say', expr: '1' }],
              else: [{ op: 'say', expr: '0' }],
            },
          ];
          return {
            prompt: `On répond ${limit}. Que dit le lutin ?`,
            figure: { kind: 'blocks', program },
            answer: num(0),
            traps: traps(r(0), [
              [1, `${limit} > ${limit} est faux : ${limit} n’est pas strictement plus grand que lui-même.`],
            ]),
            hint: `${limit} est-il **strictement** plus grand que ${limit} ?`,
            steps: [`${limit} > ${limit} est faux.`, 'On exécute « sinon » : le lutin dit **0**.'],
            targetSeconds: 25,
          };
        },
      ),
    ],
  ),
);
