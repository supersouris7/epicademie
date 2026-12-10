import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Rich } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { associationNumerotee, maj, notion, qcm, saisie } from './outils.ts';

// ——— Croquis, schéma, graphique, algorithme : choisir le bon mode de représentation ———

type Mode = 'croquis' | 'schéma' | 'graphique' | 'algorithme';
const MODES: readonly Mode[] = ['croquis', 'schéma', 'graphique', 'algorithme'];

const un = (m: Mode) => (m === 'algorithme' ? 'un algorithme' : `un ${m}`);

const ROLE: Readonly<Record<Mode, string>> = {
  croquis: 'un croquis est un dessin rapide, à main levée, qui montre une idée de forme',
  schéma: 'un schéma simplifie et montre comment les constituants sont reliés',
  graphique: 'un graphique montre comment une grandeur change selon une autre',
  algorithme: 'un algorithme donne des actions à appliquer dans un ordre précis',
};

const DEFINITIONS: Readonly<Record<Mode, readonly string[]>> = {
  croquis: ['un dessin préliminaire, fait à main levée', 'un dessin sommaire et rapide qui montre une idée de forme'],
  schéma: [
    'une représentation simplifiée des constituants d’un objet et de leurs liens',
    'un tracé simplifié qui montre comment un système fonctionne',
  ],
  graphique: [
    'une représentation qui montre une grandeur en fonction d’une autre',
    'un dessin avec deux axes qui montre comment une mesure évolue',
  ],
  algorithme: [
    'une suite finie de règles à appliquer dans un ordre précis',
    'une liste ordonnée d’actions qui mène au résultat voulu',
  ],
};

const SITUATIONS: Readonly<Record<Mode, readonly string[]>> = {
  croquis: [
    'montrer vite à ton équipe la forme d’une poignée que tu imagines',
    'dessiner à main levée ta première idée de support pour un téléphone',
    'proposer en quelques traits l’allure d’une nouvelle sonnette de vélo',
    'garder une trace rapide de la forme d’un crochet observé dans l’atelier',
  ],
  schéma: [
    'montrer comment la pile, l’interrupteur et la lampe sont reliés',
    'expliquer quel constituant envoie une information à la carte programmable',
    'représenter simplement le trajet de l’énergie de la batterie jusqu’au moteur',
    'montrer les liens entre le capteur, la carte et l’afficheur d’une station météo',
  ],
  graphique: [
    'voir comment la température d’une boisson baisse au fil des minutes',
    'voir comment la charge d’une batterie baisse selon la durée d’utilisation',
    'montrer comment la distance parcourue par un robot augmente avec la durée',
    'suivre la hauteur d’un plant arrosé automatiquement, jour après jour',
  ],
  algorithme: [
    'écrire, étape par étape, ce que doit faire une porte automatique',
    'prévoir l’ordre des actions d’un arrosage quand la terre est sèche',
    'décrire les actions d’une barrière après l’appui sur son bouton',
    'préparer, avant de programmer, les décisions d’un robot qui évite les murs',
  ],
};

const pourquoi = (m: Mode) => `${maj(ROLE[m])}.`;
const autresModes = (m: Mode) => MODES.filter((x) => x !== m);

const niveau1 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(MODES);
  const def = rng.pick(DEFINITIONS[bon]);
  const faux = rng.shuffle(autresModes(bon)).slice(0, 2);
  return {
    prompt: `Choisis le mode de représentation décrit : ${def}.`,
    ...qcm(
      rng,
      un(bon),
      faux.map((m) => ({ label: un(m), why: pourquoi(m) })),
    ),
    hint: 'Repère le mot clé : dessin à main levée, liens, évolution ou ordre des actions.',
    steps: [
      'Repère dans la définition ce que la représentation montre.',
      `Compare avec chaque proposition : ${ROLE[bon]}.`,
      `Choisis **${un(bon)}**.`,
    ],
    targetSeconds: 20,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(MODES);
  const but = rng.pick(SITUATIONS[bon]);
  return {
    prompt: `Tu veux ${but}. Choisis la représentation la mieux adaptée.`,
    ...qcm(
      rng,
      un(bon),
      autresModes(bon).map((m) => ({ label: un(m), why: `${pourquoi(m)} Ce n’est pas ton besoin ici.` })),
    ),
    hint: 'Demande-toi ce que tu veux montrer : une forme, des liens, une évolution ou des actions.',
    steps: [
      'Cherche ce que tu veux montrer : une forme, des liens, une évolution ou un ordre.',
      `Retiens ceci : ${ROLE[bon]}.`,
      `Choisis **${un(bon)}**.`,
    ],
    targetSeconds: 30,
  };
};

