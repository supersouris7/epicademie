import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { notionObjets } from './objets-6e-kit.ts';
import { choisir, ecrire, relier, retenir, type Mot } from './terre-6e-kit.ts';
import { document, ecrit, type Faux } from './vivant-kit.ts';

// ——— Distinguer besoin, fonction technique et solution technique (6e) ———

export const BESOINS: readonly { readonly besoin: string; readonly objet: string }[] = [
  { besoin: 's’éclairer le soir', objet: 'une lampe de bureau' },
  { besoin: 'se déplacer', objet: 'un vélo' },
  { besoin: 'se protéger de la pluie', objet: 'un parapluie' },
  { besoin: 'ranger et porter ses affaires de classe', objet: 'un cartable' },
  { besoin: 'se chauffer', objet: 'un radiateur' },
  { besoin: 'garder des aliments au froid', objet: 'un réfrigérateur' },
  { besoin: 'parler avec une personne éloignée', objet: 'un téléphone' },
  { besoin: 'cuire des pâtes', objet: 'une casserole' },
  { besoin: 'écrire une leçon', objet: 'un stylo' },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const juste = rng.pick(BESOINS);
  const autres = rng.shuffle(BESOINS.filter((x) => x !== juste)).slice(0, 2);
  if (rng.int(0, 1) === 0)
    return choisir(rng, {
      q: `Quel objet répond à ce besoin : « ${juste.besoin} » ?`,
      bon: juste.objet,
      faux: autres.map((x): Faux => [x.objet, `Cet objet répond à un autre besoin : « ${x.besoin} ».`]),
      indice: 'Imagine-toi en train de te servir de chaque objet.',
      pourquoi: ['Lis le besoin entre guillemets.', 'Cherche l’objet conçu pour lui.'],
    });
  return choisir(rng, {
    q: `À quel besoin répond surtout ${juste.objet} ?`,
    bon: juste.besoin,
    faux: autres.map((x): Faux => [x.besoin, `Pour ce besoin, on prend plutôt ${x.objet}.`]),
    indice: 'Demande-toi pourquoi on se sert de cet objet.',
    pourquoi: ['Imagine l’objet en service.', 'Cherche le manque qu’il comble.'],
  });
};

interface Partie {
  readonly objet: string;
  /** Élément choisi (solution technique). */
  readonly solution: string;
  /** Rôle précis qu'il assure (fonction technique). */
  readonly fonction: string;
  /** Écritures acceptées quand on demande le nom de l'élément. */
  readonly noms: readonly string[];
}

const partie = (objet: string, solution: string, fonction: string, ...noms: readonly string[]): Partie => ({
  objet,
  solution,
  fonction,
  noms,
});

const LAMPE = 'une lampe de bureau';
const VELO = 'un vélo';

export const PARTIES: readonly Partie[] = [
  partie(LAMPE, 'l’ampoule', 'éclairer', 'ampoule', 'led', 'ampoule led', 'ampoule à led', 'del'),
  partie(LAMPE, 'l’interrupteur', 'allumer et éteindre', 'interrupteur', 'bouton', 'bouton marche-arrêt'),
  partie(
    LAMPE,
    'le cordon électrique',
    'transporter l’énergie électrique',
    'cordon',
    'cordon électrique',
    'câble',
    'câble électrique',
    'fil',
    'fil électrique',
    'cordon d’alimentation',
    'câble d’alimentation',
    'fil d’alimentation',
  ),
  partie(VELO, 'les freins', 'ralentir et s’arrêter', 'freins', 'frein'),
  partie(VELO, 'la sonnette', 'avertir les passants avec un son', 'sonnette', 'timbre', 'klaxon', 'avertisseur'),
  partie(VELO, 'le guidon', 'choisir la direction', 'guidon'),
  partie(VELO, 'la selle', 'recevoir le cycliste assis', 'selle', 'siège'),
  partie(
    'un cartable',
    'les bretelles',
    'porter le sac sur le dos',
    'bretelles',
    'bretelle',
    'sangles',
    'sangle',
    'lanières',
    'lanière',
  ),
  partie('une gourde', 'le bouchon', 'fermer pour éviter les fuites', 'bouchon', 'capuchon', 'couvercle'),
];

