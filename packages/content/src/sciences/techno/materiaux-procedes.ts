import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Trap } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { associationNumerotee, maj, notion, qcm, saisie } from './outils.ts';

// ——— Matériaux et procédés : forme d'une pièce et procédé, propriétés et choix d'un matériau ———

type Procede = 'pliage' | 'thermoformage' | 'perçage' | 'découpe au laser' | 'impression 3D' | 'usinage';

interface Fiche {
  readonly article: string;
  readonly geste: string;
  /** Formes qu'un seul des procédés proposés explique. */
  readonly formes: readonly string[];
  /** Procédés manifestement inadaptés à ces formes (distracteurs sans ambiguïté). */
  readonly rivaux: readonly Procede[];
}

const PROCEDES: Readonly<Record<Procede, Fiche>> = {
  pliage: {
    article: 'le pliage',
    geste: 'on plie une plaque pour former un angle',
    formes: [
      'une plaque plate devenue une équerre, avec un angle droit',
      'une bande de métal coudée en forme de « U »',
      'une feuille rigide relevée sur un bord, le long d’une ligne droite',
    ],
    rivaux: ['perçage', 'impression 3D', 'usinage', 'découpe au laser'],
  },
  thermoformage: {
    article: 'le thermoformage',
    geste: 'on chauffe une matière pour lui donner une forme',
    formes: [
      'une coque creuse obtenue en chauffant une feuille de plastique sur un moule',
      'un bac peu profond formé d’une feuille ramollie par la chaleur',
      'un couvercle bombé obtenu en chauffant puis en moulant une plaque mince',
    ],
    rivaux: ['perçage', 'découpe au laser', 'pliage', 'usinage'],
  },
  perçage: {
    article: 'le perçage',
    geste: 'un foret fait des trous dans la matière',
    formes: [
      'un trou rond réalisé avec un foret dans une planche',
      'quatre trous faits au foret aux coins d’un couvercle',
      'un trou fait avec un foret pour passer un câble',
    ],
    rivaux: ['pliage', 'thermoformage', 'impression 3D'],
  },
  'découpe au laser': {
    article: 'la découpe au laser',
    geste: 'une machine laser découpe le contour dans une plaque',
    formes: [
      'une étoile plate dont tout le contour est découpé dans une plaque mince',
      'des lettres plates séparées d’une plaque en suivant leur contour',
      'la face avant plate d’un boîtier, découpée selon son contour dans une plaque',
    ],
    rivaux: ['pliage', 'thermoformage', 'impression 3D'],
  },
  'impression 3D': {
    article: 'l’impression 3D',
    geste: 'on construit la pièce en ajoutant de la matière',
    formes: [
      'une petite pièce en volume construite par ajout de matière, depuis un modèle numérique',
      'une figurine bâtie en déposant de la matière, sans bloc de départ',
      'un crochet sur mesure construit en ajoutant de la matière, d’après un modèle',
    ],
    rivaux: ['pliage', 'perçage', 'usinage', 'découpe au laser'],
  },
  usinage: {
    article: 'l’usinage',
    geste: 'une machine retire de la matière à une pièce brute jusqu’à sa forme finale',
    formes: [
      'un bloc brut de métal dont une machine retire de la matière pour creuser une poche',
      'une pièce épaisse taillée dans un bloc brut jusqu’à sa forme finale',
      'un logement creusé dans un bloc plein en enlevant des copeaux',
    ],
    rivaux: ['pliage', 'thermoformage', 'impression 3D'],
  },
};
const NOMS = Object.keys(PROCEDES) as Procede[];
const raison = (p: Procede) => `Avec ${PROCEDES[p].article}, ${PROCEDES[p].geste}.`;

