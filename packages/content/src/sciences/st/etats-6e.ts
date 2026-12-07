import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { references } from './donnees-6e-matiere.ts';
import { association, maj, ordre, saisie } from './outils.ts';

// ——— États et changements d'état : noms, températures, paliers (6e) ———

type Etat = 'solide' | 'liquide' | 'gazeux';

interface Changement {
  readonly nom: string;
  readonly de: Etat;
  readonly vers: Etat;
  /** Réponses écrites acceptées. */
  readonly accepte: readonly string[];
  readonly situations: readonly string[];
}

const FUSION: Changement = {
  nom: 'fusion',
  de: 'solide',
  vers: 'liquide',
  accepte: ['fusion', 'la fusion'],
  situations: [
    'un glaçon qui devient de l’eau liquide dans un verre',
    'du chocolat solide qui fond dans une casserole',
  ],
};
const SOLIDIFICATION: Changement = {
  nom: 'solidification',
  de: 'liquide',
  vers: 'solide',
  accepte: ['solidification', 'la solidification'],
  situations: ['de l’eau qui devient de la glace au congélateur', 'de la cire liquide qui durcit en refroidissant'],
};
const VAPORISATION: Changement = {
  nom: 'vaporisation',
  de: 'liquide',
  vers: 'gazeux',
  accepte: ['vaporisation', 'la vaporisation'],
  situations: ['une flaque d’eau qui disparaît peu à peu au soleil', 'de l’eau qui bout et devient de la vapeur'],
};
const EVAPORATION = ['évaporation', 'evaporation', 'l’évaporation'] as const;
const EBULLITION = ['ébullition', 'ebullition', 'l’ébullition'] as const;
const POURQUOI_PAS_EVAPORATION =
  'L’évaporation se fait progressivement à la surface, sans bulles formées dans le liquide.';
const POURQUOI_PAS_EBULLITION = 'L’ébullition forme des bulles de vapeur dans la masse du liquide.';

/** Mot précis admis (ou confondu) selon la façon dont le liquide devient gaz : surface ou bulles. */
const PRECISIONS: ReadonlyMap<
  string,
  { readonly accepte: readonly string[]; readonly confondus: readonly string[]; readonly why: string }
> = new Map([
  [VAPORISATION.situations[0] ?? '', { accepte: EVAPORATION, confondus: EBULLITION, why: POURQUOI_PAS_EBULLITION }],
  [VAPORISATION.situations[1] ?? '', { accepte: EBULLITION, confondus: EVAPORATION, why: POURQUOI_PAS_EVAPORATION }],
]);
const LIQUEFACTION: Changement = {
  nom: 'liquéfaction',
  de: 'gazeux',
  vers: 'liquide',
  accepte: ['liquéfaction', 'liquefaction', 'la liquéfaction', 'condensation', 'la condensation'],
  situations: [
    'la vapeur d’eau de l’air qui forme des gouttes sur une bouteille froide',
    'la vapeur d’une douche chaude qui se dépose en gouttes sur le miroir',
  ],
};
const CHANGEMENTS: readonly Changement[] = [FUSION, SOLIDIFICATION, VAPORISATION, LIQUEFACTION];
const INVERSE: ReadonlyMap<Changement, Changement> = new Map([
  [FUSION, SOLIDIFICATION],
  [SOLIDIFICATION, FUSION],
  [VAPORISATION, LIQUEFACTION],
  [LIQUEFACTION, VAPORISATION],
]);

const trajet = (c: Changement) => `de l’état ${c.de} à l’état ${c.vers}`;
const decrit = (c: Changement) => `La ${c.nom} fait passer ${trajet(c)}.`;

