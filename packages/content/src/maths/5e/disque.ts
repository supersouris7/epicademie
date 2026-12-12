import { traps } from '../../build.ts';
import { fmt, fromNumber, mul, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { AnswerSpec, Level, QuestionDraft } from '../../types.ts';
import { sens } from './audit.ts';
import { PI } from './commun.ts';
import { skill } from './relatifsOutils.ts';

/* ——— Aire du disque, volume du cylindre ——— */

/** Arrondi décimal d'un nombre réel (π × …) en rationnel exact. */
const roundTo = (x: number, decimals: number) => fromNumber(Math.round(x * 10 ** decimals) / 10 ** decimals);

/** Les trois écritures d'un « π × k » : touche π arrondie au dixième, 3,14 arrondi, 3,14 non arrondi. */
const piForms = (k: number) => [roundTo(Math.PI * k, 1), roundTo(3.14 * k, 1), mul(PI, r(k))] as const;
const approx = (k: number) => `${fmt(roundTo(Math.PI * k, 4))}…`;

/** Réponse attendue : arrondi au dixième avec la touche π, ou avec 3,14. */
const answerFor = (k: number, unit: string): AnswerSpec => ({
  kind: 'number',
  value: piForms(k)[0],
  unit,
  accept: [piForms(k)[1]],
  round: 1,
});
const wrong = (k: number, why: string) => piForms(k).map((v) => [v, why] as const);
const unrounded = (k: number) => [[piForms(k)[2], 'Presque ! Arrondis ton résultat au dixième.'] as const];

const ROUND = 'Arrondis au dixième (1 chiffre après la virgule) : ';
const BOTH = 'Avec π ≈ 3,14, tu trouves';

function aire(rng: Rng, diameter: boolean): QuestionDraft {
  const radius = rng.int(1, 10);
  const k = radius * radius;
  const [touch, rounded] = piForms(k);
  return {
    prompt: diameter
      ? `Calcule l’aire d’un disque de diamètre ${2 * radius} cm, en cm^2, arrondie au dixième.`
      : `Calcule l’aire d’un disque de rayon ${radius} cm, en cm^2, arrondie au dixième.`,
    figure: { kind: 'disk', radiusLabel: diameter ? `${2 * radius} cm` : `${radius} cm`, diameter },
    answer: answerFor(k, 'cm^2'),
    traps: traps(
      touch,
      [
        ...unrounded(k),
        ...wrong(2 * radius, 'π × diamètre donne le périmètre du cercle, pas l’aire.'),
        ...wrong(4 * k, 'Le diamètre a été utilisé à la place du rayon : le rayon est la moitié du diamètre.'),
        ...wrong(2 * radius * radius, 'rayon^2 = rayon × rayon, pas 2 × rayon.'),
      ],
      [rounded],
    ),
    hint: diameter
      ? 'On te donne le diamètre. Le rayon en est la moitié. Puis π × rayon × rayon.'
      : 'Aire du disque = π × rayon × rayon. Utilise la touche π, puis arrondis.',
    steps: [
      ...(diameter
        ? [`Calcule le rayon : ${2 * radius} ÷ 2 = ${radius} cm, car ${2 * radius} cm est le diamètre.`]
        : []),
      `Écris la formule : π × ${radius} × ${radius}.`,
      `Utilise la touche π de la calculatrice : tu obtiens ${approx(k)}`,
      `${ROUND}**${fmt(touch)} cm^2**. ${BOTH} ${fmt(rounded)} : c’est juste aussi.`,
    ],
    targetSeconds: diameter ? 45 : 35,
  };
}

function cylindre(radius: number, height: number, diameter: number | null): QuestionDraft {
  const k = radius * radius;
  const [touch, rounded] = piForms(k * height);
  const given = diameter === null ? `de rayon ${radius} cm` : `de diamètre ${diameter} cm`;
  return {
    prompt: `Calcule le volume d’un cylindre ${given} et de hauteur ${height} cm, en cm^3, arrondi au dixième.`,
    figure: { kind: 'solid', solid: 'cylindre', labels: [`${diameter ?? radius} cm`, `${height} cm`] },
    answer: answerFor(k * height, 'cm^3'),
    traps: traps(
      touch,
      [
        ...unrounded(k * height),
        ...wrong(
          2 * radius * height,
          'La base est un disque : on prend son aire π × rayon × rayon, pas son périmètre.',
        ),
        ...wrong(k, `Il faut encore multiplier l’aire de la base par la hauteur ${height}.`),
        ...(diameter === null
          ? []
          : wrong(
              4 * k * height,
              'Le diamètre a été utilisé à la place du rayon : le rayon est la moitié du diamètre.',
            )),
      ],
      [rounded],
    ),
    hint: 'Calcule d’abord l’aire du disque du fond (π × rayon × rayon), puis multiplie par la hauteur.',
    steps: [
      ...(diameter === null ? [] : [`Calcule le rayon : ${diameter} ÷ 2 = ${radius} cm.`]),
      `Calcule l’aire du fond : π × ${radius} × ${radius} = ${k} × π.`,
      `Multiplie par la hauteur ${height} : ${k * height} × π, soit ${approx(k * height)} à la calculatrice.`,
      `${ROUND}**${fmt(touch)} cm^3**. ${BOTH} ${fmt(rounded)} : c’est juste aussi.`,
    ],
    targetSeconds: diameter === null ? 60 : 75,
  };
}

/** Rondelle découpée dans une plaque carrée : aire de la chute = carré − disque. */
function chute(rng: Rng): QuestionDraft {
  const radius = rng.int(2, 10);
  const k = radius * radius;
  const what = rng.pick(['une plaque de métal', 'une plaque de bois', 'une feuille de carton'] as const);
  const exact = (pi: number) => roundTo((4 - pi) * k, 1);
  const [touch, rounded] = [exact(Math.PI), exact(3.14)];
  return {
    prompt: `Dans ${what} carrée de ${2 * radius} cm de côté, on découpe le plus grand disque possible. Calcule l’aire de la chute, en cm^2, arrondie au dixième.`,
    figure: { kind: 'disk', radiusLabel: `${radius} cm` },
    answer: { kind: 'number', value: touch, unit: 'cm^2', accept: [rounded], round: 1 },
    traps: traps(
      touch,
      [
        ...wrong(k, 'C’est l’aire du disque découpé, pas celle de la chute : retire-la de l’aire du carré.'),
        [r(4 * k), 'C’est l’aire de la plaque entière : retire l’aire du disque découpé.'],
        [
          r(2 * radius * radius),
          `Le plus grand disque a pour rayon ${radius} cm, la moitié du côté : calcule π × ${radius} × ${radius}.`,
        ],
      ],
      [rounded],
    ),
    hint: 'Calcule l’aire du carré, puis l’aire du disque (son rayon est la moitié du côté). La chute est la différence.',
    steps: [
      `Calcule l’aire du carré : ${2 * radius} × ${2 * radius} = ${4 * k} cm^2.`,
      `Calcule l’aire du disque : le rayon est ${radius} cm, donc π × ${radius} × ${radius} = ${approx(k)}`,
      `Soustrais : ${4 * k} − ${approx(k)}.`,
      `${ROUND}**${fmt(touch)} cm^2**. ${BOTH} ${fmt(rounded)} : c’est juste aussi.`,
    ],
    targetSeconds: 80,
  };
}

export const disque = {
  ...skill(
    'm5-disque',
    'Aire du disque, volume du cylindre',
    'Calculer l’aire du disque, le volume du cylindre de révolution',
    [
      'Aire d’un disque = π × **rayon** × rayon, et le rayon est la moitié du **diamètre**.',
      'Arrondir au dixième : on garde 1 chiffre après la virgule (78,539 devient 78,5).',
      'Un cylindre est un disque empilé sur sa hauteur : volume = aire du disque × hauteur.',
    ],
    sens(
      'histoire',
      'Archimède, au IIIe siècle avant J.-C., a eu une intuition sur le volume de la boule grâce au cylindre.',
      'La formule du volume, trouvée au IIIe siècle avant J.-C., d’après une intuition d’Archimède',
    ),
    (rng, level: Level) => {
      if (level <= 2) return aire(rng, level === 2);
      if (level <= 4) {
        const radius = rng.int(2, 10);
        return cylindre(radius, rng.int(2, 10), level === 4 ? 2 * radius : null);
      }
      return chute(rng);
    },
  ),
  advice: 'calculatrice' as const,
};
