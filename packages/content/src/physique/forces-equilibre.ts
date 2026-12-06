import { num, traps } from '../build.ts';
import { fmt, mul, r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association, saisie } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { citationGravitation, referencesGravitation } from './donnees-gravitation.ts';
import { LUNE, TERRE, ecritures, qcm, type Qcm } from './outils-gravitation.ts';

// ——— Les forces : actions de contact et à distance, équilibre d’un objet immobile (3e) ———

const DECOUVRIR: readonly Qcm[] = [
  {
    question: 'Un livre est posé sur une table. Choisis la force qui s’exerce à distance sur le livre.',
    bon: 'le poids du livre, exercé par la Terre',
    faux: [
      ['l’action de la table sur le livre', 'La table touche le livre : son action est une action de contact.'],
      ['l’action de l’air sur le livre', 'L’air touche le livre : son action est une action de contact.'],
    ],
    repere: 'le poids est la force d’attraction exercée par la Terre : c’est une action à distance.',
    demarche: 'Cherche l’action qui s’exerce sans toucher le livre.',
    hint: 'Pense à ce qui attire le livre vers le bas sans le toucher.',
  },
  {
    question: 'Choisis les quatre éléments qui caractérisent une force.',
    bon: 'point d’application, direction, sens, valeur',
    faux: [
      [
        'masse, volume, couleur, température',
        'Ce sont des propriétés de l’objet, pas les éléments qui décrivent une force.',
      ],
      ['point d’application, durée, masse, couleur', 'La durée, la masse et la couleur ne décrivent pas une force.'],
    ],
    repere: 'une force est caractérisée par un point d’application, une direction, un sens et une valeur.',
    demarche: 'Cherche la liste qui décrit où, comment et combien on pousse ou on tire.',
    hint: 'La valeur se mesure en newtons.',
  },
  {
    question:
      'Une lampe est suspendue à un fil et reste immobile. Choisis le nombre de forces qui s’exercent sur elle.',
    bon: 'deux : son poids et la force du fil',
    faux: [
      ['aucune, car elle est immobile', 'Immobile ne veut pas dire sans force : deux forces s’annulent.'],
      ['une seule : son poids', 'Si seul le poids agissait, la lampe tomberait : le fil exerce aussi une force.'],
    ],
    repere: 'un objet immobile peut subir des forces qui s’annulent.',
    demarche: 'Demande-toi ce qui attire la lampe vers le bas, puis ce qui la retient.',
    hint: 'La lampe ne tombe pas : quelque chose la retient.',
  },
  {
    question: 'Un objet immobile subit deux forces. Choisis la phrase juste.',
    bon: 'Les deux forces s’annulent',
    faux: [
      ['Aucune force ne s’exerce sur lui', 'Deux forces s’exercent, mais leur effet total est nul.'],
      ['Seule la plus grande force compte', 'Les deux forces comptent : elles se compensent.'],
    ],
    repere: 'un objet est en équilibre quand les forces qu’il subit s’annulent.',
    demarche: 'Rappelle-toi ce qui se passe quand un objet reste immobile.',
    hint: 'Si l’effet des forces n’était pas nul, l’objet se mettrait en mouvement.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => qcm(rng, rng.pick(DECOUVRIR));

const PAIRES: readonly (readonly [string, string])[] = [
  ['Le poids d’une lampe', 'la Terre'],
  ['La force qui retient une lampe suspendue', 'le fil'],
  ['La force qui attire un trombone', 'l’aimant'],
  ['La force qui soutient un livre', 'la table'],
  ['La force qui retient une masse accrochée', 'le ressort'],
];

const niveau2Association = (rng: Rng): QuestionDraft => {
  const paires = rng.shuffle(PAIRES).slice(0, 3);
  const auteurs = paires.map((p) => p[1]).sort();
  return {
    prompt: `Associe chaque force à l’objet qui l’exerce (${auteurs.join(', ')}).`,
    answer: association(rng, paires),
    hint: 'Demande-toi qui tire, pousse ou attire dans chaque cas.',
    steps: [
      'Lis chaque force et cherche qui l’exerce.',
      'Retiens : le poids est exercé par la Terre, les autres forces par l’objet qui touche ou attire.',
      `Conclus : **${paires.map(([force, auteur]) => `${force.toLowerCase()} : ${auteur}`).join(' ; ')}**.`,
    ],
    targetSeconds: 50,
  };
};

const niveau2Equilibre = (rng: Rng): QuestionDraft =>
  qcm(
    rng,
    {
      question: 'Un objet est en équilibre sous l’action de deux forces. Choisis la bonne description de ces forces.',
      bon: 'même direction, sens contraires, même valeur',
      faux: [
        [
          'même direction, même sens, même valeur',
          'Avec le même sens, les forces s’ajouteraient : elles n’annuleraient pas l’une l’autre.',
        ],
        ['directions différentes, même valeur', 'Pour s’annuler, les deux forces agissent sur la même droite.'],
        [
          'même direction, sens contraires, valeurs différentes',
          'Avec des valeurs différentes, la plus grande l’emporterait : l’objet bougerait.',
        ],
      ],
      repere: 'faire équilibre à une force, c’est lui opposer une force égale.',
      demarche: 'Imagine deux personnes qui tirent une corde sans la faire bouger.',
      hint: 'Pour que rien ne bouge, les deux forces doivent se compenser exactement.',
    },
    50,
  );

const niveau2 = (rng: Rng): QuestionDraft => (rng.int(0, 1) === 0 ? niveau2Association(rng) : niveau2Equilibre(rng));

interface Cas {
  /** « Une lampe est suspendue à un fil » : l’objet immobile et son support. */
  readonly scene: string;
  /** « le fil » : ce qui exerce la force de soutien. */
  readonly support: string;
}

const CAS: readonly Cas[] = [
  { scene: 'Un lustre est suspendu à un câble', support: 'le câble' },
  { scene: 'Une enseigne est suspendue à une chaîne', support: 'la chaîne' },
  { scene: 'Une charge est suspendue à un ressort', support: 'le ressort' },
  { scene: 'Une caisse est posée sur une table', support: 'la table' },
  { scene: 'Un grand pot de fleurs est posé sur un balcon', support: 'le balcon' },
];

const SOUTIENS_BAS = ['vers le bas', 'bas', 'le bas'];

/** Valeur de la force de soutien d’un objet immobile dont on connaît le poids. */
const niveau3Valeur = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CAS);
  const p = rng.int(2, 20) * 5;
  return {
    prompt: `${c.scene} ; il est immobile. Son poids vaut ${p} N. Écris la valeur de la force exercée par ${c.support} sur lui, en N.`,
    answer: num(p, 'N'),
    traps: traps(r(p), [
      [0, 'L’objet est immobile : les forces ne sont pas nulles, elles s’annulent.'],
      [p * 2, 'Les deux forces ont la même valeur : on ne les additionne pas.'],
    ]),
    hint: 'Un objet immobile est en équilibre : cherche la force qui compense le poids.',
    steps: [
      'Repère les deux forces : le poids et la force exercée par le support.',
      'Retiens : l’objet est immobile, donc les deux forces ont la même valeur et des sens contraires.',
      `Conclus : la force exercée par ${c.support} vaut **${p} N**.`,
    ],
    targetSeconds: 40,
  };
};

