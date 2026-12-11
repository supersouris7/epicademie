import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { associationNumerotee, maj, notion, ordre, qcm, saisie } from './outils.ts';

// ——— Inventions et innovations : de la découverte scientifique à l'effet sur la société ———

type Genre = 'invention' | 'innovation' | 'recyclage' | 'découverte scientifique' | 'obsolescence';

const UN: Readonly<Record<Genre, string>> = {
  invention: 'une invention',
  innovation: 'une innovation',
  recyclage: 'un recyclage',
  'découverte scientifique': 'une découverte scientifique',
  obsolescence: 'une obsolescence',
};

const POURQUOI: Readonly<Record<Genre, string>> = {
  invention: 'Une invention crée quelque chose de nouveau, qui n’existait pas avant.',
  innovation: 'Une innovation renouvelle un objet ou une façon de faire qui existe déjà.',
  recyclage: 'Un recyclage traite un produit déjà utilisé pour réutiliser sa matière.',
  'découverte scientifique': 'Une découverte scientifique trouve une connaissance jusque-là inconnue.',
  obsolescence: 'Une obsolescence est la perte de valeur d’un objet quand de nouveaux produits apparaissent.',
};

const faux = (g: Genre, situation: string) =>
  `${POURQUOI[g]} Or la situation dit : « ${situation.replace(/\.$/, '')} ».`;

const SITUATIONS: Readonly<Record<Genre, readonly string[]>> = {
  invention: [
    'Une ingénieure imagine un appareil tout nouveau qui transforme la lumière du soleil en eau chaude : rien de tel n’existait.',
    'Un atelier crée le premier objet capable de trier seul des vis de tailles différentes.',
    'Un inventeur conçoit une machine entièrement nouvelle qui plie le linge, alors qu’aucune machine de ce type n’existait.',
    'Une équipe imagine de toutes pièces un casque qui prévient d’un obstacle par une vibration.',
    'Un club de robotique crée un appareil inédit qui arrose une plante selon l’humidité de sa terre.',
  ],
  innovation: [
    'Un fabricant renouvelle sa lampe de poche : elle se recharge désormais par un câble USB.',
    'Une marque améliore sa bouilloire existante en ajoutant un réglage précis de la température.',
    'Un constructeur renouvelle son vélo électrique : la batterie s’y retire maintenant en un geste.',
    'Une entreprise renouvelle son aspirateur : il détecte tout seul la saleté au sol.',
    'Un fabricant améliore sa trottinette existante : elle se replie maintenant en deux secondes.',
  ],
  recyclage: [
    'On fond de vieilles bouteilles en verre pour fabriquer de nouvelles bouteilles.',
    'Des canettes usagées en aluminium sont refondues pour fabriquer d’autres canettes.',
    'Des vieux papiers sont traités pour fabriquer du papier recyclé.',
    'Du plastique de bouteilles déjà utilisées est broyé puis réutilisé pour fabriquer des bacs.',
  ],
  'découverte scientifique': [
    'Des chercheurs observent pour la première fois qu’un cristal produit un courant électrique quand on le presse.',
    'Des chercheuses mettent en évidence un phénomène jusque-là inconnu : certains métaux perdent toute résistance au froid extrême.',
    'Une équipe de physiciens établit qu’une diode émet de la lumière quand un courant la traverse.',
    'Des chercheurs montrent pour la première fois que l’air se refroidit quand un gaz comprimé se détend.',
    'Des physiciennes découvrent que des ondes se propagent dans l’air sans aucun fil.',
  ],
  obsolescence: [
    'Un téléphone perd beaucoup de valeur parce qu’un nouveau modèle bien plus performant vient de sortir.',
    'Une imprimante devient inutilisable : ses pièces ne sont plus fabriquées et un nouveau modèle la remplace.',
    'Un ordinateur trop ancien ne peut plus faire fonctionner les nouveaux logiciels apparus depuis.',
    'Une console de jeux est dépassée parce que de nouveaux modèles plus puissants viennent de sortir.',
    'Un lecteur de disques perd de la valeur parce que de nouveaux appareils l’ont remplacé.',
  ],
};

const niveau1 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(['invention', 'innovation', 'recyclage'] as const);
  const situation = rng.pick(SITUATIONS[bon]);
  const autres = (['invention', 'innovation', 'recyclage'] as const).filter((g) => g !== bon);
  return {
    prompt: `${situation} Choisis le mot qui décrit cette situation.`,
    ...qcm(
      rng,
      UN[bon],
      autres.map((g) => ({ label: UN[g], why: faux(g, situation) })),
    ),
    hint: 'Cherche dans le texte les mots « nouveau », « renouvelle », « déjà utilisé ».',
    steps: [
      'Lis le texte et repère les mots qui disent ce qui change.',
      `Retiens : ${POURQUOI[bon]}`,
      `Retiens la réponse : **${UN[bon]}**.`,
    ],
    targetSeconds: 25,
  };
};

