import { num, traps } from '../../build.ts';
import { fmt, mul, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import { bossOf } from '../kit.ts';
import { S, C, cinqNiveaux, qcm } from './commun.ts';

// ——— Angles et triangles ———

/** Noms de trois points : sommets d’un triangle, ou [côté, sommet, côté] d’un angle. */
const TRIOS = [
  ['A', 'B', 'C'],
  ['D', 'E', 'F'],
  ['G', 'H', 'I'],
  ['K', 'L', 'M'],
  ['R', 'S', 'T'],
  ['U', 'V', 'W'],
] as const;

const NATURES = ['nul', 'aigu', 'droit', 'obtus', 'plat', 'plein'] as const;
type Nature = (typeof NATURES)[number];

function natureOf(deg: number): Nature {
  if (deg === 0) return 'nul';
  if (deg < 90) return 'aigu';
  if (deg === 90) return 'droit';
  if (deg < 180) return 'obtus';
  return deg === 180 ? 'plat' : 'plein';
}

const REGLE: Record<Nature, string> = {
  nul: 'Un angle nul mesure 0°.',
  aigu: 'Un angle aigu mesure entre 0° et 90°.',
  droit: 'Un angle droit mesure exactement 90°.',
  obtus: 'Un angle obtus mesure entre 90° et 180°.',
  plat: 'Un angle plat mesure exactement 180°.',
  plein: 'Un angle plein mesure 360°, un tour complet.',
};

/** Réponse écrite : la nature d’un angle, avec ou sans « un angle ». */
const natureAnswer = (kind: Nature) => ({
  answer: { kind: 'text' as const, accepted: [kind, `angle ${kind}`, `un angle ${kind}`] },
  traps: NATURES.filter((w) => w !== kind && w !== 'nul' && w !== 'plein').map((w) => ({ text: w, why: REGLE[w] })),
});

/** Mesure d’une nature donnée ; `near` : proche d’un repère (cas moins évident). */
function degreesOf(rng: Rng, kind: Nature, near: boolean): number {
  if (kind === 'aigu') return near ? rng.int(81, 89) : rng.int(20, 60);
  if (kind === 'obtus') return near ? rng.pick([rng.int(91, 99), rng.int(171, 179)]) : rng.int(120, 160);
  return { nul: 0, droit: 90, plat: 180, plein: 360 }[kind];
}

const capital = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

const natureAngle = cinqNiveaux(
  S(
    'm6-nature-angle',
    'Angles : aigu, droit, obtus, plat',
    'Connaître et utiliser les angles ainsi que le lexique et les notations qui s’y rapportent',
    [
      'Un **angle aigu** mesure entre 0° et 90°, un **angle droit** vaut 90°.',
      'Un **angle obtus** est entre 90° et 180°, un **angle plat** vaut 180°.',
      'Un **angle nul** vaut 0° et un **angle plein** 360°.',
    ],
    (rng, level) => {
      const [x, o, y] = rng.pick(TRIOS);
      const name = `${x}${o}${y}`;
      if (level <= 2) {
        const typical = ['aigu', 'droit', 'obtus'] as const;
        const kind: Nature = level === 1 ? rng.pick(typical) : rng.pick(NATURES);
        const deg = degreesOf(rng, kind, level === 2);
        // Niveau 2 : les distracteurs sont les natures aux mesures les plus proches.
        const rank = NATURES.indexOf(kind);
        const near = [...NATURES].sort(
          (u, v) => Math.abs(NATURES.indexOf(u) - rank) - Math.abs(NATURES.indexOf(v) - rank),
        );
        const pool: readonly Nature[] = level === 1 ? typical : near;
        return {
          prompt: `L’angle ${name} mesure ${deg}°. Choisis sa nature.`,
          ...qcm(
            rng,
            level === 1 ? 3 : 4,
            capital(kind),
            pool.map((k) => [capital(k), REGLE[k]] as const),
          ),
          hint: 'Compare la mesure à 90° et à 180°.',
          steps: [
            `Lis la mesure : ${deg}°.`,
            'Compare ce nombre aux repères 0°, 90°, 180° et 360°.',
            `Conclus : l’angle ${name} est **${kind}**.`,
          ],
          targetSeconds: 15,
        };
      }
      if (level === 3) {
        const kind = rng.pick(NATURES);
        const deg = degreesOf(rng, kind, rng.int(0, 1) === 1);
        return {
          prompt: `Écris la nature de l’angle ${name}, qui mesure ${deg}°.`,
          ...natureAnswer(kind),
          hint: 'Situe la mesure par rapport à 90° et à 180°.',
          steps: [
            `Lis la mesure : ${deg}°.`,
            'Compare ce nombre aux repères 0°, 90°, 180° et 360°.',
            `Écris le mot : l’angle est **${kind}**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 4) {
        const z = rng.pick(['N', 'P', 'Q', 'Z']);
        const kind = rng.pick(['aigu', 'droit', 'obtus', 'plat'] as const);
        const total = degreesOf(rng, kind, rng.int(0, 1) === 1);
        const first = rng.int(10, total - 10);
        return {
          prompt: `Les angles ${name} et ${y}${o}${z} sont adjacents. ${name} mesure ${first}° et ${y}${o}${z} mesure ${total - first}°. Écris la nature de l’angle ${x}${o}${z}.`,
          ...natureAnswer(kind),
          hint: 'Cherche d’abord la mesure du grand angle.',
          steps: [
            `Observe : les deux angles côte à côte forment ${x}${o}${z}.`,
            `Additionne : ${first} + ${total - first} = ${total}°.`,
            `Compare à 90° et 180° : l’angle est **${kind}**.`,
          ],
          targetSeconds: 35,
        };
      }
      if (rng.int(0, 1) === 0) {
        const h = rng.int(1, 12);
        const hours = Math.min(h % 12, 12 - (h % 12));
        const kind = natureOf(hours * 30);
        const thing = rng.pick(['une horloge', 'une montre', 'une pendule', 'un réveil']);
        return {
          prompt: `Sur ${thing} à aiguilles, il est ${h} h pile. Le tour du cadran est partagé en 12 heures égales. Écris la nature du plus petit angle entre les aiguilles.`,
          ...natureAnswer(kind),
          hint: 'Un tour fait 360°. Calcule l’écart pour une heure.',
          steps: [
            'Divise le tour : 360 ÷ 12 = 30° par heure.',
            `Compte le plus court écart : ${hours} × 30 = ${hours * 30}°.`,
            `Compare aux repères : l’angle est **${kind}**.`,
          ],
          targetSeconds: 50,
        };
      }
      const n = rng.pick([4, 6, 8, 10, 12]);
      const k = rng.pick([...Array.from({ length: n / 2 }, (_, i) => i + 1), n]);
      const deg = (360 / n) * k;
      const kind = natureOf(deg);
      const cake = rng.pick(['Une tarte', 'Une pizza', 'Une galette', 'Une quiche']);
      return {
        prompt: `${cake} est coupée en ${n} parts égales depuis le centre. On sert ${k > 1 ? `ensemble ${k} parts voisines` : 'seulement 1 part'}. Écris la nature de l’angle au centre du morceau servi.`,
        ...natureAnswer(kind),
        hint: 'Un tour complet fait 360°. Cherche l’angle d’une part.',
        steps: [
          `Calcule l’angle d’une part : 360 ÷ ${n} = ${360 / n}°.`,
          `Multiplie par le nombre de parts : ${k} × ${360 / n} = ${deg}°.`,
          `Compare aux repères : l’angle est **${kind}**.`,
        ],
        targetSeconds: 50,
      };
    },
    { mental: true },
  ),
);

/** Triangle dessiné à l’échelle à partir de ses angles aux deux premiers sommets. */
const figureTriangle = (names: readonly [string, string, string], a: number, b: number) => {
  const rad = Math.PI / 180;
  const side = (6 * Math.sin(b * rad)) / Math.sin((a + b) * rad);
  return {
    kind: 'polygon' as const,
    vertices: [
      { name: names[0], x: 0, y: 0 },
      { name: names[1], x: 6, y: 0 },
      { name: names[2], x: side * Math.cos(a * rad), y: side * Math.sin(a * rad) },
    ],
    angleLabels: [`${a}°`, `${b}°`, '?'],
  };
};

const sommeAngles = cinqNiveaux(
  S(
    'm6-somme-angles',
    'Somme des angles d’un triangle',
    'Connaître la valeur de la somme des mesures des angles d’un triangle',
    [
      'Dans tout triangle, les trois angles font 180° à eux trois.',
      'Pour trouver le troisième, enlève les deux autres à 180°.',
      'Exemple : avec 90° et 40°, il reste 50°.',
    ],
    (rng, level) => {
      const names = rng.pick(TRIOS);
      const [a1, a2, a3] = names;
      const tri = names.join('');
      if (level === 1 || level === 3) {
        const a = level === 1 ? 10 * rng.int(3, 8) : rng.int(20, 100);
        const b = level === 1 ? 10 * rng.int(3, 8) : rng.int(20, 159 - a);
        const c = 180 - a - b;
        const base = {
          prompt: `Dans le triangle ${tri}, l’angle ${a1} mesure ${a}° et l’angle ${a2} mesure ${b}°. ${level === 1 ? 'Choisis la mesure de' : 'Calcule'} l’angle ${a3}.`,
          figure: figureTriangle(names, a, b),
          hint: 'Pense au total des trois angles.',
          steps: [
            `Additionne les angles connus : ${a} + ${b} = ${a + b}.`,
            `Enlève ce total à 180 : 180 − ${a + b}.`,
            `Conclus : l’angle ${a3} mesure **${c}°**.`,
          ],
          targetSeconds: level === 1 ? 20 : 25,
        };
        const over = 'La somme des angles d’un triangle vaut 180°, pas 360°.';
        const sum = 'C’est la somme des angles connus : enlève-la à 180°.';
        if (level === 1) {
          // Les deux distracteurs doivent différer de la réponse (a + b = 90 donnerait c = 90 = a + b).
          const second: [string, string] =
            a + b === c ? [`${c + 10}°`, 'Vérifie la soustraction.'] : [`${a + b}°`, sum];
          return { ...base, ...qcm(rng, 3, `${c}°`, [[`${360 - a - b}°`, over], second]) };
        }
        return {
          ...base,
          answer: num(c, '°'),
          traps: traps(r(c), [
            [360 - a - b, over],
            [a + b, sum],
            [180 - a, `Enlève aussi l’angle ${a2}.`],
          ]),
        };
      }
      if (level === 2) {
        const a = rng.int(25, 70);
        const b = rng.int(25, 70);
        const c = 180 - a - b;
        const list = (third: number) => `${a}°, ${b}° et ${third}°`;
        return {
          prompt: `Choisis les trois mesures qui peuvent être les angles du triangle ${tri}.`,
          ...qcm(rng, 4, list(c), [
            [list(c + 10), 'La somme de ces trois angles dépasse 180°.'],
            [list(c - 10), 'La somme de ces trois angles n’atteint pas 180°.'],
            [list(360 - a - b), 'Ces angles font 360° : c’est le double de la somme attendue.'],
          ]),
          hint: 'Additionne chaque série. Quel total doit-on obtenir ?',
          steps: [
            'Rappelle-toi : les trois angles d’un triangle font 180°.',
            'Additionne les trois mesures de chaque proposition.',
            `Garde la série qui fait 180 : **${list(c)}**.`,
          ],
          targetSeconds: 35,
        };
      }
      if (level === 4) {
        const a = rng.int(25, 70);
        const ext = a + rng.int(20, 80);
        const res = ext - a;
        return {
          prompt: `Les points ${a1}, ${a2} et Z sont alignés, ${a2} entre ${a1} et Z. Dans ${tri}, l’angle ${a1} mesure ${a}°. L’angle ${a3}${a2}Z mesure ${ext}°. Calcule l’angle ${a3} du triangle.`,
          answer: num(res, '°'),
          traps: traps(r(res), [
            [Math.abs(180 - a - ext), `${a3}${a2}Z est hors du triangle : cherche d’abord l’angle ${a2}.`],
            [180 - ext, `C’est l’angle ${a2} du triangle, pas l’angle ${a3}.`],
            [180 - a, `Enlève aussi l’angle ${a2} du triangle.`],
          ]),
          hint: `Trouve d’abord l’angle ${a2} dans le triangle.`,
          steps: [
            `Utilise l’angle plat en ${a2} : 180 − ${ext} = ${180 - ext}°.`,
            `Additionne les angles ${a1} et ${a2} : ${a} + ${180 - ext} = ${a + 180 - ext}.`,
            `Enlève ce total à 180 : l’angle ${a3} mesure **${res}°**.`,
          ],
          targetSeconds: 55,
        };
      }
      const a = 2 * rng.int(15, 40);
      const b = 2 * rng.int(15, 40);
      const c = 180 - a - b;
      const scene = rng.pick([
        { thing: 'Une voile', line: 'Une couture' },
        { thing: 'Un jardin', line: 'Une allée' },
        { thing: 'Un fanion', line: 'Un ruban' },
        { thing: 'Une vitre', line: 'Une baguette' },
        { thing: 'Un panneau', line: 'Une bande' },
      ]);
      return {
        prompt: `${scene.thing} a la forme du triangle ${tri}. L’angle ${a1} mesure ${a}°, l’angle ${a2} mesure ${b}°. ${scene.line} suit la bissectrice de l’angle ${a3}. Calcule l’angle entre cette bissectrice et le côté [${a3}${a1}].`,
        answer: num(c / 2, '°'),
        traps: traps(r(c / 2), [
          [c, 'C’est tout l’angle : la bissectrice le partage en deux.'],
          [a / 2, `La bissectrice demandée est celle de l’angle ${a3}.`],
          [(360 - a - b) / 2, 'La somme des angles d’un triangle vaut 180°.'],
        ]),
        hint: `Cherche d’abord tout l’angle ${a3}.`,
        steps: [
          `Calcule l’angle ${a3} : 180 − ${a} − ${b} = ${c}°.`,
          'Rappelle-toi : la bissectrice donne deux angles égaux.',
          `Divise : ${c} ÷ 2 = **${c / 2}°**.`,
        ],
        targetSeconds: 60,
      };
    },
  ),
);

const trianglesParticuliers = cinqNiveaux(
  S(
    'm6-triangles-particuliers',
    'Angles des triangles particuliers',
    'Connaître et utiliser les propriétés angulaires des triangles particuliers : triangle rectangle, triangle isocèle, triangle équilatéral',
    [
      'Un triangle **équilatéral** a trois angles de 60°.',
      'Un triangle **isocèle** en A a ses angles en B et en C égaux.',
      'Dans un **triangle rectangle**, les deux angles aigus font 90° à eux deux.',
    ],
    (rng, level) => {
      const [a1, a2, a3] = rng.pick(TRIOS);
      const tri = `${a1}${a2}${a3}`;
      if (level === 1) {
        if (rng.int(0, 3) === 0) {
          return {
            prompt: `Le triangle ${tri} est équilatéral. Choisis la mesure de l’angle ${rng.pick([a1, a2, a3])}.`,
            ...qcm(rng, 3, '60°', [
              ['90°', 'Trois angles de 90° dépasseraient 180°.'],
              ['180°', '180° est le total des trois angles.'],
            ]),
            hint: 'Compare les trois angles de ce triangle.',
            steps: [
              'Rappelle-toi : les trois angles sont égaux.',
              'Divise le total par 3 : 180 ÷ 3.',
              'Conclus : chaque angle mesure **60°**.',
            ],
            targetSeconds: 15,
          };
        }
        const base = rng.pick([30, 35, 40, 50, 55, 65, 70, 75]);
        return {
          prompt: `Le triangle ${tri} est isocèle en ${a1}. L’angle ${a2} mesure ${base}°. Choisis la mesure de l’angle ${a3}.`,
          ...qcm(rng, 3, `${base}°`, [
            [`${180 - 2 * base}°`, `C’est l’angle ${a1}, au sommet principal.`],
            [`${180 - base}°`, `Compare plutôt les angles ${a2} et ${a3}.`],
          ]),
          hint: `Dans un triangle isocèle en ${a1}, regarde les deux autres angles.`,
          steps: [
            `Repère le sommet principal : ${a1}.`,
            `Utilise la propriété : les angles ${a2} et ${a3} sont égaux.`,
            `Conclus : l’angle ${a3} mesure **${base}°**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 2) {
        let a = 45;
        while (a === 45) a = rng.int(15, 75);
        return {
          prompt: `Le triangle ${tri} est rectangle en ${a1}. L’angle ${a2} mesure ${a}°. Choisis la mesure de l’angle ${a3}.`,
          ...qcm(rng, 4, `${90 - a}°`, [
            [`${180 - a}°`, 'N’oublie pas l’angle droit, de 90°.'],
            [`${a}°`, 'Un triangle rectangle n’a pas forcément deux angles égaux.'],
            ['90°', `L’angle droit est en ${a1}.`],
          ]),
          hint: 'Un des trois angles est connu sans être écrit en degrés.',
          steps: [
            `Repère l’angle droit : l’angle ${a1} mesure 90°.`,
            `Enlève au total : 180 − 90 − ${a}.`,
            `Conclus : l’angle ${a3} mesure **${90 - a}°**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 3) {
        if (rng.int(0, 1) === 0) {
          let base = 60;
          while (base === 60) base = rng.int(20, 80);
          const top = 180 - 2 * base;
          return {
            prompt: `Le triangle ${tri} est isocèle en ${a1}. L’angle ${a2} mesure ${base}°. Calcule l’angle ${a1}.`,
            answer: num(top, '°'),
            traps: traps(r(top), [
              [180 - base, `Les angles ${a2} et ${a3} sont égaux : enlève deux fois ${base}°.`],
              [base, `L’angle ${a1} n’est pas l’un des deux angles égaux.`],
            ]),
            hint: 'Combien d’angles connais-tu vraiment ?',
            steps: [
              `Écris l’angle ${a3} : il vaut aussi ${base}°.`,
              `Additionne : ${base} + ${base} = ${2 * base}.`,
              `Enlève à 180 : l’angle ${a1} mesure **${top}°**.`,
            ],
            targetSeconds: 30,
          };
        }
        let t = 60;
        while (t === 60 || t === 90) t = 2 * rng.int(10, 70);
        const other = (180 - t) / 2;
        return {
          prompt: `Le triangle ${tri} est isocèle en ${a1}. L’angle ${a1} mesure ${t}°. Calcule l’angle ${a2}.`,
          answer: num(other, '°'),
          traps: traps(r(other), [
            [180 - t, `Ce reste se partage entre les angles ${a2} et ${a3}.`],
            [t, `L’angle ${a2} n’est pas égal à l’angle ${a1} ici.`],
          ]),
          hint: 'Les deux angles qui restent sont égaux.',
          steps: [
            `Enlève l’angle ${a1} : 180 − ${t} = ${180 - t}.`,
            `Partage ce reste entre les angles ${a2} et ${a3}, égaux.`,
            `Divise par 2 : l’angle ${a2} mesure **${other}°**.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level === 4) {
        const t = 2 * rng.int(46, 80);
        const other = (180 - t) / 2;
        return {
          prompt: `Le triangle ${tri} est isocèle. L’un de ses angles mesure ${t}°. Calcule la mesure de chacun des deux autres.`,
          answer: num(other, '°'),
          traps: traps(r(other), [
            [180 - t, 'Ce reste se partage entre deux angles.'],
            [t, `Deux angles de ${t}° dépasseraient 180°.`],
          ]),
          hint: 'L’angle donné peut-il apparaître deux fois dans le triangle ?',
          steps: [
            `Observe : deux angles de ${t}° dépasseraient 180°.`,
            `Enlève-le une seule fois : 180 − ${t} = ${180 - t}.`,
            `Divise par 2 : chacun mesure **${other}°**.`,
          ],
          targetSeconds: 45,
        };
      }
      let base = 60;
      while (base === 60) base = rng.int(46, 80);
      const outside = 180 - base;
      const top = 180 - 2 * base;
      const scene = rng.pick(['une échelle double', 'une tente', 'un chevalet', 'un panneau pliant', 'un tréteau']);
      return {
        prompt: `Vu de côté, ${scene} forme avec le sol un triangle isocèle aux deux montants égaux. Hors du triangle, un montant fait un angle de ${outside}° avec le sol. Calcule l’angle entre les deux montants.`,
        answer: num(top, '°'),
        traps: traps(r(top), [
          [base, 'C’est l’angle en bas : cherche maintenant celui du haut.'],
          [2 * base, 'C’est la somme des deux angles du bas : enlève-la à 180°.'],
          [outside, 'C’est l’angle hors du triangle, pas l’angle entre les montants.'],
        ]),
        hint: 'L’angle extérieur et l’angle intérieur forment un angle plat.',
        steps: [
          `Calcule l’angle intérieur en bas : 180 − ${outside} = ${base}°.`,
          `Compte-le deux fois : 2 × ${base} = ${2 * base}°.`,
          `Enlève à 180 : l’angle du haut mesure **${top}°**.`,
        ],
        targetSeconds: 60,
      };
    },
  ),
);

const bissectrice = cinqNiveaux(
  S(
    'm6-bissectrice',
    'Bissectrice d’un angle',
    'Connaître la définition de la bissectrice d’un angle saillant',
    [
      'La **bissectrice** d’un **angle saillant** le partage en deux angles adjacents égaux.',
      'Exemple : dans un angle de 70°, elle donne deux angles de 35°.',
    ],
    (rng, level) => {
      const [x, o, y] = rng.pick(TRIOS);
      const name = `${x}${o}${y}`;
      if (level === 1) {
        const a = 2 * rng.int(15, 85);
        return {
          prompt: `L’angle ${name} mesure ${a}°. On trace sa bissectrice. Choisis la mesure de chacun des deux angles obtenus.`,
          ...qcm(rng, 3, `${a / 2}°`, [
            [`${a}°`, 'C’est l’angle entier, avant le partage.'],
            [`${2 * a}°`, 'La bissectrice partage : les angles obtenus sont plus petits.'],
          ]),
          hint: 'Compare les deux angles obtenus entre eux.',
          steps: [
            `Dessine l’angle ${name} et sa bissectrice.`,
            'Partage la mesure en deux parts égales.',
            `Calcule : ${a} ÷ 2 = **${a / 2}°**.`,
          ],
          targetSeconds: 15,
        };
      }
      if (level === 2) {
        let h = 45;
        while (h === 45) h = rng.int(20, 70);
        const gap = rng.pick([5, 10, 15]);
        const pair = (u: number, v: number) => `${u}° et ${v}°`;
        return {
          prompt: `L’angle ${name} mesure ${2 * h}°. Choisis les deux angles que forme sa bissectrice.`,
          ...qcm(rng, 4, pair(h, h), [
            [pair(h - gap, h + gap), 'Leur somme convient, mais ils ne sont pas égaux.'],
            [pair(2 * h, 2 * h), 'Les deux angles réunis doivent redonner l’angle de départ.'],
            [pair(90, 90), 'Une bissectrice ne donne pas toujours des angles droits.'],
          ]),
          hint: 'Vérifie deux choses : l’égalité et la somme.',
          steps: [
            'Rappelle-toi : les deux angles sont égaux.',
            `Vérifie aussi leur somme : elle vaut ${2 * h}°.`,
            `Conclus : les angles mesurent **${pair(h, h)}**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 3) {
        const askWhole = rng.int(0, 1) === 1;
        const whole = r(rng.int(31, 179));
        const part = mul(whole, r(1, 2));
        const res = askWhole ? whole : part;
        return {
          prompt: askWhole
            ? `[${o}Z) est la bissectrice de l’angle ${name}. L’angle ${x}${o}Z mesure ${fmt(part)}°. Calcule l’angle ${name}.`
            : `[${o}Z) est la bissectrice de l’angle ${name}, qui mesure ${fmt(whole)}°. Calcule l’angle Z${o}${y}.`,
          answer: num(res, '°'),
          traps: traps(res, [
            [
              askWhole ? part : whole,
              askWhole ? 'C’est une moitié seulement de l’angle.' : 'C’est l’angle entier, pas une moitié.',
            ],
            [
              askWhole ? mul(part, r(1, 2)) : mul(whole, r(2)),
              askWhole ? 'Pour retrouver le tout, double la moitié.' : 'Pour une moitié, divise par 2.',
            ],
          ]),
          hint: 'Cherches-tu l’angle entier ou une de ses moitiés ?',
          steps: [
            `Fais un croquis avec [${o}Z) à l’intérieur de l’angle.`,
            askWhole ? 'Compte deux angles égaux dans l’angle entier.' : 'Partage l’angle en deux angles égaux.',
            askWhole
              ? `Calcule : 2 × ${fmt(part)} = **${fmt(whole)}°**.`
              : `Calcule : ${fmt(whole)} ÷ 2 = **${fmt(part)}°**.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level === 4) {
        let a = 120;
        while (a === 120 || a === 90) a = rng.int(20, 160);
        const res = r(180 - a, 2);
        return {
          prompt: `${x}, ${o} et N sont alignés, ${o} entre ${x} et N. L’angle ${name} mesure ${a}°. [${o}Z) est la bissectrice de l’angle ${y}${o}N. Calcule l’angle Z${o}N.`,
          answer: num(res, '°'),
          traps: traps(res, [
            [r(a, 2), `La bissectrice est celle de ${y}${o}N, pas de ${name}.`],
            [180 - a, 'Il reste à partager cet angle en deux.'],
          ]),
          hint: `Cherche d’abord la mesure de l’angle ${y}${o}N.`,
          steps: [
            `Utilise l’angle plat : ${y}${o}N = 180 − ${a} = ${180 - a}°.`,
            'Partage cet angle en deux angles égaux.',
            `Calcule : ${180 - a} ÷ 2 = **${fmt(res)}°**.`,
          ],
          targetSeconds: 50,
        };
      }
      if (rng.int(0, 1) === 0) {
        const n = rng.pick([3, 4, 5, 6, 8, 9, 10, 12]);
        const cake = rng.pick(['Une pizza ronde', 'Une tarte ronde', 'Une galette ronde']);
        const res = r(180, n);
        return {
          prompt: `${cake} est coupée en ${n} parts égales depuis le centre. On recoupe une part suivant la bissectrice de son angle. Calcule l’angle d’un petit morceau.`,
          answer: num(res, '°'),
          traps: traps(res, [
            [r(360, n), 'C’est la part entière : il reste à la partager.'],
            [r(90, n), 'Le tour complet fait 360°, pas 180°.'],
          ]),
          hint: 'Commence par l’angle d’une part. Un tour fait 360°.',
          steps: [
            `Calcule l’angle d’une part : 360 ÷ ${n} = ${360 / n}°.`,
            'Partage cette part en deux angles égaux.',
            `Calcule : ${360 / n} ÷ 2 = **${fmt(res)}°**.`,
          ],
          targetSeconds: 45,
        };
      }
      const a = 4 * rng.int(10, 40);
      const thing = rng.pick(['un éventail', 'un morceau de carton', 'un tissu en pointe', 'un coin de jardin']);
      return {
        prompt: `Dans ${thing}, un angle mesure ${a}°. On trace sa bissectrice, puis la bissectrice d’un des deux angles obtenus. Calcule le plus petit angle formé.`,
        answer: num(a / 4, '°'),
        traps: traps(r(a / 4), [
          [a / 2, 'Tu t’es arrêté après le premier partage.'],
          [Math.round(a / 3), 'Chaque bissectrice partage en deux, pas en trois.'],
        ]),
        hint: 'Fais les partages l’un après l’autre.',
        steps: [
          `Partage une première fois : ${a} ÷ 2 = ${a / 2}°.`,
          'Choisis un des deux angles obtenus.',
          `Partage-le encore : ${a / 2} ÷ 2 = **${a / 4}°**.`,
        ],
        targetSeconds: 45,
      };
    },
    { mental: true },
  ),
);

export const angles = C(
  'm6-angles',
  'geometrie',
  'Angles et triangles',
  [natureAngle, sommeAngles, trianglesParticuliers, bissectrice],
  bossOf(
    [
      S(
        'm6-boss-angles-toit',
        'Problème : le toit',
        'Connaître et utiliser les propriétés angulaires des triangles particuliers',
        ['Un toit symétrique est un triangle isocèle : les deux angles du bas sont égaux.'],
        (rng) => {
          const base = rng.int(25, 50);
          return {
            prompt: `Le pignon d’une maison est un triangle isocèle. Chaque angle à la base mesure ${base}°. Combien mesure l’angle au sommet du toit ?`,
            answer: num(180 - 2 * base, '°'),
            traps: traps(r(180 - 2 * base), [[180 - base, `Il y a **deux** angles de ${base}°.`]]),
            hint: 'Les trois angles font 180° et les deux angles du bas sont égaux.',
            steps: [
              `Les deux angles du bas : 2 × ${base} = ${2 * base}°.`,
              `Sommet : 180 − ${2 * base} = **${180 - 2 * base}°**.`,
            ],
            targetSeconds: 35,
          };
        },
      ),
      S(
        'm6-boss-angles-pizza',
        'Problème : les parts de pizza',
        'Connaître et utiliser les angles ainsi que le lexique et les notations qui s’y rapportent',
        ['Un tour complet fait 360°. Des parts égales : 360 ÷ nombre de parts.'],
        (rng) => {
          const n = rng.pick([3, 4, 5, 6, 8, 9, 10, 12]);
          return {
            prompt: `Une pizza ronde est coupée en ${n} parts égales depuis le centre. Quel est l’angle de chaque part ?`,
            answer: num(360 / n, '°'),
            traps: traps(r(360 / n), [[Math.round(180 / n), 'Un tour complet fait 360°, pas 180°.']]),
            hint: 'Un tour complet = 360°.',
            steps: ['Le tour complet de la pizza fait 360°.', `360 ÷ ${n} = **${360 / n}°**.`],
            targetSeconds: 25,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-angles-piege',
        'Piège : deux angles obtus',
        'Connaître la valeur de la somme des mesures des angles d’un triangle',
        ['Deux angles obtus font déjà plus de 180° : impossible dans un triangle.'],
        (rng) => {
          const a = rng.int(95, 120);
          const b = rng.int(95, 120);
          return {
            prompt: `Peut-on construire un triangle avec un angle de ${a}° et un angle de ${b}° ?`,
            answer: { kind: 'choice', options: ['Oui', 'Non'], correct: 1 },
            traps: [{ option: 0, why: `${a} + ${b} = ${a + b}°, déjà plus que 180°.` }],
            hint: 'La somme des trois angles d’un triangle vaut 180°.',
            steps: [`${a} + ${b} = ${a + b}°, ce qui dépasse 180°.`, '**Non**, ce triangle est impossible.'],
            targetSeconds: 20,
          };
        },
      ),
    ],
  ),
);
