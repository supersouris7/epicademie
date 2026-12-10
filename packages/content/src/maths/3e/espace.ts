import { choice, num, traps } from '../../build.ts';
import { dec, fmt, r } from '../../rational.ts';
import { bossOf } from '../kit.ts';
import { N2, sens } from './complements-outils.ts';
import { S, C, tenth, unit } from './commun.ts';

// ——— Espace : boule, sphère, sections ———

/** Passages exacts du programme du cycle 4 (BO n° 10) sur la boule, la sphère et les sections. */
const SPHERE_OBJ = 'Définir la boule et la sphère. Définir les grands cercles, le diamètre';
const SPHERE_CIT = 'Définir la boule et la sphère. Définir les grands cercles, le diamètre.';
const VOLUME_OBJ = 'Connaitre et utiliser la formule du volume d’une boule de rayon donné';
const VOLUME_CIT = 'Connaitre et utiliser la formule du volume d’une boule de rayon donné.';
const ARCHIMEDE_CIT = 'La formule du volume, trouvée au IIIe siècle avant J.-C., d’après une intuition d’Archimède';
const SECTIONS_OBJ =
  'Visualiser et réaliser des sections de pavé parallèlement à une face, de cylindre parallèlement ou perpendiculairement à son axe, d’une boule';
const SECTIONS_CIT =
  'Visualiser et réaliser des sections de pavé parallèlement à une face, de cylindre parallèlement ou perpendiculairement à son axe, d’une boule.';

const volume = (rad: number) => (4 / 3) * Math.PI * rad ** 3;