const questionProcede = (rng: Rng, rivaux: number, consigne: (forme: string) => string): QuestionDraft => {
  const bon = rng.pick(NOMS);
  const forme = rng.pick(PROCEDES[bon].formes);
  const faux = rng.shuffle(PROCEDES[bon].rivaux).slice(0, rivaux);
  return {
    prompt: consigne(forme),
    ...qcm(
      rng,
      PROCEDES[bon].article,
      faux.map((p) => ({ label: PROCEDES[p].article, why: raison(p) })),
    ),
    hint: 'Demande-toi si la matière est pliée, chauffée, trouée, découpée, ajoutée ou retirée.',
    steps: [
      'Observe la forme et ce qui arrive à la matière.',
      `Retiens le geste : ${PROCEDES[bon].geste}.`,
      `Choisis **${PROCEDES[bon].article}**.`,
    ],
    targetSeconds: 30,
  };
};

type Propriete = 'flexion' | 'torsion' | 'conducteur' | 'isolant';

const PROPRIETES: Readonly<Record<Propriete, { sens: string; cas: readonly string[] }>> = {
  flexion: {
    sens: 'une pièce en flexion plie sous une force exercée en travers de sa longueur',
    cas: [
      'On appuie au milieu d’une règle posée sur deux livres. Quel mot nomme cette déformation ?',
      'Une étagère s’incurve sous le poids des dictionnaires. Quel mot nomme cette déformation ?',
      'Un plongeoir s’abaisse sous un nageur placé au bout. Quel mot nomme cette déformation ?',
    ],
  },
  torsion: {
    sens: 'une pièce en torsion se déforme quand on la tord par une rotation',
    cas: [
      'On tourne les deux bouts d’une baguette en sens contraire. Quel mot nomme cette déformation ?',
      'Un axe retenu à un bout est tourné fortement à l’autre. Quel mot nomme cette déformation ?',
      'On tient un bout d’une bande de plastique et on tourne l’autre. Quel mot nomme cette déformation ?',
    ],
  },
  conducteur: {
    sens: 'un matériau conducteur laisse passer le courant ou transmet la chaleur',
    cas: [
      'Le courant électrique parcourt facilement ce matériau. Quel mot le qualifie ?',
      'Le fond d’une casserole transmet bien la chaleur aux aliments. Quel mot qualifie son matériau ?',
      'Le métal au centre d’un fil laisse passer le courant jusqu’à la lampe. Quel mot qualifie son matériau ?',
    ],
  },
  isolant: {
    sens: 'un matériau isolant s’oppose au passage du courant ou de la chaleur',
    cas: [
      'Le courant électrique ne passe pas à travers ce matériau. Quel mot le qualifie ?',
      'Une poignée s’oppose au passage de la chaleur vers la main. Quel mot qualifie son matériau ?',
      'La gaine d’un câble empêche le courant d’atteindre les doigts. Quel mot qualifie son matériau ?',
    ],
  },
};
const PROPS = Object.keys(PROPRIETES) as Propriete[];
const VOISIN: Readonly<Record<Propriete, Propriete>> = {
  flexion: 'torsion',
  torsion: 'flexion',
  conducteur: 'isolant',
  isolant: 'conducteur',
};
const pourquoiPas = (p: Propriete) => `Ce mot ne convient pas ici : ${PROPRIETES[p].sens}.`;

/** QCM sur une propriété (niveaux 1 et 2). */
const questionPropriete = (rng: Rng, rivaux: number): QuestionDraft => {
  const bon = rng.pick(PROPS);
  // Le mot de la même famille est toujours proposé : c'est le seul distracteur vraiment proche.
  const proche = VOISIN[bon];
  const autres = rng.shuffle(PROPS.filter((p) => p !== bon && p !== proche)).slice(0, rivaux - 1);
  const faux = [proche, ...autres];
  return {
    prompt: rng.pick(PROPRIETES[bon].cas),
    ...qcm(
      rng,
      bon,
      faux.map((p) => ({ label: p, why: pourquoiPas(p) })),
    ),
    hint: 'Demande-toi : la pièce plie, se tord, laisse passer ou bloque ?',
    steps: [
      'Observe ce qui arrive au matériau dans la phrase.',
      `Retiens ceci : ${PROPRIETES[bon].sens}.`,
      `Choisis **${bon}**.`,
    ],
    targetSeconds: 30,
  };
};

const niveau1 = (rng: Rng) =>
  rng.int(0, 2) === 0
    ? questionPropriete(rng, 2)
    : questionProcede(rng, 2, (f) => `Choisis le procédé qui donne cette pièce : ${f}.`);
