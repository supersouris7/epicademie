import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { association, ordre, saisie } from './outils.ts';

// ——— Sources d'énergie : Soleil, vent, eau, bois, charbon, pétrole (programme du cycle 3) ———

type Cle = 'soleil' | 'vent' | 'eau' | 'bois' | 'charbon' | 'petrole';

interface Source {
  readonly nom: string;
  readonly accepte: readonly string[];
  /** Scène où cette source est reconnaissable sans ambiguïté. */
  readonly scene: string;
  readonly scene2: string;
  /** Appareil ou lieu qui l'utilise. */
  readonly appareil: string;
  readonly regle: string;
}

const SOURCES: Record<Cle, Source> = {
  soleil: {
    nom: 'le Soleil',
    accepte: ['soleil', 'le soleil'],
    scene: 'Des panneaux posés sur un toit reçoivent la lumière du ciel.',
    scene2: 'Une calculatrice solaire fonctionne sans pile, avec la lumière de la fenêtre.',
    appareil: 'Un panneau solaire',
    regle: 'il envoie sa lumière à la Terre',
  },
  vent: {
    nom: 'le vent',
    accepte: ['vent', 'le vent'],
    scene: 'Les grandes pales d’une éolienne tournent parce que l’air bouge.',
    scene2: 'Un voilier avance sans moteur, poussé par l’air qui souffle dans sa voile.',
    appareil: 'Une éolienne',
    regle: 'c’est de l’air qui se déplace',
  },
  eau: {
    nom: 'l’eau',
    accepte: ['eau', 'l’eau'],
    scene: 'Dans un barrage, l’eau tombe de haut et fait tourner une turbine.',
    scene2: 'L’eau d’une rivière pousse la roue d’un vieux moulin.',
    appareil: 'Un moulin à eau',
    regle: 'elle coule ou elle tombe et fait tourner une roue',
  },
  bois: {
    nom: 'le bois',
    accepte: ['bois', 'le bois'],
    scene: 'On fait brûler des bûches dans un poêle pour chauffer la maison.',
    scene2: 'Autour du feu de camp, on ajoute des branches pour qu’il continue de chauffer.',
    appareil: 'Un poêle à bûches',
    regle: 'il vient des arbres et on le brûle',
  },
  charbon: {
    nom: 'le charbon',
    accepte: ['charbon', 'le charbon'],
    scene: 'Dans une ancienne centrale, on brûle des morceaux de roche noire sortis d’une mine.',
    scene2: 'Autrefois, la locomotive d’un train à vapeur brûlait de la roche noire sortie d’une mine.',
    appareil: 'Une centrale à charbon',
    regle: 'c’est une roche noire, sortie d’une mine, que l’on brûle',
  },
  petrole: {
    nom: 'le pétrole',
    accepte: ['pétrole', 'le pétrole', 'petrole', 'le petrole'],
    scene: 'Une plate-forme pompe un liquide noir très profond sous le sol ou sous la mer.',
    scene2: 'Dans une raffinerie, un liquide noir pompé sous terre est transformé en carburant.',
    appareil: 'Un puits de pétrole',
    regle: 'c’est un liquide noir pompé sous terre',
  },
};
const CLES = Object.keys(SOURCES) as Cle[];

const sans = (c: Cle) => CLES.filter((x) => x !== c);
const faux = (x: Cle) => ({
  label: SOURCES[x].nom,
  why: `Rien n’indique ${SOURCES[x].nom} ici (${SOURCES[x].regle}).`,
});

