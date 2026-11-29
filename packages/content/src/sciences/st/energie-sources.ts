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
  /** Scène où cette source est reconnaissable sans ambiguïté, sans la nommer. */
  readonly scene: string;
  readonly scene2: string;
  /** Appareil ou lieu qui montre cette source, sans la nommer. */
  readonly appareil: string;
  readonly regle: string;
}

const SOURCES: Record<Cle, Source> = {
  soleil: {
    nom: 'le Soleil',
    accepte: ['soleil', 'le soleil', 'du soleil', 'lumière du soleil', 'la lumière du soleil'],
    scene: 'Des panneaux posés sur un toit reçoivent la lumière du ciel.',
    scene2: 'Une calculatrice sans pile fonctionne avec la lumière du jour.',
    appareil: 'Des panneaux qui captent la lumière du jour',
    regle: 'il envoie sa lumière à la Terre',
  },
  vent: {
    nom: 'le vent',
    accepte: ['vent', 'le vent', 'du vent'],
    scene: 'Les grandes pales d’une éolienne tournent parce que l’air bouge.',
    scene2: 'Un voilier avance sans moteur, et sa voile se gonfle.',
    appareil: 'Une éolienne',
    regle: 'c’est de l’air qui se déplace',
  },
  eau: {
    nom: 'l’eau',
    accepte: ['eau', 'l’eau', 'de l’eau', 'rivière', 'la rivière', 'eau de la rivière', 'l’eau de la rivière'],
    scene: 'Derrière un barrage, un lac se vide dans un tuyau et fait tourner une turbine.',
    scene2: 'Une rivière pousse la grande roue d’un vieux moulin.',
    appareil: 'Un barrage avec sa turbine',
    regle: 'elle coule ou elle tombe et fait tourner une roue',
  },
  bois: {
    nom: 'le bois',
    accepte: ['bois', 'le bois', 'du bois'],
    scene: 'On fait brûler des bûches dans un poêle pour chauffer la maison.',
    scene2: 'Autour du feu de camp, on ajoute des branches pour garder la chaleur.',
    appareil: 'Un poêle à bûches',
    regle: 'il vient des arbres et on le brûle',
  },
  charbon: {
    nom: 'le charbon',
    accepte: ['charbon', 'le charbon', 'du charbon', 'houille', 'la houille', 'de la houille'],
    scene: 'Dans une ancienne usine, on brûle des morceaux de roche noire sortis d’une mine.',
    scene2: 'La locomotive d’un vieux train brûle de la roche noire sortie d’une mine.',
    appareil: 'Un fourneau qui brûle une roche noire',
    regle: 'c’est une roche noire, sortie d’une mine, que l’on brûle',
  },
  petrole: {
    nom: 'le pétrole',
    accepte: ['pétrole', 'le pétrole', 'du pétrole', 'petrole', 'le petrole', 'du petrole'],
    scene: 'Une plate-forme pompe un liquide noir très profond sous la mer.',
    scene2: 'Dans une usine, un liquide noir pompé sous terre est transformé en essence.',
    appareil: 'Un puits qui pompe un liquide noir',
    regle: 'c’est un liquide noir pompé sous terre',
  },
};
const CLES = Object.keys(SOURCES) as Cle[];

const sans = (c: Cle) => CLES.filter((x) => x !== c);
const faux = (x: Cle) => ({
  label: SOURCES[x].nom,
  why: `Pas encore. Compare avec ${SOURCES[x].nom} : ${SOURCES[x].regle}. Vois-tu cela ici ?`,
});

/** Explication par étapes d'une scène : la dernière bulle donne la réponse. */
const etapes = (c: Cle) => [
  'Cherche dans la scène ce qui apporte l’énergie.',
  `Repère l’indice : ${SOURCES[c].regle}.`,
  `Choisis la source d’énergie : **${SOURCES[c].nom}**.`,
];

const INDICE = 'Cherche ce qui brille, souffle, coule, brûle ou se pompe.';

/** Réponses proches mais incomplètes : on nomme l'indice, pas la source. */
const PROCHES: Partial<Record<Cle, readonly [readonly string[], string]>> = {
  soleil: [['lumière', 'la lumière'], 'Pas encore : d’où vient cette lumière ?'],
  vent: [['air', 'l’air'], 'Pas encore : quel nom donne-t-on à l’air qui bouge ?'],
  eau: [['lac', 'le lac'], 'Pas encore : de quoi le lac est-il rempli ?'],
};

/** Erreurs typiques en saisie : le nom d'une autre source, ou une réponse trop proche. */
const erreurs = (c: Cle) => {
  const [mots, why] = PROCHES[c] ?? [[], ''];
  return [
    ...mots.map((t) => [t, why] as const),
    ...sans(c).flatMap((x) => [SOURCES[x].accepte[0] ?? '', SOURCES[x].nom].map((t) => [t, faux(x).why] as const)),
  ];
};

