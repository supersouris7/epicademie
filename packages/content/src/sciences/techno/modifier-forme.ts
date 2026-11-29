import { num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { maj, notion, ordre, qcm } from './outils.ts';

// ——— Modifier une forme à l'aide d'une modélisation : choisir la cote, calculer sa nouvelle valeur ———

interface Piece {
  readonly nom: string;
  readonly cotes: readonly { cote: string; besoin: string }[];
}

/** Pièces simples : chaque besoin ne dépend que d'une cote. */
const PIECES: readonly Piece[] = [
  {
    nom: 'une boîte de rangement',
    cotes: [
      { cote: 'la hauteur', besoin: 'des flacons plus hauts doivent tenir debout sous le couvercle' },
      { cote: 'la longueur', besoin: 'une règle plus longue doit y être couchée dans le sens de la longueur' },
      { cote: 'la largeur', besoin: 'deux gommes doivent maintenant tenir côte à côte, dans le sens de la largeur' },
    ],
  },
  {
    nom: 'un pot à crayons rond',
    cotes: [
      { cote: 'la hauteur', besoin: 'le pot doit monter davantage pour mieux tenir les crayons' },
      { cote: 'le diamètre', besoin: 'le rond du pot doit s’élargir pour recevoir plus de crayons' },
      { cote: 'l’épaisseur de la paroi', besoin: 'la paroi, trop mince, doit recevoir plus de matière' },
    ],
  },
  {
    nom: 'une étagère en une planche',
    cotes: [
      { cote: 'la longueur', besoin: 'la planche doit couvrir un mur plus large, d’un bord à l’autre' },
      { cote: 'la profondeur', besoin: 'de grands livres dépassent à l’avant de la planche' },
      { cote: 'l’épaisseur', besoin: 'la planche doit entrer dans une rainure plus fine' },
    ],
  },
];

const PLAQUE: Piece = {
  nom: 'une plaque percée d’un trou',
  cotes: [
    { cote: 'le diamètre du trou', besoin: 'la nouvelle vis, plus grosse, ne passe plus dans le trou' },
    { cote: 'la distance du trou au bord', besoin: 'le trou doit se rapprocher du bord de la plaque' },
    { cote: 'la longueur de la plaque', besoin: 'la plaque doit cacher un espace plus long' },
    { cote: 'l’épaisseur de la plaque', besoin: 'la plaque doit entrer dans une fente plus mince' },
  ],
};

const SUPPORT: Piece = {
  nom: 'un support de téléphone',
  cotes: [
    { cote: 'la largeur de la fente', besoin: 'un téléphone plus épais doit entrer dans la fente' },
    { cote: 'la profondeur de la fente', besoin: 'le téléphone doit s’enfoncer plus bas dans la fente' },
    { cote: 'la largeur du socle', besoin: 'le socle doit rentrer entre deux objets plus rapprochés' },
    { cote: 'la hauteur du dossier', besoin: 'le dossier doit soutenir le téléphone plus haut' },
  ],
};

const choixCote = (rng: Rng, piece: Piece, rivaux: number) => {
  const cible = rng.pick(piece.cotes);
  const autres = rng.shuffle(piece.cotes.filter((c) => c !== cible)).slice(0, rivaux);
  return {
    cible,
    ...qcm(
      rng,
      cible.cote,
      autres.map((c) => ({
        label: c.cote,
        why: `Modifier ${c.cote} répond à un autre besoin, par exemple : ${c.besoin}.`,
      })),
    ),
  };
};

const questionCote = (rng: Rng, piece: Piece, rivaux: number): QuestionDraft => {
  const { cible, answer, traps: pieges } = choixCote(rng, piece, rivaux);
  return {
    prompt: `Tu modifies le modèle d’${piece.nom}. Besoin : ${cible.besoin}. Choisis la cote à changer.`,
    answer,
    traps: pieges,
    hint: 'Imagine la pièce et repère la dimension qui bloque.',
    steps: [
      'Lis le besoin et repère ce qui doit changer sur la pièce.',
      'Cherche la dimension qui mesure exactement cette partie.',
      `Choisis **${cible.cote}**.`,
    ],
    targetSeconds: 30,
  };
};

const niveau1 = (rng: Rng) => questionCote(rng, rng.pick(PIECES), 2);
const niveau2 = (rng: Rng) => questionCote(rng, rng.pick([PLAQUE, SUPPORT]), 3);

const AJOUTS: readonly { piece: string; cote: string; but: string; base: number }[] = [
  { piece: 'un support', cote: 'la largeur de la fente', but: 'pour un téléphone plus épais', base: 10 },
  { piece: 'une plaque percée', cote: 'le diamètre du trou', but: 'pour une vis plus grosse', base: 4 },
  { piece: 'une boîte', cote: 'la hauteur', but: 'pour des objets plus hauts', base: 45 },
  { piece: 'une équerre', cote: 'la longueur', but: 'pour mieux soutenir la planche', base: 60 },
  { piece: 'un crochet', cote: 'la profondeur', but: 'pour retenir une anse plus large', base: 18 },
  { piece: 'un couvercle', cote: 'le diamètre', but: 'pour un pot un peu plus large', base: 70 },
];

const saisieMm = (valeur: number, erreurs: readonly (readonly [number, string])[]) => ({
  answer: num(valeur, 'mm'),
  traps: traps(r(valeur), erreurs),
});

const ETAPES = [
  'mesurer l’objet à loger',
  'modifier la cote dans le modèle',
  'fabriquer la pièce modifiée',
  'essayer l’objet dans la pièce',
] as const;
const OBJETS_ETAPES = [
  'un support de tablette',
  'un porte-clés mural',
  'une boîte à piles',
  'un guide pour un câble',
  'un porte-savon',
  'un support de lampe',
] as const;

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 3) === 0) {
    const objet = rng.pick(OBJETS_ETAPES);
    return {
      prompt: `Tu adaptes ${objet} à un objet plus grand. Range les étapes dans l’ordre.`,
      answer: ordre(rng, ETAPES),
      hint: 'Demande-toi quelle information il te faut avant de toucher au modèle.',
      steps: [
        'Place d’abord l’action qui donne la dimension nécessaire.',
        'Mets ensuite le modèle à jour, avant de fabriquer la pièce.',
        'Termine par **l’essai de l’objet dans la pièce**.',
      ],
      targetSeconds: 50,
    };
  }
  const a = rng.pick(AJOUTS);
  const ajout = rng.int(2, 9);
  const total = a.base + ajout;
  return {
    prompt: `Dans le modèle d’${a.piece}, ${a.cote} vaut ${a.base} mm. Ajoute ${ajout} mm ${a.but}. Écris la nouvelle cote en mm.`,
    ...saisieMm(total, [
      [ajout, `${ajout} mm est seulement la quantité ajoutée : la nouvelle cote garde aussi l’ancienne valeur.`],
      [Math.abs(a.base - ajout), 'Tu as retiré au lieu d’ajouter : la pièce doit devenir plus grande.'],
      [a.base, 'C’est l’ancienne cote : le modèle n’est pas encore modifié.'],
    ]),
    hint: 'La nouvelle cote part de l’ancienne, puis grandit.',
    steps: [
      `Repère l’ancienne cote : ${a.base} mm.`,
      `Ajoute ${ajout} mm à cette valeur : ${a.base} + ${ajout} = ${total}.`,
      `Écris **${total}** mm.`,
    ],
    targetSeconds: 35,
  };
};