const niveau1 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CLES);
  const autres = rng.shuffle(sans(c)).slice(0, 2);
  const { answer, traps } = choice(rng, SOURCES[c].nom, autres.map(faux));
  return {
    prompt: `${SOURCES[c].scene} Quelle est la source d’énergie ?`,
    answer,
    traps,
    hint: 'Cherche ce qui fait marcher l’objet dans la scène.',
    steps: [
      'Lis la scène et repère l’indice.',
      `Regarde : ${SOURCES[c].regle}.`,
      `Écris la source : **${SOURCES[c].nom}**.`,
    ],
    targetSeconds: 20,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const trois = rng.shuffle(CLES).slice(0, 3);
    return {
      prompt: `Associe chaque source d’énergie à ce qui l’utilise : ${trois.map((c) => SOURCES[c].nom).join(', ')}.`,
      answer: association(
        rng,
        trois.map((c) => [SOURCES[c].nom, SOURCES[c].appareil] as const),
      ),
      hint: 'Cherche l’appareil de chaque source, un par un.',
      steps: [
        'Prends une source et lis son nom.',
        'Cherche l’appareil qui reçoit sa lumière, son air ou son eau.',
        'Relie chaque source à **son** appareil.',
      ],
      targetSeconds: 45,
    };
  }
  const c = rng.pick(CLES);
  const { answer, traps } = choice(rng, SOURCES[c].nom, rng.shuffle(sans(c)).slice(0, 3).map(faux));
  return {
    prompt: `${SOURCES[c].scene2} Quelle source d’énergie est utilisée ?`,
    answer,
    traps,
    hint: 'Repère ce qui fait avancer ou chauffer l’objet.',
    steps: [
      'Lis la scène et cherche l’indice.',
      `Regarde : ${SOURCES[c].regle}.`,
      `Écris la source : **${SOURCES[c].nom}**.`,
    ],
    targetSeconds: 25,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const eolien = rng.int(0, 1) === 0;
    const juste = eolien
      ? [
          'Le vent tourne les pales',
          'L’éolienne produit du courant',
          'Le courant passe dans les fils',
          'La lampe s’allume',
        ]
      : [
          'L’eau est retenue en haut du barrage',
          'L’eau dévale et tourne la turbine',
          'La centrale produit du courant',
          'La lampe s’allume',
        ];
    return {
      prompt: eolien
        ? 'Du vent jusqu’à la lampe, remets les étapes dans l’ordre.'
        : 'De l’eau du barrage jusqu’à la lampe, remets les étapes dans l’ordre.',
      answer: ordre(rng, juste),
      hint: 'Pars de la source et finis par la lampe.',
      steps: [
        'Lis les étapes et repère la première.',
        'Suis l’énergie jusqu’à la lampe.',
        `Range tout : **${juste.join(' → ')}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const c = rng.pick(CLES);
  const { answer, traps } = saisie(
    SOURCES[c].accepte,
    sans(c).map(
      (x) =>
        [
          SOURCES[x].accepte[SOURCES[x].accepte.length - 1] ?? '',
          `Rien n’indique ${SOURCES[x].nom} ici (${SOURCES[x].regle}).`,
        ] as const,
    ),
  );
  return {
    prompt: `${SOURCES[c].scene2} Écris le nom de la source d’énergie.`,
    answer,
    traps,
    hint: 'Pense à ce qui apporte l’énergie dans la scène.',
    steps: [
      'Lis la scène et cherche l’indice.',
      `Regarde : ${SOURCES[c].regle}.`,
      `Écris la source : **${SOURCES[c].nom}**.`,
    ],
    targetSeconds: 30,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const cinq = rng.shuffle(CLES).slice(0, 5);
    return {
      prompt: `Relie chaque source d’énergie à ce qui la décrit le mieux : ${cinq.map((c) => SOURCES[c].nom).join(', ')}.`,
      answer: association(
        rng,
        cinq.map((c) => [SOURCES[c].nom, SOURCES[c].regle.replace(/^./, (m) => m.toUpperCase())] as const),
      ),
      hint: 'Cherche la couleur et l’origine des sources.',
      steps: [
        'Lis chaque source et cherche son trait.',
        'Élimine les descriptions des autres sources.',
        'Relie chaque source à **sa** description.',
      ],
      targetSeconds: 60,
    };
  }
  return {
    prompt: 'Complète la phrase.',
    answer: {
      kind: 'cloze',
      parts: ['La Terre reçoit de l’énergie du ', ' par la ', ' qu’il émet.'],
      blanks: [
        { mode: 'text', accepted: ['soleil'] },
        { mode: 'text', accepted: ['lumière', 'lumiere'] },
      ],
    },
    hint: 'Cherche l’astre qui éclaire le jour.',
    steps: [
      'Demande-toi : sans quel astre ferait-il nuit ?',
      'Regarde : il envoie sa lumière jusqu’à la Terre.',
      'Complète : le **Soleil**, par la **lumière**.',
    ],
    targetSeconds: 30,
  };
};

const RECITS: readonly { c: Cle; titre: string; lignes: readonly string[]; pourquoi: string }[] = [
  {
    c: 'vent',
    titre: 'Sur la colline',
    lignes: [
      'Sur la colline, trois grandes éoliennes tournent lentement.',
      'Quand l’air ne bouge pas, elles s’arrêtent.',
      'Le courant qu’elles produisent part vers le village.',
    ],
    pourquoi: 'Repère l’air qui bouge : les éoliennes utilisent le vent.',
  },
  {
    c: 'eau',
    titre: 'Dans la vallée',
    lignes: [
      'Un grand mur de béton retient l’eau du lac.',
      'Une partie de l’eau descend dans un tuyau et fait tourner une turbine.',
      'Plus l’eau tombe de haut, plus la turbine tourne fort.',
    ],
    pourquoi: 'Repère l’eau qui tombe : elle fait tourner la turbine.',
  },
  {
    c: 'bois',
    titre: 'Au chalet',
    lignes: [
      'Chaque soir, on met des bûches dans la cheminée.',
      'Les flammes chauffent toute la pièce.',
      'Le matin, il reste de la cendre grise.',
    ],
    pourquoi: 'Repère les bûches dans la cheminée : on brûle du bois.',
  },
  {
    c: 'soleil',
    titre: 'Sur le toit de l’école',
    lignes: [
      'Des panneaux sont posés sur le toit, face au ciel.',
      'Par temps clair, ils reçoivent beaucoup de lumière.',
      'Quand le ciel est très sombre, ils produisent moins.',
    ],
    pourquoi: 'Repère la lumière du ciel : la source est le Soleil.',
  },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const t = rng.pick(RECITS);
  const { answer, traps } = choice(rng, SOURCES[t.c].nom, rng.shuffle(sans(t.c)).slice(0, 3).map(faux));
  return {
    prompt: 'Lis le texte. Quelle source d’énergie est utilisée ?',
    figure: { kind: 'document', title: t.titre, lines: t.lignes },
    answer,
    traps,
    hint: 'Relève dans le texte ce qui apporte l’énergie.',
    steps: ['Lis le texte et relève l’indice.', t.pourquoi, `Écris la source : **${SOURCES[t.c].nom}**.`],
    targetSeconds: 40,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const sourcesEnergie: Skill = {
  id: 'pcm1-sources-energie',
  title: 'Les sources d’énergie',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Une **source d’énergie** est ce dont on tire de l’**énergie**.',
      'Le Soleil, le vent, l’eau, le bois, le charbon et le pétrole en sont.',
      'Une éolienne utilise le vent ; un barrage utilise l’eau.',
    ],
    source: `${PROGRAMME} : « différentes ressources en énergie (Soleil, eau, vent, pétrole, bois, charbon, dihydrogène, combustible nucléaire (uranium), etc.) » ; « L’importance de l’énergie reçue du Soleil pour la vie sur Terre et pour les activités humaines est mentionnée » ; « la Terre reçoit de l’énergie du Soleil par la lumière qu’il émet ».`,
    sources: [PROGRAMME],
  },
  sens: [
    {
      type: 'usage',
      text: 'Chauffer ta maison ou rouler en voiture : tout vient d’une source d’énergie, comme le Soleil ou le vent.',
      source: PROGRAMME,
      citation:
        'Rechercher des informations relatives à différentes ressources en énergie (Soleil, eau, vent, pétrole, bois, charbon, dihydrogène, combustible nucléaire (uranium), etc.)',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
