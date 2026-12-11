import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { associationNumerotee, maj, notion, ordre, qcm, saisie } from './outils.ts';

// ——— Évolution des objets : fonction et principe techniques, famille et lignée, causes de l'évolution ———

type Objet = { readonly nom: string; readonly principe: string };

interface Famille {
  readonly fonction: string;
  readonly objets: readonly { readonly nom: string; readonly principe: string }[];
}

/** Objets d'une même famille : même fonction technique, principes techniques différents. */
const FAMILLES: readonly Famille[] = [
  {
    fonction: 'ouvrir une boîte de conserve',
    objets: [
      { nom: 'un ouvre-boîte à manivelle', principe: 'une molette qui coupe le métal quand on tourne la manivelle' },
      { nom: 'un ouvre-boîte électrique', principe: 'un moteur qui fait tourner la molette à la place de la main' },
      { nom: 'un ouvre-boîte à levier', principe: 'une pointe qu’on enfonce puis qu’on fait glisser avec un levier' },
    ],
  },
  {
    fonction: 'éclairer une pièce',
    objets: [
      { nom: 'une bougie', principe: 'une flamme qui brûle de la cire' },
      {
        nom: 'une lampe à manivelle',
        principe: 'une manivelle qu’on tourne pour produire le courant d’une petite ampoule',
      },
      { nom: 'une lampe à diodes', principe: 'des diodes qui émettent de la lumière quand le courant les traverse' },
    ],
  },
  {
    fonction: 'se déplacer en ville',
    objets: [
      { nom: 'un vélo', principe: 'la force des jambes transmise aux roues par des pédales' },
      { nom: 'un scooter électrique', principe: 'un moteur électrique alimenté par une batterie' },
      { nom: 'un scooter thermique', principe: 'un moteur qui brûle du carburant' },
    ],
  },
  {
    fonction: 'garder des aliments au froid',
    objets: [
      { nom: 'une glacière', principe: 'des blocs de glace dans un bac isolé' },
      { nom: 'un réfrigérateur à compresseur', principe: 'un gaz comprimé par un moteur électrique' },
      { nom: 'un réfrigérateur à absorption', principe: 'un liquide refroidissant chauffé par une petite flamme' },
    ],
  },
  {
    fonction: 'moudre du café',
    objets: [
      { nom: 'un moulin à manivelle', principe: 'des meules qu’on fait tourner à la main' },
      { nom: 'un moulin électrique à lames', principe: 'des lames qui tournent vite grâce à un moteur' },
      { nom: 'un moulin électrique à meules', principe: 'des meules entraînées par un moteur' },
    ],
  },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const f = rng.pick(FAMILLES);
  const [a, b] = rng.shuffle(f.objets).slice(0, 2) as [Objet, Objet];
  return {
    prompt: `${maj(a.nom)} et ${b.nom} ont la même fonction : ${f.fonction}. Choisis ce qui les distingue.`,
    ...qcm(rng, 'leur principe technique', [
      {
        label: 'leur fonction technique',
        why: `Leur fonction technique est la même : ${f.fonction}.`,
      },
      {
        label: 'le besoin auquel ils répondent',
        why: `Les deux répondent au même besoin : ${f.fonction}.`,
      },
    ]),
    hint: 'La fonction est ce que fait l’objet. Pense à la façon dont il y arrive.',
    steps: [
      'Repère ce qui est identique : la fonction technique donnée.',
      `Lis comment fait le premier objet : ${a.principe}.`,
      `Lis comment fait le second : ${b.principe}.`,
      'Retiens la réponse : **leur principe technique**.',
    ],
    targetSeconds: 30,
  };
};

const LIGNEES: readonly { readonly objet: string; readonly annees: readonly [number, number, number] }[] = [
  { objet: 'téléphone', annees: [2012, 2016, 2021] },
  { objet: 'lave-linge', annees: [2005, 2012, 2020] },
  { objet: 'casque audio', annees: [2010, 2015, 2022] },
  { objet: 'aspirateur', annees: [2008, 2014, 2021] },
  { objet: 'console de jeux', annees: [2006, 2013, 2020] },
];