const sphere = N2(
  'm3-sphere',
  'Sphère et grands cercles',
  SPHERE_OBJ,
  [
    'La **sphère** est la surface d’une **boule** ; la boule est le solide plein.',
    'Un **grand cercle** a le même centre et le même rayon que la sphère (comme l’équateur).',
  ],
  sens(
    'usage',
    'La surface d’une boule (Terre, balle, orange) s’appelle une sphère ; l’objet plein, une boule.',
    SPHERE_CIT,
  ),
  (rng, level) => {
    if (level === 1) {
      const obj = rng.pick([
        'de la Terre',
        'd’une balle de tennis',
        'd’une orange',
        'd’un ballon de baudruche',
        'd’un pamplemousse',
      ]);
      return {
        prompt: `Comment s’appelle la surface extérieure ${obj} ?`,
        ...choice(rng, 'Une sphère', [
          { label: 'Une boule', why: 'La boule, c’est l’objet plein tout entier.' },
          { label: 'Un grand cercle', why: 'Un grand cercle est un cercle tracé sur la sphère.' },
        ]),
        hint: 'L’objet plein s’appelle la boule : comment s’appelle son enveloppe ?',
        steps: [
          'Repère la question : on parle de la surface extérieure, pas de l’objet plein.',
          'Rappelle-toi : l’objet plein = la boule, sa surface = la sphère.',
          'Conclus : la surface extérieure de la boule est **une sphère**.',
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2 || level === 4) {
      const rad = rng.int(3, 12) * 2;
      const correct = level === 2 ? `${rad} cm` : `Un disque de rayon ${rad} cm`;
      const prompt =
        level === 2
          ? `Une sphère a un rayon de ${rad} cm. Choisis le rayon d’un de ses grands cercles.`
          : `On coupe une boule de rayon ${rad} cm par un plan passant par son centre. Choisis la section obtenue.`;
      return {
        prompt,
        ...choice(rng, correct, [
          {
            label: level === 2 ? `${2 * rad} cm` : `Un disque de rayon ${2 * rad} cm`,
            why: 'Le double du rayon, c’est le diamètre : un grand cercle a le même rayon que la sphère.',
          },
          {
            label: level === 2 ? `${rad / 2} cm` : `Un disque de rayon ${rad / 2} cm`,
            why: 'Un grand cercle a le même rayon que la sphère, pas la moitié.',
          },
        ]),
        hint:
          level === 2
            ? 'Un grand cercle passe par le centre de la sphère.'
            : 'Une section de boule passant par le centre est un disque de même rayon.',
        steps: [
          level === 2
            ? 'Rappelle-toi : un grand cercle a le même centre et le même rayon que la sphère.'
            : 'Repère le plan : il passe par le centre de la boule.',
          level === 2
            ? `Compare avec le rayon de la sphère : ${rad} cm.`
            : 'Rappelle-toi : passant par le centre, le disque a le rayon de la boule.',
          `Conclus : **${correct}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const d = rng.int(5, 25);
      return {
        prompt: `Une balle a un diamètre de ${d} cm. Écris son rayon (en cm).`,
        answer: num(r(d, 2), 'cm'),
        traps: traps(r(d, 2), [
          [d, 'Le diamètre, c’est le double du rayon.'],
          [r(d, 4), 'Rayon = diamètre ÷ 2.'],
        ]),
        hint: 'Rayon = diamètre ÷ 2.',
        steps: [
          `Repère la donnée : le diamètre mesure ${d} cm.`,
          `Calcule le rayon : ${d} ÷ 2 = ${fmt(r(d, 2))}.`,
          `Conclus : le rayon est **${fmt(r(d, 2))} cm**.`,
        ],
        targetSeconds: 20,
      };
    }
    const planet = rng.pick([
      { name: 'La Terre', rad: 6371, u: 'km' },
      { name: 'Jupiter', rad: 69911, u: 'km' },
      { name: 'La Lune', rad: 1737, u: 'km' },
      { name: 'Une balle de ping-pong', rad: 2, u: 'cm' },
      { name: 'Un ballon de baudruche', rad: 15, u: 'cm' },
      { name: 'Une bille', rad: 1, u: 'cm' },
    ]);
    return {
      prompt: `On modélise ${planet.name.charAt(0).toLowerCase() + planet.name.slice(1)} par une boule de rayon ${planet.rad} ${planet.u}. L’équateur est un grand cercle de cette boule : écris son rayon (en ${planet.u}).`,
      answer: num(planet.rad, planet.u),
      traps: traps(r(planet.rad), [
        [2 * planet.rad, 'Le double du rayon, c’est le diamètre.'],
        [r(planet.rad, 2), 'Un grand cercle a le même rayon que la boule.'],
      ]),
      hint: 'L’équateur est un grand cercle : quel est son rayon ?',
      steps: [
        `Repère le rayon de la boule : ${planet.rad} ${planet.u}.`,
        'Rappelle-toi : un grand cercle a le même rayon que la sphère.',
        `Conclus : le rayon de l’équateur est **${planet.rad} ${planet.u}**.`,
      ],
      targetSeconds: 30,
    };
  },
);

const volumeBoule = N2(
  'm3-volume-boule',
  'Volume d’une boule',
  VOLUME_OBJ,
  ['Volume d’une boule de rayon r : {4/3} × π × r^3.', 'Exemple : r = 3 cm donne V = {4/3} × π × 27 ≈ 113 cm^3.'],
  [
    sens(
      'histoire',
      'La formule du volume de la boule date du IIIe siècle avant J.-C., d’après une intuition d’Archimède.',
      ARCHIMEDE_CIT,
    ),
    sens('usage', 'Savoir si des balles tiennent dans une boîte, ou combien d’air contient un ballon.', VOLUME_CIT),
  ],
  (rng, level) => {
    if (level === 1) {
      const obj = rng.pick(['une boule', 'une bille', 'un ballon', 'une orange', 'une planète', 'un pamplemousse']);
      return {
        prompt: `Quelle est la formule du volume d’${obj} de rayon r ?`,
        ...choice(rng, '{4/3} × π × r^3', [
          { label: '4 × π × r^2', why: 'C’est l’aire de la sphère, pas le volume.' },
          { label: '{4/3} × π × r^2', why: 'Le rayon est au cube dans le volume.' },
          { label: 'π × r^3', why: 'Il manque le coefficient {4/3}.' },
        ]),
        hint: 'Le volume dépend de r × r × r.',
        steps: [
          'Repère la formule du volume d’une boule : elle fait intervenir r^3.',
          'Vérifie le coefficient : {4/3} × π.',
          'Conclus : V = **{4/3} × π × r^3}**.',
        ],
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      const rad = rng.pick([2, 3, 4, 5, 6, 7, 8]);
      const v = unit(volume(rad));
      return {
        prompt: `Une boule a un rayon de ${rad} cm. Choisis son volume, arrondi à l’unité (en cm^3).`,
        ...choice(rng, `${fmt(v)} cm^3`, [
          {
            label: `${fmt(unit(4 * Math.PI * rad * rad))} cm^3`,
            why: 'C’est l’aire de la sphère (4 × π × r^2), pas le volume.',
          },
          { label: `${fmt(unit(Math.PI * rad ** 3))} cm^3`, why: 'Il manque le coefficient {4/3}.' },
          { label: `${fmt(unit((4 / 3) * Math.PI * rad * rad))} cm^3`, why: 'Le rayon est au cube dans le volume.' },
        ]),
        hint: '{4/3} × π × r × r × r, arrondi à l’unité.',
        steps: [
          `Écris la formule : V = {4/3} × π × ${rad}^3 = {4/3} × π × ${rad ** 3}.`,
          `Calcule à la calculatrice : V ≈ ${fmt(v)}.`,
          `Arrondis à l’unité et conclus : V ≈ **${fmt(v)} cm^3**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 3) {
      const rad = rng.int(2, 12);
      const v = unit(volume(rad));
      return {
        prompt: `Calcule le volume d’une boule de rayon ${rad} cm, arrondi à l’unité (en cm^3).`,
        answer: { kind: 'number', value: v, unit: 'cm^3', accept: [unit((4 / 3) * 3.14 * rad ** 3)], round: 0 },
        traps: traps(v, [
          [unit(4 * Math.PI * rad * rad), 'Ça, c’est l’aire de la sphère. Le volume utilise r^3.'],
          [unit((4 / 3) * Math.PI * rad * rad), 'Le rayon est au cube.'],
        ]),
        hint: '{4/3} × π × r × r × r.',
        steps: [
          `Écris la formule : V = {4/3} × π × ${rad}^3.`,
          `Calcule : {4/3} × π × ${rad ** 3} ≈ ${fmt(v)}.`,
          `Arrondis à l’unité et conclus : V ≈ **${fmt(v)} cm^3**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      const rad = dec(rng.int(25, 95), 1);
      const radN = rad.n / rad.d;
      const v = tenth(volume(radN));
      return {
        prompt: `Une boule a un rayon de ${fmt(rad)} cm. Calcule son volume, arrondi au dixième (en cm^3).`,
        answer: { kind: 'number', value: v, unit: 'cm^3', accept: [tenth((4 / 3) * 3.14 * radN ** 3)], round: 1 },
        traps: traps(v, [
          [tenth(4 * Math.PI * radN * radN), 'Aire de la sphère, pas volume : le rayon est au cube.'],
          [tenth((4 / 3) * Math.PI * radN * radN), 'Le rayon est au cube.'],
        ]),
        hint: '{4/3} × π × r^3, avec r = ' + fmt(rad) + '.',
        steps: [
          `Écris la formule : V = {4/3} × π × (${fmt(rad)})^3.`,
          `Calcule à la calculatrice et arrondis au dixième : V ≈ ${fmt(v)}.`,
          `Conclus : V ≈ **${fmt(v)} cm^3**.`,
        ],
        targetSeconds: 50,
      };
    }
    const d = rng.int(4, 20);
    const rad = d / 2;
    const v = unit(volume(rad));
    return {
      prompt: `Une boule a un diamètre de ${d} cm. Calcule son volume, arrondi à l’unité (en cm^3).`,
      answer: { kind: 'number', value: v, unit: 'cm^3', accept: [unit((4 / 3) * 3.14 * rad ** 3)], round: 0 },
      traps: traps(v, [
        [unit(volume(d)), `Le rayon est la moitié du diamètre : r = ${d} ÷ 2.`],
        [unit(4 * Math.PI * rad * rad), 'Aire de la sphère, pas volume.'],
      ]),
      hint: 'Commence par trouver le rayon à partir du diamètre.',
      steps: [
        `Calcule le rayon : r = ${d} ÷ 2 = ${fmt(r(d, 2))} cm.`,
        `Applique la formule : V = {4/3} × π × (${fmt(r(d, 2))})^3 ≈ ${fmt(v)}.`,
        `Arrondis à l’unité et conclus : V ≈ **${fmt(v)} cm^3**.`,
      ],
      targetSeconds: 60,
    };
  },
  { advice: 'calculatrice' },
);

const sections = N2(
  'm3-sections',
  'Sections de solides',
  SECTIONS_OBJ,
  [
    'La **section** d’un solide par un plan, c’est la surface plate de la coupe.',
    'Pavé parallèle à une face : **rectangle** ; cylindre perpendiculaire à l’axe : **disque**.',
    'Une boule coupée par un plan donne un **disque**.',
  ],
  sens('usage', 'Couper droit un gâteau, un fromage ou un tuyau : la tranche plate est une section.', SECTIONS_CIT),
  (rng, level) => {
    if (level === 1 || level === 2 || level === 3) {
      const q =
        level === 1
          ? rng.pick([
              { p: 'un pavé droit', a: 'Un rectangle' },
              { p: 'une brique', a: 'Un rectangle' },
              { p: 'un bloc de fromage', a: 'Un rectangle' },
              { p: 'un cartable', a: 'Un rectangle' },
              { p: 'un dictionnaire', a: 'Un rectangle' },
              { p: 'une boîte de chaussures', a: 'Un rectangle' },
            ])
          : level === 2
            ? {
                p: rng.pick([
                  'un cylindre',
                  'un tuyau',
                  'un verre cylindrique',
                  'une boîte de conserve',
                  'un rouleau de papier toilette',
                  'un tuyau d’arrosage',
                ]),
                a: 'Un disque',
              }
            : {
                p: rng.pick(['une boule', 'une balle', 'un ballon', 'une orange', 'un pamplemousse', 'une bille']),
                a: 'Un disque',
              };
      const plan =
        level === 1
          ? 'par un plan parallèle à une face'
          : level === 2
            ? 'par un plan perpendiculaire à son axe'
            : 'par un plan';
      return {
        prompt: `On coupe ${q.p} ${plan}. Quelle est la forme de la section ?`,
        ...choice(rng, q.a, [
          { label: 'Un rectangle', why: 'Imagine la tranche plate obtenue en coupant bien droit.' },
          { label: 'Un triangle', why: 'Un plan droit ne donne pas de pointe.' },
          { label: 'Un carré', why: 'Regarde la forme de la face ou de la base du solide.' },
        ]),
        hint: 'Imagine la tranche plate obtenue en coupant le solide.',
        steps: [
          `Imagine la tranche obtenue en coupant ${q.p} ${plan}.`,
          'Observe la surface plate de cette tranche : c’est la section.',
          `Conclus : la section est **${q.a.toLowerCase()}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 4) {
      const left = [
        'Un cube coupé parallèlement à une face',
        'Un pavé coupé parallèlement à une face',
        'Un cylindre coupé perpendiculairement à son axe',
        'Une boule coupée par un plan passant par son centre',
      ];
      const base = ['Un carré', 'Un rectangle', 'Un disque (comme la base)', 'Un disque (plein, de même rayon)'];
      let shown = rng.shuffle(base);
      while (shown.every((x, i) => x === base[i])) shown = rng.shuffle(base);
      return {
        prompt: `${rng.pick(['Associe', 'Relie', 'Fais correspondre'])} chaque solide coupé de ${rng.pick(['la liste', 'le tableau', 'la colonne'])} à la forme de sa section.`,
        answer: {
          kind: 'match',
          left,
          right: shown,
          pairs: base.map((x) => shown.indexOf(x)),
        },
        traps: [],
        hint: 'Pavé parallèle à une face : rectangle. Cylindre perpendiculaire à l’axe : disque.',
        steps: [
          'Repère pour chaque solide la direction du plan de coupe.',
          'Associe : cube // face → carré ; pavé // face → rectangle ; cylindre ⟂ axe → disque ; boule → disque.',
          'Vérifie que chaque forme est utilisée une seule fois : **carré, rectangle, disque, disque**.',
        ],
        targetSeconds: 40,
      };
    }
    const rad = rng.int(2, 8);
    const aire = unit(Math.PI * rad * rad);
    return {
      prompt: `Un cylindre de rayon ${rad} cm est coupé par un plan perpendiculaire à son axe. Calcule l’aire de la section, arrondie à l’unité (en cm^2).`,
      answer: { kind: 'number', value: aire, unit: 'cm^2', accept: [unit(3.14 * rad * rad)], round: 0 },
      traps: traps(aire, [
        [unit(2 * Math.PI * rad), 'C’est la circonférence de la base, pas l’aire.'],
        [unit(Math.PI * rad), 'Aire du disque = π × r × r : le rayon est au carré.'],
      ]),
      hint: `La section est un disque de rayon ${rad} cm : aire = π × r^2.`,
      steps: [
        `Repère la section : un disque de rayon ${rad} cm.`,
        `Calcule son aire : π × ${rad}^2 = π × ${rad * rad} ≈ ${fmt(aire)}.`,
        `Arrondis à l’unité et conclus : aire ≈ **${fmt(aire)} cm^2**.`,
      ],
      targetSeconds: 50,
    };
  },
);

export const espace = C(
  'm3-espace',
  'geometrie',
  'Sphère, boule et sections',
  [sphere, volumeBoule, sections],
  bossOf(
    [
      S(
        'm3-boss-espace-balles',
        'Problème : la boîte de balles',
        'Connaitre et utiliser la formule du volume d’une boule de rayon donné',
        ['Une boîte cylindrique contient 3 balles empilées : hauteur = 3 diamètres, rayon = rayon des balles.'],
        (rng) => {
          const rad = rng.int(2, 4);
          const cyl = Math.PI * rad * rad * 6 * rad;
          const balls = 3 * (4 / 3) * Math.PI * rad ** 3;
          const empty = cyl - balls;
          return {
            prompt: `Une boîte cylindrique de rayon ${rad} cm et de hauteur ${6 * rad} cm contient 3 balles de rayon ${rad} cm. Quel volume reste vide, arrondi au cm^3 ?`,
            answer: { ...num(unit(empty), 'cm^3'), round: 0 },
            traps: traps(unit(empty), [
              [unit(balls), 'Ça, c’est le volume des balles.'],
              [unit(cyl), 'Il faut enlever le volume des balles.'],
            ]),
            hint: 'Volume du cylindre − volume des 3 balles.',
            steps: [
              `Cylindre : π × ${rad}^2 × ${6 * rad} ≈ ${fmt(unit(cyl))}. Balles : 3 × {4/3} × π × ${rad}^3 ≈ ${fmt(unit(balls))}.`,
              `Vide ≈ **${fmt(unit(empty))} cm^3** (un tiers de la boîte !).`,
            ],
            targetSeconds: 90,
          };
        },
        { advice: 'calculatrice' },
      ),
      S(
        'm3-boss-espace-fromage',
        'Problème : la tranche de fromage',
        'Visualiser et réaliser des sections de pavé parallèlement à une face',
        ['Une tranche parallèle à une face d’un pavé est un rectangle de mêmes dimensions que cette face.'],
        (rng) => {
          const L = rng.int(8, 20);
          const l = rng.int(4, 10);
          return {
            prompt: `Un bloc de fromage en forme de pavé mesure ${L} cm × ${l} cm × 6 cm. On le coupe parallèlement à la face ${L} cm × ${l} cm. Quelle est l’aire de la tranche, en cm^2 ?`,
            answer: num(L * l, 'cm^2'),
            traps: traps(r(L * l), [[L * l * 6, 'C’est une aire (une tranche plate), pas un volume.']]),
            hint: 'La section est un rectangle identique à cette face.',
            steps: [`La section est un rectangle de ${L} cm sur ${l} cm.`, `Aire : **${L * l} cm^2**.`],
            targetSeconds: 30,
          };
        },
      ),
    ],
    [
      S(
        'm3-boss-espace-piege',
        'Piège : doubler le rayon',
        'Connaitre et utiliser la formule du volume d’une boule de rayon donné',
        ['Le volume dépend de r^3 : doubler le rayon multiplie le volume par 2^3 = **8**.'],
        () => {
          return {
            prompt: 'On double le rayon d’une boule. Par combien son volume est-il multiplié ?',
            answer: num(8),
            traps: traps(r(8), [
              [2, 'Le rayon est au cube : 2 × 2 × 2.'],
              [4, 'Le volume dépend de r^3, pas r^2.'],
            ]),
            hint: 'Le volume dépend de r × r × r.',
            steps: ['(2r)^3 = 2^3 × r^3 = 8 × r^3.', 'Le volume est multiplié par **8**.'],
            targetSeconds: 25,
          };
        },
      ),
    ],
  ),
);
