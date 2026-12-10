import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { association, saisie } from './outils.ts';

// ——— Sécurité électrique : risques domestiques et bons gestes (cours moyen) ———

interface Geste {
  readonly texte: string;
  /** Le même geste raconté (document du niveau 5). */
  readonly recit: string;
  readonly why: string;
}

export const DANGERS: readonly Geste[] = [
  {
    texte: 'utiliser un appareil branché avec les mains mouillées',
    recit: 'Il utilise un appareil branché avec les mains mouillées.',
    why: 'Avec la peau humide, le courant de la maison peut électrocuter.',
  },
  {
    texte: 'utiliser un sèche-cheveux branché dans la baignoire',
    recit: 'Dans la baignoire, il utilise un sèche-cheveux branché.',
    why: 'Dans une baignoire, le courant de la maison peut électrocuter.',
  },
  {
    texte: 'enfoncer un clou dans une prise',
    recit: 'Il enfonce un clou dans une prise.',
    why: 'La prise est reliée au réseau électrique. Le métal conduit le courant.',
  },
  {
    texte: 'toucher un fil dont la gaine est abîmée',
    recit: 'Il touche un fil dont la gaine est abîmée.',
    why: 'La gaine isole le fil. Abîmée, elle ne protège plus.',
  },
];
export const BONS_GESTES: readonly Geste[] = [
  {
    texte: 'te sécher les mains avant de toucher un appareil',
    recit: 'Il se sèche les mains avant de toucher un appareil.',
    why: 'Une peau humide augmente le risque. Garde les mains sèches.',
  },
  {
    texte: 'prévenir un adulte quand un fil est abîmé',
    recit: 'Il voit un fil abîmé et prévient un adulte.',
    why: 'Une installation en mauvais état est dangereuse. Un adulte doit agir.',
  },
  {
    texte: 'faire tes expériences de circuit avec une pile',
    recit: 'Pour son expérience de circuit, il prend une pile.',
    why: 'Un circuit de classe se fait avec une pile, jamais avec la prise.',
  },
  {
    texte: 'laisser la prise tranquille quand tu joues',
    recit: 'Il joue et laisse la prise tranquille.',
    why: 'La prise est reliée au réseau électrique. Ce n’est pas un jouet.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(BONS_GESTES);
  const faux = rng.shuffle(DANGERS).slice(0, 2);
  const { answer, traps: tr } = choice(
    rng,
    bon.texte,
    faux.map((f) => ({ label: f.texte, why: f.why })),
  );
  return {
    prompt: 'Quel geste est le bon réflexe ?',
    answer,
    traps: tr,
    hint: 'Écarte ce qui mélange l’eau, le métal ou un fil abîmé avec l’électricité.',
    steps: ['Cherche le geste qui te protège.', `Retiens : ${bon.why}`, `Choisis : **${bon.texte}**.`],
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const danger = rng.pick(DANGERS);
  const faux = rng.shuffle(BONS_GESTES).slice(0, 3);
  const { answer, traps: tr } = choice(
    rng,
    danger.texte,
    faux.map((f) => ({ label: f.texte, why: `C’est un bon geste. ${f.why}` })),
  );
  return {
    prompt: 'Attention, un seul de ces gestes est dangereux. Lequel ?',
    answer,
    traps: tr,
    hint: 'Cherche un geste où le courant pourrait passer par ton corps.',
    steps: [
      'Lis les quatre gestes : un seul met en danger.',
      `Retiens : ${danger.why}`,
      `Choisis le danger : **${danger.texte}**.`,
    ],
    targetSeconds: 30,
  };
};

const PHRASES = [
  {
    phrase: 'En classe, l’électricité de ton circuit vient d’une … .',
    bon: 'pile',
    accepted: [
      'pile',
      'une pile',
      'la pile',
      'pile électrique',
      'batterie',
      'une batterie',
      'photopile',
      'une photopile',
    ],
    faux: [
      ['prise', 'La prise donne le courant de la maison, qui peut tuer.'],
      ['lampe', 'La lampe reçoit l’électricité. Cherche ce qui la fournit.'],
    ],
    etapes: [
      'Cherche la source d’électricité sans danger de la classe.',
      'Pense à l’objet qu’on glisse dans un jouet.',
    ],
  },
  {
    phrase: 'L’enveloppe isolante qui entoure un fil électrique s’appelle la … .',
    bon: 'gaine',
    accepted: ['gaine', 'la gaine', 'une gaine', 'gaine isolante'],
    faux: [['prise', 'La prise est au mur. L’enveloppe du fil porte un autre nom.']],
    etapes: ['Imagine un fil électrique.', 'Regarde ce qui couvre le métal et l’isole.'],
  },
  {
    phrase: 'Pour ton expérience, tu ne branches jamais tes fils dans la … du mur.',
    bon: 'prise',
    accepted: ['prise', 'la prise', 'une prise', 'prise électrique', 'prise de courant'],
    faux: [['pile', 'La pile, elle, sert à tes expériences. On cherche ce qui est au mur.']],
    etapes: ['Cherche au mur ce qui est relié au réseau électrique.', 'Pense à l’endroit où se branche une lampe.'],
  },
  {
    phrase: 'Avant de toucher un appareil électrique, tes mains doivent être bien … .',
    bon: 'sèches',
    accepted: ['sèches', 'sèche', 'seches', 'seche', 'essuyées', 'essuyés', 'séchées', 'séchés'],
    faux: [['mouillées', 'Une peau humide augmente le risque d’électrocution.']],
    etapes: ['Pense à tes mains après les avoir lavées.', 'Rappelle-toi : la peau humide augmente le risque.'],
  },
  {
    phrase: 'Dans la baignoire, ta peau est mouillée par l’… : pas d’appareil branché !',
    bon: 'eau',
    accepted: ['eau', 'l’eau'],
    faux: [['air', 'L’air est partout. Cherche ce qui remplit la baignoire.']],
    etapes: ['Imagine la salle de bain.', 'Cherche ce qui remplit la baignoire et mouille la peau.'],
  },
  {
    phrase: 'Tu vois un fil abîmé : ne le touche pas et préviens un … .',
    bon: 'adulte',
    accepted: [
      'adulte',
      'un adulte',
      'grand',
      'parent',
      'un parent',
      'professeur',
      'un professeur',
      'maître',
      'un maître',
      'enseignant',
      'un enseignant',
      'instituteur',
      'un instituteur',
      'électricien',
      'un électricien',
    ],
    faux: [['copain', 'Un copain ne peut pas réparer. Cherche une grande personne.']],
    etapes: ['Cherche qui peut agir sans danger.', 'Pense à une grande personne près de toi.'],
  },
] as const;

const niveau3 = (rng: Rng): QuestionDraft => {
  const p = rng.pick(PHRASES);
  const { answer, traps: tr } = saisie(p.accepted, p.faux);
  return {
    prompt: `Complète : ${p.phrase}`,
    answer,
    traps: tr,
    hint: 'Pense aux règles de sécurité vues avec l’électricité.',
    steps: [...p.etapes, `Écris : **${p.bon}**.`],
    targetSeconds: 30,
  };
};

const PAIRES: readonly (readonly [string, string])[] = [
  ['un disjoncteur', 'coupe le circuit en cas d’anomalie'],
  ['un court-circuit', 'peut chauffer dangereusement les fils'],
  ['la gaine', 'isole le fil'],
  ['l’électrocution', 'action du courant sur le corps, parfois mortelle'],
  ['la prise', 'reliée au réseau électrique'],
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    return {
      prompt: 'Relie chaque mot de la sécurité électrique à ce qui le décrit.',
      answer: association(rng, PAIRES),
      hint: 'Commence par les mots qui désignent un objet de la maison.',
      steps: [
        'Commence par les objets : disjoncteur, gaine et prise.',
        'Relie ensuite les dangers : court-circuit et électrocution.',
        'Vérifie : **le disjoncteur coupe, la gaine isole, le court-circuit chauffe**.',
      ],
      targetSeconds: 60,
    };
  }
  if (t === 1) {
    const gestes = rng.shuffle([...rng.shuffle(DANGERS).slice(0, 2), ...rng.shuffle(BONS_GESTES).slice(0, 2)]);
    return {
      prompt: `Classe ces gestes : ${gestes.map((g, i) => `${i + 1}) ${g.texte}`).join(' ; ')}.`,
      answer: {
        kind: 'cloze',
        parts: [...gestes.map((_, i) => `${i === 0 ? '' : ' ; '}Geste ${i + 1} : `), '.'],
        blanks: gestes.map((g) => ({
          mode: 'list' as const,
          options: ['dangereux', 'bon réflexe'],
          correct: DANGERS.includes(g) ? 0 : 1,
        })),
      },
      hint: 'L’eau, le métal dans une prise et un fil abîmé sont des alertes.',
      steps: [
        'Cherche les gestes avec de l’eau, un clou ou un fil abîmé.',
        'Classe les autres gestes comme des bons réflexes.',
        `Vérifie : **${gestes.map((g, i) => `${i + 1} : ${DANGERS.includes(g) ? 'dangereux' : 'bon réflexe'}`).join(' ; ')}**.`,
      ],
      targetSeconds: 60,
    };
  }
  const x = rng.pick([
    {
      q: 'Quel interrupteur de sécurité coupe un circuit électrique en cas d’anomalie ?',
      bon: [
        'disjoncteur',
        'le disjoncteur',
        'un disjoncteur',
        'disjoncteur différentiel',
        'le disjoncteur différentiel',
      ],
      faux: [
        ['prise', 'La prise permet de brancher un appareil ; elle ne coupe pas tout seule.'],
        ['gaine', 'La gaine isole le fil ; elle ne coupe pas le circuit.'],
      ],
      etapes: [
        'Cherche l’appareil qui coupe le courant en cas d’anomalie.',
        'Rappelle-toi : il coupe le courant quand quelque chose ne va pas.',
      ],
      reponse: 'le disjoncteur',
    },
    {
      q: 'Comment appelle-t-on l’action, parfois mortelle, du courant électrique sur le corps ?',
      bon: [
        'électrocution',
        'une électrocution',
        'l’électrocution',
        'electrocution',
        'l’electrocution',
        'électrisation',
        'une électrisation',
        'l’électrisation',
        'electrisation',
        'une electrocution',
      ],
      faux: [
        [
          'court-circuit',
          'Un court-circuit est un contact entre deux conducteurs d’un circuit, pas un effet sur le corps.',
        ],
        ['disjoncteur', 'Le disjoncteur est un appareil qui protège le circuit.'],
      ],
      etapes: ['Imagine le courant qui traverse un corps.', 'Cherche un mot qui commence comme « électricité ».'],
      reponse: 'l’électrocution',
    },
    {
      q: 'Un contact entre deux fils fait chauffer dangereusement un circuit. Comment l’appelle-t-on ?',
      bon: [
        'court-circuit',
        'un court-circuit',
        'le court-circuit',
        'court circuit',
        'un court circuit',
        'le court circuit',
      ],
      faux: [
        ['disjoncteur', 'Le disjoncteur coupe le circuit en cas d’anomalie ; ce n’est pas le contact lui-même.'],
        ['électrocution', 'L’électrocution est l’action du courant sur un corps.'],
      ],
      etapes: ['Imagine deux fils abîmés qui se touchent.', 'Cherche le nom de ce contact, en deux mots liés.'],
      reponse: 'le court-circuit',
    },
  ] as const);
  const { answer, traps: tr } = saisie(x.bon, x.faux);
  return {
    prompt: x.q,
    answer,
    traps: tr,
    hint: 'Pense aux mots du mémo : un appareil qui protège, un effet sur le corps, un contact entre fils.',
    steps: [...x.etapes, `Écris : **${x.reponse}**.`],
    targetSeconds: 35,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const nb = rng.int(1, 3);
  const gestes = rng.shuffle([...rng.shuffle(DANGERS).slice(0, nb), ...rng.shuffle(BONS_GESTES).slice(0, 4 - nb)]);
  const figure = {
    kind: 'document' as const,
    title: 'Une soirée d’un enfant à la maison',
    lines: gestes.map((g) => g.recit),
  };
  if (rng.int(0, 1) === 0 || nb !== 1) {
    return {
      prompt: 'Lis le récit. Combien de gestes dangereux y trouves-tu ?',
      figure,
      answer: num(nb),
      traps: traps(r(nb), [
        [gestes.length, 'Tu as compté toutes les lignes. Certains gestes protègent.'],
        [gestes.length - nb, 'C’est le nombre de bons réflexes. On demande les dangers.'],
      ]),
      hint: 'Vérifie ligne par ligne : eau, métal dans une prise, fil abîmé.',
      steps: [
        'Lis chaque ligne et cherche l’eau, le clou ou le fil abîmé.',
        `Garde les lignes dangereuses : ${gestes.flatMap((g, i) => (DANGERS.includes(g) ? [i + 1] : [])).join(', ')}.`,
        `Compte-les : la réponse est **${nb}**.`,
      ],
      targetSeconds: 60,
    };
  }
  const ligne = gestes.findIndex((g) => DANGERS.includes(g)) + 1;
  const danger = gestes[ligne - 1] ?? rng.pick(DANGERS);
  return {
    prompt: 'Lis le récit. Un seul geste est dangereux. Quel est le numéro de sa ligne ?',
    figure,
    answer: num(ligne),
    traps: traps(r(ligne), [
      [ligne === 1 ? 2 : 1, 'Cette ligne décrit un bon réflexe. Relis chaque geste.'],
      [ligne === 4 ? 3 : 4, 'Cette ligne décrit un bon réflexe. Cherche l’eau, le métal ou le fil abîmé.'],
    ]),
    hint: 'Les lignes sont numérotées : cherche celle qui met l’enfant en danger.',
    steps: ['Lis les lignes une par une.', `Retiens : ${danger.why}`, `Écris le numéro de la ligne : **${ligne}**.`],
    targetSeconds: 55,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const securiteElectrique: Skill = {
  id: 'tcm2-securite-electrique',
  title: 'La sécurité électrique',
  levels: 5,
  version: 2,
  sens: [
    {
      type: 'usage',
      text: 'Cette leçon t’aide à repérer les risques électriques de la maison.',
      source: PROGRAMME,
      citation:
        'L’étude des phénomènes électriques s’accompagne d’une sensibilisation des élèves aux risques électriques domestiques.',
    },
  ],
  lesson: {
    memo: [
      'Le courant de la maison peut tuer (**électrocution**) : pour tes circuits, prends une pile.',
      'Mains mouillées, bain, clou dans une prise, fil abîmé : stop, préviens un adulte !',
      'Retiens : la **gaine** isole, le **disjoncteur** coupe, un **court-circuit** chauffe.',
    ],
    source: `${PROGRAMME} : « Rechercher des informations sur les règles de sécurité électrique et les prendre en compte dans son activité » ; « sensibilisation des élèves aux risques électriques domestiques » ; circuit « associant un générateur (pile) ». Académie française : électrocution, « Action, qui peut être mortelle, du courant électrique sur un organisme » ; disjoncteur, « Interrupteur qui assure en cas d’anomalie la coupure d’un circuit électrique » ; prise, « relié de façon permanente au réseau électrique » ; métal, « généralement bon conducteur de la chaleur et de l’électricité ». CNRTL : électrocution, « Les courants domestiques : 120 et 240 volts peuvent provoquer l’électrocution si la peau du sujet est humide […] (sujet dans une baignoire) » ; court-circuit, « une élévation dangereuse de la température des conducteurs » ; gaine, « Enveloppe isolante d’un fil, d’un câble ». Ministère de la Transition écologique : « Une installation électrique défaillante représente un risque important d’électrisation ».`,
    sources: [
      PROGRAMME,
      'academie-electrocution',
      'cnrtl-electrocution',
      'academie-disjoncteur',
      'academie-prise',
      'academie-metal',
      'cnrtl-court-circuit',
      'cnrtl-gaine',
      'ecologie-securite-installations',
    ],
  },
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