const Q2 = ['une famille d’OST', 'une lignée d’OST', 'une invention', 'une obsolescence'] as const;

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const f = rng.pick(FAMILLES);
    const texte = `${maj(
      f.objets
        .map((o) => o.nom)
        .join(', ')
        .replace(/, ([^,]*)$/, ' et $1'),
    )} assurent la même fonction : ${f.fonction}.`;
    return {
      prompt: `${texte} Choisis comment on appelle cet ensemble d’objets.`,
      ...qcm(rng, Q2[0], [
        {
          label: Q2[1],
          why: 'Une lignée est une suite de versions d’un même objet ; ici ce sont des objets différents.',
        },
        {
          label: Q2[2],
          why: 'Une invention crée un objet nouveau ; ici on décrit un ensemble d’objets déjà existants.',
        },
        { label: Q2[3], why: 'Une obsolescence est une perte de valeur ; ici rien ne perd de valeur.' },
      ]),
      hint: 'Les objets sont différents, mais ils rendent le même service.',
      steps: [
        'Repère la fonction que tous les objets assurent.',
        'Retiens : des objets différents qui assurent la même fonction forment une famille.',
        `Retiens la réponse : **${Q2[0]}**.`,
      ],
      targetSeconds: 35,
    };
  }
  const l = rng.pick(LIGNEES);
  const [a, b, c] = l.annees;
  return {
    prompt: `Une marque sort un même ${l.objet} en trois versions successives : ${a}, ${b} et ${c}, chacune reprenant la précédente en l’améliorant. Choisis comment on appelle cet ensemble.`,
    ...qcm(rng, Q2[1], [
      {
        label: Q2[0],
        why: 'Une famille réunit des objets différents qui assurent la même fonction ; ici ce sont des versions du même objet.',
      },
      { label: Q2[2], why: 'Une invention crée un objet nouveau ; ici chaque version reprend la précédente.' },
      { label: Q2[3], why: 'Une obsolescence est une perte de valeur ; elle ne désigne pas la suite des versions.' },
    ]),
    hint: 'Chaque version est née de la précédente, comme des générations.',
    steps: [
      'Repère que chaque version reprend la précédente.',
      'Retiens : des versions successives d’un même objet forment une lignée.',
      `Retiens la réponse : **${Q2[1]}**.`,
    ],
    targetSeconds: 35,
  };
};

interface Mesure {
  readonly objet: string;
  readonly grandeur: string;
  readonly unite: string;
  /** Valeurs de la plus ancienne à la plus récente version (décroissantes). */
  readonly valeurs: readonly number[];
  readonly depart: number;
}

const MESURES: readonly Mesure[] = [
  { objet: 'lave-linge', grandeur: 'l’eau utilisée par lavage', unite: 'L', valeurs: [120, 95, 70, 45], depart: 2000 },
  {
    objet: 'réfrigérateur',
    grandeur: 'l’électricité consommée par an',
    unite: 'kWh',
    valeurs: [420, 310, 230, 150],
    depart: 1995,
  },
  { objet: 'téléviseur', grandeur: 'la masse', unite: 'kg', valeurs: [32, 21, 12, 6], depart: 2000 },
  { objet: 'ordinateur portable', grandeur: 'la masse', unite: 'kg', valeurs: [3.8, 2.6, 1.8, 1.2], depart: 2005 },
];

const nombre = (n: number) => String(n).replace('.', ',');

