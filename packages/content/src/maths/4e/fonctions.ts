import { choice, num, traps } from '../../build.ts';
import { add, div, fmt, mul, r, sub } from '../../rational.ts';
import { bossOf, NAMES, sgn } from '../kit.ts';
import { S, C } from './commun.ts';
import { notion, SENS } from './n06.ts';

// ——— Fonctions ———

const programmeCalcul = notion(
  'm4-programme-calcul',
  'Programme de calcul',
  'Savoir appliquer un programme de calcul à deux (plusieurs) étapes à un nombre simple puis à une variable',
  [
    'Un **programme de calcul** applique les étapes dans l’ordre. « multiplier par 3 puis ajouter 4 » donne 3x + 4.',
    'Avec un nombre : choisir 5, multiplier par 3, ajouter 4 → 3 × 5 + 4 = 19.',
  ],
  [SENS.programmeCalcul],
  (rng, level) => {
    if (level === 3) {
      const a = rng.int(2, 6);
      const b = rng.int(1, 9);
      const good = `${a}(x + ${b})`;
      return {
        prompt: `Programme : choisir x, ajouter ${b}, multiplier le résultat par ${a}. Quelle expression obtient-on ?`,
        ...choice(rng, good, [
          { label: `${a}x + ${b}`, why: `On ajoute ${b} **avant** de multiplier : il faut des parenthèses.` },
          { label: `x + ${a * b}`, why: 'Toute la somme est multipliée.' },
        ]),
        hint: 'Écris chaque étape : x, puis x + …, puis (x + …) × …',
        steps: [
          `Pars de x, puis ajoute ${b} : x + ${b}.`,
          `Multiplie toute la somme par ${a} : (x + ${b}) × ${a}.`,
          `Conclus : l’expression est **${good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      // Trois étapes, nombre négatif.
      const a = rng.int(2, 5);
      const b = rng.int(1, 9);
      const c = rng.int(1, 9);
      const x = -rng.int(1, 10);
      const res = x * a + b - c;
      return {
        prompt: `Programme : choisir un nombre, multiplier par ${a}, ajouter ${b}, puis soustraire ${c}. Quel résultat avec ${sgn(x)} ?`,
        answer: num(res),
        traps: traps(r(res), [
          [x * a + b + c, `La dernière étape est « soustraire ${c} », pas ajouter.`],
          [(x + b) * a - c, `On multiplie d’abord par ${a}, avant d’ajouter ${b}.`],
        ]),
        hint: 'Fais les trois étapes dans l’ordre, une par une.',
        steps: [
          `Multiplie : ${sgn(x)} × ${a} = ${sgn(x * a)}.`,
          `Ajoute ${b} : ${sgn(x * a)} + ${b} = ${sgn(x * a + b)}.`,
          `Soustrais ${c} : ${sgn(x * a + b)} − ${c} = **${sgn(res)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 5) {
      // Trois étapes avec une variable : expression développée.
      const a = rng.int(2, 5);
      const b = rng.int(1, 9);
      const c = rng.int(2, 4);
      const good = `${a * c}x + ${b * c}`;
      return {
        prompt: `Programme : choisir x, multiplier par ${a}, ajouter ${b}, puis multiplier le résultat par ${c}. Quelle expression développée obtient-on ?`,
        ...choice(rng, good, [
          { label: `${a * c}x + ${b}`, why: `Le ${b} est aussi multiplié par ${c}.` },
          { label: `${a}x + ${b * c}`, why: `x est multiplié par ${a} **et** par ${c}.` },
          { label: `${a + c}x + ${b}`, why: 'On multiplie, on n’additionne pas les coefficients.' },
        ]),
        hint: `Écris ${c}(${a}x + ${b}) puis développe.`,
        steps: [
          `Écris les deux premières étapes : ${a}x + ${b}.`,
          `Multiplie toute l’expression par ${c} : ${c}(${a}x + ${b}).`,
          `Transforme en développant : **${good}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const a = rng.int(2, 6);
    const b = rng.int(1, 9);
    const x = level === 1 ? rng.int(1, 10) : -rng.int(1, 10);
    const res = (x + b) * a;
    return {
      prompt: `Programme : choisir un nombre, ajouter ${b}, multiplier par ${a}. Quel résultat avec ${sgn(x)} ?`,
      answer: num(res),
      traps: traps(r(res), [
        [x * a + b, `On ajoute ${b} **d’abord**.`],
        [x * a - b, 'On ajoute, on ne soustrait pas.'],
      ]),
      hint: 'Fais les étapes dans l’ordre.',
      steps: [
        `Ajoute ${b} : ${sgn(x)} + ${b} = ${sgn(x + b)}.`,
        `Multiplie par ${a} : ${sgn(x + b)} × ${a}.`,
        `Conclus : **${sgn(res)}**.`,
      ],
      targetSeconds: 25,
    };
  },
  { mental: true },
);

const remonter = notion(
  'm4-remonter-programme',
  'Remonter un programme de calcul',
  'Savoir retrouver le nombre de départ après avoir remonté un programme de calcul simple',
  [
    'On remonte un **programme de calcul** par les opérations inverses, dans l’ordre inverse.',
    '« ×3 puis +4 » se remonte par « −4 puis ÷3 ».',
  ],
  [SENS.remonter],
  (rng, level) => {
    if (level === 2) {
      // L’ordre change : ajouter d’abord, puis multiplier.
      const a = rng.int(2, 9);
      const b = rng.int(1, 15);
      const x = rng.int(1, 12);
      const res = (x + b) * a;
      return {
        prompt: `Programme : ajouter ${b}, puis multiplier par ${a}. On obtient ${res}. Quel était le nombre de départ ?`,
        answer: num(x),
        traps: traps(r(x), [
          [div(r(res), r(a)), `Remonte d’abord le « × ${a} » : divise d’abord, puis soustrais ${b}.`],
          [sub(r(res), r(b)), `Il faut encore diviser par ${a}.`],
        ]),
        hint: `Opérations inverses dans l’ordre inverse : ÷${a}, puis −${b}.`,
        steps: [
          `Divise par ${a} : ${res} ÷ ${a} = ${res / a}.`,
          `Soustrais ${b} : ${res / a} − ${b} = ${x}.`,
          `Conclus : le nombre de départ était **${x}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      // Division en première étape.
      const a = rng.int(2, 9);
      const b = rng.int(1, 15);
      const x = a * rng.int(1, 12);
      const res = x / a + b;
      return {
        prompt: `Programme : diviser par ${a}, puis ajouter ${b}. On obtient ${res}. Quel était le nombre de départ ?`,
        answer: num(x),
        traps: traps(r(x), [
          [(res - b) * a, `L’inverse de « ÷ ${a} » est « × ${a} » : multiplie, ne divise pas.`],
          [res - b, `Il faut encore multiplier par ${a}.`],
        ]),
        hint: `Opérations inverses dans l’ordre inverse : −${b}, puis ×${a}.`,
        steps: [
          `Soustrais ${b} : ${res} − ${b} = ${res - b}.`,
          `Multiplie par ${a} : ${res - b} × ${a} = ${x}.`,
          `Conclus : le nombre de départ était **${x}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      // Trois étapes : multiplier, ajouter, soustraire.
      const a = rng.int(2, 9);
      const b = rng.int(1, 15);
      const c = rng.int(1, 15);
      const x = rng.int(1, 12);
      const res = a * x + b - c;
      return {
        prompt: `Programme : multiplier par ${a}, ajouter ${b}, puis soustraire ${c}. On obtient ${res}. Quel était le nombre de départ ?`,
        answer: num(x),
        traps: traps(r(x), [
          [div(r(res + c - b), r(a)), `Remonte dans l’ordre inverse : +${c}, −${b}, ÷${a}.`],
          [div(sub(r(res), r(b)), r(a)), `N’oublie pas le « − ${c} » : remonte-le d’abord par +${c}.`],
        ]),
        hint: `Remonte dans l’ordre inverse : +${c}, puis −${b}, puis ÷${a}.`,
        steps: [
          `Ajoute ${c} : ${res} + ${c} = ${res + c}.`,
          `Soustrais ${b} : ${res + c} − ${b} = ${res + c - b}.`,
          `Divise par ${a} : ${res + c - b} ÷ ${a} = **${x}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 5) {
      // Trois étapes en contexte : ajouter, multiplier, diviser.
      const a = rng.int(2, 6);
      const b = rng.int(1, 9);
      const c = rng.int(2, 5);
      let x = rng.int(1, 12);
      if (((x + b) * a) % c !== 0) x += c - ((x + b) % c);
      const res = ((x + b) * a) / c;
      return {
        prompt: `Je choisis un nombre, je lui ajoute ${b}, je multiplie par ${a}, puis je divise par ${c}. J’obtiens ${res}. Quel nombre ai-je choisi ?`,
        answer: num(x),
        traps: traps(r(x), [
          [
            div(mul(r(res), r(c)), r(a)),
            `Il faut encore soustraire ${b} : l’ordre inverse est ×${c}, ÷${a}, puis −${b}.`,
          ],
          [div(sub(mul(r(res), r(c)), r(b)), r(a)), `Le −${b} se remonte en dernier, pas en deuxième.`],
        ]),
        hint: `Remonte dans l’ordre inverse : ×${c}, puis ÷${a}, puis −${b}.`,
        steps: [
          `Multiplie par ${c} : ${res} × ${c} = ${res * c}.`,
          `Divise par ${a} : ${res * c} ÷ ${a} = ${(res * c) / a}.`,
          `Soustrais ${b} : ${(res * c) / a} − ${b} = **${x}**.`,
        ],
        targetSeconds: 45,
      };
    }
    const a = rng.int(2, 9);
    const b = rng.int(1, 15);
    const x = rng.int(1, 12);
    const res = a * x + b;
    return {
      prompt: `Programme : multiplier par ${a}, puis ajouter ${b}. On obtient ${res}. Quel était le nombre de départ ?`,
      answer: num(x),
      traps: traps(r(x), [
        [div(r(res), r(a)), `Remonte d’abord le « + ${b} ».`],
        [sub(r(res), r(b)), `Il faut encore diviser par ${a}.`],
      ]),
      hint: `Opérations inverses dans l’ordre inverse : −${b}, puis ÷${a}.`,
      steps: [
        `Soustrais ${b} : ${res} − ${b} = ${res - b}.`,
        `Divise par ${a} : ${res - b} ÷ ${a} = ${x}.`,
        `Conclus : le nombre de départ était **${x}**.`,
      ],
      targetSeconds: 30,
    };
  },
  { mental: true },
);

const formuleGrandeur = notion(
  'm4-formule',
  'Une grandeur en fonction d’une autre',
  'Produire une formule littérale représentant la dépendance d’une grandeur en fonction d’une autre',
  [
    'Une **formule** exprime une **grandeur** en fonction d’une autre : prix = 2 × nombre de cafés + 5, soit P = 2n + 5.',
    'On remplace ensuite la lettre par la valeur choisie.',
  ],
  [SENS.formule],
  (rng, level) => {
    if (level === 2) {
      // Écrire la formule d’un abonnement.
      const per = rng.int(2, 9);
      const fixed = rng.int(3, 20);
      const good = `P = ${per}n + ${fixed}`;
      return {
        prompt: `Un club coûte ${fixed} € d’adhésion plus ${per} € par séance. Choisis la formule du prix total P en fonction du nombre n de séances.`,
        ...choice(rng, good, [
          { label: `P = ${per}n`, why: `N’oublie pas l’adhésion (${fixed} €), payée une seule fois.` },
          { label: `P = ${per + fixed}n`, why: 'L’adhésion ne se paie qu’une fois, pas à chaque séance.' },
          { label: `P = ${fixed}n + ${per}`, why: 'On échange les rôles : n est le nombre de séances.' },
        ]),
        hint: 'Cherche le prix fixe (sans n), puis le prix qui dépend de n.',
        steps: [
          `Repère le prix payé une seule fois : ${fixed} €.`,
          `Repère le prix par séance : ${per} € × n.`,
          `Écris la formule : **${good}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      // Une autre grandeur : le périmètre d’un rectangle.
      const l = rng.int(3, 6);
      const L = rng.int(7, 15);
      const p = 2 * L + 2 * l;
      return {
        prompt: `Un rectangle a pour largeur ${l} cm et pour longueur L cm. Son périmètre est P = 2L + 2 × ${l}. Calcule P pour L = ${L} cm.`,
        answer: num(p, 'cm'),
        traps: traps(r(p), [
          [2 * L * l, 'Le périmètre n’est pas l’aire : on additionne les côtés.'],
          [2 * L + l, `N’oublie pas les deux côtés de largeur ${l} cm.`],
        ]),
        hint: `Remplace L par ${L} dans la formule, puis calcule.`,
        steps: [
          `Remplace L par ${L} : P = 2 × ${L} + 2 × ${l}.`,
          `Calcule : 2 × ${L} = ${2 * L} et 2 × ${l} = ${2 * l}.`,
          `Additionne : ${2 * L} + ${2 * l} = **${p} cm**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      // Formule avec un coefficient décimal.
      const per = r(rng.int(11, 29), 10);
      const fixed = rng.pick([3, 4, 5]);
      const good = `C = ${fmt(per)}d + ${fixed}`;
      return {
        prompt: `Une livraison coûte ${fixed} € de frais fixes plus ${fmt(per)} € par kilomètre. Choisis la formule du coût C en fonction de la distance d en km.`,
        ...choice(rng, good, [
          { label: `C = ${fmt(per)}d`, why: `N’oublie pas les frais fixes (${fixed} €).` },
          { label: `C = ${fmt(add(per, r(fixed)))}d`, why: 'Les frais fixes ne dépendent pas de la distance.' },
          { label: `C = ${fixed}d + ${fmt(per)}`, why: 'On échange les rôles : d est la distance en km.' },
        ]),
        hint: 'Le terme en d est le prix au kilomètre ; le terme seul est les frais fixes.',
        steps: [
          `Repère le prix au kilomètre : ${fmt(per)} € par km, donc le terme en d.`,
          `Repère les frais fixes : ${fixed} €, payés une seule fois.`,
          `Écris la formule : **${good}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 5) {
      // Retrouver la valeur de la variable dans une formule avec coefficient décimal.
      const per = r(rng.int(2, 5), 2); // 1,5 ; 2 ; 2,5 …
      const fixed = rng.pick([10, 20, 30, 40]);
      const n = rng.int(4, 20);
      const P = add(mul(per, r(n)), r(fixed));
      return {
        prompt: `Un abonnement coûte ${fixed} € plus ${fmt(per)} € par séance, soit P = ${fmt(per)}n + ${fixed}. ${rng.pick(NAMES)} a payé ${fmt(P)} €. Combien de séances ?`,
        answer: num(n, 'séances'),
        traps: traps(r(n), [
          [div(P, per), 'Le prix payé comprend aussi les frais fixes : enlève-les d’abord.'],
          [sub(div(P, per), r(fixed)), 'Les frais fixes ne se paient pas à chaque séance.'],
        ]),
        hint: `Retire d’abord les ${fixed} € de frais fixes, puis divise par ${fmt(per)}.`,
        steps: [
          `Soustrais les frais fixes : ${fmt(P)} − ${fixed} = ${fmt(sub(P, r(fixed)))} €.`,
          `Divise par le prix d’une séance : ${fmt(sub(P, r(fixed)))} ÷ ${fmt(per)} = ${n}.`,
          `Conclus : **${n} séances**.`,
        ],
        targetSeconds: 50,
      };
    }
    const per = rng.int(2, 9);
    const fixed = rng.int(3, 20);
    const n = rng.int(2, 15);
    return {
      prompt: `Une salle de jeux coûte ${fixed} € l’entrée plus ${per} € par partie. Avec la formule P = ${per}n + ${fixed}, combien paie-t-on pour ${n} parties ?`,
      answer: num(per * n + fixed, '€'),
      traps: traps(r(per * n + fixed), [
        [r(per * n), `N’oublie pas l’entrée (${fixed} €).`],
        [(per + fixed) * n, 'L’entrée ne se paie qu’une fois.'],
      ]),
      hint: `Remplace n par ${n}.`,
      steps: [
        `Remplace n par ${n} dans la formule.`,
        `Calcule : ${per} × ${n} = ${per * n}, puis ajoute ${fixed}.`,
        `Conclus : **${per * n + fixed} €**.`,
      ],
      targetSeconds: 30,
    };
  },
);

const lireGraphique = notion(
  'm4-lire-graphique',
  'Lire un graphique',
  'Représenter l’expression d’une grandeur en fonction d’une autre par un graphique',
  [
    'Pour lire un graphique : pars de la valeur sur l’axe horizontal (**abscisse**), monte jusqu’à la **courbe**, puis lis sur l’axe vertical.',
    'Si la courbe est une droite passant par l’origine, la situation est proportionnelle.',
  ],
  [SENS.graphique],
  (rng, level) => {
    if (level === 1 || level === 2) {
      const a = rng.int(1, 3);
      const b = level === 1 ? 0 : rng.int(1, 4);
      const pts = Array.from({ length: 7 }, (_, x) => ({ x, y: a * x + b }));
      const x = rng.int(1, 6);
      return {
        prompt: `Ce graphique donne le prix (en €) en fonction du nombre de tickets. Combien coûtent ${x} ticket${x > 1 ? 's' : ''} ?`,
        figure: { kind: 'chart', xLabel: 'Tickets', yLabel: 'Prix (€)', points: pts, line: true },
        answer: num(a * x + b, '€'),
        traps: traps(r(a * x + b), [
          [r(x), 'Lis la valeur sur l’axe **vertical** (le prix), pas sur l’horizontal.'],
          [r(a * x + b + 1), 'Monte jusqu’à la courbe, pas au-dessus.'],
        ]),
        hint: `Pars de ${x} sur l’axe horizontal, monte jusqu’à la droite.`,
        steps: [
          `Pars de ${x} sur l’axe horizontal.`,
          `Monte verticalement jusqu’à la courbe.`,
          `Lis sur l’axe vertical : **${a * x + b} €**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      // Antécédent : on connaît le prix, on cherche le nombre de tickets.
      const a = rng.int(1, 3);
      const b = rng.int(0, 4);
      const pts = Array.from({ length: 7 }, (_, x) => ({ x, y: a * x + b }));
      const x = rng.int(1, 6);
      const y = a * x + b;
      return {
        prompt: `Ce graphique donne le prix (en €) en fonction du nombre de tickets. Combien de tickets coûtent ${y} € ?`,
        figure: { kind: 'chart', xLabel: 'Tickets', yLabel: 'Prix (€)', points: pts, line: true },
        answer: num(x, 'tickets'),
        traps: traps(r(x), [
          [r(y), 'Ici, on connaît la hauteur (le prix) : cherche en largeur.'],
          [r(y + 1), 'Relis la courbe à la bonne hauteur.'],
        ]),
        hint: `Pars de ${y} € sur l’axe vertical, puis descends jusqu’à la courbe.`,
        steps: [
          `Pars de ${y} € sur l’axe vertical.`,
          `Descends horizontalement jusqu’à la courbe.`,
          `Lis sur l’axe horizontal : **${x} tickets**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      // La variation du prix entre deux abscisses.
      const a = rng.int(1, 3);
      const b = rng.int(0, 4);
      const pts = Array.from({ length: 7 }, (_, x) => ({ x, y: a * x + b }));
      const x1 = rng.int(0, 3);
      const x2 = rng.int(x1 + 2, 6);
      return {
        prompt: `Ce graphique donne le prix (en €) en fonction du nombre de tickets. De combien le prix augmente-t-il quand on passe de ${x1} à ${x2} tickets ?`,
        figure: { kind: 'chart', xLabel: 'Tickets', yLabel: 'Prix (€)', points: pts, line: true },
        answer: num(a * (x2 - x1), '€'),
        traps: traps(r(a * (x2 - x1)), [
          [r(a * x2 + b), `Ça, c’est le prix total pour ${x2} tickets, pas l’augmentation.`],
          [r(a * (x2 + x1)), 'On cherche la différence entre deux prix, pas un prix.'],
        ]),
        hint: `Lis le prix en ${x1} et en ${x2} tickets, puis fais la différence.`,
        steps: [
          `Lis le prix pour ${x1} : ${a * x1 + b} €.`,
          `Lis le prix pour ${x2} : ${a * x2 + b} €.`,
          `Soustrais : ${a * x2 + b} − ${a * x1 + b} = **${a * (x2 - x1)} €**.`,
        ],
        targetSeconds: 45,
      };
    }
    // Niveau 5 : reconnaître une situation de proportionnalité sur un nuage de points.
    const prop = rng.int(0, 1) === 1;
    const a = rng.int(2, 4);
    const pts = prop
      ? Array.from({ length: 5 }, (_, x) => ({ x, y: a * x }))
      : [0, 1, 2, 3, 4].map((x) => ({ x, y: x === 4 ? a * 4 + 2 : a * x }));
    return {
      prompt: `Voici le prix (en €) payé pour différents nombres de cahiers. Ce graphique représente-t-il une situation de proportionnalité ?`,
      figure: { kind: 'chart', xLabel: 'Cahiers', yLabel: 'Prix (€)', points: pts, line: prop },
      ...choice(rng, prop ? 'Oui' : 'Non', [
        prop
          ? { label: 'Non', why: 'Tous les points sont alignés sur une droite qui passe par l’origine.' }
          : {
              label: 'Oui',
              why: 'Vérifie : les points ne sont pas tous alignés sur une droite passant par l’origine.',
            },
      ]),
      hint: 'Regarde si tous les points sont alignés sur une droite passant par l’origine.',
      steps: [
        'Regarde le point de départ : passe-t-il par l’origine (0 ; 0) ?',
        prop ? 'Vérifie que tous les points sont alignés sur cette droite.' : 'Cherche le point qui sort de la droite.',
        `Conclus : la réponse est **${prop ? 'oui' : 'non'}**.`,
      ],
      targetSeconds: 40,
    };
  },
);

export const fonctions = C(
  'm4-fonctions',
  'fonctions',
  'Programmes de calcul et fonctions',
  [programmeCalcul, remonter, formuleGrandeur, lireGraphique],
  bossOf(
    [
      S(
        'm4-boss-fonctions-taxi',
        'Problème : le taxi',
        'Produire une formule littérale représentant la dépendance d’une grandeur en fonction d’une autre',
        ['Prix = prise en charge + prix au km × distance.'],
        (rng) => {
          const base = rng.pick([3, 4, 5]);
          const km = r(rng.pick([12, 15, 18, 20]), 10);
          const d = rng.int(4, 25);
          const res = mul(km, r(d));
          const total = r(res.n * 1 + base * res.d, res.d);
          return {
            prompt: `Un taxi coûte ${base} € de prise en charge plus ${fmt(km)} € par km. Combien coûte une course de ${d} km ?`,
            answer: num(total, '€'),
            traps: traps(total, [[res, `N’oublie pas la prise en charge (${base} €).`]]),
            hint: `Prix = prise en charge + prix au km × nombre de km.`,
            steps: [`${fmt(km)} × ${d} = ${fmt(res)} €.`, `${fmt(res)} + ${base} = **${fmt(total)} €**.`],
            targetSeconds: 45,
          };
        },
        { advice: 'calculatrice' },
      ),
      S(
        'm4-boss-fonctions-mystere',
        'Problème : le nombre mystère',
        'Savoir retrouver le nombre de départ après avoir remonté un programme de calcul simple',
        ['On remonte : opérations inverses, dans l’ordre inverse.'],
        (rng) => {
          const x = rng.int(2, 15);
          const a = rng.int(2, 5);
          const b = rng.int(2, 9);
          const res = (x - b) * a;
          return {
            prompt: `Je choisis un nombre, je lui retire ${b}, puis je multiplie par ${a}. J’obtiens ${sgn(res)}. Quel nombre ai-je choisi ?`,
            answer: num(x),
            traps: traps(r(x), [
              [r(res, a), `Il faut encore ajouter ${b}.`],
              [r(res + b, a), 'Remonte dans l’ordre inverse : d’abord ÷, puis +.'],
            ]),
            hint: `Divise par ${a}, puis ajoute ${b}.`,
            steps: [`${sgn(res)} ÷ ${a} = ${sgn(res / a)}.`, `${sgn(res / a)} + ${b} = **${x}**.`],
            targetSeconds: 45,
          };
        },
      ),
    ],
    [
      S(
        'm4-boss-fonctions-piege',
        'Piège : l’ordre des étapes',
        'Savoir appliquer un programme de calcul à deux (plusieurs) étapes à un nombre simple puis à une variable',
        ['« Ajouter 2 puis multiplier par 5 » donne 5(x + 2) = 5x + 10, pas 5x + 2.'],
        (rng) => {
          const a = rng.int(3, 7);
          const b = rng.int(2, 6);
          const good = `${a}x + ${a * b}`;
          return {
            prompt: `Programme : ajouter ${b} à x, puis multiplier par ${a}. Quelle expression développée obtient-on ?`,
            ...choice(rng, good, [
              { label: `${a}x + ${b}`, why: `Le ${b} est aussi multiplié par ${a}.` },
              { label: `${a + b}x`, why: 'On ne mélange pas les x et les nombres.' },
            ]),
            hint: `Écris ${a}(x + ${b}) puis développe.`,
            steps: [`${a}(x + ${b}) = ${a}x + ${a} × ${b}.`, `= **${good}**.`],
            targetSeconds: 30,
          };
        },
      ),
    ],
  ),
);