const niveau1 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CLES);
  const autres = rng.shuffle(sans(c)).slice(0, 2);
  const { answer, traps } = choice(rng, SOURCES[c].nom, autres.map(faux));
  return {
    prompt: `${SOURCES[c].scene} Choisis la source d’énergie.`,
    answer,
    traps,
    hint: INDICE,
    steps: etapes(c),
    targetSeconds: 20,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const trois = rng.shuffle(CLES).slice(0, 3);
    return {
      prompt: `Associe chaque source à son exemple : ${trois.map((c) => SOURCES[c].nom).join(', ')}.`,
      answer: association(
        rng,
        trois.map((c) => [SOURCES[c].nom, SOURCES[c].appareil] as const),
      ),
      hint: 'Commence par la paire la plus facile. Termine avec ce qui reste.',
      steps: [
        'Lis chaque exemple et cherche ce qu’il reçoit.',
        'Relie d’abord la paire dont tu es sûr.',
        'Termine en reliant chaque source à **son** exemple.',
      ],
      targetSeconds: 45,
    };
  }
  const c = rng.pick(CLES);
  const { answer, traps } = choice(rng, SOURCES[c].nom, rng.shuffle(sans(c)).slice(0, 3).map(faux));
  return {
    prompt: `${SOURCES[c].scene2} Choisis la source d’énergie utilisée.`,
    answer,
    traps,
    hint: 'Repère ce qui fait avancer, tourner ou chauffer dans la scène.',
    steps: etapes(c),
    targetSeconds: 25,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const eolien = rng.int(0, 1) === 0;
    const juste = eolien
      ? [
          'Le vent fait tourner les pales d’une éolienne',
          'L’éolienne produit de l’électricité',
          'Le courant circule dans les fils',
          'Une lampe s’allume dans une maison',
        ]
      : [
          'L’eau est retenue en haut d’un barrage',
          'L’eau descend et fait tourner une turbine',
          'La turbine permet de produire de l’électricité',
          'Une lampe s’allume dans une maison',
        ];
    return {
      prompt: eolien
        ? 'Range les étapes, du vent jusqu’à la lampe.'
        : 'Range les étapes, de l’eau du barrage jusqu’à la lampe.',
      answer: ordre(rng, juste),
      hint: 'Pars de la source d’énergie. Finis par l’appareil qui s’allume.',
      steps: [
        'Cherche la source d’énergie : place-la en premier.',
        'Suis ensuite la machine qui tourne et produit du courant.',
        'Termine par la lampe : chaque étape est à **sa** place.',
      ],
      targetSeconds: 40,
    };
  }
  const c = rng.pick(CLES);
  const { answer, traps } = saisie(SOURCES[c].accepte, erreurs(c));
  return {
    prompt: `${SOURCES[c].scene2} Écris le nom de la source d’énergie.`,
    answer,
    traps,
    hint: INDICE,
    steps: [
      'Cherche dans la scène ce qui apporte l’énergie.',
      `Repère l’indice : ${SOURCES[c].regle}.`,
      `Écris la source d’énergie : **${SOURCES[c].nom}**.`,
    ],
    targetSeconds: 30,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const cinq = rng.shuffle(CLES).slice(0, 5);
    return {
      prompt: `Associe chaque source à sa description : ${cinq.map((c) => SOURCES[c].nom).join(', ')}.`,
      answer: association(
        rng,
        cinq.map((c) => [SOURCES[c].nom, SOURCES[c].regle.replace(/^./, (m) => m.toUpperCase())] as const),
      ),
      hint: 'Pour les roches et les liquides, compare la forme et l’origine.',
      steps: [
        'Lis les cinq descriptions en entier.',
        'Relie d’abord les sources que tu reconnais tout de suite.',
        'Compare celles qui restent : relie chaque source à **sa** description.',
      ],
      targetSeconds: 60,
    };
  }
  const phrase = rng.pick([
    ['Regarde le ciel du jour : on y voit briller le ', '. Son énergie nous arrive par la ', ' qui éclaire.'],
    ['La Terre reçoit de l’énergie du ', '. Cette énergie arrive avec la ', ' qui nous éclaire.'],
    ['Un panneau sur le toit capte l’énergie du ', '. Il la reçoit par la ', ' qui l’éclaire.'],
  ] as const);
  return {
    prompt: 'Complète les deux phrases.',
    answer: {
      kind: 'cloze',
      parts: [...phrase],
      blanks: [
        { mode: 'text', accepted: ['soleil'] },
        { mode: 'text', accepted: ['lumière', 'lumiere'] },
      ],
    },
    hint: 'Pense à ce qui brille dans le ciel pendant la journée.',
    steps: [
      'Cherche ce qui brille dans le ciel le jour.',
      'Pense à ce qu’il envoie jusqu’à nous pour éclairer.',
      'Écris les deux mots : **Soleil**, puis **lumière**.',
    ],
    targetSeconds: 30,
  };
};

