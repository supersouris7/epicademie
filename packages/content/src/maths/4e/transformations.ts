import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import { bossOf } from '../kit.ts';
import { S, C } from './commun.ts';
import { conservation, demiTour, translation } from './n03-transformations.ts';

// ——— Transformations (notions à 5 niveaux : n03-transformations.ts) ———

export const transformations = C(
  'm4-transformations',
  'geometrie',
  'Translations et symétries',
  [demiTour, translation, conservation],
  bossOf(
    [
      S(
        'm4-boss-transfo-pavage',
        'Problème : le pavage',
        'Connaitre et utiliser les propriétés de conservations des translations',
        ['Dans un pavage par translation, tous les motifs sont des copies : même aire.'],
        (rng) => {
          const a = rng.int(3, 12);
          const n = rng.int(5, 20);
          return {
            prompt: `Un motif de ${a} cm^2 est reproduit ${n} fois par des translations pour faire une frise. Quelle aire couvrent les ${n} motifs ?`,
            answer: num(a * n, 'cm^2'),
            traps: traps(r(a * n), [[a, `Il y a ${n} motifs, chacun de même aire.`]]),
            hint: 'Chaque copie a la même aire que le motif.',
            steps: [
              `La translation conserve les aires : chaque motif fait ${a} cm^2.`,
              `${n} × ${a} = **${a * n} cm^2**.`,
            ],
            targetSeconds: 30,
          };
        },
      ),
      S(
        'm4-boss-transfo-robot',
        'Problème : le robot qui glisse',
        'Comprendre l’effet d’une translation',
        ['Deux translations à la suite : on additionne les déplacements.'],
        (rng) => {
          const a = rng.int(2, 6);
          const b = rng.int(2, 6);
          const c = rng.int(1, 4);
          return {
            prompt: `Un robot glisse de ${a} cases vers la droite, puis de ${b} cases vers la droite et ${c} vers le haut. De combien de cases vers la droite s’est-il déplacé en tout ?`,
            answer: num(a + b),
            traps: traps(r(a + b), [[a + b + c, `Le déplacement vers le haut (${c}) ne compte pas vers la droite.`]]),
            hint: 'Additionne seulement les déplacements vers la droite.',
            steps: [`Vers la droite : ${a} + ${b}.`, `= **${a + b}** cases.`],
            targetSeconds: 25,
          };
        },
      ),
    ],
    [
      S(
        'm4-boss-transfo-piege',
        'Piège : la translation fait-elle tourner ?',
        'Comprendre l’effet d’une translation',
        ['Une translation ne fait **jamais** tourner une figure : elle la fait glisser.'],
        (rng) => ({
          prompt: 'Par une translation, une flèche qui pointe vers le haut peut-elle pointer vers la droite ?',
          ...choice(
            rng,
            'Non',
            [{ label: 'Oui', why: 'Une translation fait glisser sans tourner : la flèche garde sa direction.' }],
            true,
          ),
          hint: 'Une translation : glisser ou tourner ?',
          steps: [
            'Une translation fait glisser la figure sans la tourner.',
            '**Non** : la flèche pointe toujours vers le haut.',
          ],
          targetSeconds: 15,
        }),
      ),
    ],
  ),
);
