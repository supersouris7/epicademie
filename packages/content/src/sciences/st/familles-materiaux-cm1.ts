import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { maj } from './outils.ts';
import { notionObjetsCm1 } from './objets-cm1-kit.ts';
import { choisir, ecrire, relier, retenir, type Mot } from './terre-6e-kit.ts';
import { document, ecrit, type Faux } from './vivant-kit.ts';

// ——— Familles de matériaux usuels, matériaux naturels ou fabriqués (CM1) ———

export type Famille = 'les métaux' | 'les verres' | 'les plastiques' | 'les papiers et cartons';
export const FAMILLES: readonly Famille[] = ['les métaux', 'les verres', 'les plastiques', 'les papiers et cartons'];

const REPERE: Readonly<Record<Famille, string>> = {
  'les métaux': 'Le fer, le cuivre et l’aluminium sont des métaux.',
  'les verres': 'Le verre vient d’un sable fondu avec un autre produit.',
  'les plastiques': 'Un plastique est une matière synthétique fabriquée par la chimie.',
  'les papiers et cartons': 'Papier et carton sont faits de fibres végétales.',
};

/** Matériaux directement disponibles dans la nature. */
const NATURELS = ['le bois', 'la pierre', 'la laine', 'le coton', 'le sable', 'l’argile'] as const;
/** Matériaux fabriqués ou transformés par l’être humain. */
const FABRIQUES = ['le plastique', 'le verre', 'le papier', 'le carton', 'la brique', 'le nylon'] as const;

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const bon = rng.pick(NATURELS);
    const faux = rng.shuffle(FABRIQUES).slice(0, 2);
    return choisir(rng, {
      q: 'Choisis le matériau directement disponible dans la nature.',
      bon,
      faux: faux.map((f): Faux => [f, `${maj(f)} est fabriqué ou transformé par l’être humain.`]),
      indice: 'Demande-toi lequel on trouve sans le fabriquer.',
      pourquoi: ['Repère chaque matériau proposé.', 'Cherche celui qui existe déjà dans la nature.'],
    });
  }
  const bon = rng.pick(FABRIQUES);
  const faux = rng.shuffle(NATURELS).slice(0, 2);
  return choisir(rng, {
    q: 'Choisis le matériau fabriqué par l’être humain.',
    bon,
    faux: faux.map((f): Faux => [f, `${maj(f)} se trouve directement dans la nature.`]),
    indice: 'Demande-toi lequel on obtient en transformant une matière.',
    pourquoi: ['Repère chaque matériau proposé.', 'Cherche celui qui sort d’une usine.'],
  });
};

/** Matériau → famille (pour les QCM : pas besoin de bijection). */
const PAIRES: readonly (readonly [string, Famille])[] = [
  ['le fer', 'les métaux'],
  ['le cuivre', 'les métaux'],
  ['l’aluminium', 'les métaux'],
  ['le verre', 'les verres'],
  ['le plastique', 'les plastiques'],
  ['le papier', 'les papiers et cartons'],
  ['le carton', 'les papiers et cartons'],
];

/** Famille → repère caractéristique (association : bijection exigée). */
const PAIRES_FAMILLE: readonly (readonly [string, string])[] = [
  ['les métaux', 'le fer, le cuivre, l’aluminium'],
  ['les verres', 'le sable fondu avec un autre produit'],
  ['les plastiques', 'la matière synthétique moulée'],
  ['les papiers et cartons', 'les feuilles de fibres végétales'],
];

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0)
    return relier(
      rng,
      PAIRES_FAMILLE,
      3,
      'Associe chaque famille de matériaux à son repère',
      'Commence par la famille que tu connais le mieux.',
    );
  const [materiau, famille] = rng.pick(PAIRES);
  return choisir(rng, {
    q: `À quelle famille de matériaux appartient ${materiau} ?`,
    bon: famille,
    faux: FAMILLES.filter((f) => f !== famille).map((f): Faux => [f, REPERE[f]]),
    indice: 'Pense à ce que ce matériau a en commun avec d’autres.',
    pourquoi: ['Repère de quelle matière il est fait.', `Retiens ce repère : ${REPERE[famille]}`],
  });
};

const ARTICLES = ['les', 'des', 'un', 'le', 'la', 'l’'];
const METAUX = ['métaux', 'métal', 'famille des métaux'];
const VERRES = ['verres', 'verre', 'famille des verres'];
const PLASTIQUES = ['plastiques', 'plastique', 'matière plastique', 'famille des plastiques'];
const PAPIERS = ['papiers et cartons', 'papier et carton', 'les papiers', 'papiers', 'cartons', 'carton', 'papier'];