/** Sens de la force de soutien : le contraire du poids. */
const niveau3Sens = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CAS);
  const { answer, traps: t } = saisie(
    [
      'vers le haut',
      'haut',
      'le haut',
      'en haut',
      'verticalement vers le haut',
      'vers le haut verticalement',
      'de bas en haut',
      'verticale vers le haut',
    ],
    SOUTIENS_BAS.map((s) => [s, 'C’est le sens du poids. La force du support est de sens contraire.'] as const),
  );
  return {
    prompt: `${c.scene} ; il est immobile. Écris le sens de la force exercée par ${c.support} sur lui.`,
    answer,
    traps: t,
    hint: 'Le poids est vers le bas. La force qui lui fait équilibre a le sens contraire.',
    steps: [
      'Repère le poids : il est dirigé vers le bas.',
      'Retiens : l’objet est immobile, donc l’autre force est de sens contraire au poids.',
      'Conclus : la force exercée par le support est dirigée **vers le haut**.',
    ],
    targetSeconds: 40,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => (rng.int(0, 1) === 0 ? niveau3Valeur(rng) : niveau3Sens(rng));

/** Il faut d’abord calculer le poids avec P = m × g, puis écrire la force de soutien. */
const niveau4 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CAS);
  const m = rng.int(1, 8) * 5;
  const astre = rng.pick([TERRE, LUNE]);
  const p = mul(r(m), astre.g);
  return {
    prompt: `${c.scene} ; il est immobile, sa masse est de ${m} kg. ${astre.lieu.charAt(0).toUpperCase()}${astre.lieu.slice(1)}, g = ${astre.gTexte} N/kg. Calcule la valeur de la force exercée par ${c.support} sur lui, en N.`,
    answer: num(p, 'N'),
    traps: traps(p, [
      [m, 'Ce nombre est la masse en kg, pas une force. Calcule d’abord le poids avec P = m × g.'],
      [0, 'L’objet est immobile : les forces ne sont pas nulles, elles s’annulent.'],
    ]),
    hint: 'Calcule d’abord le poids de l’objet, puis cherche la force qui lui fait équilibre.',
    steps: [
      `Calcule le poids : P = m × g = ${m} × ${astre.gTexte} = ${fmt(p)} N.`,
      'Retiens : l’objet est immobile, donc la force du support a la même valeur que le poids.',
      `Conclus : la force exercée par ${c.support} vaut **${fmt(p)} N**.`,
    ],
    targetSeconds: 70,
  };
};