const PAIRES: readonly (readonly [string, string])[] = PARTIES.map((p) => [p.solution, p.fonction]);

const niveau2 = (rng: Rng): QuestionDraft =>
  relier(
    rng,
    PAIRES,
    3,
    'Associe chaque élément à la fonction qu’il assure',
    'Pour chaque élément, demande-toi à quoi il sert.',
  );

type Mots3 = 'besoin' | 'fonction technique' | 'solution technique';

const ACCEPTE: Readonly<Record<Mots3, readonly string[]>> = {
  besoin: ['besoin'],
  'fonction technique': ['fonction technique', 'fonction'],
  'solution technique': ['solution technique', 'solution', 'solution technologique'],
};

const DEFINITION: Readonly<Record<Mots3, string>> = {
  besoin: 'Un besoin est un manque ressenti.',
  'fonction technique': 'Une fonction technique est un rôle précis à assurer.',
  'solution technique': 'Une solution technique est l’élément choisi pour assurer un rôle.',
};

const nommer = (q: string, juste: Mots3, piste: string): Mot => ({
  q,
  mots: ACCEPTE[juste],
  articles: ['un', 'une', 'le', 'la'],
  faux: (Object.keys(ACCEPTE) as Mots3[]).filter((m) => m !== juste).map((m): Faux => [m, DEFINITION[m]]),
  indice: 'Demande-toi : est-ce un manque, un rôle ou un élément choisi ?',
  pourquoi: [piste, `Retiens ce repère : ${DEFINITION[juste]}`],
});

export const ENONCES: readonly { readonly mot: Mot; readonly juste: Mots3 }[] = [
  ...BESOINS.slice(1, 6).map((b) => ({
    juste: 'besoin' as const,
    mot: nommer(
      `Une personne veut ${b.besoin}. Elle n’a encore aucun objet pour cela. En technologie, comment appelle-t-on ce manque ?`,
      'besoin',
      'Repère ce qui manque à la personne.',
    ),
  })),
  ...PARTIES.slice(0, 5).map((p) => ({
    juste: 'fonction technique' as const,
    mot: nommer(
      `Dans ${p.objet}, « ${p.fonction} » est un rôle à assurer. En technologie, écris le nom donné à ce rôle.`,
      'fonction technique',
      'Observe : la phrase parle d’une action à assurer.',
    ),
  })),
  ...PARTIES.slice(3).map((p) => ({
    juste: 'solution technique' as const,
    mot: nommer(
      `Dans ${p.objet}, on a choisi ${p.solution} pour « ${p.fonction} ». En technologie, comment appelle-t-on ce qui a été choisi ?`,
      'solution technique',
      'Observe : la phrase parle d’un élément réel de l’objet.',
    ),
  })),
];

const niveau3 = (rng: Rng): QuestionDraft => ecrire(rng.pick(ENONCES).mot);

const trouver = (rng: Rng): QuestionDraft => {
  const p = rng.pick(PARTIES);
  return ecrire({
    q: `Dans ${p.objet}, écris le nom de l’élément qui assure cette fonction : « ${p.fonction} ».`,
    mots: p.noms,
    articles: ['le', 'la', 'les', 'un', 'une', 'des', 'l’'],
    // D'abord les autres éléments du même objet, puis ceux d'un autre objet.
    faux: [...PARTIES.filter((x) => x.objet === p.objet && x !== p), ...PARTIES.filter((x) => x.objet !== p.objet)]
      .slice(0, 2)
      .map((x): Faux => [x.noms[0] ?? '', `Cet élément assure une autre fonction : « ${x.fonction} ».`]),
    indice: 'Imagine l’objet et suis le rôle demandé.',
    pourquoi: ['Imagine l’objet en train de servir.', 'Cherche la pièce qui fait exactement cette action.'],
  });
};

const niveau4 = (rng: Rng): QuestionDraft =>
  rng.int(0, 1) === 0
    ? relier(
        rng,
        PAIRES,
        5,
        'Associe chaque élément à sa fonction, sans te tromper d’objet',
        'Commence par les éléments qui n’ont qu’un seul rôle possible.',
      )
    : trouver(rng);