const niveau1 = (rng: Rng): QuestionDraft => {
  const c = rng.pick([FUSION, SOLIDIFICATION, VAPORISATION]);
  const situation = rng.pick(c.situations);
  const { answer, traps: t } = choice(
    rng,
    maj(c.nom),
    [FUSION, SOLIDIFICATION, VAPORISATION].filter((x) => x !== c).map((x) => ({ label: maj(x.nom), why: decrit(x) })),
  );
  return {
    prompt: `On observe ${situation}. Quel est le nom de ce changement d’état ?`,
    answer,
    traps: t,
    hint: 'Demande-toi ce que le corps était avant, et ce qu’il est devenu après.',
    steps: [
      `Regarde le départ : le corps est ${c.de}.`,
      `Regarde l’arrivée : il est ${c.vers}.`,
      `Conclus : ${decrit(c)} C’est une **${c.nom}**.`,
    ],
    targetSeconds: 20,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const c = rng.pick(CHANGEMENTS);
    const { answer, traps: tr } = choice(
      rng,
      maj(c.nom),
      CHANGEMENTS.filter((x) => x !== c).map((x) => ({ label: maj(x.nom), why: decrit(x) })),
    );
    return {
      prompt: `Quel changement d’état fait passer un corps ${trajet(c)} ?`,
      answer,
      traps: tr,
      hint: 'Pour chaque nom, cherche d’abord l’état de départ.',
      steps: [
        'Repère l’état de départ et l’état d’arrivée dans la question.',
        `Rappelle-toi : ${decrit(c)}`,
        `Choisis le nom qui correspond : la **${c.nom}**.`,
      ],
      targetSeconds: 30,
    };
  }
  if (t === 1) {
    const c = rng.pick(CHANGEMENTS);
    const inv = INVERSE.get(c) ?? c;
    const { answer, traps: tr } = choice(
      rng,
      maj(inv.nom),
      CHANGEMENTS.filter((x) => x !== inv).map((x) => ({
        label: maj(x.nom),
        why: `${decrit(x)} Le chemin inverse va ${trajet(inv)}.`,
      })),
    );
    return {
      prompt: `Les changements d’état sont réversibles. Quel est le changement inverse de la ${c.nom} ?`,
      answer,
      traps: tr,
      hint: 'Échange l’état de départ et l’état d’arrivée.',
      steps: [
        `Repère le trajet de la ${c.nom} : ${trajet(c)}.`,
        `Trouve le trajet inverse : ${trajet(inv)}.`,
        `Choisis le nom de ce trajet : la **${inv.nom}**.`,
      ],
      targetSeconds: 30,
    };
  }
  const trois = rng.shuffle(CHANGEMENTS).slice(0, 3);
  return {
    prompt: `Associe chaque changement d’état à son trajet : ${trois
      .map((c) => c.nom)
      .sort()
      .join(', ')}.`,
    answer: association(
      rng,
      trois.map((c) => [maj(c.nom), maj(trajet(c))]),
    ),
    hint: 'Commence par celui dont tu es le plus sûr.',
    steps: [
      'Lis chaque nom, puis cherche son état de départ.',
      'Associe d’abord le changement dont tu es sûr, puis les autres par élimination.',
      `Vérifie : **${trois.map((c) => `${c.nom} → ${trajet(c)}`).join(' ; ')}**.`,
    ],
    targetSeconds: 45,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const c = rng.pick(CHANGEMENTS);
    const situation = rng.pick(c.situations);
    const precis = PRECISIONS.get(situation);
    const { answer, traps: tr } = saisie(
      [...c.accepte, ...(precis?.accepte ?? [])],
      [
        ...(precis?.confondus.map((mot) => [mot, precis.why] as const) ?? []),
        ...CHANGEMENTS.filter((x) => x !== c).map((x) => [x.nom, decrit(x)] as const),
      ],
    );
    return {
      prompt: `Écris le nom du changement d’état : ${situation}.`,
      answer,
      traps: tr,
      hint: 'Quel est l’état de départ ? Quel est l’état d’arrivée ?',
      steps: [
        `Lis la situation : le corps passe ${trajet(c)}.`,
        `Rappelle-toi : ${decrit(c)}`,
        `Écris le nom du changement : la **${c.nom}**${precis ? ` (ou plus précisément l’**${precis.accepte[0] ?? ''}**)` : ''}.`,
      ],
      targetSeconds: 30,
    };
  }
  if (t === 1) {
    const c = rng.pick(CHANGEMENTS);
    const etats: readonly Etat[] = ['solide', 'liquide', 'gazeux'];
    return {
      prompt: `Complète la définition de la ${c.nom}.`,
      answer: {
        kind: 'cloze',
        parts: [`La ${c.nom} est le passage de l’état `, ' à l’état ', '.'],
        blanks: [
          { mode: 'list', options: [...etats], correct: etats.indexOf(c.de) },
          { mode: 'list', options: [...etats], correct: etats.indexOf(c.vers) },
        ],
      },
      hint: 'Imagine ce qui arrive au corps avant, puis après le changement.',
      steps: [
        `Pense à un exemple : ${c.situations[0] ?? c.nom}.`,
        `Relève l’état de départ (${c.de}), puis l’état d’arrivée (${c.vers}).`,
        `Complète : la ${c.nom} fait passer **${trajet(c)}**.`,
      ],
      targetSeconds: 35,
    };
  }
  const fond = rng.int(0, 1) === 0;
  const v = fond ? 0 : 100;
  return {
    prompt: `Dans les conditions habituelles, à quelle température ${
      fond ? 'la glace d’eau fond-elle' : 'l’eau bout-elle'
    }, en degrés Celsius ?`,
    answer: num(v, '°C'),
    traps: traps(r(v), [
      [
        fond ? 100 : 0,
        fond ? '100 °C est la température de l’eau bouillante.' : '0 °C est la température de la glace fondante.',
      ],
      [fond ? 32 : 90, 'Cette valeur n’est pas un des deux repères de l’échelle Celsius pour l’eau.'],
    ]),
    hint: 'L’échelle Celsius a été construite avec deux repères liés à l’eau.',
    steps: [
      'Rappelle-toi les deux repères de l’échelle Celsius pour l’eau.',
      'Observe : la glace fondante est à 0 °C et l’eau bouillante à 100 °C.',
      `Retiens la bonne valeur : **${v} °C**.`,
    ],
    targetSeconds: 25,
  };
};

