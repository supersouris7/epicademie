import { choice, num, traps } from '../../build.ts';
import { add, dec, fmt, mul, r, type Rational } from '../../rational.ts';
import { bossOf } from '../kit.ts';
import { S, C, cinqNiveaux, qcm } from './commun.ts';

// ——— Distances, cercles, médiatrice ———

/** Noms d’un segment et d’un point : [extrémité, extrémité, point]. */
const SEGMENTS = [
  ['A', 'B', 'M'],
  ['C', 'D', 'I'],
  ['E', 'F', 'K'],
  ['R', 'S', 'T'],
  ['G', 'H', 'J'],
  ['P', 'Q', 'N'],
] as const;

const half = (x: Rational) => mul(x, r(1, 2));

const milieuDistance = cinqNiveaux(
  S(
    'm6-milieu',
    'Distance et milieu d’un segment',
    'Connaître et utiliser la définition du milieu d’un segment',
    [
      'La **distance** entre A et B est la longueur du segment [AB].',
      'Le **milieu** de [AB] est le point du segment à égale distance de A et de B.',
      'Exemple : si AB = 8 cm, chaque moitié mesure 4 cm.',
    ],
    (rng, level) => {
      const [a, b, m] = rng.pick(SEGMENTS);
      if (level === 1) {
        const ab = 2 * rng.int(2, 20);
        return {
          prompt: `${m} est le milieu de [${a}${b}] et ${a}${b} = ${ab} cm. Choisis la longueur ${a}${m}.`,
          ...qcm(rng, 3, `${ab / 2} cm`, [
            [`${ab} cm`, `C’est la longueur du segment entier. [${a}${m}] n’en est qu’une partie.`],
            [`${2 * ab} cm`, 'Une partie du segment ne peut pas être plus longue que lui.'],
          ]),
          hint: 'Le milieu coupe le segment en deux longueurs égales.',
          steps: [
            `Repère le segment entier : ${a}${b} = ${ab} cm.`,
            `Partage-le en deux, car ${m} est au milieu.`,
            `Calcule ${ab} ÷ 2 : ${a}${m} = **${ab / 2} cm**.`,
          ],
          targetSeconds: 15,
        };
      }
      if (level === 2) {
        const on = rng.int(0, 1) === 1;
        const equal = rng.int(0, 1) === 1;
        const x = rng.int(3, 12);
        const y = equal ? x : x + rng.int(1, 4);
        const labels = [
          `${m} est le milieu de [${a}${b}]`,
          `${m} est sur [${a}${b}] sans être son milieu`,
          `${m} est à égale distance de ${a} et ${b}, sans être le milieu`,
          `${m} n’est ni sur [${a}${b}] ni à égale distance`,
        ];
        const good = labels[on ? (equal ? 0 : 1) : equal ? 2 : 3] ?? '';
        const why = `Vérifie deux choses : ${m} est-il sur le segment ? Les distances sont-elles égales ?`;
        return {
          prompt: `${m} ${on ? 'est' : 'n’est pas'} sur le segment [${a}${b}]. ${m}${a} = ${x} cm et ${m}${b} = ${y} cm. Choisis la phrase juste.`,
          ...qcm(
            rng,
            4,
            good,
            labels.map((l) => [l, why] as const),
          ),
          hint: 'Un milieu doit remplir deux conditions à la fois.',
          steps: [
            `Regarde la position : ${m} ${on ? 'est' : 'n’est pas'} sur [${a}${b}].`,
            `Compare ${x} cm et ${y} cm : les distances sont ${equal ? 'égales' : 'différentes'}.`,
            `Conclus : **${good}**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 3) {
        const part = dec(rng.int(11, 99), 1);
        const whole = add(part, part);
        const askWhole = rng.int(0, 1) === 1;
        const res = askWhole ? whole : part;
        return {
          prompt: askWhole
            ? `${m} est le milieu de [${a}${b}] et ${a}${m} = ${fmt(part)} cm. Calcule la longueur du segment entier.`
            : `${m} est le milieu de [${a}${b}] et ${a}${b} = ${fmt(whole)} cm. Calcule la longueur ${m}${b}.`,
          answer: num(res, 'cm'),
          traps: traps(res, [
            [askWhole ? part : whole, 'Le segment entier et sa moitié n’ont pas la même longueur.'],
            [
              askWhole ? half(part) : add(whole, whole),
              askWhole
                ? 'Pour retrouver le tout, il faut doubler la moitié.'
                : 'La moitié se trouve en divisant par 2.',
            ],
          ]),
          hint: 'Fais un croquis et place le milieu. Cherches-tu le tout ou une moitié ?',
          steps: [
            `Dessine [${a}${b}] et place ${m} en son milieu.`,
            askWhole
              ? 'Compte deux moitiés égales dans le segment entier.'
              : 'Partage le segment en deux moitiés égales.',
            askWhole
              ? `Calcule : 2 × ${fmt(part)} = **${fmt(whole)} cm**.`
              : `Calcule : ${fmt(whole)} ÷ 2 = **${fmt(part)} cm**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 4) {
        const x = 2 * rng.int(3, 15);
        const y = x + 2 * rng.int(1, 8);
        const res = r((x + y) / 2);
        return {
          prompt: `${a}, ${b}, Z sont alignés dans cet ordre. ${a}${b} = ${x} cm et ${b}Z = ${y} cm. U est le milieu de [${a}${b}], V celui de [${b}Z]. Calcule UV.`,
          answer: num(res, 'cm'),
          traps: traps(res, [
            [x + y, `C’est la longueur ${a}Z. [UV] ne contient que la moitié de chaque segment.`],
            [(y - x) / 2, `U et V sont de part et d’autre de ${b} : on ajoute les moitiés.`],
            [x / 2 + y, `Prends aussi la moitié de [${b}Z].`],
          ]),
          hint: `Le trajet de U à V passe par ${b}. Quels sont ses deux morceaux ?`,
          steps: [
            `Calcule la première moitié : U${b} = ${x} ÷ 2 = ${x / 2} cm.`,
            `Calcule la seconde moitié : ${b}V = ${y} ÷ 2 = ${y / 2} cm.`,
            `Additionne les deux morceaux : UV = **${fmt(res)} cm**.`,
          ],
          targetSeconds: 45,
        };
      }
      const d = 2 * rng.int(6, 40);
      const scene = rng.pick([
        { line: 'une clôture droite', end: 'du bout gauche' },
        { line: 'une allée droite', end: 'de l’entrée' },
        { line: 'un quai droit', end: 'du début du quai' },
        { line: 'un fil tendu', end: 'du premier crochet' },
        { line: 'une étagère droite', end: 'du bord gauche' },
      ]);
      const res = r(d + d / 2);
      return {
        prompt: `Sur ${scene.line}, un repère marque le milieu, à ${d} dm ${scene.end}. Un second repère est à mi-chemin entre le premier et l’autre bout. Calcule sa distance à partir ${scene.end}.`,
        answer: num(res, 'dm'),
        traps: traps(res, [
          [d / 2, 'C’est seulement la distance entre les deux repères.'],
          [2 * d, 'Tu es allé jusqu’à l’autre extrémité. Le second repère est avant.'],
          [d, 'C’est la position du premier repère.'],
        ]),
        hint: 'Fais un croquis : les deux moitiés ont la même longueur.',
        steps: [
          `Observe : le premier milieu donne deux moitiés de ${d} dm.`,
          `Partage la seconde moitié : ${d} ÷ 2 = ${d / 2} dm.`,
          `Additionne : ${d} + ${d / 2} = **${fmt(res)} dm**.`,
        ],
        targetSeconds: 50,
      };
    },
    { mental: true },
  ),
);

const cercleVocabulaire = cinqNiveaux(
  S(
    'm6-cercle',
    'Cercle : rayon, diamètre, corde',
    'Connaître les définitions d’un cercle, d’un disque, d’un rayon, d’un diamètre, d’une corde',
    [
      'Le **cercle** : les points à la même distance du centre ; le **disque** ajoute l’intérieur.',
      'Un **rayon** va du centre au cercle ; une **corde** joint deux points du cercle.',
      'Un **diamètre** est une corde qui passe par le centre : il vaut deux rayons.',
    ],
    (rng, level) => {
      const [a, b, o] = rng.pick(SEGMENTS);
      if (level === 1) {
        const kind = rng.pick(['rayon', 'diametre', 'corde'] as const);
        const data = {
          rayon: {
            text: `[${o}${a}] joint le centre ${o} à un point ${a} du cercle.`,
            good: 'Un rayon',
            wrong: [
              ['Un diamètre', 'Un diamètre va d’un bord à l’autre du cercle.'],
              ['Une corde', 'Une corde a ses deux bouts sur le cercle.'],
            ],
            step: 'Remarque : un bout est au centre, l’autre sur le cercle.',
          },
          diametre: {
            text: `[${a}${b}] a ses deux bouts sur le cercle et passe par le centre ${o}.`,
            good: 'Un diamètre',
            wrong: [
              ['Un rayon', 'Un rayon part du centre et s’arrête sur le cercle.'],
              ['Un disque', 'Un disque est une surface, pas un segment.'],
            ],
            step: 'Remarque : ses bouts sont sur le cercle et il passe au centre.',
          },
          corde: {
            text: `[${a}${b}] a ses deux bouts sur le cercle, sans passer par le centre ${o}.`,
            good: 'Une corde',
            wrong: [
              ['Un diamètre', 'Un diamètre passe obligatoirement par le centre.'],
              ['Un rayon', 'Un rayon part du centre.'],
            ],
            step: 'Remarque : ses bouts sont sur le cercle, sans passer au centre.',
          },
        } as const;
        const d = data[kind];
        return {
          prompt: `Un cercle a pour centre ${o}. ${d.text} Choisis son nom le plus précis.`,
          ...qcm(rng, 3, d.good, d.wrong),
          hint: 'Regarde où sont les deux bouts du segment.',
          steps: ['Repère les deux bouts du segment.', d.step, `Conclus : c’est **${d.good.toLowerCase()}**.`],
          targetSeconds: 20,
        };
      }
      if (level === 2) {
        const rad = rng.int(3, 12);
        const dist = rng.pick([rad - rng.int(1, 2), rad, rad + rng.int(1, 3)]);
        const labels = [
          `${a} est sur le cercle et dans le disque`,
          `${a} est dans le disque, pas sur le cercle`,
          `${a} est hors du disque`,
          `${a} est sur le cercle, mais hors du disque`,
        ];
        const good = labels[dist === rad ? 0 : dist < rad ? 1 : 2] ?? '';
        const why = `Compare ${o}${a} = ${dist} cm au rayon, ${rad} cm. Le disque contient son bord.`;
        return {
          prompt: `Un cercle de centre ${o} a un rayon de ${rad} cm. ${o}${a} = ${dist} cm. Choisis la phrase juste.`,
          ...qcm(
            rng,
            4,
            good,
            labels.map((l) => [l, why] as const),
          ),
          hint: 'Compare la distance au centre avec le rayon.',
          steps: [
            `Repère le rayon : ${rad} cm.`,
            `Compare ${o}${a} = ${dist} cm avec ${rad} cm.`,
            `Conclus : **${good}**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 3) {
        const x = dec(rng.int(11, 99), 1);
        const askD = rng.int(0, 1) === 1;
        const res = askD ? add(x, x) : x;
        const given = askD ? x : add(x, x);
        return {
          prompt: `Un cercle de centre ${o} a un ${askD ? 'rayon' : 'diamètre'} de ${fmt(given)} cm. Calcule son ${askD ? 'diamètre' : 'rayon'}.`,
          answer: num(res, 'cm'),
          traps: traps(res, [
            [askD ? half(x) : add(given, given), 'Un diamètre vaut deux rayons : vérifie le sens du calcul.'],
            [given, 'Le rayon et le diamètre n’ont pas la même longueur.'],
          ]),
          hint: 'Un diamètre est formé de deux rayons bout à bout.',
          steps: [
            `Dessine un cercle et son centre ${o}.`,
            'Compte deux rayons dans un diamètre.',
            askD
              ? `Calcule : 2 × ${fmt(given)} = **${fmt(res)} cm**.`
              : `Calcule : ${fmt(given)} ÷ 2 = **${fmt(res)} cm**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 4) {
        const rad = rng.int(4, 12);
        let chord = rad;
        while (chord === rad) chord = rng.int(3, 2 * rad - 1);
        const res = 2 * rad + chord;
        return {
          prompt: `Un cercle de centre ${o} a un diamètre de ${2 * rad} cm. La corde [${a}${b}] mesure ${chord} cm. Calcule le périmètre du triangle ${o}${a}${b}.`,
          answer: num(res, 'cm'),
          traps: traps(r(res), [
            [4 * rad + chord, `[${o}${a}] et [${o}${b}] sont des rayons, pas des diamètres.`],
            [rad + chord, 'Le triangle a deux côtés qui sont des rayons.'],
            [2 * rad, 'Ajoute aussi la corde.'],
          ]),
          hint: `Que sont les segments [${o}${a}] et [${o}${b}] pour le cercle ?`,
          steps: [
            `Calcule le rayon : ${2 * rad} ÷ 2 = ${rad} cm.`,
            `Repère les côtés : ${o}${a} = ${o}${b} = ${rad} cm.`,
            `Additionne : ${rad} + ${rad} + ${chord} = **${res} cm**.`,
          ],
          targetSeconds: 45,
        };
      }
      const rad = rng.int(4, 9);
      const inside = rng.int(1, 2);
      const near = rng.shuffle(Array.from({ length: rad - 1 }, (_, i) => i + 1)).slice(0, inside);
      const far = rng.shuffle(Array.from({ length: rad - 1 }, (_, i) => rad + i + 1)).slice(0, 3 - inside);
      const dists = rng.shuffle([...near, rad, ...far]);
      const res = inside + 1;
      const scene = rng.pick([
        { tool: 'Un arroseur arrose', things: 'fleurs', all: 'arrosées' },
        { tool: 'Une lampe éclaire', things: 'chaises', all: 'éclairées' },
        { tool: 'Une borne Wi-Fi couvre', things: 'tablettes', all: 'couvertes' },
        { tool: 'Un détecteur surveille', things: 'caisses', all: 'surveillées' },
        { tool: 'Un brumisateur mouille', things: 'plantes', all: 'mouillées' },
      ]);
      return {
        prompt: `${scene.tool} un disque de ${2 * rad} m de diamètre, centré sur l’appareil. Quatre ${scene.things} sont à ${dists.map((x) => `${x} m`).join(', ')} de l’appareil. Combien sont ${scene.all} ?`,
        answer: num(res),
        traps: traps(r(res), [
          [inside, 'Le bord fait partie du disque.'],
          [dists.filter((x) => x <= 2 * rad).length, 'Compare avec le rayon, pas avec le diamètre.'],
        ]),
        hint: 'Quelle est la plus grande distance atteinte depuis le centre ?',
        steps: [
          `Calcule le rayon : ${2 * rad} ÷ 2 = ${rad} m.`,
          `Garde les distances de ${rad} m ou moins, bord compris.`,
          `Compte-les : il y en a **${res}**.`,
        ],
        targetSeconds: 50,
      };
    },
  ),
);

/** Médiatrice de [ab] passant par m, avec la longueur connue de [ma]. */
const figureMediatrice = (a: string, b: string, m: string, ab: number, ma: number) => {
  const h = Math.sqrt(ma * ma - (ab / 2) ** 2);
  return {
    kind: 'polygon' as const,
    vertices: [
      { name: a, x: 0, y: 0 },
      { name: b, x: ab, y: 0 },
      { name: m, x: ab / 2, y: h },
    ],
    sideLabels: [`${ab} cm`, '?', `${ma} cm`],
    extra: [
      {
        from: { x: ab / 2, y: h },
        to: { x: ab / 2, y: 0 },
        rightAngleAtEnd: true,
        midpointOf: [0, 1] as const,
        infinite: true,
      },
    ],
  };
};

const mediatrice = cinqNiveaux(
  S(
    'm6-mediatrice',
    'Médiatrice d’un segment',
    'Comprendre et utiliser la propriété caractéristique de la médiatrice d’un segment',
    [
      'La **médiatrice** de [AB] est perpendiculaire à [AB] et passe par son milieu.',
      'Chacun de ses points est à égale distance de A et de B.',
      'À l’inverse, un point à égale distance de A et B est dessus.',
    ],
    (rng, level) => {
      const [a, b, m] = rng.pick(SEGMENTS);
      const ab = 2 * rng.int(2, 5);
      let ma = ab;
      while (ma === ab) ma = rng.int(ab / 2 + 1, 12);
      if (level === 1) {
        return {
          prompt: `${m} est sur la médiatrice de [${a}${b}]. ${a}${b} = ${ab} cm et ${m}${a} = ${ma} cm. Choisis la longueur ${m}${b}.`,
          figure: figureMediatrice(a, b, m, ab, ma),
          ...qcm(rng, 3, `${ma} cm`, [
            [`${2 * ma} cm`, `Il ne faut pas doubler : compare ${m}${a} et ${m}${b}.`],
            [`${ab} cm`, `C’est la longueur de [${a}${b}], pas la distance de ${m} à ${b}.`],
          ]),
          hint: 'Que sais-tu des distances d’un point de la médiatrice aux deux extrémités ?',
          steps: [
            `Repère le point ${m} : il est sur la médiatrice.`,
            `Utilise la propriété : ${m} est à égale distance de ${a} et ${b}.`,
            `Conclus : ${m}${b} = ${m}${a} = **${ma} cm**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 2) {
        const perp = rng.int(0, 1) === 1;
        const mid = rng.int(0, 1) === 1;
        const length = 2 * rng.int(4, 10);
        const ai = mid ? length / 2 : length / 2 - rng.int(1, 3);
        const angle = perp ? 90 : rng.pick([50, 60, 70, 80]);
        const labels = [
          'Oui, les deux conditions sont réunies',
          'Non, elle ne passe pas par le milieu',
          'Non, elle n’est pas perpendiculaire au segment',
          'Non, les deux conditions manquent',
        ];
        const good = labels[perp ? (mid ? 0 : 1) : mid ? 2 : 3] ?? '';
        const why = 'Contrôle séparément la position du point I et l’angle.';
        return {
          prompt: `Une droite (d) coupe [${a}${b}] en I, avec un angle de ${angle}°. ${a}${b} = ${length} cm et ${a}I = ${ai} cm. (d) est-elle la médiatrice de [${a}${b}] ?`,
          ...qcm(
            rng,
            4,
            good,
            labels.map((l) => [l, why] as const),
          ),
          hint: 'Une médiatrice doit remplir deux conditions.',
          steps: [
            `Vérifie le milieu : compare ${a}I = ${ai} avec ${length} ÷ 2 = ${length / 2}.`,
            `Vérifie l’angle : ${angle}° ${perp ? 'est' : 'n’est pas'} un angle droit.`,
            `Conclus : **${good}**.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level === 3) {
        const res = 2 * ma + ab;
        return {
          prompt: `${m} est sur la médiatrice de [${a}${b}]. ${a}${b} = ${ab} cm et ${m}${a} = ${ma} cm. Calcule le périmètre du triangle ${a}${b}${m}.`,
          figure: figureMediatrice(a, b, m, ab, ma),
          answer: num(res, 'cm'),
          traps: traps(r(res), [
            [ma + ab, `Il manque le côté [${m}${b}].`],
            [2 * ab + ma, `Ce sont [${m}${a}] et [${m}${b}] qui sont égaux.`],
          ]),
          hint: 'Trouve d’abord la longueur du côté qui manque.',
          steps: [
            `Utilise la médiatrice : ${m}${b} = ${m}${a} = ${ma} cm.`,
            'Repère les trois côtés du triangle.',
            `Additionne : ${ab} + ${ma} + ${ma} = **${res} cm**.`,
          ],
          targetSeconds: 35,
        };
      }
      if (level === 4) {
        const count = rng.int(1, 3);
        const flags = rng.shuffle([0, 1, 2, 3].map((i) => i < count));
        const points = flags.map((on, i) => {
          const x = rng.int(6, 12);
          const y = on ? x : x + rng.pick([-1, 1, 2]);
          return `${String(['W', 'X', 'Y', 'Z'][i])} : ${x} et ${y}`;
        });
        return {
          prompt: `Voici les distances de quatre points à ${a} puis à ${b}, en cm. ${points.join(' ; ')}. Combien de ces points sont sur la médiatrice de [${a}${b}] ?`,
          answer: num(count),
          traps: traps(r(count), [
            [4 - count, 'Tu as compté les points aux distances différentes.'],
            [4, 'Seuls les points à égale distance conviennent.'],
            [count + 1, 'Revérifie chaque couple : les deux nombres doivent être identiques.'],
          ]),
          hint: 'Que sais-tu des deux distances d’un point de la médiatrice ?',
          steps: [
            'Rappelle-toi : sur la médiatrice, les deux distances sont égales.',
            `Compare les deux nombres de chaque point : ${points.join(' ; ')}.`,
            `Compte les couples égaux : il y en a **${count}**.`,
          ],
          targetSeconds: 40,
        };
      }
      const base = 10 * rng.int(4, 12);
      let side = base;
      while (side === base) side = base / 2 + 5 * rng.int(1, 10);
      const total = base + 2 * side;
      const scene = rng.pick([
        { who: 'Une fontaine', from: 'de l’école', and: 'de la mairie', between: 'la fontaine et l’école' },
        { who: 'Un abri', from: 'du chêne', and: 'du sapin', between: 'l’abri et le chêne' },
        { who: 'Un kiosque', from: 'de la gare', and: 'du musée', between: 'le kiosque et la gare' },
        { who: 'Une cabane', from: 'du puits', and: 'du portail', between: 'la cabane et le puits' },
        { who: 'Un robinet', from: 'de la ferme', and: 'du moulin', between: 'le robinet et la ferme' },
      ]);
      return {
        prompt: `${scene.who} est à égale distance ${scene.from} et ${scene.and}. Ces deux lieux sont séparés de ${base} m. Un circuit en lignes droites relie les trois et mesure ${total} m. Calcule la distance entre ${scene.between}.`,
        answer: num(side, 'm'),
        traps: traps(r(side), [
          [total - base, 'Il reste deux côtés égaux : partage cette longueur.'],
          [total / 2, 'Enlève d’abord la distance entre les deux lieux.'],
          [Math.round(total / 3), 'Les trois côtés n’ont pas la même longueur.'],
        ]),
        hint: 'Le circuit est un triangle. Deux de ses côtés sont égaux.',
        steps: [
          `Enlève le côté connu : ${total} − ${base} = ${total - base} m.`,
          'Remarque : à égale distance, les deux côtés restants sont égaux.',
          `Divise : ${total - base} ÷ 2 = **${side} m**.`,
        ],
        targetSeconds: 60,
      };
    },
  ),
);

export const cercles = C(
  'm6-cercles',
  'geometrie',
  'Distances, cercles et médiatrice',
  [milieuDistance, cercleVocabulaire, mediatrice],
  bossOf(
    [
      S(
        'm6-boss-cercles-chevre',
        'Problème : la chèvre',
        'Résoudre des problèmes mettant en jeu des distances à un point',
        [
          'Une chèvre attachée par une corde à un piquet peut aller partout à une distance **inférieure ou égale** à la longueur de la corde : dans un disque.',
        ],
        (rng) => {
          const rope = rng.int(3, 10);
          const herb = rope + rng.pick([-2, -1, 1, 2]);
          const can = herb <= rope;
          return {
            prompt: `Une chèvre est attachée à un piquet par une corde de ${rope} m. Une touffe d’herbe est à ${herb} m du piquet. La chèvre peut-elle la manger ?`,
            ...choice(
              rng,
              can ? 'Oui' : 'Non',
              [{ label: can ? 'Non' : 'Oui', why: `Compare ${herb} m à la longueur de la corde (${rope} m).` }],
              true,
            ),
            hint: 'La chèvre peut aller jusqu’à la longueur de la corde, pas plus loin.',
            steps: [
              `La chèvre atteint tous les points à ${rope} m ou moins du piquet.`,
              `${herb} m ${can ? '≤' : '>'} ${rope} m : **${can ? 'oui' : 'non'}**.`,
            ],
            targetSeconds: 25,
          };
        },
      ),
      S(
        'm6-boss-cercles-tresor',
        'Problème : le trésor',
        'Résoudre des problèmes en s’appuyant sur la propriété caractéristique de la médiatrice',
        ['Un point à égale distance de deux arbres est sur la médiatrice du segment qui les relie.'],
        (rng) => {
          const d = rng.int(4, 15);
          return {
            prompt: `Le trésor est à égale distance du chêne et du pin. Il est à ${d} pas du chêne. À combien de pas du pin est-il ?`,
            answer: num(d),
            traps: traps(r(d), [[2 * d, 'À **égale** distance : la même.']]),
            hint: '« À égale distance » : même distance des deux arbres.',
            steps: [
              'Le trésor est sur la médiatrice du segment chêne–pin : même distance aux deux arbres.',
              `Il est à **${d}** pas du pin.`,
            ],
            targetSeconds: 20,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-cercles-piege',
        'Piège : rayon ou diamètre ?',
        'Connaître les définitions d’un cercle, d’un disque, d’un rayon, d’un diamètre, d’une corde',
        ['Le compas s’ouvre de la longueur du **rayon**, pas du diamètre.'],
        (rng) => {
          const D = 2 * rng.int(3, 10);
          return {
            prompt: `Pour tracer un cercle de ${D} cm de diamètre, de combien faut-il écarter le compas ?`,
            answer: num(D / 2, 'cm'),
            traps: traps(r(D / 2), [[D, 'L’écartement du compas, c’est le rayon : la moitié du diamètre.']]),
            hint: 'La pointe est au centre, la mine sur le cercle : c’est quelle longueur ?',
            steps: [
              'Entre la pointe (centre) et la mine (cercle), il y a un rayon.',
              `Rayon = ${D} ÷ 2 = **${D / 2} cm**.`,
            ],
            targetSeconds: 20,
          };
        },
      ),
    ],
  ),
);