const niveau2 = (rng: Rng) =>
  rng.int(0, 2) === 0
    ? questionPropriete(rng, 3)
    : questionProcede(rng, 3, (f) => `Un élève veut obtenir ${f}. Choisis le procédé adapté.`);

/** Le qualificatif accepté (« électrique » ou « thermique ») suit la situation décrite. */
const variantes = (p: Propriete, cas: string): string[] =>
  p === 'flexion' || p === 'torsion'
    ? [p, `une ${p}`, `la ${p}`, `en ${p}`]
    : [p, `un ${p}`, `bon ${p}`, `un bon ${p}`, `${p} ${cas.includes('chaleur') ? 'thermique' : 'électrique'}`];

const niveau3 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(PROPS);
  const cas = rng.pick(PROPRIETES[bon].cas);
  return {
    prompt: `${cas} Écris : flexion, torsion, conducteur ou isolant.`,
    ...saisie(
      variantes(bon, cas),
      PROPS.filter((p) => p !== bon).map((p) => [p, pourquoiPas(p)] as const),
    ),
    hint: 'Demande-toi : la pièce plie, se tord, laisse passer ou bloque ?',
    steps: [
      'Observe ce qui arrive au matériau dans la phrase.',
      `Retiens ceci : ${PROPRIETES[bon].sens}.`,
      `Écris **${bon}**.`,
    ],
    targetSeconds: 35,
  };
};

const ECRITS = {
  pliage: ['pliage', 'le pliage', 'un pliage'],
  thermoformage: ['thermoformage', 'le thermoformage', 'un thermoformage'],
  perçage: ['perçage', 'percage', 'le perçage', 'un perçage', 'le percage'],
  'impression 3D': [
    'impression 3D',
    'l’impression 3D',
    'une impression 3D',
    'imprimante 3D',
    'l’imprimante 3D',
    'fabrication additive',
    'la fabrication additive',
    'impression en 3D',
    'l’impression en 3D',
  ],
  usinage: ['usinage', 'l’usinage', 'un usinage', 'centre d’usinage', 'fraisage', 'le fraisage', 'un fraisage'],
} satisfies Partial<Record<Procede, readonly string[]>>;
const A_ECRIRE = Object.keys(ECRITS) as (keyof typeof ECRITS)[];

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const choisis = rng.shuffle(NOMS).slice(0, 5);
    const paires = choisis.map((p) => [maj(rng.pick(PROCEDES[p].formes)), PROCEDES[p].article] as const);
    return {
      prompt: 'Lis les cinq pièces. Associe chacune au procédé qui permet de l’obtenir.',
      ...associationNumerotee(rng, 'Pièce', paires),
      hint: 'Commence par les pièces qui parlent de chaleur ou de foret.',
      steps: [
        'Repère dans chaque description l’action subie par la matière.',
        'Associe d’abord les indices évidents, comme la chaleur ou le foret.',
        'Vérifie enfin que **chaque procédé sert une seule fois**.',
      ],
      targetSeconds: 90,
    };
  }
  const bon = rng.pick(A_ECRIRE);
  const forme = rng.pick(PROCEDES[bon].formes);
  const { answer, traps } = saisie(
    ECRITS[bon],
    NOMS.filter((p) => p !== bon).map((p) => [p, raison(p)] as const),
  );
  return {
    prompt: `Écris le nom précis du procédé qui donne cette pièce : ${forme}.`,
    answer,
    traps,
    hint: 'Repère le geste : plier, chauffer, trouer, ajouter ou retirer de la matière.',
    steps: ['Observe ce qui arrive à la matière.', `Retiens ceci : ${PROCEDES[bon].geste}.`, `Écris **${bon}**.`],
    targetSeconds: 40,
  };
};

interface Essai {
  readonly masse: number;
  readonly fleche: number;
  readonly isolant: boolean;
}