const acceptes = (m: Mode): string[] => {
  const base =
    m === 'schéma'
      ? ['schéma', 'schema', 'schéma bloc', 'schéma-bloc', 'schéma fonctionnel', 'schéma électrique']
      : m === 'croquis'
        ? ['croquis', 'croquis à main levée']
        : [m];
  const courbe = m === 'graphique' ? ['courbe', 'graphe', 'diagramme'] : [];
  const synonyme = m === 'croquis' ? ['esquisse'] : [];
  return [...base, ...courbe, ...synonyme].flatMap((x) => {
    const feminin = x === 'courbe' || x === 'esquisse';
    if (x === 'algorithme') return [x, `un ${x}`, `l’${x}`];
    if (x === 'esquisse') return [x, `une ${x}`, `l’${x}`];
    return [x, `${feminin ? 'une' : 'un'} ${x}`, `${feminin ? 'la' : 'le'} ${x}`];
  });
};

const saisieMode = (bon: Mode) =>
  saisie(acceptes(bon), [
    ...autresModes(bon).map((m) => [m, `${pourquoi(m)} Ce n’est pas ton besoin ici.`] as const),
    ['dessin', 'Le mot « dessin » est trop vague : précise quel mode de représentation tu utilises.'],
  ]);

const niveau3 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(MODES);
  const but = rng.pick(SITUATIONS[bon]);
  return {
    prompt: `Tu dois ${but}. Écris le mode adapté : croquis, schéma, graphique ou algorithme.`,
    ...saisieMode(bon),
    hint: 'Pense à ce qui compte ici : une forme, des liens, une évolution ou des actions.',
    steps: ['Cherche ce que tu dois montrer.', `Retiens ceci : ${ROLE[bon]}.`, `Écris **${bon}**.`],
    targetSeconds: 35,
  };
};

type Piece = Mode | 'croquis coté';
const CINQ: Readonly<Record<Piece, readonly string[]>> = {
  croquis: [
    'imaginer en quelques traits la silhouette d’un nouveau porte-clés',
    'chercher à main levée plusieurs formes possibles pour un couvercle',
  ],
  'croquis coté': [
    'noter à main levée la forme d’une pièce avec sa longueur et sa largeur',
    'dessiner vite une pièce à refaire, en écrivant ses dimensions',
  ],
  schéma: [
    'montrer par des cases et des flèches comment les constituants échangent des informations',
    'représenter les liaisons entre la batterie, le relais et le moteur',
  ],
  graphique: [
    'montrer comment la vitesse d’un chariot change au fil du temps',
    'voir comment la charge d’une batterie diminue heure après heure',
  ],
  algorithme: [
    'ordonner les actions et les décisions d’un feu de passage piéton',
    'écrire les règles suivies par un ventilateur selon la température',
  ],
};
const PIECES = Object.keys(CINQ) as Piece[];
const nomPiece = (p: Piece) => (p === 'croquis coté' ? 'un croquis coté' : un(p));

