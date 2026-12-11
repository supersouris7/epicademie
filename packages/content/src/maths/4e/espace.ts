import { num, traps } from '../../build.ts';
import { fmt, r } from '../../rational.ts';
import { bossOf } from '../kit.ts';
import { S, C } from './commun.ts';
import { reconnaitre, volumeCone, volumePyramide, volumesUsuels } from './n03-espace.ts';

const unit = (x: number) => r(Math.round(x));

// ——— Pyramides et cônes (notions à 5 niveaux : n03-espace.ts) ———

export const espace = C(
  'm4-espace',
  'geometrie',
  'Pyramides, cônes et volumes',
  [reconnaitre, volumePyramide, volumeCone, volumesUsuels],
  bossOf(
    [
      S(
        'm4-boss-espace-louvre',
        'Problème : la pyramide du Louvre',
        'Connaitre le volume de la pyramide et du cône de révolution',
        ['Pyramide à base carrée : (côté × côté) × hauteur ÷ 3.'],
        (rng) => {
          const c = rng.int(30, 36);
          const h = rng.int(20, 22);
          const v = (c * c * h) / 3;
          return {
            prompt: `Une pyramide de verre a une base carrée de ${c} m de côté et une hauteur de ${h} m. Calcule son volume en m^3, arrondi à l’unité.`,
            answer: { ...num(unit(v), 'm^3'), round: 0 },
            traps: traps(unit(v), [[c * c * h, 'N’oublie pas de diviser par 3.']]),
            hint: 'Aire de la base × hauteur ÷ 3.',
            steps: [`Base : ${c} × ${c} = ${c * c} m^2.`, `${c * c} × ${h} ÷ 3 ≈ **${fmt(unit(v))} m^3**.`],
            targetSeconds: 50,
          };
        },
        { advice: 'calculatrice' },
      ),
      S(
        'm4-boss-espace-glace',
        'Problème : le cornet de glace',
        'Connaitre le volume de la pyramide et du cône de révolution',
        ['Un cornet est un cône : π × r × r × h ÷ 3. 1 cm^3 = 1 mL.'],
        (rng) => {
          const rad = rng.int(2, 4);
          const h = rng.int(9, 14);
          const v = (Math.PI * rad * rad * h) / 3;
          return {
            prompt: `Un cornet conique a un rayon de ${rad} cm et une hauteur de ${h} cm. Combien de mL de glace contient-il quand il est rempli à ras bord ? (arrondi à l’unité)`,
            answer: { ...num(unit(v), 'mL'), accept: [unit((3.14 * rad * rad * h) / 3)], round: 0 },
            traps: traps(unit(v), [[unit(v * 3), 'Un cône : on divise par 3.']]),
            hint: 'Volume du cône en cm^3, et 1 cm^3 = 1 mL.',
            steps: [`π × ${rad} × ${rad} × ${h} ÷ 3 ≈ ${fmt(unit(v))} cm^3.`, `Soit **${fmt(unit(v))} mL**.`],
            targetSeconds: 60,
          };
        },
        { advice: 'calculatrice' },
      ),
    ],
    [
      S(
        'm4-boss-espace-piege',
        'Piège : pyramide et prisme',
        'Connaitre le volume de la pyramide et du cône de révolution',
        ['Une pyramide a un volume **3 fois plus petit** qu’un prisme de même base et même hauteur.'],
        (rng) => {
          const v = 3 * rng.int(10, 100);
          return {
            prompt: `Un prisme a un volume de ${v} cm^3. Quel est le volume d’une pyramide de même base et de même hauteur ?`,
            answer: num(v / 3, 'cm^3'),
            traps: traps(r(v / 3), [
              [v, 'La pyramide est 3 fois plus petite.'],
              [v / 2 === Math.floor(v / 2) ? v / 2 : v * 2, 'C’est le tiers, pas la moitié.'],
            ]),
            hint: 'Volume de la pyramide = volume du prisme ÷ 3.',
            steps: [
              'La pyramide occupe le tiers du prisme de même base et même hauteur.',
              `${v} ÷ 3 = **${v / 3} cm^3**.`,
            ],
            targetSeconds: 25,
          };
        },
      ),
    ],
  ),
);
