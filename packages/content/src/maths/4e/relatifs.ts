import { num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import { bossOf, MINUS, NAMES, sgn } from '../kit.ts';
import { S, C } from './commun.ts';
import { produitRelatifs, quotientRelatifs, enchainementRelatifs, vocabulaireRelatifs } from './relatifs-notions.ts';

// ——— Relatifs : multiplication et division ———

export const relatifs = C(
  'm4-relatifs',
  'nombres',
  'Multiplier et diviser des relatifs',
  [produitRelatifs, quotientRelatifs, enchainementRelatifs, vocabulaireRelatifs],
  bossOf(
    [
      S(
        'm4-boss-relatifs-congelateur',
        'Problème : le congélateur',
        'Savoir calculer un enchainement d’opérations avec des nombres relatifs',
        ['Une baisse de 3 °C par heure pendant 5 h : 5 × (−3) = −15 °C de variation.'],
        (rng) => {
          const t0 = rng.int(5, 20);
          const drop = rng.int(2, 6);
          const h = rng.int(3, 8);
          const res = t0 + h * -drop;
          return {
            prompt: `Il fait ${t0} °C dans un congélateur qu’on vient de brancher. La température baisse de ${drop} °C par heure pendant ${h} h. Quelle température atteint-il ?`,
            answer: num(res, '°C'),
            traps: traps(r(res), [
              [t0 + h * drop, 'La température **baisse** : la variation est négative.'],
              [h * -drop, `N’oublie pas la température de départ (${t0} °C).`],
            ]),
            hint: `Variation : ${h} × (${MINUS}${drop}).`,
            steps: [
              `Variation : ${h} × (${MINUS}${drop}) = ${sgn(-h * drop)} °C.`,
              `${t0} + (${sgn(-h * drop)}) = **${sgn(res)} °C**.`,
            ],
            targetSeconds: 45,
          };
        },
      ),
      S(
        'm4-boss-relatifs-quiz',
        'Problème : le quiz à points négatifs',
        'Savoir calculer un enchainement d’opérations avec des nombres relatifs',
        ['Bonne réponse +3, mauvaise −2 : score = 3 × bonnes + (−2) × mauvaises.'],
        (rng) => {
          const good = rng.int(2, 8);
          const bad = rng.int(3, 10);
          const res = 3 * good - 2 * bad;
          return {
            prompt: `Dans un quiz, une bonne réponse rapporte 3 points et une mauvaise en fait perdre 2. ${rng.pick(NAMES)} a ${good} bonnes réponses et ${bad} mauvaises. Quel est son score ?`,
            answer: num(res),
            traps: traps(r(res), [[3 * good + 2 * bad, 'Les mauvaises réponses **enlèvent** des points.']]),
            hint: `3 × ${good} + (${MINUS}2) × ${bad}.`,
            steps: [
              `3 × ${good} = ${3 * good} et (${MINUS}2) × ${bad} = ${sgn(-2 * bad)}.`,
              `${3 * good} + (${sgn(-2 * bad)}) = **${sgn(res)}**.`,
            ],
            targetSeconds: 45,
          };
        },
      ),
    ],
    [
      S(
        'm4-boss-relatifs-piege',
        'Piège : moins par moins',
        'Multiplier deux nombres relatifs',
        ['« Moins par moins donne plus » vaut pour la **multiplication**, pas pour l’addition : (−3) + (−4) = −7.'],
        (rng) => {
          const a = rng.int(2, 9);
          const b = rng.int(2, 9);
          return {
            prompt: `Calcule (${MINUS}${a}) + (${MINUS}${b}).`,
            answer: num(-(a + b)),
            traps: traps(r(-(a + b)), [
              [a + b, '« Moins par moins donne plus », c’est pour la multiplication. Ici, on ajoute deux dettes.'],
              [a * b, 'C’est une addition.'],
            ]),
            hint: 'Deux nombres négatifs qu’on ajoute : comme deux dettes.',
            steps: [
              `On ajoute deux nombres négatifs : on s’enfonce sous zéro.`,
              `(${MINUS}${a}) + (${MINUS}${b}) = **${sgn(-(a + b))}**.`,
            ],
            targetSeconds: 15,
          };
        },
      ),
    ],
  ),
);
