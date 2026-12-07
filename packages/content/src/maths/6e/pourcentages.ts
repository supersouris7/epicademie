import { choice, num, traps } from '../../build.ts';
import { fmt, r } from '../../rational.ts';
import { bossOf } from '../kit.ts';
import { S, C, cinqNiveaux, euros, qcm, valeurs } from './commun.ts';

// ——— Pourcentages ———

const pourcentageSens = cinqNiveaux(
  S(
    'm6-pourcentage-sens',
    'Sens d’un pourcentage',
    'Connaître la définition d’un pourcentage',
    [
      'Un **pourcentage** compte sur 100 : 25 % veut dire 25 sur 100, soit {25/100}.',
      'On peut aussi l’écrire 0,25. Le tout vaut 100 %.',
    ],
    (rng, level) => {
      if (level <= 2) {
        const p = rng.pick([3, 7, 9, 15, 20, 25, 30, 35, 40, 45, 60, 75, 80, 90]);
        const what = rng.pick(['des billes', 'des élèves', 'des places', 'des livres', 'des arbres']);
        const steps = ['Lis le signe % : il veut dire « sur 100 ».', `Écris ${p} sur 100 : {${p}/100}.`];
        if (level === 1) {
          const good = `{${p}/100}`;
          return {
            prompt: `Choisis la fraction qui veut dire « ${p} % ${what} ».`,
            ...qcm(rng, 3, good, [
              [`{${p}/10}`, 'Un pourcentage se compte sur 100, pas sur 10.'],
              [`{1/${p}}`, `{1/${p}} veut dire 1 sur ${p}, pas ${p} sur 100.`],
            ]),
            hint: 'Cherche le nombre qui représente le tout.',
            steps: [...steps, `Choisis la fraction **${good}**.`],
            targetSeconds: 15,
          };
        }
        const good = fmt(r(p, 100));
        return {
          prompt: `Choisis le nombre à virgule égal à ${p} %.`,
          ...qcm(
            rng,
            4,
            good,
            valeurs([
              [r(p, 10), `C’est ${p} dixièmes. Un pourcentage compte des centièmes.`],
              [p, `${p} est ${p} unités entières, pas ${p} sur 100.`],
              [r(p, 1000), `C’est ${p} millièmes : c’est dix fois trop petit.`],
              [r(100 - p, 100), 'C’est le reste, pas la part demandée.'],
            ]),
          ),
          hint: 'Pense aux centièmes : 1 % s’écrit 0,01.',
          steps: [...steps, `Écris ce nombre à virgule : **${good}**.`],
          targetSeconds: 20,
        };
      }
      if (level === 3) {
        const p = rng.int(2, 99);
        if (rng.int(0, 1) === 0) {
          const v = r(p, 100);
          return {
            prompt: `Écris ${p} % sous forme de nombre à virgule.`,
            answer: num(v),
            traps: traps(v, [
              [p, `Le signe % veut dire « sur 100 » : divise ${p} par 100.`],
              [r(p, 10), 'Tu as divisé par 10 : un pourcentage se compte sur 100.'],
            ]),
            hint: 'Pense aux centièmes.',
            steps: ['Retiens : % veut dire « sur 100 ».', `Divise ${p} par 100.`, `Écris le résultat : **${fmt(v)}**.`],
            targetSeconds: 20,
          };
        }
        return {
          prompt: `Écris ${fmt(r(p, 100))} sous forme de pourcentage.`,
          answer: num(p, '%'),
          traps: traps(r(p), [
            [r(p, 100), 'Tu as recopié le nombre. Compte combien cela fait sur 100.'],
            [r(p, 10), 'Compte en centièmes, pas en dixièmes.'],
          ]),
          hint: 'Cherche combien de centièmes contient ce nombre.',
          steps: [
            'Compte les centièmes dans le nombre.',
            `Lis : ${fmt(r(p, 100))}, c’est {${p}/100}.`,
            `Écris le pourcentage : **${p} %**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 4) {
        const [n, d] = rng.pick([
          [1, 2],
          [1, 4],
          [3, 4],
          [1, 5],
          [2, 5],
          [3, 5],
          [4, 5],
          [3, 10],
          [7, 10],
          [1, 20],
          [3, 20],
          [7, 20],
          [9, 25],
          [11, 50],
        ] as const);
        const p = (n * 100) / d;
        return {
          prompt: `Écris {${n}/${d}} sous forme de pourcentage.`,
          answer: num(p, '%'),
          traps: traps(r(p), [
            [n, `${n} est le nombre du haut. Il faut d’abord une fraction sur 100.`],
            [d, `${d} est le nombre du bas, pas le pourcentage.`],
            [r(n * 10, d), 'Vise le nombre 100 en bas, pas 10.'],
          ]),
          hint: 'Transforme la fraction pour avoir 100 en bas.',
          steps: [
            `Cherche par combien multiplier ${d} pour obtenir 100 : par ${100 / d}.`,
            `Multiplie aussi ${n} par ${100 / d} : {${n}/${d}} = {${p}/100}.`,
            `Écris le pourcentage : **${p} %**.`,
          ],
          targetSeconds: 30,
        };
      }
      const ctx = rng.pick([
        {
          who: 'Dans un club, chacun choisit une seule activité.',
          a: 'font du judo',
          b: 'font de la danse',
          c: 'font du théâtre',
          all: 'des membres',
        },
        {
          who: 'À l’école, chaque élève vient d’une seule façon.',
          a: 'viennent à pied',
          b: 'viennent à vélo',
          c: 'viennent en bus',
          all: 'des élèves',
        },
        {
          who: 'Sur une étagère, chaque livre a un seul genre.',
          a: 'sont des romans',
          b: 'sont des albums',
          c: 'sont des bandes dessinées',
          all: 'des livres',
        },
        {
          who: 'Dans un verger, chaque arbre donne une seule sorte de fruit.',
          a: 'donnent des pommes',
          b: 'donnent des poires',
          c: 'donnent des prunes',
          all: 'des arbres',
        },
      ]);
      const a = rng.int(4, 12) * 5;
      let b = rng.int(2, 6) * 5;
      // Parts différentes et dont la somme n’est pas la moitié : les erreurs typiques restent distinctes.
      while (b === a || a + b === 50) b = rng.int(2, 7) * 5;
      const c = 100 - a - b;
      return {
        prompt: `${ctx.who} ${a} % ${ctx.all} ${ctx.a} et ${b} % ${ctx.b}. Les autres ${ctx.c}. Quel pourcentage ${ctx.all} ${ctx.c} ?`,
        answer: num(c, '%'),
        traps: traps(r(c), [
          [a + b, 'C’est la part des deux premiers groupes, pas celle des autres.'],
          [100 - a, 'Tu as oublié d’enlever le deuxième groupe.'],
          [100 - b, 'Tu as oublié d’enlever le premier groupe.'],
        ]),
        hint: 'Pense à ce que vaut le tout en pourcentage.',
        steps: [
          'Retiens que le tout vaut 100 %.',
          `Additionne les deux parts connues : ${a} % + ${b} % = ${a + b} %.`,
          `Enlève-les du tout : 100 − ${a + b} = **${c} %**.`,
        ],
        targetSeconds: 50,
      };
    },
    { mental: true },
  ),
);

const appliquerPourcentage = cinqNiveaux(
  S(
    'm6-appliquer-pourcentage',
    'Appliquer un pourcentage',
    'Appliquer un pourcentage à une grandeur ou à un nombre',
    [
      'Pour prendre 10 % d’un nombre, divise-le par 10 : 10 % de 80 = 8.',
      'Pour 30 %, prends 3 fois les 10 % : 3 × 8 = 24.',
    ],
    (rng, level) => {
      const method = (p: number, n: number) =>
        p === 10
          ? [`Retiens que 10 %, c’est le dixième.`, `Divise ${n} par 10.`]
          : p === 50
            ? [`Retiens que 50 %, c’est la moitié.`, `Divise ${n} par 2.`]
            : p === 25
              ? [`Retiens que 25 %, c’est le quart.`, `Divise ${n} par 4.`]
              : [`Écris ${p} % comme la fraction {${p}/100}.`, `Calcule ${n} × ${p}, puis divise par 100.`];
      if (level <= 2) {
        const p = rng.pick(level === 1 ? [10, 25, 50] : [20, 30, 40, 60, 70, 80]);
        const n = rng.int(3, 30) * 20;
        const res = (n * p) / 100;
        return {
          prompt: `Choisis la valeur de ${p} % de ${n}.`,
          ...qcm(
            rng,
            level === 1 ? 3 : 4,
            fmt(res),
            valeurs([
              [n - res, `C’est ce qui reste après avoir enlevé ${p} %.`],
              [p, `${p} % de ${n} n’est pas ${p} : cela dépend de ${n}.`],
              [n / 10, `C’est 10 % de ${n}, pas ${p} %.`],
              [res * 2, `C’est deux fois trop : vérifie la part.`],
              [res * 10, 'C’est plus grand que prévu : vérifie la division par 100.'],
            ]),
          ),
          hint: 'Commence par une part facile : la moitié, le quart ou le dixième.',
          steps: [...method(p, n), `Choisis le résultat : **${fmt(res)}**.`],
          targetSeconds: 25,
        };
      }
      if (level === 3) {
        const p = rng.pick([5, 15, 20, 30, 40, 60, 75, 80, 90]);
        const n = rng.int(2, 40) * 20;
        const res = (n * p) / 100;
        return {
          prompt: `Calcule ${p} % de ${n}.`,
          answer: num(res),
          traps: traps(r(res), [
            [n - res, `Tu as enlevé ${p} %. On demande ${p} % de ${n}.`],
            [n * p, 'Il reste à diviser par 100.'],
          ]),
          hint: 'Cherche d’abord 10 % ou 5 % du nombre.',
          steps: [...method(p, n), `Écris le résultat : **${fmt(res)}**.`],
          targetSeconds: 30,
        };
      }
      if (level === 4) {
        const p = rng.pick([4, 8, 12, 18, 35, 45, 65, 85]);
        const n = rng.int(3, 40) * 5;
        const unit = rng.pick(['kg', 'm', 'L', '€', 'g']);
        const res = r(n * p, 100);
        return {
          prompt: `Calcule ${p} % de ${n} ${unit}.`,
          answer: num(res, unit),
          traps: traps(res, [
            [r(n * p, 10), 'Tu as divisé par 10 : divise par 100.'],
            [r(n * (100 - p), 100), `C’est le reste, après avoir enlevé ${p} %.`],
            [r(n, p), `Ne divise pas ${n} par ${p} : multiplie, puis divise par 100.`],
          ]),
          hint: 'Écris le pourcentage sur 100, puis multiplie.',
          steps: [
            ...method(p, n),
            `Écris le résultat avec son unité : **${unit === '€' ? euros(res) : fmt(res)} ${unit}**.`,
          ],
          targetSeconds: 45,
        };
      }
      const p = rng.pick([10, 15, 20, 25, 30]);
      const n = rng.int(3, 20) * 20;
      const part = (n * p) / 100;
      const ctx = rng.pick([
        {
          more: false,
          unit: '€',
          text: `Un vélo d’enfant coûte ${n} €. Le magasin baisse ce prix de ${p} %.`,
          ask: 'Quel est le nouveau prix ?',
        },
        {
          more: false,
          unit: '€',
          text: `Un voyage scolaire coûte ${n} €. Une aide réduit ce prix de ${p} %.`,
          ask: 'Combien paie-t-on avec l’aide ?',
        },
        {
          more: true,
          unit: 'g',
          text: `Un paquet pèse ${n} g. La nouvelle version contient ${p} % de produit en plus.`,
          ask: 'Combien de grammes contient la nouvelle version ?',
        },
        {
          more: true,
          unit: 'places',
          text: `Une salle a ${n} places. Après les travaux, elle en a ${p} % de plus.`,
          ask: 'Combien de places y a-t-il alors ?',
        },
      ]);
      const res = ctx.more ? n + part : n - part;
      return {
        prompt: `${ctx.text} ${ctx.ask}`,
        answer: num(res, ctx.unit),
        traps: traps(r(res), [
          [part, 'Ça, c’est seulement la part. Il reste à finir le calcul.'],
          [ctx.more ? n + p : n - p, `${p} % n’est pas ${p} ${ctx.unit} : calcule d’abord la part.`],
          [ctx.more ? n - part : n + part, 'Relis : la quantité augmente-t-elle ou baisse-t-elle ?'],
        ]),
        hint: 'Calcule d’abord la part, puis ajoute-la ou enlève-la.',
        steps: [
          `Calcule la part : ${p} % de ${n} = ${part}.`,
          ctx.more ? 'Ajoute la part, car la quantité augmente.' : 'Enlève la part, car le prix baisse.',
          `Écris : ${n} ${ctx.more ? '+' : '−'} ${part} = **${res} ${ctx.unit}**.`,
        ],
        targetSeconds: 60,
      };
    },
    { mental: true },
  ),
);

export const pourcentages = C(
  'm6-pourcentages',
  'nombres',
  'Pourcentages',
  [pourcentageSens, appliquerPourcentage],
  bossOf(
    [
      S(
        'm6-boss-pourcentages-soldes',
        'Problème : les soldes',
        'Comprendre le sens d’un pourcentage',
        ['Une réduction de 20 % sur 50 € : 20 % de 50 = 10 €, le prix devient 50 − 10 = 40 €.'],
        (rng) => {
          const p = rng.pick([10, 20, 25, 50]);
          const price = rng.int(2, 15) * 20;
          const off = (price * p) / 100;
          return {
            prompt: `Un jeu coûte ${price} €. Pendant les soldes, il est réduit de ${p} %. Quel est son nouveau prix ?`,
            answer: num(price - off, '€'),
            traps: traps(r(price - off), [
              [off, 'Ça, c’est la réduction. Il faut l’enlever au prix.'],
              [price - p, `On n’enlève pas ${p} €, mais ${p} % du prix.`],
            ]),
            hint: `Calcule d’abord ${p} % de ${price}.`,
            steps: [
              `Réduction : ${p} % de ${price} = ${off} €.`,
              `Nouveau prix : ${price} − ${off} = **${price - off} €**.`,
            ],
            targetSeconds: 45,
          };
        },
      ),
      S(
        'm6-boss-pourcentages-sondage',
        'Problème : le sondage',
        'Comprendre le sens d’un pourcentage',
        ['Si 15 élèves sur 50 aiment le judo : {15/50} = {30/100} = 30 %.'],
        (rng) => {
          const total = rng.pick([20, 25, 50]);
          const k = 100 / total;
          const part = rng.int(1, total - 1);
          return {
            prompt: `Sur ${total} élèves, ${part} viennent à pied. Quel pourcentage des élèves vient à pied ?`,
            answer: num(part * k, '%'),
            traps: traps(r(part * k), [[part, `${part} élèves sur ${total}, ce n’est pas ${part} sur 100.`]]),
            hint: `Écris {${part}/${total}} avec le dénominateur 100.`,
            steps: [`{${part}/${total}} = {${part * k}/100} (× ${k} en haut et en bas).`, `C’est **${part * k} %**.`],
            targetSeconds: 45,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-pourcentages-piege',
        'Piège : 50 % de réduction deux fois',
        'Comprendre le sens d’un pourcentage',
        ['Deux réductions de 50 % ne font pas 100 % : la 2e porte sur le nouveau prix.'],
        (rng) => {
          const price = rng.int(2, 10) * 40;
          return {
            prompt: `Un article à ${price} € est réduit de 50 %, puis le nouveau prix est encore réduit de 50 %. L’article devient-il gratuit ?`,
            ...choice(rng, `Non, il coûte ${price / 4} €`, [
              {
                label: 'Oui, 50 % + 50 % = 100 %',
                why: 'La 2e réduction porte sur le nouveau prix, pas sur le prix de départ.',
              },
              { label: `Non, il coûte ${price / 2} €`, why: 'Il y a deux réductions de moitié.' },
            ]),
            hint: 'Calcule le prix après la 1re réduction, puis après la 2e.',
            steps: [
              `Après la 1re réduction : ${price} ÷ 2 = ${price / 2} €.`,
              `Après la 2e : ${price / 2} ÷ 2 = ${price / 4} € : **non, il coûte ${price / 4} €**.`,
            ],
            targetSeconds: 30,
          };
        },
      ),
    ],
  ),
);