const GENRES: readonly Genre[] = ['invention', 'innovation', 'découverte scientifique', 'obsolescence'];

const niveau2 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(GENRES);
  const situation = rng.pick(SITUATIONS[bon]);
  return {
    prompt: `${situation} Choisis le mot qui décrit cette situation.`,
    ...qcm(
      rng,
      UN[bon],
      GENRES.filter((g) => g !== bon).map((g) => ({ label: UN[g], why: faux(g, situation) })),
    ),
    hint: 'Cherche si on crée, renouvelle, apprend ou dévalorise.',
    steps: [
      'Repère ce qui se passe : on crée, on renouvelle, on apprend ou on dévalorise ?',
      `Retiens : ${POURQUOI[bon]}`,
      `Retiens la réponse : **${UN[bon]}**.`,
    ],
    targetSeconds: 35,
  };
};

interface Domaine {
  readonly phenomene: string;
  readonly objet: string;
  readonly amelioration: string;
  readonly effet: string;
}

/** Chaînes imaginées pour l'exercice (pas des faits historiques). */
const DOMAINES: readonly Domaine[] = [
  {
    phenomene: 'une diode émet de la lumière quand un courant la traverse',
    objet: 'une lampe sans filament',
    amelioration: 'elle consomme moins d’électricité',
    effet: 'les familles dépensent moins pour s’éclairer',
  },
  {
    phenomene: 'un gaz qui se détend refroidit l’air autour de lui',
    objet: 'un appareil qui fabrique du froid',
    amelioration: 'il devient silencieux et moins gourmand en énergie',
    effet: 'les aliments se conservent plus longtemps',
  },
  {
    phenomene: 'des ondes se propagent dans l’air sans aucun fil',
    objet: 'un appareil qui envoie des messages sans fil',
    amelioration: 'il tient désormais dans une poche',
    effet: 'les personnes peuvent se joindre presque partout',
  },
  {
    phenomene: 'un fil enroulé devient un aimant quand un courant le traverse',
    objet: 'un moteur électrique',
    amelioration: 'il devient plus léger',
    effet: 'des tâches pénibles sont confiées à des machines',
  },
  {
    phenomene: 'les signaux radio traversent l’espace',
    objet: 'un système de localisation par satellites',
    amelioration: 'il est intégré aux téléphones',
    effet: 'on trouve son chemin sans carte en papier',
  },
  {
    phenomene: 'certaines réactions chimiques libèrent un courant électrique',
    objet: 'une batterie',
    amelioration: 'elle se recharge plus vite',
    effet: 'des objets se déplacent sans être branchés',
  },
];

const chaine = (d: Domaine) => [
  `Des chercheurs découvrent le phénomène suivant : ${d.phenomene}.`,
  `Des ingénieurs inventent ${d.objet} qui s’appuie sur cette découverte.`,
  `Un fabricant améliore ${d.objet} : ${d.amelioration}.`,
  `Dans la société, ${d.effet}.`,
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const d = rng.pick(DOMAINES);
  const etapes = chaine(d);
  return {
    prompt: `Dans cet exemple inventé sur ${d.objet}, remets dans l’ordre les quatre moments, du premier au dernier.`,
    answer: ordre(rng, etapes),
    hint: 'Une connaissance nouvelle vient d’abord ; l’effet sur la société vient en dernier.',
    steps: [
      'Cherche d’abord ce qui est connu avant tout objet : la découverte scientifique.',
      'Place ensuite l’invention, puis l’amélioration de l’objet, appelée innovation.',
      'Termine par l’effet sur la société.',
      `Retiens l’ordre : **découverte → invention → innovation → effet sur la société**.`,
    ],
    targetSeconds: 50,
  };
};

const INVENTION_OU_INNOVATION: readonly { texte: string; genre: 'invention' | 'innovation' }[] = [
  ...SITUATIONS.invention.map((texte) => ({ texte, genre: 'invention' as const })),
  ...SITUATIONS.innovation.map((texte) => ({ texte, genre: 'innovation' as const })),
];

