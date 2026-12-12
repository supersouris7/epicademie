import { num, traps } from '../../build.ts';
import { dec, fmt, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft } from '../../types.ts';
import { sens } from './audit.ts';
import { pickChoice, type Candidate } from './fractionsOutils.ts';
import { skill } from './relatifsOutils.ts';

/* ——— Volume du cube, du pavé, du prisme ——— */

const cm3 = (n: number) => `${fmt(n)} cm^3`;
const candidate = (n: number, why: string): Candidate => [cm3(n), r(n), why];

function cube12(rng: Rng): QuestionDraft {
  const a = rng.pick([2, 4, 5, 6, 7, 8, 10] as const);
  const v = a ** 3;
  return {
    prompt: `Choisis le volume d’un cube d’arête ${a} cm.`,
    figure: { kind: 'solid', solid: 'cube', labels: [`${a} cm`] },
    ...pickChoice(
      rng,
      cm3(v),
      r(v),
      [
        candidate(a * 3, `${a}^3 = ${a} × ${a} × ${a}, pas ${a} × 3.`),
        candidate(a * a, `${a} × ${a} est l’aire d’une face : il faut encore multiplier par ${a}.`),
        candidate(a * 12, `${a * 12} cm est la longueur des 12 arêtes, pas un volume.`),
      ],
      3,
    ),
    hint: 'Combien de petits cubes de 1 cm au fond ? Et combien d’étages ?',
    steps: [
      'Imagine le cube rempli de petits cubes de 1 cm d’arête.',
      `Compte le fond : ${a} rangées de ${a} cubes, soit ${a} × ${a} = ${a * a}.`,
      `Compte les étages : il y en a ${a}, donc ${a * a} × ${a}.`,
      `Écris le volume du cube : **${cm3(v)}**.`,
    ],
    targetSeconds: 20,
  };
}

function pave2(rng: Rng): QuestionDraft {
  const [L, l, h] = [rng.int(3, 12), rng.int(2, 8), rng.int(2, 10)];
  const v = L * l * h;
  return {
    prompt: 'Choisis le volume de ce pavé droit.',
    figure: { kind: 'solid', solid: 'pave', labels: [`${L} cm`, `${l} cm`, `${h} cm`] },
    ...pickChoice(
      rng,
      cm3(v),
      r(v),
      [
        candidate(L + l + h, 'On multiplie les trois dimensions, on ne les additionne pas.'),
        candidate(L * l, `${L} × ${l} est l’aire de la base : il faut encore multiplier par la hauteur ${h}.`),
        candidate(2 * (L * l + l * h + L * h), 'Ce calcul donne l’aire des 6 faces, pas le volume.'),
        candidate(L * l + h, `On multiplie l’aire de la base par la hauteur : ${L * l} × ${h}, pas ${L * l} + ${h}.`),
      ],
      4,
    ),
    hint: 'Combien de petits cubes de 1 cm au fond ? Et combien d’étages ?',
    steps: [
      'Imagine le pavé rempli de petits cubes de 1 cm d’arête.',
      `Compte le fond : ${L} × ${l} = ${L * l} cubes.`,
      `Compte les étages : il y en a ${h}, donc ${L * l} × ${h}.`,
      `Écris le volume du pavé : **${cm3(v)}**.`,
    ],
    targetSeconds: 30,
  };
}

function cubeOuPave(rng: Rng): QuestionDraft {
  if (rng.next() < 0.4) {
    const a = rng.int(2, 11);
    const v = a ** 3;
    return {
      prompt: `Calcule le volume d’un cube d’arête ${a} cm, en cm^3.`,
      figure: { kind: 'solid', solid: 'cube', labels: [`${a} cm`] },
      answer: num(v, 'cm^3'),
      traps: traps(r(v), [
        [a * 3, `${a}^3 = ${a} × ${a} × ${a}, pas ${a} × 3.`],
        [a * a, `${a} × ${a} = ${a * a} est l’aire d’une face : il faut encore multiplier par ${a}.`],
      ]),
      hint: 'Combien de petits cubes de 1 cm au fond ? Et combien d’étages ?',
      steps: [
        'Imagine le cube rempli de petits cubes de 1 cm d’arête.',
        `Calcule le fond : ${a} × ${a} = ${a * a} cubes.`,
        `Multiplie par le nombre d’étages : ${a * a} × ${a}.`,
        `Écris le volume : **${v} cm^3**.`,
      ],
      targetSeconds: 25,
    };
  }
  const [L, l, h] = [rng.int(3, 12), rng.int(2, 9), rng.int(2, 10)];
  const v = L * l * h;
  return {
    prompt: `Calcule le volume d’un pavé droit de ${L} cm de long, ${l} cm de large et ${h} cm de haut, en cm^3.`,
    figure: { kind: 'solid', solid: 'pave', labels: [`${L} cm`, `${l} cm`, `${h} cm`] },
    answer: num(v, 'cm^3'),
    traps: traps(r(v), [
      [L + l + h, 'On multiplie les trois dimensions, on ne les additionne pas.'],
      [L * l, `${L} × ${l} est l’aire de la base : il faut encore multiplier par la hauteur.`],
    ]),
    hint: 'Calcule d’abord l’aire de la base, puis multiplie par la hauteur.',
    steps: [
      'Imagine le pavé rempli de petits cubes de 1 cm d’arête.',
      `Calcule le fond : ${L} × ${l} = ${L * l} cubes.`,
      `Multiplie par le nombre d’étages : ${L * l} × ${h}.`,
      `Écris le volume : **${v} cm^3**.`,
    ],
    targetSeconds: 30,
  };
}