const CHAUFFE: readonly string[] = [
  'De la glace à −10 °C',
  'La glace qui fond à 0 °C',
  'De l’eau liquide à 50 °C',
  'L’eau qui bout à 100 °C',
];

const exemples = (de: number, a: number) =>
  CHANGEMENTS.slice(de, a)
    .map((c) => `${c.nom} → ${c.situations[1] ?? ''}`)
    .join(' ; ');

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 3);
  if (t === 0) {
    const c = rng.pick(CHANGEMENTS);
    const inv = INVERSE.get(c) ?? c;
    const versGaz = inv === VAPORISATION;
    const { answer, traps: tr } = saisie(versGaz ? [...inv.accepte, ...EVAPORATION] : inv.accepte, [
      ...(versGaz
        ? EBULLITION.map(
            (mot) =>
              [
                mot,
                'L’ébullition n’est qu’une façon de passer à l’état gazeux : le nom général est vaporisation.',
              ] as const,
          )
        : []),
      [c.nom, `La ${c.nom} est le changement de départ, pas son inverse.`],
      ...CHANGEMENTS.filter((x) => x !== c && x !== inv).map((x) => [x.nom, decrit(x)] as const),
    ]);
    return {
      prompt: `Un corps a subi une ${c.nom}. Écris le nom du changement d’état qui le ramène à son état de départ.`,
      answer,
      traps: tr,
      hint: 'Réversible : on peut refaire le chemin dans l’autre sens.',
      steps: [
        `Rappelle-toi : ${decrit(c)}`,
        `Trouve le chemin du retour : ${trajet(inv)}.`,
        `Écris le nom de ce chemin : la **${inv.nom}**.`,
      ],
      targetSeconds: 40,
    };
  }
  if (t === 1) {
    return {
      prompt: 'On chauffe de la glace prise à −10 °C. Range les observations dans l’ordre où elles se produisent.',
      answer: ordre(rng, CHAUFFE),
      hint: 'Commence par l’observation à la température la plus basse.',
      steps: [
        'Rappelle-toi : en chauffant, la température monte.',
        'Observe les deux paliers : elle reste fixe pendant la fusion et pendant l’ébullition.',
        `Classe les observations : **${CHAUFFE.join(' → ')}**.`,
      ],
      targetSeconds: 45,
    };
  }
  if (t === 2) {
    return {
      prompt: 'Associe chacun des quatre changements d’état à un exemple.',
      answer: association(
        rng,
        CHANGEMENTS.map((c) => [maj(c.nom), maj(c.situations[1] ?? c.nom)]),
      ),
      hint: 'Pour chaque exemple, note l’état de départ et l’état d’arrivée.',
      steps: [
        'Lis chaque exemple : repère l’état de départ et l’état d’arrivée.',
        'Associe-le au changement qui suit ce même trajet.',
        `Vérifie la fusion et la solidification : **${exemples(0, 2)}**.`,
        `Vérifie la vaporisation et la liquéfaction : **${exemples(2, 4)}**.`,
      ],
      targetSeconds: 60,
    };
  }
  const bulles = rng.int(0, 1) === 0;
  const bon = bulles ? 'ébullition' : 'évaporation';
  const autre = bulles ? 'évaporation' : 'ébullition';
  const { answer, traps: tr } = saisie(bulles ? EBULLITION : EVAPORATION, [
    [autre, bulles ? POURQUOI_PAS_EVAPORATION : POURQUOI_PAS_EBULLITION],
    ['fusion', 'La fusion concerne un solide qui devient liquide.'],
    ['vaporisation', 'La vaporisation est le nom général : le mot précis dépend de l’endroit où le gaz se forme.'],
  ]);
  return {
    prompt: bulles
      ? 'Des bulles de vapeur se forment dans toute la masse d’un liquide et crèvent à la surface. Quel mot précis désigne ce phénomène ?'
      : 'L’eau d’un verre disparaît lentement par sa surface, sans aucune bulle. Quel mot précis désigne ce phénomène ?',
    answer,
    traps: tr,
    hint: 'Pense à une casserole qui bout et à du linge qui sèche.',
    steps: [
      'Lis la description : où le gaz se forme-t-il ?',
      bulles
        ? 'Observe : le gaz se forme dans le liquide, en bulles.'
        : 'Observe : le passage est progressif et se fait à la surface.',
      `Écris le mot précis : l’**${bon}**.`,
    ],
    targetSeconds: 40,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  // Courbe de température d'un corps A (valeurs inventées, annoncées comme relevés).
  const chauffe = rng.int(0, 1) === 0;
  const depart: Etat = rng.pick(chauffe ? (['solide', 'liquide'] as const) : (['liquide', 'gazeux'] as const));
  const c = chauffe
    ? depart === 'solide'
      ? FUSION
      : VAPORISATION
    : depart === 'liquide'
      ? SOLIDIFICATION
      : LIQUEFACTION;
  const palier = rng.int(8, 30) * 5;
  const pas = rng.int(2, 6) * 5;
  const duree = rng.int(2, 4);
  const s = chauffe ? 1 : -1;
  const temps = [palier - 2 * s * pas, palier - s * pas, ...Array<number>(duree + 1).fill(palier), palier + s * pas];
  const figure = {
    kind: 'document' as const,
    title: 'Relevés du corps A (données de l’exercice)',
    lines: [
      `Au départ, le corps A est à l’état ${depart}. On le ${chauffe ? 'chauffe' : 'refroidit'} régulièrement.`,
      ...temps.map((v, i) => `Minute ${i} : ${v} °C`),
    ],
  };
  const t = rng.int(0, 2);
  if (t === 0) {
    return {
      prompt: 'Lis les relevés. Quelle est la température du palier, en degrés Celsius ?',
      figure,
      answer: num(palier, '°C'),
      traps: traps(r(palier), [
        [temps[0] ?? 0, 'C’est la température de départ, avant le palier.'],
        [temps[temps.length - 1] ?? 0, 'C’est la dernière température relevée, après le palier.'],
      ]),
      hint: 'Un palier : la température ne change plus pendant plusieurs minutes.',
      steps: [
        'Lis les relevés minute par minute.',
        'Repère une valeur qui se répète plusieurs minutes de suite.',
        `Écris cette température : **${palier} °C**.`,
      ],
      targetSeconds: 60,
    };
  }
  if (t === 1) {
    return {
      prompt: 'Lis les relevés. Combien de minutes dure le palier de température ?',
      figure,
      answer: num(duree, 'min'),
      traps: traps(r(duree), [
        [duree + 1, 'Tu as compté les relevés : la durée est l’écart entre le premier et le dernier relevé du palier.'],
        [temps.length - 1, 'C’est la durée de toute l’expérience.'],
      ]),
      hint: 'Repère la première et la dernière minute où la température est la même.',
      steps: [
        'Repère le palier : la température reste la même plusieurs minutes.',
        `Note la première minute du palier (2) et la dernière (${2 + duree}).`,
        `Calcule la durée : ${2 + duree} − 2 = **${duree} min**.`,
      ],
      targetSeconds: 70,
    };
  }
  const { answer, traps: tr } = choice(
    rng,
    maj(c.nom),
    CHANGEMENTS.filter((x) => x !== c).map((x) => ({ label: maj(x.nom), why: decrit(x) })),
  );
  return {
    prompt: 'Lis les relevés. Quel changement d’état se produit pendant le palier ?',
    figure,
    answer,
    traps: tr,
    hint: 'Utilise l’état de départ et le sens : chauffe-t-on ou refroidit-on ?',
    steps: [
      `Lis l’énoncé : au départ le corps est ${depart} et on le ${chauffe ? 'chauffe' : 'refroidit'}.`,
      `Observe le palier : le corps passe ${trajet(c)}.`,
      `Conclus : c’est la **${c.nom}**.`,
    ],
    targetSeconds: 75,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const etatsMatiere: Skill = {
  id: 'p6-etats',
  title: 'États et changements d’état',
  levels: 5,
  version: 2,
  sens: [
    {
      type: 'savais-tu',
      text: 'Sur l’échelle centigrade, 0 est la température de la glace fondante et 100 celle de l’eau bouillante.',
      source: 'cnrtl-centigrade',
      citation: 'zéro étant la température de la glace fondante et cent celle de l’eau bouillante',
    },
  ],
  lesson: {
    memo: [
      'La matière existe à l’état **solide**, **liquide** ou **gazeux** ; ses **changements d’état** (**fusion**, **solidification**, **vaporisation**, **liquéfaction**) sont réversibles.',
      'Un **palier de température** peut signaler un changement d’état.',
      'Dans les conditions habituelles, la glace fond à 0 °C et l’eau bout à 100 °C.',
    ],
    ...references(
      'etats',
      'reversibles',
      'temperatures',
      'paliers',
      'fusion',
      'solidification',
      'vaporisation',
      'liquefaction',
      'evaporation',
      'ebullition',
      'eau-reperes',
    ),
  },
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