const OBJETS: readonly { objet: string; piece: string }[] = [
  { objet: 'une poignée de casserole électrique', piece: 'la poignée' },
  { objet: 'un support de lampe de chantier', piece: 'le support' },
  { objet: 'un boîtier de capteur', piece: 'le boîtier' },
  { objet: 'une étagère à chargeurs', piece: 'l’étagère' },
  { objet: 'un manche d’outil d’électricien', piece: 'le manche' },
];

const LETTRES = ['A', 'B', 'C', 'D'];

const niveau5 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS);
  const maxFleche = rng.int(3, 6);
  const masse = rng.int(12, 20) * 10;
  const bonne: Essai = { masse, fleche: rng.int(1, maxFleche), isolant: true };
  const lourde: Essai = { masse: masse + rng.int(3, 9) * 10, fleche: rng.int(1, maxFleche), isolant: true };
  const molle: Essai = { masse: masse - rng.int(2, 5) * 10, fleche: maxFleche + rng.int(2, 6), isolant: true };
  const conductrice: Essai = { masse: masse - rng.int(6, 9) * 10, fleche: rng.int(1, maxFleche), isolant: false };
  const essais = rng.shuffle([bonne, lourde, molle, conductrice]);
  const labels = essais.map((_, i) => `Matériau ${LETTRES[i]}`);
  const iBon = essais.indexOf(bonne);
  const pourquoi = (e: Essai) =>
    e === lourde
      ? 'Il respecte les deux exigences, mais un autre matériau convenable est plus léger.'
      : e === molle
        ? `Il plie de ${e.fleche} mm : c’est plus que les ${maxFleche} mm permis.`
        : 'Il conduit le courant alors que la pièce doit être isolante.';
  const pieges: Trap[] = essais.flatMap((e, i) => (e === bonne ? [] : [{ option: i, why: pourquoi(e) }]));
  return {
    prompt: `Pour ${o.objet}, choisis le matériau le plus léger qui respecte toutes les exigences.`,
    figure: {
      kind: 'document',
      title: `Essais pour ${o.piece}`,
      lines: [
        `Exigences : isolant électrique ; en flexion, plier de ${maxFleche} mm au plus.`,
        ...essais.map(
          (e, i) =>
            `${labels[i]} : masse ${e.masse} g ; plie de ${e.fleche} mm ; ${e.isolant ? 'isolant' : 'conducteur'}.`,
        ),
      ],
    },
    answer: { kind: 'choice', options: labels, correct: iBon },
    traps: pieges,
    hint: 'Élimine d’abord ceux qui manquent une exigence, puis compare les masses restantes.',
    steps: [
      'Élimine les matériaux qui conduisent le courant.',
      `Élimine ensuite celui qui plie de plus de ${maxFleche} mm.`,
      `Compare les masses restantes et choisis **${labels[iBon]}**.`,
    ],
    targetSeconds: 80,
  };
};

export const materiauxProcedes = notion(
  {
    id: 't4-materiaux-procedes',
    title: 'Choisir un matériau et un procédé',
    memo: [
      'La forme guide le **procédé** : plier, chauffer pour former, percer, découper, ajouter ou retirer de la matière.',
      'Compare les matériaux : tiennent-ils en **flexion** ou en **torsion**, sont-ils **conducteurs** ou **isolants** ?',
      'Garde ceux qui respectent toutes les exigences, puis choisis selon un critère, comme la masse.',
    ],
    classe: '4e',
    attendu: 'Mettre en relation la forme d’une pièce avec le procédé de réalisation',
    sources: [
      'cnrtl-pliage',
      'cnrtl-thermoformage',
      'cnrtl-percage',
      'cnrtl-usinage',
      'cnrtl-flexion',
      'cnrtl-torsion',
      'academie-conducteur',
      'cnrtl-isolant',
    ],
    sens: [
      {
        type: 'usage',
        text: 'Étudier les matériaux t’aide à comprendre comment une structure supporte les efforts.',
        source: PROGRAMME,
        citation:
          'L’étude des propriétés et des caractéristiques des matériaux mobilisés permet aux élèves de comprendre le comportement mécanique des structures',
      },
    ],
  },
  [niveau1, niveau2, niveau3, niveau4, niveau5],
);