/** Cas où l'apparence trompe : le mode se reconnaît à ce qu'il montre, pas à la façon de le tracer. */
const CAS_FINS: readonly { texte: string; mode: Mode; why: string }[] = [
  {
    texte: 'Une équipe trace à main levée des cases « capteur », « carte » et « alarme » reliées par des flèches.',
    mode: 'schéma',
    why: 'Les flèches montrent des liens entre constituants, même si tout est tracé à main levée.',
  },
  {
    texte: 'Une feuille montre des symboles de pile et de moteur reliés par des traits.',
    mode: 'schéma',
    why: 'Des constituants simplifiés et leurs liaisons forment un schéma.',
  },
  {
    texte: 'Sur une feuille, deux axes montrent la température d’un four selon la durée.',
    mode: 'graphique',
    why: 'La courbe montre une grandeur, la température, en fonction d’une autre, la durée.',
  },
  {
    texte: 'Un document dit : « Si on appuie sur le bouton, ouvrir. Attendre 10 secondes. Fermer. »',
    mode: 'algorithme',
    why: 'Des actions et une condition, dans un ordre précis, forment un algorithme.',
  },
  {
    texte: 'Une élève esquisse à main levée l’allure d’une nouvelle poignée, sans rien relier.',
    mode: 'croquis',
    why: 'Un dessin rapide à main levée qui montre une forme est un croquis.',
  },
  {
    texte: 'Une page montre, en quelques traits à main levée, la forme extérieure d’un boîtier.',
    mode: 'croquis',
    why: 'Le dessin montre une forme, sans liens ni mesures qui évoluent : c’est un croquis.',
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const paires = PIECES.map((p) => [maj(rng.pick(CINQ[p])), nomPiece(p)] as const);
    return {
      prompt: 'Lis les cinq besoins. Associe chacun à la représentation la mieux adaptée.',
      ...associationNumerotee(rng, 'Besoin', paires),
      hint: 'Deux besoins parlent d’un dessin rapide : un seul demande des dimensions.',
      steps: [
        'Repère d’abord le besoin qui parle de dimensions : il lui faut des cotes.',
        'Cherche ensuite les liens, l’évolution et l’ordre des actions.',
        'Vérifie qu’il reste **le croquis simple** pour la recherche de forme.',
      ],
      targetSeconds: 75,
    };
  }
  const cas = rng.pick(CAS_FINS);
  return {
    prompt: `${cas.texte} Écris le nom de ce mode de représentation.`,
    ...saisie(acceptes(cas.mode), [
      ...autresModes(cas.mode).map((m) => [m, `${pourquoi(m)} ${cas.why}`] as const),
      ['dessin', `Précise le mode de représentation. ${cas.why}`] as const,
    ]),
    hint: 'Ne te fie pas à la façon de tracer : regarde ce que le document montre.',
    steps: [
      'Observe ce que montre le document : forme, liens, évolution ou actions.',
      `Retiens la raison : ${cas.why.charAt(0).toLowerCase()}${cas.why.slice(1)}`,
      `Écris **${cas.mode}**.`,
    ],
    targetSeconds: 40,
  };
};

interface Dossier {
  readonly projet: string;
  /** Ce que contient chaque document (sans nommer son mode). */
  readonly documents: readonly { contenu: Rich; besoin: string; raison: string }[];
}

const dossier = (
  projet: string,
  [cotes, liens, evolution, actions]: readonly [string, string, string, string],
  [bCotes, bLiens, bEvolution, bActions]: readonly [string, string, string, string],
): Dossier => ({
  projet,
  documents: [
    { contenu: cotes, besoin: bCotes, raison: 'les dimensions se lisent sur le dessin coté' },
    { contenu: liens, besoin: bLiens, raison: 'les liens se lisent sur les cases reliées' },
    { contenu: evolution, besoin: bEvolution, raison: 'l’évolution se lit sur la courbe' },
    { contenu: actions, besoin: bActions, raison: 'l’ordre se lit dans la liste des règles' },
  ],
});