const niveau3 = (rng: Rng): QuestionDraft => {
  const m = rng.pick(MESURES);
  const modeles = m.valeurs.map((v, i) => ({ annee: m.depart + i * 7, v }));
  const decroissant = rng.int(0, 1) === 0;
  const enOrdre = decroissant ? modeles : [...modeles].reverse();
  const etiquette = (x: { annee: number; v: number }) => `modèle ${x.annee} (${nombre(x.v)} ${m.unite})`;
  const pres = rng.shuffle(modeles);
  return {
    prompt: `Voici la lignée d’un ${m.objet}, avec ${m.grandeur} (valeurs inventées) : ${pres.map(etiquette).join(' ; ')}. Range ces modèles ${decroissant ? 'du plus grand au plus petit' : 'du plus petit au plus grand'} nombre.`,
    answer: ordre(
      rng,
      enOrdre.map((x) => etiquette(x)),
    ),
    hint: 'Compare d’abord les nombres, sans te soucier des années.',
    steps: [
      'Relève le nombre de chaque modèle, sans regarder l’année.',
      decroissant
        ? 'Cherche le plus grand nombre et place-le en premier.'
        : 'Cherche le plus petit nombre et place-le en premier.',
      `Retiens l’ordre : **${enOrdre.map(etiquette).join(' → ')}**.`,
    ],
    targetSeconds: 50,
  };
};

type Cause =
  | 'évolution des besoins'
  | 'contrainte sociétale'
  | 'découverte scientifique'
  | 'obsolescence'
  | 'développement durable';

const CAUSES: Readonly<Record<Cause, readonly string[]>> = {
  'évolution des besoins': [
    'Les habitants vivent en appartement et veulent des objets plus petits.',
    'Les familles veulent maintenant écouter de la musique en se déplaçant.',
    'Les élèves veulent travailler partout : l’ordinateur devient portable.',
  ],
  'contrainte sociétale': [
    'Une nouvelle loi interdit de vendre les appareils qui consomment trop.',
    'Une nouvelle norme impose un dispositif de sécurité sur tous les jouets.',
    'Une réglementation exige désormais de pouvoir séparer les pièces pour le tri.',
  ],
  'découverte scientifique': [
    'Des chercheurs comprennent un phénomène physique, ce qui ouvre la voie à un nouveau principe technique.',
    'Des scientifiques mettent en évidence les propriétés d’une matière nouvelle, ce qui permet de fabriquer des objets autrement.',
  ],
  obsolescence: [
    'Un nouveau modèle bien plus performant apparaît : l’ancien perd sa valeur.',
    'Un modèle devient dépassé parce que de nouveaux produits sont apparus.',
  ],
  'développement durable': [
    'Pour ne pas priver les générations futures de ressources, un fabricant utilise de la matière recyclée.',
    'Pour préserver les ressources des générations futures, un constructeur conçoit un objet réparable.',
  ],
};

const CAUSES_LISTE = Object.keys(CAUSES) as Cause[];