const LOGEMENTS: readonly { objet: string; logement: string; min: number; max: number }[] = [
  { objet: 'un tiroir', logement: 'le casier', min: 120, max: 180 },
  { objet: 'un boîtier électronique', logement: 'le logement', min: 40, max: 80 },
  { objet: 'une batterie', logement: 'le compartiment', min: 30, max: 60 },
  { objet: 'un afficheur', logement: 'l’ouverture', min: 50, max: 90 },
  { objet: 'un capteur', logement: 'la cavité', min: 15, max: 30 },
];

/** « de le casier » → « du casier » ; « de l’ouverture », « de la cavité ». */
const deLogement = (logement: string) => (logement.startsWith('le ') ? `du ${logement.slice(3)}` : `de ${logement}`);

const niveau4 = (rng: Rng): QuestionDraft => {
  const l = rng.pick(LOGEMENTS);
  const largeur = rng.int(l.min, l.max);
  const jeu = rng.int(1, 4);
  if (rng.int(0, 1) === 0) {
    const total = largeur + 2 * jeu;
    return {
      prompt: `La largeur d’${l.objet} est ${largeur} mm. ${maj(l.logement)} doit laisser ${jeu} mm de jeu de chaque côté. Écris la largeur ${deLogement(l.logement)} en mm.`,
      ...saisieMm(total, [
        [largeur + jeu, 'Tu n’as compté le jeu que d’un côté : il y en a deux, à gauche et à droite.'],
        [largeur, 'Sans jeu, l’objet serait coincé : ajoute l’espace de chaque côté.'],
        [largeur - 2 * jeu, 'Le logement doit être plus large que l’objet, pas plus étroit.'],
      ]),
      hint: 'Dessine l’objet au milieu et compte les espaces autour de lui.',
      steps: [
        `Compte les deux espaces : ${jeu} + ${jeu} = ${2 * jeu} mm.`,
        `Ajoute-les à la largeur de l’objet : ${largeur} + ${2 * jeu} = ${total}.`,
        `Écris **${total}** mm.`,
      ],
      targetSeconds: 45,
    };
  }
  const longueur = largeur + 2 * jeu;
  const total = largeur;
  return {
    prompt: `Dans le modèle, une tige mesure ${longueur} mm. Elle doit perdre ${jeu} mm à chacun de ses deux bouts. Écris sa nouvelle longueur en mm.`,
    ...saisieMm(total, [
      [longueur - jeu, 'Tu n’as raccourci qu’un bout : la tige perd de la longueur aux deux bouts.'],
      [longueur + 2 * jeu, 'La tige doit raccourcir : retire la longueur au lieu de l’ajouter.'],
      [longueur, 'C’est l’ancienne longueur : le modèle n’est pas encore modifié.'],
    ]),
    hint: 'La tige a deux bouts : compte ce qu’elle perd en tout.',
    steps: [
      `Compte ce qui est retiré en tout : ${jeu} + ${jeu} = ${2 * jeu} mm.`,
      `Enlève-le de l’ancienne longueur : ${longueur} − ${2 * jeu} = ${total}.`,
      `Écris **${total}** mm.`,
    ],
    targetSeconds: 45,
  };
};