interface MotComplet extends Omit<Mot, 'articles' | 'pourquoi'> {
  readonly famille: Famille;
  readonly piste: string;
}

const mot = (m: MotComplet): Mot => ({
  q: m.q,
  mots: m.mots,
  articles: ARTICLES,
  faux: m.faux,
  indice: m.indice,
  pourquoi: [m.piste, `Retiens ce repère : ${REPERE[m.famille]}`],
});

const niveau3 = (rng: Rng): QuestionDraft =>
  ecrire(
    rng.pick([
      mot({
        q: 'Une vitre est transparente et cassante, et vient d’un sable fondu. Écris le nom de sa famille.',
        mots: VERRES,
        famille: 'les verres',
        faux: [
          [
            'plastiques',
            'Un plastique est synthétique : il est fabriqué par la chimie, pas fondu à partir d’un sable.',
          ],
        ],
        indice: 'Pense à la matière des fenêtres.',
        piste: 'Repère d’où vient la matière.',
      }),
      mot({
        q: 'Un seau est en matière synthétique moulée. Écris le nom de sa famille.',
        mots: PLASTIQUES,
        famille: 'les plastiques',
        faux: [['verres', 'Le verre vient d’un sable fondu : ici la matière est synthétique.']],
        indice: 'Pense aux objets fabriqués en usine.',
        piste: 'Repère le mot « synthétique ».',
      }),
      mot({
        q: 'Un clou est attiré par un aimant et conduit bien le courant. Écris le nom de sa famille.',
        mots: METAUX,
        famille: 'les métaux',
        faux: [['plastiques', 'Un plastique n’est pas attiré par un aimant.']],
        indice: 'Pense à ce qui colle sur le réfrigérateur.',
        piste: 'Cherche ce qui attire le clou.',
      }),
      mot({
        q: 'Une boîte d’emballage est en feuilles épaisses et rigides de fibres. Écris le nom de sa famille.',
        mots: PAPIERS,
        famille: 'les papiers et cartons',
        faux: [['plastiques', 'Un plastique est une matière synthétique moulée, pas des feuilles de fibres.']],
        indice: 'Pense aux emballages des colis.',
        piste: 'Repère de quoi sont faites les feuilles.',
      }),
      mot({
        q: 'Une feuille de cahier est mince et faite de fibres végétales. Écris le nom de sa famille.',
        mots: PAPIERS,
        famille: 'les papiers et cartons',
        faux: [['verres', 'Le verre vient d’un sable fondu : ici ce sont des fibres végétales.']],
        indice: 'Pense à la matière des feuilles de ton cahier.',
        piste: 'Repère de quoi est faite la feuille.',
      }),
      mot({
        q: 'Une casserole conduit bien la chaleur et l’électricité. Écris le nom de sa famille.',
        mots: METAUX,
        famille: 'les métaux',
        faux: [['plastiques', 'Une casserole n’est pas en plastique.']],
        indice: 'Pense aux ustensiles de cuisine.',
        piste: 'Repère la matière de la casserole.',
      }),
    ]),
  );

const PIEGES: readonly Mot[] = [
  mot({
    q: 'Une bouteille transparente est faite d’une matière synthétique moulée. Écris sa famille.',
    mots: PLASTIQUES,
    famille: 'les plastiques',
    faux: [
      ['verres', 'Le verre aussi est transparent, mais il vient d’un sable fondu : ici la matière est synthétique.'],
    ],
    indice: 'La transparence ne suffit pas : regarde comment la matière est obtenue.',
    piste: 'Repère le mot qui décrit la matière.',
  }),
  mot({
    q: 'Une bouteille transparente, cassante, faite à partir d’un sable fondu. Écris sa famille.',
    mots: VERRES,
    famille: 'les verres',
    faux: [['plastiques', 'Un plastique est synthétique : la matière décrite ici vient d’un sable fondu.']],
    indice: 'La transparence ne suffit pas : regarde d’où vient la matière.',
    piste: 'Repère d’où vient la matière.',
  }),
  mot({
    q: 'Un métal rouge-brun conduit bien le courant. Écris son nom.',
    mots: ['cuivre'],
    famille: 'les métaux',
    faux: [
      ['fer', 'Le fer est d’un blanc grisâtre.'],
      ['aluminium', 'L’aluminium est blanc et très léger.'],
    ],
    indice: 'Sa couleur est le meilleur indice.',
    piste: 'Pense aux fils des câbles électriques.',
  }),
  mot({
    q: 'Un métal blanc très léger, de symbole Al. Écris son nom.',
    mots: ['aluminium'],
    famille: 'les métaux',
    faux: [
      ['cuivre', 'Le cuivre est rouge-brun.'],
      ['fer', 'Le fer est d’un blanc grisâtre, de symbole Fe.'],
    ],
    indice: 'Observe le symbole donné.',
    piste: 'Compare le symbole avec les premières lettres du nom.',
  }),
  mot({
    q: 'Un métal d’un blanc grisâtre, attiré par un aimant, de symbole Fe. Écris son nom.',
    mots: ['fer'],
    famille: 'les métaux',
    faux: [
      ['cuivre', 'Le cuivre est rouge-brun.'],
      ['verre', 'Le verre n’est pas un métal.'],
    ],
    indice: 'Pense au métal qu’un aimant attire.',
    piste: 'Compte les lettres de son nom.',
  }),
];

