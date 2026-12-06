import { num, traps } from '../build.ts';
import { r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { citationGravitation, referencesGravitation } from './donnees-gravitation.ts';
import { ecritures, qcm, type Qcm } from './outils-gravitation.ts';

// ——— La gravitation : attraction à distance, loi fournie F = G × mA × mB ÷ d² (3e) ———

const LOI = 'F = G × mA × mB ÷ d²';

const DECOUVRIR: readonly Qcm[] = [
  {
    question: 'Choisis la nature de la gravitation.',
    bon: 'une attraction à distance entre deux corps',
    faux: [
      ['une action de contact', 'Les astres ne se touchent pas : la gravitation agit à distance.'],
      [
        'une force qui repousse les corps',
        'La gravitation attire les corps l’un vers l’autre, elle ne les repousse pas.',
      ],
    ],
    repere: 'la gravitation est une action à distance, une attraction entre deux corps.',
    demarche: 'Pense à la Terre et à la Lune : elles ne se touchent pas.',
    hint: 'Pense à la Lune, qui reste près de la Terre sans la toucher.',
  },
  {
    question: 'Choisis la phrase juste sur la Terre et la Lune.',
    bon: 'La Terre attire la Lune et la Lune attire la Terre',
    faux: [
      ['Seule la Terre attire la Lune', 'L’attraction est mutuelle : la Lune attire aussi la Terre.'],
      ['Seule la Lune attire la Terre', 'L’attraction est mutuelle : la Terre attire aussi la Lune.'],
    ],
    repere: 'l’attraction universelle est une action mutuelle que deux corps exercent l’un sur l’autre.',
    demarche: 'Demande-toi si l’attraction va dans un seul sens ou dans les deux.',
    hint: 'Une interaction est une action réciproque entre deux corps.',
  },
  {
    question: 'Choisis le nom de l’attraction exercée entre deux corps qui ont une masse.',
    bon: 'la gravitation',
    faux: [
      ['le magnétisme', 'Le magnétisme est l’attraction d’un aimant : elle ne concerne que certains matériaux.'],
      ['le frottement', 'Le frottement est une force de contact qui freine un mouvement.'],
    ],
    repere: 'la gravitation est l’attraction entre deux corps qui ont une masse.',
    demarche: 'Cherche l’attraction qui existe entre tous les corps qui ont une masse.',
    hint: 'Cette attraction agit à distance, par exemple entre la Terre et la Lune.',
  },
  {
    question: 'Choisis le savant associé à la loi de la gravitation universelle.',
    bon: 'Isaac Newton',
    faux: [
      ['Georg Ohm', 'Le nom d’Ohm est celui de l’ohm, l’unité de la résistance électrique.'],
      ['Alessandro Volta', 'Le nom de Volta est celui du volt, l’unité de la tension électrique.'],
    ],
    repere:
      'selon Newton, l’attraction de deux corps se traduit par une force qui dépend de leur masse et de leur distance.',
    demarche: 'Cherche le savant lié à l’attraction des corps, pas à l’électricité.',
    hint: 'Les deux autres savants ont donné leur nom à des unités électriques.',
  },
  {
    question: 'Choisis la propriété qui suffit pour que deux corps s’attirent par gravitation.',
    bon: 'avoir une masse',
    faux: [
      ['être en contact', 'La gravitation agit à distance : le contact n’est pas nécessaire.'],
      [
        'être aimanté',
        'Il n’est pas nécessaire d’être aimanté : la gravitation concerne tous les corps qui ont une masse.',
      ],
    ],
    repere: 'la force de gravitation dépend de la masse des deux corps et de leur distance.',
    demarche: 'Cherche la grandeur qui apparaît dans la loi F = G × mA × mB ÷ d².',
    hint: 'Regarde les lettres mA et mB dans la loi.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => qcm(rng, rng.pick(DECOUVRIR));

interface Variation {
  readonly situation: string;
  readonly effet: 'augmente' | 'diminue';
  readonly pourquoi: string;
}

const VARIATIONS: readonly Variation[] = [
  {
    situation: 'Un satellite s’éloigne de la Terre.',
    effet: 'diminue',
    pourquoi: 'plus la distance est grande, plus la force de gravitation est faible.',
  },
  {
    situation: 'Une sonde se rapproche d’une planète.',
    effet: 'augmente',
    pourquoi: 'plus la distance est petite, plus la force de gravitation est grande.',
  },
  {
    situation: 'La masse d’un astre augmente, la distance qui le sépare d’une planète reste la même.',
    effet: 'augmente',
    pourquoi: 'plus la masse est grande, plus la force de gravitation est grande.',
  },
  {
    situation: 'La masse d’une comète diminue, la distance qui la sépare du Soleil reste la même.',
    effet: 'diminue',
    pourquoi: 'plus la masse est petite, plus la force de gravitation est petite.',
  },
];

const niveau2Variation = (rng: Rng): QuestionDraft => {
  const v = rng.pick(VARIATIONS);
  const autre = v.effet === 'augmente' ? 'diminue' : 'augmente';
  return qcm(
    rng,
    {
      question: `${v.situation} Choisis ce que devient la force de gravitation entre les deux corps.`,
      bon: `Elle ${v.effet}`,
      faux: [
        [`Elle ${autre}`, `Dans la loi ${LOI}, ${v.pourquoi}`],
        ['Elle ne change pas', `La force dépend de la masse et de la distance : ${v.pourquoi}`],
        [
          'Elle disparaît tout de suite',
          'La force devient très petite quand les corps s’éloignent, mais elle ne s’annule pas.',
        ],
      ],
      repere: v.pourquoi,
      demarche: `Repère dans la loi ${LOI} la lettre qui change.`,
      hint: 'La masse est au numérateur de la loi, la distance au dénominateur.',
    },
    40,
  );
};

const DISTANCE = [
  { texte: 'La Terre attire la Lune.', type: 'distance' },
  { texte: 'Un aimant attire un clou en fer.', type: 'distance' },
  { texte: 'Le Soleil attire la Terre.', type: 'distance' },
  { texte: 'La Terre attire une pomme qui tombe.', type: 'distance' },
] as const;
const CONTACT = [
  'Une main pousse un chariot.',
  'Un fil retient une lampe suspendue.',
  'Un pied frappe un ballon.',
  'Une table soutient un livre.',
  'Un ressort tire un crochet.',
] as const;

/** Reconnaître l’action à distance parmi des actions de contact. */
const niveau2Distance = (rng: Rng): QuestionDraft => {
  const bonne = rng.pick(DISTANCE).texte;
  const contacts = rng.shuffle(CONTACT).slice(0, 3);
  return qcm(
    rng,
    {
      question: 'Choisis l’action qui s’exerce à distance, sans contact.',
      bon: bonne,
      faux: contacts.map((c) => [c, 'Ici, les deux objets se touchent : c’est une action de contact.'] as const),
      repere: 'une action à distance s’exerce sans contact, comme la gravitation.',
      demarche: 'Pour chaque proposition, demande-toi si les deux objets se touchent.',
      hint: 'Trois propositions montrent des objets qui se touchent.',
    },
    35,
  );
};

const niveau2 = (rng: Rng): QuestionDraft => (rng.int(0, 1) === 0 ? niveau2Variation(rng) : niveau2Distance(rng));

const COUPLES = [
  'deux astres',
  'une sonde et une planète',
  'deux satellites',
  'une planète et sa lune',
  'une comète et le Soleil',
] as const;

const intro = (couple: string) =>
  `Pour ${couple}, la force de gravitation s’écrit ${LOI} (G est une constante, mA et mB les masses, d la distance).`;

/** Un seul changement : masse multipliée, ou distance multipliée (donc carré). */
const niveau3 = (rng: Rng): QuestionDraft => {
  const couple = rng.pick(COUPLES);
  if (rng.int(0, 1) === 0) {
    const k = rng.int(2, 5);
    const cible = rng.pick(['mA', 'mB'] as const);
    return {
      prompt: `${intro(couple)} La masse ${cible} est multipliée par ${k} ; l’autre masse et d ne changent pas. Par quel nombre F est-elle multipliée ?`,
      answer: num(k),
      traps: traps(r(k), [
        [r(1, k), 'Une masse plus grande donne une force plus grande : F est multipliée, pas divisée.'],
        [k * k, 'Le carré concerne seulement la distance d, pas les masses.'],
      ]),
      hint: 'Regarde où se trouve la masse dans la loi : au numérateur ou au dénominateur ?',
      steps: [
        `Repère ${cible} dans la loi ${LOI}.`,
        'Retiens : elle est au numérateur et sans carré, donc F change dans la même proportion.',
        `Conclus : F est multipliée par **${k}**.`,
      ],
      targetSeconds: 50,
    };
  }
  const k = rng.int(2, 4);
  return {
    prompt: `${intro(couple)} La distance d est multipliée par ${k} ; les masses ne changent pas. Par quel nombre F est-elle divisée ?`,
    answer: num(k * k),
    traps: traps(r(k * k), [
      [k, 'Tu as oublié le carré : d est au carré dans la loi.'],
      [r(1, k * k), 'On te demande par quel nombre F est divisée : réponds par ce nombre.'],
    ]),
    hint: 'Dans la loi, d est élevée au carré, au dénominateur.',
    steps: [
      `Repère d dans la loi ${LOI} : elle est au dénominateur, au carré.`,
      `Calcule : si d est multipliée par ${k}, d² est multipliée par ${k} × ${k} = ${k * k}.`,
      `Conclus : F est divisée par **${k * k}**.`,
    ],
    targetSeconds: 60,
  };
};

/** Deux changements, ou distance divisée : le résultat est toujours un nombre entier de fois la force. */
const niveau4 = (rng: Rng): QuestionDraft => {
  const couple = rng.pick(COUPLES);
  const cas = rng.int(0, 2);
  if (cas === 0) {
    const a = rng.int(2, 4);
    const b = rng.int(2, 4);
    return {
      prompt: `${intro(couple)} La masse mA est multipliée par ${a} et la masse mB par ${b} ; d ne change pas. Par quel nombre F est-elle multipliée ?`,
      answer: num(a * b),
      traps: traps(r(a * b), [
        [a + b, 'Les deux changements se multiplient : on ne les additionne pas.'],
        [a, 'Tu as oublié la masse mB : elle compte aussi.'],
      ]),
      hint: 'Chaque masse multiplie F : combine les deux changements.',
      steps: [
        'Repère mA et mB dans la loi : toutes deux sont au numérateur.',
        `Retiens : chaque changement multiplie F, d’abord par ${a}, puis par ${b}.`,
        `Calcule : F est multipliée par ${a} × ${b} = **${a * b}**.`,
      ],
      targetSeconds: 70,
    };
  }
  if (cas === 1) {
    const k = rng.int(2, 4);
    return {
      prompt: `${intro(couple)} La distance d est divisée par ${k} ; les masses ne changent pas. Par quel nombre F est-elle multipliée ?`,
      answer: num(k * k),
      traps: traps(r(k * k), [
        [k, 'Tu as oublié le carré : d est au carré dans la loi.'],
        [r(1, k * k), 'Si les corps se rapprochent, la force augmente : F est multipliée.'],
      ]),
      hint: 'Rapprocher les corps augmente la force. Pense au carré de d.',
      steps: [
        `Repère d dans la loi ${LOI} : elle est au dénominateur, au carré.`,
        `Retiens : si d est divisée par ${k}, d² est divisée par ${k * k}.`,
        `Conclus : F est multipliée par **${k * k}**.`,
      ],
      targetSeconds: 70,
    };
  }
  const c = rng.int(2, 3);
  const i = rng.int(2, 3);
  const a = c * c * i;
  return {
    prompt: `${intro(couple)} La masse mA est multipliée par ${a} et la distance d est multipliée par ${c} ; mB ne change pas. Par quel nombre F est-elle multipliée ?`,
    answer: num(i),
    traps: traps(r(i), [
      [a, `Tu as oublié l’effet de la distance : multipliée par ${c}, elle divise F par ${c * c}.`],
      [r(a, c), `Il faut diviser par le carré de ${c}, donc par ${c * c}, pas par ${c}.`],
    ]),
    hint: 'Traite chaque changement l’un après l’autre : la masse, puis la distance.',
    steps: [
      `Retiens : mA multipliée par ${a} multiplie F par ${a}.`,
      `Retiens : d multipliée par ${c} divise F par ${c} × ${c} = ${c * c}.`,
      `Calcule : ${a} ÷ ${c * c} = **${i}**.`,
    ],
    targetSeconds: 90,
  };
};

interface Duo {
  /** « le satellite » : l’astre qui subit la force dans l’énoncé. */
  readonly petit: string;
  /** « la Terre ». */
  readonly grand: string;
}

const DUOS: readonly Duo[] = [
  { petit: 'le satellite', grand: 'la Terre' },
  { petit: 'la sonde', grand: 'Jupiter' },
  { petit: 'la station spatiale', grand: 'la Terre' },
];

const maj = (t: string) => `${t.charAt(0).toUpperCase()}${t.slice(1)}`;

/** Format brevet : valeur donnée, distance multipliée, masse multipliée, force réciproque. */
const niveau5 = (rng: Rng): QuestionDraft => {
  const d = rng.pick(DUOS);
  const f0 = rng.pick([360, 720, 1440, 3600]);
  const c = rng.int(2, 3);
  const a = rng.int(2, 4);
  const fDistance = f0 / (c * c);
  const fMasse = f0 * a;
  return {
    prompt: 'Lis le document. Complète les phrases avec des nombres.',
    figure: {
      kind: 'document',
      title: 'Une force de gravitation',
      lines: [
        `${maj(d.petit)} et ${d.grand} s’attirent.`,
        `À la distance d, la force exercée par ${d.grand} sur ${d.petit} vaut ${f0} N.`,
        `Loi de gravitation : ${LOI} (G est une constante).`,
        `Cas 1 : la distance devient ${c} × d. Cas 2 : la masse de ${d.petit} est multipliée par ${a}, la distance reste d.`,
      ],
    },
    answer: {
      kind: 'cloze',
      parts: [
        `Si la distance devient ${c} × d, la force vaut `,
        ` N. À la distance d, si la masse de ${d.petit} est multipliée par ${a}, la force vaut `,
        ` N. À la distance d, la force exercée par ${d.petit} sur ${d.grand} vaut `,
        ' N.',
      ],
      blanks: [
        { mode: 'text', accepted: ecritures(fDistance, 'N') },
        { mode: 'text', accepted: ecritures(fMasse, 'N') },
        { mode: 'text', accepted: ecritures(f0, 'N') },
      ],
    },
    hint: 'Traite chaque cas à part. Pour le dernier, relis la loi : que change-t-on en échangeant mA et mB ?',
    steps: [
      `Calcule : distance multipliée par ${c}, donc F divisée par ${c * c} : ${f0} ÷ ${c * c} = ${fDistance} N.`,
      `Calcule : masse multipliée par ${a}, donc F multipliée par ${a} : ${f0} × ${a} = ${fMasse} N.`,
      `Conclus : mA et mB jouent le même rôle dans la loi, donc la force dans l’autre sens vaut aussi **${f0} N**.`,
    ],
    targetSeconds: 120,
  };
};

export const gravitationNotion: Skill = {
  id: 'p3-gravitation',
  title: 'La gravitation',
  levels: 5,
  version: 1,
  advice: 'brouillon',
  sens: [
    {
      type: 'histoire',
      text: 'Newton a expliqué l’attraction de deux corps par une force qui dépend de leur masse et de leur distance.',
      ...citationGravitation('attraction-newton'),
    },
    {
      type: 'savais-tu',
      text: 'La gravitation est une action à distance : deux corps s’attirent sans se toucher.',
      ...citationGravitation('gravitation'),
    },
  ],
  lesson: {
    memo: [
      'La **gravitation** est une attraction à distance : deux corps qui ont une masse s’attirent, chacun exerce une force sur l’autre.',
      'Loi donnée : F = G × mA × mB ÷ d², où G est une constante. Si une masse double, F double ; si la distance double, F est divisée par 4.',
    ],
    ...referencesGravitation(
      'loi-gravitation',
      'gravitation-interaction',
      'fin-cycle',
      'attraction-mutuelle',
      'attraction-newton',
      'gravitation',
      'a-distance',
      'interaction',
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