const OBJETS5 = ['un sac de sable', 'un seau rempli d’eau', 'un bidon d’huile', 'un pot de peinture'] as const;

/** Format brevet : dynamomètre, deux astres, sens de la force du dynamomètre. */
const niveau5 = (rng: Rng): QuestionDraft => {
  const objet = rng.pick(OBJETS5);
  const m = rng.int(1, 6) * 5;
  const pTerre = m * 10;
  const pLune = (m * 8) / 5;
  return {
    prompt: 'Lis le document. Complète les phrases.',
    figure: {
      kind: 'document',
      title: 'Une mesure avec un dynamomètre',
      lines: [
        `Un élève accroche ${objet} de masse ${m} kg à un grand dynamomètre. L’objet reste immobile.`,
        'Intensité de la pesanteur : g = 10 N/kg sur la Terre ; g = 1,6 N/kg sur la Lune.',
        'L’élève refait la même mesure sur la Lune.',
      ],
    },
    answer: {
      kind: 'cloze',
      parts: [
        'Sur la Terre, le dynamomètre indique ',
        ' N ; sur la Lune, il indique ',
        ' N. La force exercée par le dynamomètre sur l’objet est dirigée vers le ',
        '.',
      ],
      blanks: [
        { mode: 'text', accepted: ecritures(pTerre, 'N') },
        { mode: 'text', accepted: ecritures(pLune, 'N') },
        { mode: 'list', options: ['haut', 'bas'], correct: 0 },
      ],
    },
    hint: 'L’objet est immobile : le dynamomètre indique la valeur de son poids, à chaque fois.',
    steps: [
      `Calcule le poids sur la Terre : ${m} × 10 = ${pTerre} N. L’objet est immobile : le dynamomètre indique cette valeur.`,
      `Calcule sur la Lune, où g change : ${m} × 1,6 = ${pLune} N.`,
      'Conclus : le poids est vers le bas, donc la force du dynamomètre est **vers le haut**.',
    ],
    targetSeconds: 110,
  };
};

export const forcesEquilibre: Skill = {
  id: 'p3-forces',
  title: 'Les forces et l’équilibre',
  levels: 5,
  version: 1,
  advice: 'brouillon',
  sens: [
    {
      type: 'savais-tu',
      text: 'Un objet immobile peut subir des forces : elles se compensent et s’annulent.',
      ...citationGravitation('equilibre'),
    },
    {
      type: 'usage',
      text: 'Une balance, un ressort ou les muscles permettent d’expérimenter des situations d’équilibre.',
      ...citationGravitation('equilibre-programme'),
    },
  ],
  lesson: {
    memo: [
      'Une **force** modélise une action, avec un point d’application, une direction, un sens et une valeur en **newtons**.',
      'Un objet immobile est en **équilibre** quand ses forces s’annulent, de même direction, de sens contraires et de même valeur.',
      'Une lampe suspendue subit son poids vers le bas et la force du fil vers le haut.',
    ],
    ...referencesGravitation(
      'modeliser-force',
      'force-caracteres',
      'contact-distance',
      'identifier',
      'equilibre-programme',
      'equilibre',
      'faire-equilibre',
      'force-effets',
      'newton',
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