const FICHES: readonly { objet: string; piece: string; modele: string }[] = [
  { objet: 'la télécommande', piece: 'support mural', modele: 'du support mural' },
  { objet: 'la calculatrice', piece: 'étui', modele: 'de l’étui' },
  { objet: 'la carte programmable', piece: 'boîtier', modele: 'du boîtier' },
  { objet: 'le haut-parleur', piece: 'coque', modele: 'de la coque' },
  { objet: 'la lampe de poche', piece: 'porte-lampe', modele: 'du porte-lampe' },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const f = rng.pick(FICHES);
  // Largeur donnée en centimètres, cote du modèle attendue en millimètres.
  const cm = rng.int(4, 9);
  const largeur = cm * 10;
  const longueur = largeur + rng.int(3, 6) * 10;
  const epaisseur = rng.int(12, 25);
  const jeu = rng.int(1, 3);
  const total = largeur + 2 * jeu;
  const ancienne = largeur - rng.int(2, 5);
  return {
    prompt: `Lis la fiche. Écris en mm la nouvelle largeur intérieure à saisir dans le modèle ${f.modele}.`,
    figure: {
      kind: 'document',
      title: `Fiche : ${f.piece} pour ${f.objet}`,
      lines: [
        `Mesures au réglet : longueur ${longueur} mm ; largeur ${cm} cm ; épaisseur ${epaisseur} mm.`,
        `Modèle actuel : largeur intérieure ${ancienne} mm.`,
        `Exigence : ${jeu} mm de jeu à gauche et ${jeu} mm à droite.`,
      ],
    },
    ...saisieMm(total, [
      [largeur + jeu, 'Tu n’as ajouté le jeu que d’un côté : l’exigence en demande à gauche et à droite.'],
      [cm + 2 * jeu, 'Tu as mélangé les unités : convertis d’abord les centimètres en millimètres.'],
      [ancienne + 2 * jeu, 'Pars de la largeur mesurée de l’objet, pas de l’ancienne cote du modèle.'],
      [longueur + 2 * jeu, 'Tu as pris la longueur : la question porte sur la largeur.'],
    ]),
    hint: 'Choisis la bonne mesure, mets-la dans la bonne unité, puis pense aux deux côtés.',
    steps: [
      `Repère la largeur de l’objet : ${cm} cm, soit ${largeur} mm.`,
      `Ajoute le jeu des deux côtés : ${largeur} + ${jeu} + ${jeu} = ${total}.`,
      `Écris **${total}** mm.`,
    ],
    targetSeconds: 80,
  };
};

export const modifierForme = notion(
  {
    id: 't4-modeliser-forme',
    title: 'Modifier une forme avec un modèle',
    memo: [
      'Une **modélisation** représente la pièce ; chaque **cote** y indique une dimension, comme un **diamètre**.',
      'Pour adapter la forme, repère la cote utile, calcule sa nouvelle valeur, puis modifie le modèle.',
      'Un logement prévoit souvent un **jeu** : avec 2 mm de chaque côté, ajoute 4 mm à la largeur.',
    ],
    classe: '4e',
    attendu: 'Modifier une forme à l’aide d’une modélisation',
    sources: ['cnrtl-cote', 'academie-diametre', 'academie-reglet'],
    sens: [
      {
        type: 'usage',
        text: 'Au collège, tu peux concevoir, simuler puis fabriquer ta propre solution à un besoin.',
        source: PROGRAMME,
        citation:
          'd’imaginer, d’innover en faisant preuve de créativité, de concevoir, de mettre au point un prototype, de simuler, de fabriquer, de programmer, de valider des solutions techniques en réponse à un besoin',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