const RECITS: readonly { c: Cle; titre: string; lignes: readonly string[]; q: string; pourquoi: string }[] = [
  {
    c: 'vent',
    titre: 'Sur la colline',
    lignes: [
      'Sous un ciel gris, trois grandes éoliennes tournent sur la colline.',
      'Les jours très calmes, elles s’arrêtent.',
      'Le courant qu’elles produisent part vers le village.',
    ],
    q: 'Quelle source d’énergie fait tourner les éoliennes ?',
    pourquoi: 'Relie les jours calmes à l’arrêt : il faut de l’air qui bouge.',
  },
  {
    c: 'eau',
    titre: 'Dans la vallée',
    lignes: [
      'Un grand mur de béton retient un grand lac.',
      'Le lac se vide un peu dans un tuyau qui mène à une turbine.',
      'Au-dessus de la vallée, le Soleil brille.',
    ],
    q: 'Quelle source d’énergie fait tourner la turbine ?',
    pourquoi: 'Suis le tuyau : c’est le lac qui arrive sur la turbine.',
  },
  {
    c: 'bois',
    titre: 'Au chalet',
    lignes: [
      'Dehors, le vent souffle fort.',
      'Chaque soir, on met des bûches dans la cheminée.',
      'Les flammes chauffent toute la pièce.',
    ],
    q: 'Quelle source d’énergie chauffe la pièce ?',
    pourquoi: 'Cherche ce qui brûle : les bûches viennent des arbres.',
  },
  {
    c: 'soleil',
    titre: 'Sur le toit de l’école',
    lignes: [
      'Des panneaux sont posés sur le toit, près d’une petite rivière.',
      'Par temps clair, ils reçoivent beaucoup de lumière.',
      'Quand le ciel est très sombre, ils produisent moins.',
    ],
    q: 'Quelle source d’énergie fait fonctionner les panneaux ?',
    pourquoi: 'Observe : les panneaux produisent selon la lumière du ciel.',
  },
  {
    c: 'charbon',
    titre: 'La vieille locomotive',
    lignes: [
      'La locomotive longe un lac.',
      'Le chauffeur jette dans le feu des morceaux de roche noire.',
      'Cette roche vient d’une mine.',
    ],
    q: 'Quelle source d’énergie fait avancer la locomotive ?',
    pourquoi: 'Cherche ce qui brûle dans le feu : une roche noire.',
  },
  {
    c: 'petrole',
    titre: 'Au large',
    lignes: [
      'Le vent secoue une plate-forme en pleine mer.',
      'Ses tuyaux descendent très profond sous le fond de la mer.',
      'Ils remontent un liquide noir et épais.',
    ],
    q: 'Quelle source d’énergie la plate-forme va-t-elle chercher ?',
    pourquoi: 'Regarde ce qui remonte dans les tuyaux : un liquide noir.',
  },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const t = rng.pick(RECITS);
  const { answer, traps } = saisie(SOURCES[t.c].accepte, erreurs(t.c));
  return {
    prompt: `Lis le texte. ${t.q} Écris son nom.`,
    figure: { kind: 'document', title: t.titre, lines: t.lignes },
    answer,
    traps,
    hint: 'Attention : le texte parle aussi de choses qui ne servent pas ici.',
    steps: [
      'Relis la question pour savoir quelle machine ou quel feu observer.',
      t.pourquoi,
      `Écris la source d’énergie : **${SOURCES[t.c].nom}**.`,
    ],
    targetSeconds: 45,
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
      'Une **source d’énergie**, c’est ce dont on tire de l’**énergie**.',
      'Cherche ce qui l’apporte : le Soleil, le vent, l’eau, le bois, le charbon ou le pétrole.',
      'La Terre reçoit de l’énergie du Soleil grâce à la lumière qu’il envoie.',
    ],
    source: `${PROGRAMME} : « différentes ressources en énergie (Soleil, eau, vent, pétrole, bois, charbon, dihydrogène, combustible nucléaire (uranium), etc.) » ; « L’importance de l’énergie reçue du Soleil pour la vie sur Terre et pour les activités humaines est mentionnée » ; « la Terre reçoit de l’énergie du Soleil par la lumière qu’il émet ».`,
    sources: [PROGRAMME],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'L’énergie reçue du Soleil est importante pour la vie sur Terre !',
      source: PROGRAMME,
      citation:
        'L’importance de l’énergie reçue du Soleil pour la vie sur Terre et pour les activités humaines est mentionnée.',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
