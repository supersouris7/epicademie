import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { notionObjetsCm1 } from './objets-cm1-kit.ts';
import { choisir, ecrire, relier, retenir, type Mot } from './terre-6e-kit.ts';
import { document, ecrit, type Faux } from './vivant-kit.ts';

// ——— Besoin et fonction d’un objet technique (CM1) ———

export const BESOINS: readonly { readonly besoin: string; readonly objet: string }[] = [
  { besoin: 'se déplacer', objet: 'un vélo' },
  { besoin: 's’éclairer le soir', objet: 'une lampe' },
  { besoin: 'se protéger de la pluie', objet: 'un parapluie' },
  { besoin: 'écrire une leçon', objet: 'un crayon' },
  { besoin: 'se chauffer', objet: 'un radiateur' },
  { besoin: 'garder son goûter au frais', objet: 'une glacière' },
  { besoin: 'ranger ses affaires de classe', objet: 'un cartable' },
  { besoin: 'se laver les mains', objet: 'un robinet' },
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

/** Parties d’objets du quotidien : la solution et la fonction qu’elle assure (exemple de la lampe du programme). */
export const PARTIES: readonly {
  readonly objet: string;
  readonly partie: string;
  readonly fonction: string;
  readonly noms: readonly string[];
}[] = [
  {
    objet: 'une lampe de bureau',
    partie: 'l’ampoule',
    fonction: 'éclairer',
    noms: ['ampoule', 'led', 'ampoule led', 'del'],
  },
  {
    objet: 'une lampe de bureau',
    partie: 'l’interrupteur',
    fonction: 'allumer et éteindre',
    noms: ['interrupteur', 'bouton', 'bouton marche-arrêt'],
  },
  {
    objet: 'une lampe de bureau',
    partie: 'le cordon électrique',
    fonction: 'transporter l’énergie électrique',
    noms: ['cordon', 'cordon électrique', 'câble', 'câble électrique', 'fil', 'fil électrique'],
  },
  { objet: 'un vélo', partie: 'les freins', fonction: 'ralentir et s’arrêter', noms: ['freins', 'frein'] },
  { objet: 'un vélo', partie: 'le guidon', fonction: 'changer de direction', noms: ['guidon'] },
  {
    objet: 'un cartable',
    partie: 'les bretelles',
    fonction: 'porter le sac sur le dos',
    noms: ['bretelles', 'bretelle', 'sangles'],
  },
];

const PAIRES: readonly (readonly [string, string])[] = PARTIES.map((p) => [p.partie, p.fonction]);

const niveau2 = (rng: Rng): QuestionDraft =>
  relier(
    rng,
    PAIRES,
    3,
    'Associe chaque partie d’objet à la fonction qu’elle assure',
    'Demande-toi à quoi sert chaque partie.',
  );

const ARTICLES = ['un', 'une', 'le', 'la', 'les', 'des', 'l’'];

const MOTS: readonly Mot[] = [
  {
    q: 'Dans une lampe de bureau, à quoi sert l’ampoule ? Écris sa fonction.',
    mots: ['éclairer', 'faire de la lumière', 'produire de la lumière', 'donner de la lumière', 'lumière'],
    articles: ARTICLES,
    faux: [
      ['allumer et éteindre', 'Allumer et éteindre, c’est le rôle de l’interrupteur.'],
      ['une lampe', 'Une lampe, c’est l’objet entier : ici on demande la fonction de l’ampoule.'],
      ['ampoule', 'L’ampoule, c’est la partie elle-même : ici on demande ce qu’elle fait.'],
    ],
    indice: 'Demande-toi quel effet produit l’ampoule.',
    pourquoi: ['Imagine la lampe allumée.', 'Cherche l’action que fait l’ampoule.'],
  },
  {
    q: 'Dans une lampe de bureau, à quoi sert l’interrupteur ? Écris sa fonction.',
    mots: ['allumer et éteindre', 'allumer', 'éteindre', 'commander la lampe', 'mettre en marche ou arrêter'],
    articles: ARTICLES,
    faux: [
      ['éclairer', 'Éclairer, c’est le rôle de l’ampoule.'],
      ['transporter l’énergie', 'Transporter l’énergie électrique, c’est le rôle du cordon.'],
      ['interrupteur', 'L’interrupteur, c’est la partie elle-même : ici on demande ce qu’elle fait.'],
    ],
    indice: 'Pense au bouton sur lequel tu appuies.',
    pourquoi: ['Pense au bouton de la lampe.', 'Cherche ce qu’il commande.'],
  },
  {
    q: 'Dans un vélo, à quoi servent les freins ? Écris leur fonction.',
    mots: ['ralentir', 's’arrêter', 'ralentir et s’arrêter', 'freiner'],
    articles: ARTICLES,
    faux: [
      ['changer de direction', 'Changer de direction, c’est le rôle du guidon.'],
      ['porter le sac', 'Les freins ne servent pas à porter.'],
      ['freins', 'Les freins, c’est la partie elle-même : ici on demande ce qu’elle fait.'],
    ],
    indice: 'Demande-toi ce qui se passe quand on appuie dessus.',
    pourquoi: ['Imagine le vélo qui roule.', 'Cherche ce que les freins arrêtent.'],
  },
  {
    q: 'Écris le besoin auquel répond une lampe.',
    mots: ['s’éclairer', 'éclairer', 'avoir de la lumière', 'voir clair le soir', 'être éclairé', 's’éclairer le soir'],
    articles: ARTICLES,
    faux: [
      ['une lampe', 'Une lampe, c’est l’objet : ici on demande le besoin.'],
      ['éclairer', 'Éclairer seul est la fonction de l’ampoule : ici on demande le besoin.'],
    ],
    indice: 'Demande-toi ce qui manque quand il fait nuit.',
    pourquoi: ['Imagine ta chambre le soir, éteinte.', 'Cherche ce que la lampe vient combler.'],
  },
  {
    q: 'À quoi sert le guidon d’un vélo ? Écris sa fonction.',
    mots: ['changer de direction', 'diriger', 'tourner', 'prendre la direction'],
    articles: ARTICLES,
    faux: [
      ['ralentir', 'Ralentir, c’est le rôle des freins.'],
      ['porter le sac', 'Le guidon ne sert pas à porter.'],
      ['guidon', 'Le guidon, c’est la partie elle-même : ici on demande ce qu’elle fait.'],
    ],
    indice: 'Demande-toi ce que tu tiens avec les mains pour tourner.',
    pourquoi: ['Imagine-toi à vélo dans un virage.', 'Cherche la partie que tu tournes.'],
  },
  {
    q: 'Écris le besoin auquel répond un cartable.',
    mots: [
      'ranger ses affaires',
      'transporter ses affaires',
      'porter ses affaires de classe',
      'ranger et porter ses affaires',
    ],
    articles: ARTICLES,
    faux: [
      ['un cartable', 'Un cartable, c’est l’objet : ici on demande le besoin.'],
      ['porter le sac sur le dos', 'C’est la fonction des bretelles, pas le besoin.'],
    ],
    indice: 'Demande-toi ce que le cartable contient.',
    pourquoi: ['Imagine ton cartable rempli le matin.', 'Cherche ce qu’il te permet de faire.'],
  },
];

const niveau3 = (rng: Rng): QuestionDraft => ecrire(rng.pick(MOTS));

const trouver = (rng: Rng): QuestionDraft => {
  const p = rng.pick(PARTIES);
  return ecrire({
    q: `Dans ${p.objet}, écris le nom de la partie qui assure cette fonction : « ${p.fonction} ».`,
    mots: p.noms,
    articles: ['le', 'la', 'les', 'un', 'une', 'des', 'l’'],
    faux: PARTIES.filter((x) => x !== p)
      .slice(0, 2)
      .map((x): Faux => [x.noms[0] ?? '', `La partie « ${x.partie} » assure plutôt : « ${x.fonction} ».`]),
    indice: 'Imagine l’objet et suis le rôle demandé.',
    pourquoi: ['Imagine l’objet en train de servir.', 'Cherche la partie qui fait exactement cette action.'],
  });
};

const niveau4 = (rng: Rng): QuestionDraft =>
  rng.int(0, 1) === 0
    ? relier(
        rng,
        PAIRES,
        4,
        'Associe chaque partie à sa fonction, sans te tromper d’objet',
        'Commence par les parties les plus connues.',
      )
    : trouver(rng);

/** Fiches de projet inventées : un besoin, une contrainte et trois solutions à départager. */
export const CAS: readonly {
  readonly besoin: string;
  readonly contrainte: string;
  readonly solutions: readonly [string, string, string];
}[] = [
  {
    besoin: 's’éclairer pour lire le soir',
    contrainte: 'pas de prise électrique près du lit',
    solutions: ['une lampe à piles', 'une lampe à brancher sur le mur', 'un miroir'],
  },
  {
    besoin: 'se protéger de la pluie',
    contrainte: 'garder les deux mains libres',
    solutions: ['un imperméable à capuche', 'un parapluie à tenir', 'des lunettes de soleil'],
  },
  {
    besoin: 'emporter de l’eau en sortie',
    contrainte: 'ne pas la renverser dans le sac',
    solutions: ['une gourde avec un bouchon vissé', 'un verre ouvert', 'un sac en tissu'],
  },
  {
    besoin: 'se réveiller à l’heure le matin',
    contrainte: 'pas de prise électrique près du lit',
    solutions: ['un réveil à piles', 'un réveil à brancher', 'une lampe de chevet'],
  },
];

const RAISONS = [
  '',
  'Cette solution ne respecte pas la contrainte.',
  'Cette solution ne répond pas au besoin.',
] as const;

const niveau5 = (rng: Rng): QuestionDraft => {
  const cas = rng.pick(CAS);
  const choix = rng.shuffle([0, 1, 2] as const);
  const lettres = ['A', 'B', 'C'];
  const bon = lettres[choix.indexOf(0)] ?? 'A';
  return retenir(
    ecrit({
      prompt: 'Lis la fiche. Écris la lettre de la solution qui répond au besoin et respecte la contrainte.',
      figure: document('Fiche de projet (exemple inventé)', [
        `Besoin : ${cas.besoin}.`,
        `Contrainte : ${cas.contrainte}.`,
        ...choix.map((x, i) => `Solution ${lettres[i]} : ${cas.solutions[x]}.`),
      ]),
      accepte: [bon, `solution ${bon}`, `la solution ${bon}`],
      faux: choix.flatMap((x, i): Faux[] => (x === 0 ? [] : [[lettres[i] ?? '', RAISONS[x]]])),
      hint: 'Contrôle le besoin d’abord, la contrainte ensuite.',
      pourquoi: [
        `Écarte les solutions qui ne répondent pas au besoin : « ${cas.besoin} ».`,
        `Vérifie ensuite la contrainte : ${cas.contrainte}.`,
      ],
    }),
  );
};

export const besoinFonctionCm1 = notionObjetsCm1({
  id: 'tcm1-besoin-fonction',
  title: 'Le besoin et la fonction d’un objet',
  memo: [
    'Un **besoin**, c’est ce qui manque : par exemple, avoir de la lumière le soir.',
    'La **fonction technique** d’un objet, c’est le rôle précis qu’il joue : une lampe sert à éclairer.',
    'Un **objet technique** est un objet matériel fabriqué par l’être humain pour rendre service.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Les objets de ta maison répondent à tes besoins de tous les jours.',
      source: 'cycle3-2020',
      citation:
        'Identifier un besoin exprimé par la société et lui associer des objets techniques permettant d’y répondre.',
    },
    {
      type: 'savais-tu',
      text: 'Les objets techniques sont créés par l’être humain pour répondre à nos besoins.',
      source: 'cycle3-2020',
      citation:
        'Cette partie vise à appréhender les liens existant entre les objets créés par l’être humain et les besoins qui en ont motivé la conception et la fabrication',
    },
  ],
  faits: [
    'identifier-besoin',
    'objet-naturel',
    'objet-materiel',
    'besoins-evolution',
    'lien-besoin-reponse',
    'distinguer-bf',
    'fonctions-assurees',
    'lampe-exemple',
    'besoin-def',
    'fonction-def',
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