/** Fiches de projet inventées : un besoin, une fonction, une contrainte et trois solutions à départager. */
export const CAS: readonly {
  readonly besoin: string;
  readonly fonction: string;
  readonly contrainte: string;
  /** Convient ; n'assure pas la fonction ; ne respecte pas la contrainte. */
  readonly solutions: readonly [string, string, string];
}[] = [
  {
    besoin: 's’éclairer la nuit au camping',
    fonction: 'éclairer',
    contrainte: 'marcher sans prise électrique',
    solutions: ['une lampe à piles', 'une pile seule, sans ampoule', 'une lampe à brancher au mur'],
  },
  {
    besoin: 'emporter de l’eau en randonnée',
    fonction: 'contenir de l’eau',
    contrainte: 'ne pas fuir quand l’objet penche',
    solutions: ['une gourde au bouchon vissé', 'un bouchon de liège seul', 'un verre sans couvercle'],
  },
  {
    besoin: 'porter ses livres sous la pluie',
    fonction: 'porter les livres',
    contrainte: 'garder les livres au sec',
    solutions: ['un sac à dos imperméable', 'une capuche imperméable', 'un filet à grandes mailles'],
  },
  {
    besoin: 'rouler en ville puis monter dans un bus',
    fonction: 'permettre de rouler',
    contrainte: 'se replier pour être porté',
    solutions: ['une trottinette pliante', 'un siège pliant sans roues', 'une charrette à cadre rigide'],
  },
  {
    besoin: 'se réveiller dans une cabane sans électricité',
    fonction: 'sonner à l’heure choisie',
    contrainte: 'marcher sans prise électrique',
    solutions: ['un réveil mécanique à remonter', 'une lampe à piles', 'un radio-réveil à brancher au mur'],
  },
  {
    besoin: 'avertir les passants à vélo',
    fonction: 'produire un son',
    contrainte: 'laisser les mains sur le guidon',
    solutions: [
      'une sonnette fixée sur le guidon',
      'un porte-gourde fixé sur le guidon',
      'une flûte tenue à deux mains',
    ],
  },
];

const RAISONS = [
  '',
  'Cette solution n’assure pas la fonction demandée.',
  'Cette solution ne respecte pas la contrainte.',
] as const;

const niveau5 = (rng: Rng): QuestionDraft => {
  const cas = rng.pick(CAS);
  const choix = rng.shuffle([0, 1, 2] as const);
  const lettres = ['A', 'B', 'C'];
  const bon = lettres[choix.indexOf(0)] ?? 'A';
  return retenir(
    ecrit({
      prompt: 'Lis la fiche. Écris la lettre de la solution qui assure la fonction et respecte la contrainte.',
      figure: document('Fiche de projet (exemple inventé)', [
        `Besoin : ${cas.besoin}.`,
        `Fonction à assurer : ${cas.fonction}.`,
        `Contrainte : ${cas.contrainte}.`,
        ...choix.map((x, i) => `Solution ${lettres[i]} : ${cas.solutions[x]}.`),
      ]),
      accepte: [bon, `solution ${bon}`, `la solution ${bon}`],
      faux: choix.flatMap((x, i): Faux[] => (x === 0 ? [] : [[lettres[i] ?? '', RAISONS[x]]])),
      hint: 'Contrôle la fonction d’abord, la contrainte ensuite.',
      pourquoi: [
        `Écarte la solution qui n’assure pas la fonction : « ${cas.fonction} ».`,
        `Vérifie ensuite la contrainte : ${cas.contrainte}.`,
      ],
    }),
  );
};

export const besoinFonctionSolution = notionObjets({
  id: 't6-besoin-fonction-solution',
  title: 'Besoin, fonction et solution techniques',
  memo: [
    'Un **besoin** est un manque : par exemple, se déplacer.',
    'Une **fonction technique** est un rôle précis à assurer, comme éclairer.',
    'La **solution technique** est l’élément choisi pour ce rôle : pour éclairer, l’ampoule.',
  ],
  sens: [
    {
      type: 'savais-tu',
      text: 'Les objets techniques répondent à des besoins que la nature ne comble pas facilement.',
      source: 'cycle3-2020',
      citation:
        'Les objets et les systèmes techniques répondent à des besoins auxquels la nature ne fournit pas de solution immédiate ou aisément accessible.',
    },
  ],
  faits: ['distinguer', 'lampe', 'besoins', 'reponses', 'contrainte', 'besoin-def', 'fonction-def'],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