const ACCEPTE_REL = {
  lignée: ['lignée', 'une lignée', 'la lignée', 'lignée d’OST', 'une lignée d’OST', "lignée d'OST", "une lignée d'OST"],
  famille: [
    'famille',
    'une famille',
    'la famille',
    'famille d’OST',
    'une famille d’OST',
    "famille d'OST",
    "une famille d'OST",
  ],
} as const;

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const paires = CAUSES_LISTE.map((c) => [rng.pick(CAUSES[c]), c] as const);
    return {
      prompt: 'Lis les situations, puis associe chacune à la cause qui fait évoluer l’objet.',
      ...associationNumerotee(
        rng,
        'Situation',
        paires.map(([t, c]) => [t.replace(/\.$/, ''), c] as const),
      ),
      hint: 'Cherche dans chaque situation le mot qui indique d’où vient le changement : loi, besoin, chercheurs, nouveau modèle…',
      steps: [
        'Lis chaque situation et repère d’où vient le changement.',
        'Associe d’abord les causes les plus claires, puis termine par élimination.',
        `Retiens la réponse : **${paires.map(([, c], i) => `situation ${i + 1} → ${c}`).join(' ; ')}**.`,
      ],
      targetSeconds: 90,
    };
  }
  if (rng.int(0, 1) === 0) {
    const f = rng.pick(FAMILLES);
    const texte = f.objets
      .map((o) => o.nom)
      .join(', ')
      .replace(/, ([^,]*)$/, ' et $1');
    const { answer, traps } = saisie(ACCEPTE_REL.famille, [
      ['lignée', 'Une lignée est une suite de versions d’un même objet : ici, les objets sont différents.'],
    ]);
    return {
      prompt: `${maj(texte)} assurent la même fonction : ${f.fonction}. Écris le mot qui désigne cet ensemble : famille ou lignée ?`,
      answer,
      traps,
      hint: 'Ces objets ne sont pas des versions les uns des autres.',
      steps: [
        'Cherche si ces objets sont des versions successives du même objet.',
        'Retiens : ici, ce sont des objets différents qui rendent le même service.',
        'Retiens la réponse : **famille**.',
      ],
      targetSeconds: 40,
    };
  }
  const l = rng.pick(LIGNEES);
  const { answer, traps } = saisie(ACCEPTE_REL.lignée, [
    [
      'famille',
      'Une famille réunit des objets différents qui assurent la même fonction ; ici ce sont des versions du même objet.',
    ],
  ]);
  return {
    prompt: `Le ${l.objet} des années ${l.annees[0]}, ${l.annees[1]} et ${l.annees[2]} reprend à chaque fois le modèle précédent en l’améliorant. Écris le mot qui désigne cet ensemble : famille ou lignée ?`,
    answer,
    traps,
    hint: 'Chaque modèle vient du précédent.',
    steps: [
      'Cherche si chaque modèle vient du précédent.',
      'Retiens : ici, ce sont des versions successives du même objet.',
      'Retiens la réponse : **lignée**.',
    ],
    targetSeconds: 40,
  };
};

interface Evolution {
  readonly objet: string;
  readonly modele1: string;
  readonly modele2: string;
  readonly fonction: string;
  readonly cause: 'besoin' | 'contrainte';
  readonly raison: string;
  readonly changement: string;
}