const ACCEPTE = {
  invention: ['invention', 'une invention', 'l’invention'],
  innovation: ['innovation', 'une innovation', 'l’innovation'],
} as const;

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const genres: readonly Genre[] = [
      'invention',
      'innovation',
      'découverte scientifique',
      'obsolescence',
      'recyclage',
    ];
    const paires = genres.map((g) => [rng.pick(SITUATIONS[g]), UN[g]] as const);
    return {
      prompt: 'Lis les situations, puis associe chacune au bon mot.',
      ...associationNumerotee(
        rng,
        'Situation',
        paires.map(([t, g]) => [t.replace(/\.$/, ''), g] as const),
      ),
      hint: 'Commence par les situations les plus faciles, puis procède par élimination.',
      steps: [
        'Lis chaque situation et repère ce qui est créé, renouvelé, appris, dévalorisé ou réutilisé.',
        'Associe d’abord les cas évidents, puis termine par élimination.',
        `Retiens la réponse : **${paires.map(([, g], i) => `situation ${i + 1} → ${g}`).join(' ; ')}**.`,
      ],
      targetSeconds: 90,
    };
  }
  const cas = rng.pick(INVENTION_OU_INNOVATION);
  const autre = cas.genre === 'invention' ? 'innovation' : 'invention';
  const { answer, traps } = saisie(ACCEPTE[cas.genre], [
    [autre, faux(autre, cas.texte)],
    ['recyclage', faux('recyclage', cas.texte)],
  ]);
  return {
    prompt: `${cas.texte} Écris le mot qui convient : invention ou innovation ?`,
    answer,
    traps,
    hint: 'Une invention crée du neuf ; une innovation renouvelle ce qui existe.',
    steps: [
      'Cherche si l’objet existait déjà avant la situation décrite.',
      `Retiens : ${POURQUOI[cas.genre]}`,
      `Retiens la réponse : **${cas.genre}**.`,
    ],
    targetSeconds: 40,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const d = rng.pick(DOMAINES);
  if (rng.int(0, 1) === 0) {
    const lignes = rng.shuffle(chaine(d));
    const innov = lignes.indexOf(chaine(d)[2] ?? '');
    return {
      prompt: 'Lis ce document, puis choisis la ligne qui décrit une innovation.',
      figure: { kind: 'document', title: 'Du laboratoire à la société (exemple inventé)', lines: lignes },
      answer: { kind: 'choice', options: lignes.map((_, i) => `Ligne ${i + 1}`), correct: innov },
      traps: lignes.flatMap((l, i) =>
        i === innov
          ? []
          : [
              {
                option: i,
                why: `La ligne ${i + 1} ne décrit pas un renouvellement d’un objet existant : « ${l} ». Seule la ligne qui améliore un objet déjà inventé décrit une innovation.`,
              },
            ],
      ),
      hint: 'Cherche la ligne où un objet qui existe déjà est amélioré.',
      steps: [
        'Repère dans chaque ligne ce qui est créé, trouvé, amélioré ou provoqué.',
        'Une innovation renouvelle un objet qui existe déjà : cherche la ligne où un fabricant améliore un objet déjà inventé.',
        `Retiens la réponse : **ligne ${innov + 1}**.`,
      ],
      targetSeconds: 60,
    };
  }
  const autres = rng.shuffle(DOMAINES.filter((x) => x !== d));
  const correcte = maj(d.effet) + '.';
  return {
    prompt: `${maj(d.objet)} s’appuie sur une découverte scientifique : ${d.phenomene}. Choisis la phrase qui dit ce que cet objet change dans la société (son incidence).`,
    ...qcm(rng, correcte, [
      {
        label: `${maj(d.phenomene)}.`,
        why: 'Cette phrase décrit la découverte scientifique, pas ce que l’objet change dans la société.',
      },
      {
        label: `${maj((autres[0] ?? d).objet)} est aussi inventé.`,
        why: 'Cette phrase parle d’un autre objet : elle ne dit rien de l’effet sur la société.',
      },
      {
        label: `Le fabricant renouvelle ${d.objet} : ${d.amelioration}.`,
        why: 'Cette phrase décrit une amélioration technique du fabricant, pas un effet sur la société.',
      },
    ]),
    hint: 'L’incidence sur la société est ce qui change dans la vie des gens.',
    steps: [
      'Une incidence est une conséquence : cherche ce qui change pour les gens.',
      'Écarte la découverte et l’amélioration technique : elles ne parlent pas de la société.',
      `Retiens la réponse : **${correcte.replace(/\.$/, '')}**.`,
    ],
    targetSeconds: 60,
  };
};

export const inventions = notion(
  {
    id: 't3-inventions-innovations',
    title: 'Inventions et innovations',
    memo: [
      'Une **invention** crée quelque chose de nouveau ; une **innovation** renouvelle ce qui existe déjà.',
      'Une **découverte scientifique** apporte une connaissance : elle peut mener à une invention, puis à des innovations qui changent la société.',
      'L’**obsolescence** est la perte de valeur d’un objet quand de nouveaux produits apparaissent.',
    ],
    classe: '3e',
    attendu:
      'Mettre en relation une découverte scientifique avec ses développements technologiques et leurs effets sur la société',
    sources: ['academie-invention', 'academie-innovation', 'academie-decouverte', 'academie-obsolescence'],
    sens: [
      {
        type: 'histoire',
        text: 'La boussole, le baromètre et la machine à vapeur sont des exemples d’inventions.',
        source: 'academie-invention',
        citation: "L'invention de la boussole, du baromètre, de la machine à vapeur.",
      },
      {
        type: 'usage',
        text: 'Tu peux relier un objet d’aujourd’hui à la découverte scientifique qui l’a rendu possible.',
        source: PROGRAMME,
        citation:
          'Mettre en relation une découverte scientifique avec ses développements technologiques et leurs effets sur la société',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
