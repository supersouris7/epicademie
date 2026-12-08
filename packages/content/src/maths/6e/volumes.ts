import { choice, distinct, num, traps } from '../../build.ts';
import { fmt, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import { bossOf, NAMES } from '../kit.ts';
import { S, C, cinqNiveaux, qcm, ranger } from './commun.ts';

// ——— Volumes (lot ma-6e-n04 : 5 niveaux par notion) ———

const cubes = (n: number) => `${n} cube${n > 1 ? 's' : ''}`;
const cm3 = (n: number) => `${fmt(n)} cm^3`;

const volumeCubes = cinqNiveaux(
  S(
    'm6-volume-cubes',
    'Volume en cubes unités',
    'Déterminer un volume',
    [
      'Un cube de 1 cm d’arête a un **volume** de 1 cm^3 : compter les cubes donne le volume.',
      'Dans un empilement régulier, compte une couche, puis multiplie par le nombre de couches.',
    ],
    (rng, level) => {
      if (level === 1) {
        const par = rng.int(3, 9);
        const couches = rng.int(2, 4);
        const v = par * couches;
        return {
          prompt: `Un solide est fait de ${couches} couches de ${par} cubes de 1 cm d’arête. Choisis son volume.`,
          ...qcm(rng, 3, cm3(v), [
            [cm3(par), 'Ce nombre ne compte qu’une seule couche.'],
            [cm3(par + couches), 'Chaque couche a le même nombre de cubes : multiplie.'],
          ]),
          hint: 'Chaque cube compte pour 1 cm^3.',
          steps: [
            `Compte les cubes d’une couche : ${par}.`,
            `Multiplie par les ${couches} couches : ${par} × ${couches} = ${v}.`,
            `Écris l’unité de volume : **${cm3(v)}**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 2) {
        const tours = [rng.int(2, 6), rng.int(2, 6), rng.int(2, 6)];
        const v = tours.reduce((sum, n) => sum + n, 0);
        return {
          prompt: `Trois tours de cubes de 1 cm d’arête en comptent ${tours[0]}, ${tours[1]} et ${tours[2]}. Choisis le volume total.`,
          ...qcm(rng, 4, cm3(v), [
            [`${v} cm^2`, 'cm^2 mesure une surface. Un volume s’écrit en cm^3.'],
            [`${v} cm`, 'cm mesure une longueur. Un volume s’écrit en cm^3.'],
            [cm3(v - (tours[2] ?? 0)), 'Tu as oublié une tour.'],
          ]),
          hint: 'Compte tous les cubes, puis choisis l’unité d’un volume.',
          steps: [
            `Additionne les cubes des tours : ${tours.join(' + ')} = ${v}.`,
            'Retiens qu’un cube de 1 cm d’arête vaut 1 cm^3.',
            `Écris le volume avec cette unité : **${cm3(v)}**.`,
          ],
          targetSeconds: 25,
        };
      }
      const L = rng.int(3, 7);
      const l = rng.int(2, 5);
      const h = rng.int(2, 5);
      const etage = L * l;
      const v = etage * h;
      const figure = { kind: 'solid', solid: 'pave', labels: [`${L} cm`, `${l} cm`, `${h} cm`] } as const;
      if (level === 3) {
        return {
          prompt: `Un pavé est rempli de cubes de 1 cm d’arête : ${L} en longueur, ${l} en largeur, ${h} en hauteur. Écris son volume en cm^3.`,
          figure,
          answer: num(v, 'cm^3'),
          traps: traps(r(v), [
            [L + l + h, 'Une addition ne compte pas tous les cubes : compte une couche, puis les couches.'],
            [etage, `Ce nombre compte une seule couche, et il y en a ${h}.`],
          ]),
          hint: 'Imagine le pavé découpé en couches horizontales identiques.',
          steps: [
            `Compte une couche : ${L} × ${l} = ${etage} cubes.`,
            `Multiplie par les ${h} couches : ${etage} × ${h}.`,
            `Écris le volume : **${cm3(v)}**.`,
          ],
          targetSeconds: 35,
        };
      }
      if (level === 4) {
        if (rng.int(0, 1) === 0) {
          const manque = rng.int(2, etage - 1);
          const reste = v - manque;
          return {
            prompt: `Un pavé de ${L} sur ${l} sur ${h} cubes de 1 cm d’arête a perdu ${manque} cubes. Écris son volume en cm^3.`,
            figure,
            answer: num(reste, 'cm^3'),
            traps: traps(r(reste), [
              [v, 'Retire les cubes qui manquent.'],
              [etage - manque, 'Compte toutes les couches avant de retirer des cubes.'],
            ]),
            hint: 'Pars du pavé complet.',
            steps: [
              `Compte le pavé complet : ${L} × ${l} × ${h} = ${v} cubes.`,
              `Enlève les cubes perdus : ${v} − ${manque} = ${reste}.`,
              `Écris le volume : **${cm3(reste)}**.`,
            ],
            targetSeconds: 50,
          };
        }
        return {
          prompt: `Un pavé de ${v} cm^3 a des couches de ${etage} cubes de 1 cm d’arête. Écris le nombre de couches.`,
          answer: num(h),
          traps: traps(r(h), [
            [v - etage, 'Cherche combien de couches identiques forment le volume : divise.'],
            [v * etage, 'Il faut partager le volume en couches, pas le multiplier.'],
          ]),
          hint: `Cherche combien de fois ${etage} cubes tiennent dans ${v} cubes.`,
          steps: [
            `Remarque que le pavé contient ${v} cubes en tout.`,
            `Divise par les cubes d’une couche : ${v} ÷ ${etage} = ${h}.`,
            `Vérifie le produit, puis réponds : **${h}** couches.`,
          ],
          targetSeconds: 50,
        };
      }
      const qui = rng.pick(NAMES);
      const stock = v + rng.int(3, 25);
      const reste = stock - v;
      if (rng.int(0, 1) === 0) {
        return {
          prompt: `${qui} a ${stock} cubes de 1 cm d’arête et bâtit un pavé de ${L} sur ${l} sur ${h} cubes. Écris le volume des cubes restants, en cm^3.`,
          answer: num(reste, 'cm^3'),
          traps: traps(r(reste), [
            [v, 'Ce volume est celui du pavé. On demande les cubes non utilisés.'],
            [stock - etage, `Le pavé a ${h} couches, pas une seule.`],
          ]),
          hint: 'Calcule d’abord combien de cubes le pavé utilise.',
          steps: [
            `Compte les cubes du pavé : ${L} × ${l} × ${h} = ${v}.`,
            `Soustrais du stock : ${stock} − ${v} = ${reste}.`,
            `Écris le volume restant : **${cm3(reste)}**.`,
          ],
          targetSeconds: 60,
        };
      }
      const total = h * etage + rng.int(1, etage - 1);
      return {
        prompt: `${qui} a ${total} cubes et construit des couches de ${L} cubes sur ${l}. Écris le nombre de couches complètes.`,
        answer: num(h),
        traps: traps(r(h), [
          [h + 1, 'La dernière couche n’est pas complète : ne la compte pas.'],
          [total - etage, 'Cherche combien de couches entières on peut faire, avec une division.'],
        ]),
        hint: 'Trouve la taille d’une couche, puis combien de couches entières elle permet.',
        steps: [
          `Compte une couche : ${L} × ${l} = ${etage} cubes.`,
          `Divise : ${total} = ${etage} × ${h} + ${total - etage * h}.`,
          `Garde seulement les couches entières : **${h}**.`,
        ],
        targetSeconds: 60,
      };
    },
  ),
);

/** Pavés de volumes tous différents. */
const paves = (rng: Rng, count: number) =>
  distinct(
    rng,
    count,
    () => [rng.int(2, 5), rng.int(2, 4), rng.int(2, 4)] as const,
    (p) => String(p[0] * p[1] * p[2]),
  );

const comparerVolumes = cinqNiveaux(
  S(
    'm6-comparer-volumes',
    'Comparer des volumes',
    'Comparer des volumes',
    [
      'Avec des cubes identiques, le plus grand **volume** est celui qui contient le plus de cubes.',
      'La forme ne suffit pas : un solide très haut peut contenir moins de cubes qu’un solide bas.',
    ],
    (rng, level) => {
      const MEME = 'Ils ont le même volume';
      if (level === 1) {
        const a = rng.int(6, 30);
        const b = rng.int(0, 3) === 0 ? a : a + rng.pick([-4, -3, -2, 2, 3, 4]);
        const good = a === b ? MEME : a > b ? 'Le solide A' : 'Le solide B';
        return {
          prompt: `Le solide A compte ${a} cubes et le solide B compte ${b} cubes identiques. Lequel a le plus grand volume ?`,
          ...choice(
            rng,
            good,
            ['Le solide A', 'Le solide B', MEME]
              .filter((x) => x !== good)
              .map((label) => ({ label, why: 'Compare les deux nombres de cubes.' })),
          ),
          hint: 'Les cubes sont identiques : leur nombre suffit pour comparer.',
          steps: [
            `Lis les nombres de cubes : ${a} pour A, ${b} pour B.`,
            'Compare ces deux nombres, car les cubes sont identiques.',
            `Conclus : **${good}**.`,
          ],
          targetSeconds: 15,
        };
      }
      if (level === 2) {
        const noms = ['A', 'B', 'C'];
        const solides = distinct(
          rng,
          3,
          () => [rng.int(2, 6), rng.int(3, 9)] as const,
          (s) => String(s[0] * s[1]),
        );
        const volumesDe = solides.map(([c, n]) => c * n);
        const petit = rng.int(0, 1) === 0;
        const cible = petit ? Math.min(...volumesDe) : Math.max(...volumesDe);
        const good = `Le solide ${noms[volumesDe.indexOf(cible)]}`;
        return {
          prompt: `${solides.map(([c, n], i) => `${noms[i]} : ${c} couches de ${n} cubes`).join(' ; ')}. Choisis le solide au plus ${petit ? 'petit' : 'grand'} volume.`,
          ...choice(
            rng,
            good,
            [...noms.map((n) => `Le solide ${n}`), MEME]
              .filter((x) => x !== good)
              .map((label) => ({ label, why: 'Calcule le nombre total de cubes de chaque solide.' })),
          ),
          hint: 'Ni les couches ni les cubes par couche ne suffisent seuls.',
          steps: [
            `Multiplie pour chaque solide : ${solides.map(([c, n], i) => `${noms[i]} : ${c} × ${n} = ${c * n}`).join(', ')}.`,
            `Cherche le plus ${petit ? 'petit' : 'grand'} de ces nombres : ${cible}.`,
            `Réponds : **${good}**.`,
          ],
          targetSeconds: 35,
        };
      }
      if (level === 3) {
        const liste = [...paves(rng, 3)].sort((a, b) => a[0] * a[1] * a[2] - b[0] * b[1] * b[2]);
        const items = liste.map((p) => `${p.join(' × ')} cubes`);
        const ordre = ranger(rng, items);
        return {
          prompt: `Range ces pavés du plus petit au plus grand volume : ${ordre.list}.`,
          answer: ordre.answer,
          hint: 'Calcule le nombre de cubes de chaque pavé avant de ranger.',
          steps: [
            `Calcule chaque pavé : ${liste.map((p) => `${p.join(' × ')} = ${p[0] * p[1] * p[2]}`).join(', ')}.`,
            'Compare ces trois nombres de cubes.',
            `Range-les dans l’ordre croissant : **${items.join(' ; ')}**.`,
          ],
          targetSeconds: 60,
        };
      }
      if (level === 4) {
        const [p, q] = paves(rng, 2) as [readonly [number, number, number], readonly [number, number, number]];
        const vp = p[0] * p[1] * p[2];
        const vq = q[0] * q[1] * q[2];
        const [grand, petit] = vp > vq ? [p, q] : [q, p];
        const [vg, vpt] = [Math.max(vp, vq), Math.min(vp, vq)];
        const ecart = vg - vpt;
        const somme = (t: readonly number[]) => t.reduce((s, n) => s + n, 0);
        return {
          prompt: `Un pavé mesure ${p.join(' × ')} cubes de 1 cm d’arête, un autre ${q.join(' × ')}. Calcule l’écart entre leurs volumes, en cm^3.`,
          answer: num(ecart, 'cm^3'),
          traps: traps(r(ecart), [
            [Math.abs(somme(grand) - somme(petit)), 'Compare des volumes : multiplie les trois nombres.'],
            [vg + vpt, 'Un écart se calcule avec une soustraction.'],
          ]),
          hint: 'Trouve chaque volume avant de les comparer.',
          steps: [
            `Calcule le plus grand : ${grand.join(' × ')} = ${vg} cm^3.`,
            `Calcule le plus petit : ${petit.join(' × ')} = ${vpt} cm^3.`,
            `Soustrais : ${vg} − ${vpt} = **${ecart} cm^3**.`,
          ],
          targetSeconds: 60,
        };
      }
      const noms = rng.shuffle(NAMES).slice(0, 4);
      const tirages = distinct(
        rng,
        4,
        () => ({ forme: rng.int(0, 2), a: rng.int(3, 5), b: rng.int(2, 4), c: rng.int(2, 4), d: rng.int(1, 5) }),
        (t) => String([t.a * t.b * t.c, t.a * t.b * t.c - t.d, t.a * t.b * t.c + t.d][t.forme]),
      );
      const constructions = tirages.map((t, i) => {
        const base = t.a * t.b * t.c;
        const pave = `un pavé de ${t.a} × ${t.b} × ${t.c} cubes`;
        const v = [base, base - t.d, base + t.d][t.forme] ?? base;
        const texte = [pave, `${pave}, moins ${cubes(t.d)}`, `${pave}, plus ${cubes(t.d)}`][t.forme] ?? pave;
        return { nom: noms[i] ?? '', v, texte };
      });
      const rangees = [...constructions].sort((x, y) => x.v - y.v);
      const ordre = ranger(
        rng,
        rangees.map((x) => x.nom),
      );
      return {
        prompt: `${constructions.map((x) => `${x.nom} : ${x.texte}`).join(' ; ')}. Range les prénoms du plus petit au plus grand volume construit.`,
        answer: ordre.answer,
        hint: 'Compte les cubes de chaque construction, avec ceux ajoutés ou retirés.',
        steps: [
          `Calcule chaque total : ${constructions.map((x) => `${x.nom} ${x.v}`).join(', ')}.`,
          'Compare les totaux, car tous les cubes sont identiques.',
          `Range du plus petit au plus grand : **${rangees.map((x) => x.nom).join(' ; ')}**.`,
        ],
        targetSeconds: 90,
      };
    },
  ),
);

export const volumes = C(
  'm6-volumes',
  'grandeurs',
  'Volumes',
  [volumeCubes, comparerVolumes],
  bossOf(
    [
      S(
        'm6-boss-volumes-carton',
        'Problème : le carton de dés',
        'Déterminer un volume',
        ['Nombre de dés = dés en longueur × dés en largeur × nombre de couches.'],
        (rng) => {
          const side = rng.pick([2, 3]);
          const n = [rng.int(2, 5), rng.int(2, 4), rng.int(2, 3)];
          const box = n.map((k) => k * side);
          const total = (n[0] ?? 0) * (n[1] ?? 0) * (n[2] ?? 0);
          return {
            prompt: `Un carton mesure ${box[0]} cm × ${box[1]} cm × ${box[2]} cm. Combien de dés cubiques de ${side} cm d’arête peut-on y ranger ?`,
            answer: num(total),
            traps: traps(r(total), [
              [(box[0] ?? 0) * (box[1] ?? 0) * (box[2] ?? 0), 'Ça, c’est le volume en cm^3. Un dé ne mesure pas 1 cm.'],
            ]),
            hint: `Combien de dés tiennent dans chaque direction ? (${box[0]} ÷ ${side}…)`,
            steps: [`Dans chaque direction : ${n.join(', ')} dés.`, `${n.join(' × ')} = **${total}** dés.`],
            targetSeconds: 60,
          };
        },
      ),
      S(
        'm6-boss-volumes-tour',
        'Problème : la tour de cubes',
        'Déterminer un volume',
        ['Une tour en escalier : on additionne les cubes de chaque marche.'],
        (rng) => {
          const steps = rng.int(3, 6);
          const width = rng.int(2, 4);
          const total = width * ((steps * (steps + 1)) / 2);
          return {
            prompt: `Un escalier de cubes a ${steps} marches. La 1re marche est une colonne de 1 cube de haut, la 2e de 2 cubes… et chaque colonne a une profondeur de ${width} cubes. Combien de cubes en tout ?`,
            answer: num(total),
            traps: traps(r(total), [[steps * width, 'Chaque marche est plus haute que la précédente.']]),
            hint: `Compte les cubes d’une rangée (1 + 2 + … + ${steps}), puis multiplie par ${width}.`,
            steps: [
              `Une rangée : ${Array.from({ length: steps }, (_, i) => i + 1).join(' + ')} = ${(steps * (steps + 1)) / 2}.`,
              `${width} rangées : **${total}** cubes.`,
            ],
            targetSeconds: 60,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-volumes-piege',
        'Piège : surface ou volume ?',
        'Connaître l’unité centimètre cube',
        ['cm : longueur. cm^2 : aire (surface). cm^3 : volume (ce qu’on peut remplir).'],
        (rng) => {
          const q = rng.pick([
            { p: 'la quantité d’eau dans un aquarium', a: 'cm^3', why: 'De l’eau qui remplit : c’est un volume.' },
            { p: 'la surface d’une feuille de papier', a: 'cm^2', why: 'Une surface plate : c’est une aire.' },
            { p: 'la longueur d’un crayon', a: 'cm', why: 'Une longueur se mesure en cm.' },
          ]);
          return {
            prompt: `Quelle unité convient pour mesurer ${q.p} ?`,
            ...choice(
              rng,
              q.a,
              ['cm', 'cm^2', 'cm^3'].filter((u) => u !== q.a).map((u) => ({ label: u, why: q.why })),
            ),
            hint: 'cm : longueur ; cm^2 : surface ; cm^3 : volume.',
            steps: [q.why, `L’unité qui convient est **${q.a}**.`],
            targetSeconds: 15,
          };
        },
      ),
    ],
  ),
);