/** Évolutions imaginées pour l'exercice. */
const EVOLUTIONS: readonly Evolution[] = [
  {
    objet: 'le téléphone',
    modele1: 'un téléphone fixe relié à la prise du mur par un fil',
    modele2: 'un téléphone qu’on emporte, relié sans fil',
    fonction: 'communiquer à distance',
    cause: 'besoin',
    raison: 'les personnes veulent être jointes en se déplaçant',
    changement: 'il fonctionne sans fil, grâce à une batterie',
  },
  {
    objet: 'l’éclairage du vélo',
    modele1: 'une lampe alimentée par une dynamo qui frotte la roue',
    modele2: 'une lampe à diodes alimentée par une batterie',
    fonction: 'éclairer et signaler le vélo',
    cause: 'besoin',
    raison: 'les cyclistes veulent être vus même à l’arrêt',
    changement: 'la batterie alimente la lampe même quand les roues ne tournent pas',
  },
  {
    objet: 'le lave-linge',
    modele1: 'un lave-linge qui utilise 120 litres d’eau par lavage',
    modele2: 'un lave-linge qui adapte l’eau à la charge et en utilise 45 litres',
    fonction: 'laver le linge',
    cause: 'contrainte',
    raison: 'une réglementation impose de réduire la consommation d’eau',
    changement: 'des capteurs mesurent la charge et ajustent la quantité d’eau',
  },
  {
    objet: 'le lecteur de musique',
    modele1: 'un lecteur qui lit un seul disque à la fois',
    modele2: 'un lecteur qui lit des centaines de morceaux enregistrés dans sa mémoire',
    fonction: 'diffuser de la musique',
    cause: 'besoin',
    raison: 'les personnes veulent écouter beaucoup de morceaux sans changer de disque',
    changement: 'les morceaux sont enregistrés dans une mémoire',
  },
  {
    objet: 'la bouilloire',
    modele1: 'une bouilloire posée sur une flamme',
    modele2: 'une bouilloire électrique qui s’arrête seule',
    fonction: 'chauffer de l’eau',
    cause: 'contrainte',
    raison: 'une norme de sécurité impose d’éviter les brûlures et les oublis',
    changement: 'un thermostat coupe le courant quand l’eau bout',
  },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const e = rng.pick(EVOLUTIONS);
  const bon =
    e.cause === 'besoin'
      ? `Le besoin a changé : ${e.raison}. Le modèle 2 y répond, car ${e.changement}.`
      : `Une contrainte sociétale s’est imposée : ${e.raison}. Le modèle 2 la respecte, car ${e.changement}.`;
  return {
    prompt: 'Lis le document, puis choisis la phrase qui justifie l’évolution de l’objet.',
    figure: {
      kind: 'document',
      title: `L’évolution de ${e.objet} (exemple inventé)`,
      lines: [
        `Modèle 1 : ${e.modele1}.`,
        `Modèle 2 : ${e.modele2}.`,
        `Fonction technique des deux modèles : ${e.fonction}.`,
        e.cause === 'besoin' ? `Besoin nouveau : ${e.raison}.` : `Contrainte sociétale : ${e.raison}.`,
      ],
    },
    ...qcm(rng, bon, [
      {
        label: `La fonction technique a changé : le modèle 2 ne sert plus à ${e.fonction}.`,
        why: `Le document le dit : la fonction technique des deux modèles est la même (${e.fonction}).`,
      },
      e.cause === 'besoin'
        ? {
            label: `Une contrainte sociétale s’est imposée : ${e.raison}. Le modèle 2 la respecte, car ${e.changement}.`,
            why: `Le document parle d’un besoin nouveau (${e.raison}), pas d’une loi ni d’une norme.`,
          }
        : {
            label: `Le besoin a changé : ${e.raison}. Le modèle 2 y répond, car ${e.changement}.`,
            why: `Le document parle d’une contrainte sociétale (${e.raison}), pas d’un besoin des personnes.`,
          },
      {
        label: `Une découverte scientifique est à l’origine du changement : ${e.raison}. Le modèle 2 l’utilise, car ${e.changement}.`,
        why: `Le document ne parle d’aucune découverte : il indique ${e.cause === 'besoin' ? 'un besoin nouveau' : 'une contrainte sociétale'}.`,
      },
    ]),
    hint: 'La bonne phrase relie la cause donnée dans le document à ce que change le modèle 2.',
    steps: [
      'Lis la dernière ligne du document : elle dit si la cause est un besoin ou une contrainte sociétale.',
      'Compare ensuite les deux modèles : cherche ce que le modèle 2 change.',
      'Choisis la phrase qui relie la cause à ce changement.',
      `Retiens la réponse : **${bon}**`,
    ],
    targetSeconds: 70,
  };
};

export const evolutionObjets = notion(
  {
    id: 't3-evolution-objets',
    title: 'Évolution des objets',
    memo: [
      'La **fonction technique** est ce que fait l’objet ; le **principe technique** est la façon dont il le fait.',
      'Des objets différents qui assurent la même fonction forment une **famille d’OST** ; des versions successives d’un même objet forment une **lignée**.',
      'Un objet évolue quand les besoins changent, quand une **contrainte sociétale** s’impose (une loi, une norme) ou après une découverte.',
    ],
    classe: '3e',
    attendu: 'Justifier l’évolution d’un OST pour répondre à l’évolution des besoins',
    sources: ['academie-lignee', 'academie-obsolescence'],
    sens: [
      {
        type: 'usage',
        text: 'Comprendre pourquoi un objet évolue t’aide à choisir le bon objet pour ton besoin.',
        source: 'techno-c4-2024',
        citation: 'Justifier l’évolution d’un OST pour répondre à l’évolution des besoins',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