function prisme(rng: Rng): QuestionDraft {
  const right = rng.next() < 0.5;
  const a = rng.int(2, 8) * 2;
  const b = rng.int(2, 9);
  const h = rng.int(3, 12);
  const base = (a * b) / 2;
  const v = base * h;
  const shape = right
    ? `un triangle rectangle dont les côtés de l’angle droit mesurent ${a} cm et ${b} cm`
    : `un triangle de base ${a} cm et de hauteur ${b} cm`;
  return {
    prompt: `Un prisme droit a pour base ${shape}. La hauteur du prisme est ${h} cm. Calcule son volume, en cm^3.`,
    figure: { kind: 'solid', solid: 'prisme', labels: [`${a} cm`, `${b} cm`, `${h} cm`] },
    answer: num(v, 'cm^3'),
    traps: traps(r(v), [
      [a * b * h, `L’aire d’un triangle est ${a} × ${b} ÷ 2 : il manque la division par 2.`],
      [base + h, 'On multiplie l’aire de la base par la hauteur du prisme, on ne les additionne pas.'],
      [a * h, `Tu as oublié la deuxième dimension du triangle (${b} cm) dans l’aire de la base.`],
    ]),
    hint: 'Calcule d’abord l’aire du triangle du fond : c’est la moitié d’un rectangle. Puis multiplie par la hauteur du prisme.',
    steps: [
      `Repère la base du prisme : c’est le triangle, de ${a} cm sur ${b} cm.`,
      `Calcule son aire : ${a} × ${b} ÷ 2 = ${base} cm^2.`,
      `Multiplie par la hauteur du prisme : ${base} × ${h}.`,
      `Écris le volume : **${v} cm^3**.`,
    ],
    targetSeconds: 60,
  };
}

const CONTAINERS = [
  { name: 'Un aquarium', pronoun: 'il', fills: 'rempli à ras bord' },
  { name: 'Une jardinière', pronoun: 'elle', fills: 'remplie de terreau jusqu’au bord' },
  { name: 'Un bac de récupération', pronoun: 'il', fills: 'rempli d’eau de pluie jusqu’au bord' },
] as const;

function contenance(rng: Rng): QuestionDraft {
  const dims = () => ({
    L: rng.pick([40, 50, 60, 80, 100]),
    l: rng.pick([20, 25, 30, 40, 50]),
    h: rng.pick([20, 25, 30, 40, 50]),
  });
  let d = dims();
  while ((d.L * d.l * d.h) % 100 !== 0) d = dims();
  const { L, l, h } = d;
  const p = L * l * h;
  const litres = dec(p / 100, 1);
  const c = rng.pick(CONTAINERS);
  return {
    prompt: `${c.name} a la forme d’un pavé droit de ${L} cm de long, ${l} cm de large et ${h} cm de haut. Calcule la quantité qu’${c.pronoun} contient ${c.fills}, en litres.`,
    figure: { kind: 'solid', solid: 'pave', labels: [`${L} cm`, `${l} cm`, `${h} cm`] },
    answer: num(litres, 'L'),
    traps: traps(litres, [
      [p, 'Ce nombre est en cm^3. Convertis-le : 1 L = 1 000 cm^3.'],
      [r(p, 100), 'Pour passer des cm^3 aux litres, divise par 1 000, pas par 100.'],
      [r(p, 10_000), 'Pour passer des cm^3 aux litres, divise par 1 000, pas par 10 000.'],
    ]),
    hint: 'Calcule le volume en cm^3, puis convertis : 1 L = 1 dm^3 = 1 000 cm^3.',
    steps: [
      `Calcule le volume en cm^3 : ${L} × ${l} × ${h} = ${p}.`,
      'Rappelle-toi que 1 L = 1 dm^3 = 1 000 cm^3.',
      `Divise par 1 000 : ${p} ÷ 1 000.`,
      `Écris la contenance : **${fmt(litres)} L**.`,
    ],
    targetSeconds: 70,
  };
}

export const volumes = {
  ...skill(
    'm5-volumes',
    'Volume du cube, du pavé, du prisme',
    'Calculer le volume du cube, du pavé droit, du prisme droit',
    [
      'Le **volume**, c’est le nombre de petits cubes de 1 cm d’arête qu’on peut ranger dedans.',
      'Pavé : le fond (longueur × largeur), puis autant d’étages que la hauteur ; cube : a × a × a.',
      'Prisme droit : aire de la base × hauteur du prisme.',
    ],
    sens(
      'histoire',
      'Les solides de Platon et la formule d’Euler sont des pistes pour aller plus loin avec les solides.',
      'Solides de Platon, formule d’Euler.',
    ),
    (rng, level: Level) => {
      if (level === 1) return cube12(rng);
      if (level === 2) return pave2(rng);
      if (level === 3) return cubeOuPave(rng);
      return level === 4 ? prisme(rng) : contenance(rng);
    },
  ),
  advice: 'calculatrice' as const,
};
