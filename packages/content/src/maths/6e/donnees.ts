import { choice, distinct, num, traps } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { Figure } from '../../types.ts';
import { r } from '../../rational.ts';
import { bossOf } from '../kit.ts';
import { S, C, cinqNiveaux, qcm, valeurs } from './commun.ts';

const SPORTS = ['Foot', 'Basket', 'Judo', 'Danse', 'Natation', 'Tennis'];

// ——— Organisation et gestion de données ———

const ACTIVITES = ['Foot', 'Basket', 'Judo', 'Danse', 'Natation', 'Tennis', 'Théâtre', 'Échecs'];
const CLASSES = ['6e A', '6e B', '6e C'];
/** Valeur d’une liste à un indice connu valide. */
const nb = (list: readonly number[], i: number): number => list[i] ?? 0;

/** `count` nombres pairs différents : lisibles sur le quadrillage d’un diagramme. */
const pairs = (rng: Rng, count: number, min: number, max: number) => distinct(rng, count, () => 2 * rng.int(min, max));

const lireDiagramme = cinqNiveaux(
  S(
    'm6-lire-diagramme',
    'Lire un tableau ou un diagramme',
    'L’élève sait lire un tableau, un diagramme en barres, un diagramme circulaire ou une courbe dans des cas adaptés à une lecture immédiate (automatisme)',
    [
      'Lis d’abord le titre et les noms : que représentent les nombres ?',
      'Dans un **tableau à double entrée**, croise la ligne et la colonne.',
      'Sur une barre ou une **courbe**, va jusqu’au point, puis lis la valeur en face.',
    ],
    (rng, level) => {
      if (level === 1) {
        const labels = rng.shuffle(ACTIVITES).slice(0, 4);
        const v = pairs(rng, 4, 1, 8);
        const i = rng.int(0, 3);
        const good = nb(v, i);
        return {
          prompt: `Lis le diagramme. Choisis le nombre d’élèves inscrits à l’activité « ${labels[i]} ».`,
          figure: {
            kind: 'bars',
            title: 'Inscriptions aux activités',
            bars: labels.map((label, k) => ({ label, value: nb(v, k) })),
            unit: 'élèves',
          },
          ...qcm(
            rng,
            3,
            String(good),
            valeurs(v.filter((x) => x !== good).map((x) => [x, 'C’est la barre d’une autre activité.'])),
          ),
          hint: 'Repère le nom sous la barre, puis monte jusqu’en haut.',
          steps: [
            `Repère la barre « ${labels[i]} ».`,
            'Suis le haut de la barre jusqu’à l’axe vertical.',
            `Lis la valeur : **${good}** élèves.`,
          ],
          targetSeconds: 15,
        };
      }
      if (level === 2) {
        const sports = rng.shuffle(ACTIVITES).slice(0, 3);
        const grid = distinct(rng, 9, () => rng.int(2, 19));
        const i = rng.int(0, 2);
        const j = rng.int(0, 2);
        const at = (row: number, col: number) => nb(grid, row * 3 + col);
        const good = at(i, j);
        return {
          prompt: `Choisis le nombre d’élèves de ${CLASSES[i]} inscrits à l’activité « ${sports[j]} ».`,
          figure: {
            kind: 'table',
            header: true,
            rows: [
              ['Classe', ...sports],
              ...CLASSES.map((c, row) => [c, ...sports.map((_, col) => String(at(row, col)))]),
            ],
          },
          ...qcm(
            rng,
            4,
            String(good),
            valeurs([
              [at((i + 1) % 3, j), 'Tu as changé de ligne : vérifie la classe.'],
              [at(i, (j + 1) % 3), 'Tu as changé de colonne : vérifie l’activité.'],
              [at((i + 2) % 3, (j + 2) % 3), 'Croise la bonne ligne et la bonne colonne.'],
            ]),
          ),
          hint: 'Deux repères : une ligne et une colonne.',
          steps: [
            `Repère la ligne « ${CLASSES[i]} ».`,
            `Repère la colonne « ${sports[j]} ».`,
            `Lis la case où elles se croisent : **${good}**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 3) {
        const hours = [8, 9, 10, 11, 12, 13, 14];
        const temps = hours.map(() => 2 * rng.int(1, 7));
        const i = rng.int(1, 5);
        const good = nb(temps, i);
        const lieu = rng.pick(['dans la cour', 'au jardin', 'dans la classe', 'au bord de l’étang', 'sur le toit']);
        return {
          prompt: `On a relevé la température ${lieu}. Lis la courbe. Écris la température à ${hours[i]} h, en °C.`,
          figure: {
            kind: 'chart',
            xLabel: 'heure',
            yLabel: '°C',
            points: hours.map((x, k) => ({ x, y: nb(temps, k) })),
            line: true,
          },
          answer: num(good, '°C'),
          traps: traps(r(good), [
            [nb(temps, i - 1), 'C’est la température de l’heure d’avant.'],
            [nb(temps, i + 1), 'C’est la température de l’heure d’après.'],
            [nb(hours, i), 'C’est l’heure, pas la température.'],
            [good + 2, 'Suis le point jusqu’à l’axe vertical, sans monter d’une ligne.'],
            [good - 2, 'Suis le point jusqu’à l’axe vertical, sans descendre d’une ligne.'],
          ]),
          hint: 'Pars de l’heure en bas, monte jusqu’à la courbe.',
          steps: [
            `Repère ${hours[i]} h sur l’axe horizontal.`,
            'Monte jusqu’au point de la courbe.',
            `Lis en face, à gauche : **${good} °C**.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level === 4) {
        const total = 4 * rng.int(5, 15);
        const quart = total / 4;
        const [m, q, rest] = rng.pick([
          ['à vélo', 'en bus', 'à pied'],
          ['en bus', 'à pied', 'en voiture'],
          ['à pied', 'à vélo', 'en bus'],
          ['en voiture', 'à vélo', 'à pied'],
        ] as const);
        const askHalf = rng.int(0, 2);
        const mode = [m, q, rest][askHalf] ?? m;
        const part = {
          mode,
          value: askHalf === 0 ? 2 * quart : quart,
          share: askHalf === 0 ? 'la moitié' : 'le quart',
        };
        return {
          prompt: `Un diagramme circulaire montre le trajet de ${total} élèves. « ${m} » occupe la moitié du disque, « ${q} » le quart, « ${rest} » le reste. Écris le nombre d’élèves venant ${part.mode}.`,
          answer: num(part.value),
          traps: traps(r(part.value), [
            [total, 'C’est le disque entier : prends seulement une part.'],
            [part.value === quart ? 2 * quart : quart, 'Vérifie la taille de la part demandée.'],
            [3 * quart, 'Ce sont deux parts réunies.'],
          ]),
          hint: 'Le disque entier représente tous les élèves.',
          steps: [
            `Associe le disque entier à ${total} élèves.`,
            askHalf === 2 ? 'Enlève la moitié et le quart : il reste un quart.' : `Prends ${part.share} de ${total}.`,
            `Calcule : ${total} ÷ ${total / part.value} = **${part.value}**.`,
          ],
          targetSeconds: 45,
        };
      }
      const theme = rng.pick([
        { what: 'oiseaux comptés', places: ['Parc', 'Étang'] as const },
        { what: 'papillons comptés', places: ['Prairie', 'Verger'] as const },
        { what: 'abeilles comptées', places: ['Jardin', 'Haie'] as const },
        { what: 'déchets ramassés', places: ['Plage', 'Forêt'] as const },
        { what: 'arbres plantés', places: ['Nord', 'Sud'] as const },
        { what: 'grenouilles comptées', places: ['Mare', 'Fossé'] as const },
      ]);
      const v = distinct(rng, 4, () => rng.int(12, 60)).sort((x, y) => x - y);
      const [c, d, a, b] = [nb(v, 0), nb(v, 1), nb(v, 2), nb(v, 3)];
      const res = a + b - (c + d);
      const [p, q] = theme.places;
      return {
        prompt: `Lis le tableau des ${theme.what}. Calcule la baisse du total entre 2024 et 2025.`,
        figure: {
          kind: 'table',
          header: true,
          rows: [
            ['Lieu', '2024', '2025'],
            [p, String(a), String(c)],
            [q, String(b), String(d)],
          ],
        },
        answer: num(res),
        traps: traps(r(res), [
          [a - c, `Tu n’as pris que la ligne « ${p} ».`],
          [b - d, `Tu n’as pris que la ligne « ${q} ».`],
          [a + b, 'C’est le total de 2024 : retire celui de 2025.'],
          [c + d, 'C’est le total de 2025, pas la baisse.'],
        ]),
        hint: 'Calcule un total par année avant de comparer.',
        steps: [
          `Additionne la colonne 2024 : ${a} + ${b} = ${a + b}.`,
          `Additionne la colonne 2025 : ${c} + ${d} = ${c + d}.`,
          `Soustrais : ${a + b} − ${c + d} = **${res}**.`,
        ],
        targetSeconds: 60,
      };
    },
  ),
);

const THEMES = [
  { col: 'Équipe', val: 'Points', items: ['Lions', 'Aigles', 'Loups', 'Renards', 'Dauphins', 'Faucons', 'Ours'] },
  { col: 'Livre', val: 'Chapitres', items: ['Atlas', 'Roman', 'Conte', 'Album', 'Recueil', 'Manuel', 'Guide'] },
  { col: 'Randonnée', val: 'Longueur (km)', items: ['Lac', 'Col', 'Forêt', 'Moulin', 'Falaise', 'Source', 'Phare'] },
  { col: 'Sac', val: 'Masse (kg)', items: ['Bleu', 'Vert', 'Noir', 'Gris', 'Rouge', 'Blanc', 'Jaune'] },
  {
    col: 'Atelier',
    val: 'Places libres',
    items: ['Robot', 'Cirque', 'Dessin', 'Chorale', 'Cuisine', 'Photo', 'Théâtre'],
  },
] as const;

const CRITERES = [
  { texte: 'moins de', ok: (v: number, s: number) => v < s },
  { texte: 'plus de', ok: (v: number, s: number) => v > s },
  { texte: 'au moins', ok: (v: number, s: number) => v >= s },
  { texte: 'au plus', ok: (v: number, s: number) => v <= s },
] as const;
type Critere = (typeof CRITERES)[number];

const rappel = (c: Critere, seuil: number) =>
  c.texte === 'au moins' || c.texte === 'au plus'
    ? `Avec « ${c.texte} ${seuil} », garde aussi ${seuil}.`
    : `Avec « ${c.texte} ${seuil} », écarte ${seuil} lui-même.`;

const SORTIES = ['Musée', 'Zoo', 'Aquarium', 'Château', 'Jardin', 'Planétarium', 'Ferme'];

const filtrerTableau = cinqNiveaux(
  S(
    'm6-filtrer-tableau',
    'Filtrer les données d’un tableau',
    'Faire un choix en filtrant les données d’un tableau selon un critère',
    [
      '**Filtrer**, c’est garder seulement les données qui respectent un **critère**.',
      '« Au moins 5 » garde 5 ; « plus de 5 » ne le garde pas.',
      'Avec deux critères, une donnée doit respecter les deux.',
    ],
    (rng, level) => {
      const theme = rng.pick(THEMES);
      const seuil = rng.int(8, 15);
      const table = (names: readonly string[], values: readonly number[]): Figure => ({
        kind: 'table',
        header: true,
        rows: [
          [theme.col, ...names],
          [theme.val, ...values.map(String)],
        ],
      });
      const column = `« ${theme.val} »`;
      if (level <= 2) {
        const c = rng.pick(level === 1 ? CRITERES.slice(0, 2) : CRITERES);
        const names = rng.shuffle(theme.items).slice(0, level === 1 ? 3 : 4);
        const below = c.texte === 'moins de' || c.texte === 'au plus';
        const strict = c.texte === 'moins de' || c.texte === 'plus de';
        const sign = below ? -1 : 1;
        const good = seuil + sign * (strict ? rng.int(1, 3) : 0);
        // Les autres valeurs sont toutes du mauvais côté, la première au plus près du seuil.
        const bad = [seuil - sign * (strict ? 0 : 1), seuil - sign * rng.int(2, 3), seuil - sign * rng.int(4, 6)];
        const values = rng.shuffle([good, ...bad.slice(0, names.length - 1)]);
        const answer = names[values.indexOf(good)] ?? '';
        return {
          prompt: `Choisis la seule colonne où ${column} indique ${c.texte} ${seuil}.`,
          figure: table(names, values),
          ...qcm(
            rng,
            names.length,
            answer,
            names.map((n, k) => [n, `Sa valeur est ${values[k]} : elle ne respecte pas le critère.`] as const),
          ),
          hint: 'Teste chaque colonne, une par une.',
          steps: [
            `Lis le critère : ${c.texte} ${seuil}.`,
            `Teste chaque valeur. ${rappel(c, seuil)}`,
            `Garde la seule qui convient : **${answer}**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 3) {
        const c = rng.pick(CRITERES);
        const names = rng.shuffle(theme.items).slice(0, 6);
        const values = rng.shuffle([seuil, ...names.slice(1).map(() => rng.int(5, 18))]);
        const kept = names.filter((_, k) => c.ok(nb(values, k), seuil));
        const n = kept.length;
        return {
          prompt: `Écris le nombre de colonnes où ${column} indique ${c.texte} ${seuil}.`,
          figure: table(names, values),
          answer: num(n),
          traps: traps(r(n), [
            [6 - n, 'Tu as compté les colonnes écartées.'],
            [n + (values.includes(seuil) && !c.ok(seuil, seuil) ? 1 : -1), rappel(c, seuil)],
            [6, 'Tu as compté toutes les colonnes, sans filtrer.'],
            [n + 2, 'Teste de nouveau chaque valeur, une par une.'],
          ]),
          hint: 'Barre les valeurs qui ne respectent pas le critère.',
          steps: [
            `Teste chaque valeur. ${rappel(c, seuil)}`,
            `Note les colonnes gardées : ${kept.join(', ') || 'aucune'}.`,
            `Compte-les : **${n}**.`,
          ],
          targetSeconds: 40,
        };
      }
      const names = rng.shuffle(SORTIES).slice(0, 6);
      if (level === 4) {
        const prixMax = rng.int(8, 12);
        const dureeMin = rng.int(2, 3);
        const prix = names.map(() => rng.int(5, 15));
        const durees = names.map(() => rng.int(1, 4));
        const okPrix = prix.map((p) => p <= prixMax);
        const okDuree = durees.map((d) => d >= dureeMin);
        const kept = names.filter((_, k) => okPrix[k] && okDuree[k]);
        const n = kept.length;
        return {
          prompt: `Écris le nombre de sorties qui coûtent au plus ${prixMax} € et durent au moins ${dureeMin} h.`,
          figure: {
            kind: 'table',
            header: true,
            rows: [
              ['Sortie', ...names],
              ['Prix (€)', ...prix.map(String)],
              ['Durée (h)', ...durees.map(String)],
            ],
          },
          answer: num(n),
          traps: traps(r(n), [
            [okPrix.filter(Boolean).length, 'Vérifie aussi la durée.'],
            [okDuree.filter(Boolean).length, 'Vérifie aussi le prix.'],
            [
              names.filter((_, k) => nb(prix, k) < prixMax && nb(durees, k) > dureeMin).length,
              '« Au plus » et « au moins » gardent la limite.',
            ],
            [n + 1, 'Une sortie gardée respecte les deux critères.'],
            [n + 2, 'Teste de nouveau chaque sortie, une par une.'],
          ]),
          hint: 'Une sortie gardée doit respecter les deux critères.',
          steps: [
            `Garde les prix de ${prixMax} € ou moins.`,
            `Parmi elles, garde les durées de ${dureeMin} h ou plus.`,
            `Compte les sorties restantes (${kept.join(', ') || 'aucune'}) : **${n}**.`,
          ],
          targetSeconds: 70,
        };
      }
      const eleves = rng.int(22, 30);
      const dureeMax = rng.int(2, 3);
      const prix = distinct(rng, 6, () => rng.int(4, 18));
      // Rôles : 0 trop longue, 1 trop petite, 2 à 3 convenables (les moins chères sont écartées).
      const sorted = [...prix].sort((x, y) => x - y);
      const roles = rng.shuffle([0, 1]);
      const columns = sorted.map((p, k) => {
        const role = k < 2 ? nb(roles, k) : 2;
        return {
          prix: p,
          duree: role === 0 ? dureeMax + rng.int(1, 2) : rng.int(1, dureeMax),
          places: role === 1 ? eleves - rng.int(1, 8) : eleves + rng.int(0, 15),
        };
      });
      const shown = rng.shuffle(columns);
      const good = nb(sorted, 2);
      return {
        prompt: `Une classe de ${eleves} élèves veut la sortie la moins chère, d’au plus ${dureeMax} h, avec assez de places. Écris son prix par élève, en euros.`,
        figure: {
          kind: 'table',
          header: true,
          rows: [
            ['Sortie', ...names],
            ['Prix (€)', ...shown.map((x) => String(x.prix))],
            ['Durée (h)', ...shown.map((x) => String(x.duree))],
            ['Places', ...shown.map((x) => String(x.places))],
          ],
        },
        answer: num(good, '€'),
        traps: traps(r(good), [
          [nb(sorted, 0), 'Cette sortie ne respecte pas un des critères : durée ou places.'],
          [nb(sorted, 1), 'Vérifie les deux critères : durée et places.'],
          [nb(sorted, 5), 'C’est la plus chère : on cherche la moins chère.'],
        ]),
        hint: 'Écarte d’abord les sorties impossibles, puis compare les prix.',
        steps: [
          `Écarte les sorties de plus de ${dureeMax} h.`,
          `Écarte les sorties de moins de ${eleves} places.`,
          `Choisis le plus petit prix restant : **${good} €**.`,
        ],
        targetSeconds: 80,
      };
    },
  ),
);

export const donnees = C(
  'm6-donnees',
  'donnees',
  'Organisation de données',
  [lireDiagramme, filtrerTableau],
  bossOf(
    [
      S(
        'm6-boss-donnees-meteo',
        'Problème : la semaine météo',
        'Faire un choix en filtrant les données d’un tableau selon un critère',
        ['Lis chaque ligne du tableau et garde celles qui respectent la condition.'],
        (rng) => {
          const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'];
          const temps = days.map(() => rng.int(8, 24));
          const max = Math.max(...temps);
          const hot = days[temps.indexOf(max)] ?? '';
          return {
            prompt: 'Quel jour a-t-il fait le plus chaud ?',
            figure: {
              kind: 'table',
              header: true,
              rows: [
                ['Jour', ...days],
                ['Température (°C)', ...temps.map(String)],
              ],
            },
            ...choice(
              rng,
              hot,
              days
                .filter((d) => d !== hot)
                .slice(0, 3)
                .map((d) => ({ label: d, why: 'Cherche la plus grande température.' })),
            ),
            hint: 'Cherche la plus grande température du tableau.',
            steps: [`La plus grande température est ${max} °C.`, `C’est **${hot}**.`],
            targetSeconds: 30,
          };
        },
      ),
      S(
        'm6-boss-donnees-club',
        'Problème : les inscriptions',
        'Lire et interpréter les données d’un tableau à simple ou double entrée, d’un diagramme en barres ou d’une courbe',
        ['Additionne les barres, puis compare à la question posée.'],
        (rng) => {
          const labels = distinct(rng, 3, () => rng.pick(SPORTS));
          const values = labels.map(() => rng.int(5, 15));
          const total = values.reduce((a, b) => a + b, 0);
          const places = total + rng.int(3, 12);
          return {
            prompt: `Le club a ${places} places. Combien de places reste-t-il après ces inscriptions ?`,
            figure: {
              kind: 'bars',
              title: 'Inscriptions au club',
              bars: labels.map((label, i) => ({ label, value: values[i] ?? 0 })),
              unit: 'élèves',
            },
            answer: num(places - total),
            traps: traps(r(places - total), [[total, 'Ça, c’est le nombre d’inscrits.']]),
            hint: 'Compte tous les inscrits, puis enlève-les des places.',
            steps: [
              `Inscrits : ${values.join(' + ')} = ${total}.`,
              `Places restantes : ${places} − ${total} = **${places - total}**.`,
            ],
            targetSeconds: 45,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-donnees-piege',
        'Piège : l’axe qui ne part pas de 0',
        'Lire et interpréter les données d’un tableau à simple ou double entrée, d’un diagramme en barres ou d’une courbe',
        [
          'Une barre deux fois plus haute ne veut pas dire deux fois plus si l’axe ne commence pas à 0 : **lis les nombres**.',
        ],
        (rng) => {
          const a = rng.int(40, 50);
          const b = a + rng.int(2, 5);
          return {
            prompt: `Sur un graphique, l’axe commence à ${a - 5}. La barre A vaut ${a} et la barre B vaut ${b} ; la barre B paraît deux fois plus haute. B est-il le double de A ?`,
            ...choice(rng, 'Non', [{ label: 'Oui', why: `Lis les valeurs : ${b} n’est pas le double de ${a}.` }], true),
            hint: 'Ne regarde pas la taille des barres : lis les nombres.',
            steps: [`Le double de ${a} est ${2 * a}.`, `B vaut ${b} : **non**, ce n’est pas le double.`],
            targetSeconds: 25,
          };
        },
      ),
    ],
  ),
);