const DOSSIERS: readonly Dossier[] = [
  dossier(
    'ajouter un éclairage automatique à un placard',
    [
      'un dessin à main levée du boîtier, avec sa longueur et sa hauteur',
      'des cases « capteur », « carte » et « lampe » reliées par des flèches',
      'une courbe de la charge de la batterie selon les jours',
      'les règles : si la porte s’ouvre, allumer ; sinon, éteindre',
    ],
    [
      'savoir si l’ensemble tient sous l’étagère',
      'savoir quelle partie envoie l’ordre d’éclairer',
      'savoir quand il faudra recharger',
      'savoir ce qui se passe quand on ferme le placard',
    ],
  ),
  dossier(
    'ajouter un arrosage automatique à une jardinière',
    [
      'un dessin à main levée du réservoir, avec sa largeur et sa hauteur',
      'des cases « sonde », « carte » et « pompe » reliées par des flèches',
      'une courbe de l’humidité de la terre selon les heures',
      'les règles : si la terre est sèche, pomper 5 secondes, puis attendre',
    ],
    [
      'savoir si l’ensemble tient sur le rebord de la fenêtre',
      'savoir quel élément transmet une mesure, et à qui',
      'savoir à quel rythme le sol perd son eau',
      'savoir combien de temps l’eau coule à chaque arrosage',
    ],
  ),
  dossier(
    'ajouter une alerte de porte restée ouverte à un réfrigérateur',
    [
      'un dessin à main levée du support, avec son épaisseur et sa longueur',
      'des cases « capteur », « carte » et « avertisseur » reliées par des flèches',
      'une courbe de la température intérieure selon les minutes',
      'les règles : après 60 secondes porte ouverte, déclencher le signal',
    ],
    [
      'savoir si la pièce se loge dans la rainure',
      'savoir quel élément reçoit l’ordre de sonner',
      'savoir si les aliments se réchauffent vite quand on laisse ouvert',
      'savoir combien de temps l’alerte patiente avant de sonner',
    ],
  ),
];

const NOMS_DOCS = ['A', 'B', 'C', 'D'].map((l) => `Document ${l}`);

const niveau5 = (rng: Rng): QuestionDraft => {
  const d = rng.pick(DOSSIERS);
  const docs = rng.shuffle(d.documents);
  const [premier, second] = rng.shuffle(docs) as [Dossier['documents'][number], Dossier['documents'][number]];
  const x = docs.indexOf(premier);
  const y = docs.indexOf(second);
  return {
    prompt: `Ton équipe veut ${d.projet}. Lis le dossier, puis choisis le document à consulter pour chaque question.`,
    figure: {
      kind: 'document',
      title: 'Dossier du projet',
      lines: [
        ...docs.map((doc, i) => `${NOMS_DOCS[i]} : ${doc.contenu}.`),
        `Question 1 : tu veux ${premier.besoin}.`,
        `Question 2 : tu veux ${second.besoin}.`,
      ],
    },
    answer: {
      kind: 'cloze',
      parts: ['Question 1 : ', '. Question 2 : ', '.'],
      blanks: [x, y].map((i) => ({ mode: 'list' as const, options: NOMS_DOCS, correct: i })),
    },
    hint: 'Pour chaque question, cherche d’abord l’information demandée, puis le document qui la montre.',
    steps: [
      `Lis la première question : ${premier.raison}.`,
      `Lis la seconde question : ${second.raison}.`,
      `Choisis **${NOMS_DOCS[x]}**, puis **${NOMS_DOCS[y]}**.`,
    ],
    targetSeconds: 80,
  };
};

export const croquisSchemas = notion(
  {
    id: 't4-croquis-schemas',
    title: 'Croquis, schémas et autres représentations',
    memo: [
      'Un **croquis** est un dessin rapide à main levée ; avec des cotes, il indique les dimensions.',
      'Un **schéma** montre comment les constituants sont reliés ; un **graphique** montre comment une grandeur change.',
      'Un **algorithme** donne les actions dans l’ordre : choisis le mode selon ce que tu veux montrer.',
    ],
    classe: '4e',
    attendu:
      'Proposer et fabriquer une solution pour ajouter une nouvelle fonction à un OST (croquis, schéma, graphique, algorithme, modélisation)',
    sources: ['cnrtl-croquis', 'cnrtl-schema', 'cnrtl-graphique', 'academie-algorithme'],
    sens: [
      {
        type: 'usage',
        text: 'En équipe, croquis et schémas t’aident à exprimer et à organiser tes idées.',
        source: PROGRAMME,
        citation:
          'Un travail collaboratif doit conduire les élèves à exprimer et à structurer leur pensée en mobilisant le langage naturel et des outils de représentation (croquis, textes, schémas, diagrammes, algorithmes, etc.).',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