const niveau4 = (rng: Rng): QuestionDraft =>
  rng.int(0, 1) === 0
    ? relier(
        rng,
        PAIRES_FAMILLE,
        4,
        'Associe chaque famille de matériaux à son repère, sans te tromper',
        'Place d’abord les métaux avec soin.',
      )
    : ecrire(rng.pick(PIEGES));

/** Objets inventés d’une fiche de tri : un seul est en fer, donc attiré par l’aimant. */
export const FICHES: readonly (readonly { readonly nom: string; readonly aimant: boolean }[])[] = [
  [
    { nom: 'un clou en fer', aimant: true },
    { nom: 'une canette en aluminium', aimant: false },
    { nom: 'une règle en plastique', aimant: false },
    { nom: 'un bocal en verre', aimant: false },
  ],
  [
    { nom: 'une casserole en fer', aimant: true },
    { nom: 'une gourde en aluminium', aimant: false },
    { nom: 'une boîte en carton', aimant: false },
    { nom: 'une bille en verre', aimant: false },
  ],
  [
    { nom: 'un fil de fer', aimant: true },
    { nom: 'un bracelet en plastique', aimant: false },
    { nom: 'une cuillère en aluminium', aimant: false },
    { nom: 'une feuille de papier', aimant: false },
  ],
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const fiche = rng.shuffle(rng.pick(FICHES));
  const lettres = ['A', 'B', 'C', 'D'];
  const bon = lettres[fiche.findIndex((o) => o.aimant)] ?? 'A';
  return retenir(
    ecrit({
      prompt:
        'Le matériau cherché doit être un métal et être attiré par l’aimant. Écris la lettre de l’objet qui convient.',
      figure: document(
        'Fiche de tri (objets inventés)',
        fiche.map(
          (o, i) => `${lettres[i]} : ${o.nom} — ${o.aimant ? 'attiré par l’aimant' : 'non attiré par l’aimant'}.`,
        ),
      ),
      accepte: [bon, `objet ${bon}`, `l’objet ${bon}`],
      faux: fiche.flatMap((o, i): Faux[] => {
        if (o.aimant) return [];
        return [
          [
            lettres[i] ?? '',
            o.nom.includes('aluminium')
              ? 'L’aluminium est un métal, mais un aimant ne l’attire pas.'
              : 'Cet objet n’est ni un métal ni attiré par l’aimant.',
          ],
        ];
      }),
      hint: 'Vérifie les deux conditions, l’une après l’autre.',
      pourquoi: [
        'Élimine d’abord les objets non attirés par l’aimant.',
        'Garde ensuite celui qui est aussi un métal : seul le fer convient ici.',
      ],
    }),
  );
};

export const famillesMateriauxCm1 = notionObjetsCm1({
  id: 'tcm1-familles-materiaux',
  title: 'Les familles de matériaux',
  memo: [
    'Un **matériau** est la matière dont un objet est fait : le **bois**, le **verre** ou le **plastique**.',
    'On classe les matériaux en **familles de matériaux** : métaux, verres, plastiques, papiers et cartons.',
    'Certains sont des **matériaux naturels** ; d’autres sont des **matériaux fabriqués**.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'On classe les matériaux d’après leurs propriétés, notamment pour les trier.',
      source: 'cycle3-2020',
      citation: 'Utiliser les propriétés physiques des matériaux pour les classer, notamment à des fins de tri.',
    },
    {
      type: 'savais-tu',
      text: 'Le verre s’obtient en faisant fondre un sable avec un autre produit.',
      source: 'cnrtl-verre',
      citation: 'obtenue par la fusion d’un sable siliceux avec du carbonate de sodium ou de potassium',
    },
  ],
  faits: [
    'classer-materiaux',
    'naturel-fabrique',
    'materiau-def',
    'metal-conducteur',
    'fer-def',
    'cuivre-def',
    'aluminium-def',
    'verre-def',
    'bois-def',
    'plastique-def',
    'papier-def',
    'carton-def',
    'aimant-fer',
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
