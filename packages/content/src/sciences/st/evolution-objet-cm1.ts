import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { notionObjetsCm1 } from './objets-cm1-kit.ts';
import { maj } from './outils.ts';
import { choisir, ecrire, retenir } from './terre-6e-kit.ts';
import { document, ecrit, ranger, type Faux } from './vivant-kit.ts';

// ——— Évolution d’un objet au fil du temps (CM1) ———

/** Inventions rangées de la plus ancienne à la plus récente. */
export const SUITES: readonly (readonly string[])[] = [
  ['la plume d’oie', 'le stylo plume', 'le stylo bille', 'le clavier'],
  ['la bougie', 'la lampe à huile', 'la lampe électrique', 'l’ampoule LED'],
  ['la lettre postée', 'le téléphone fixe', 'le téléphone portable'],
  ['à pied', 'à cheval', 'à vélo', 'en voiture'],
];

/** Paires « objet ancien → son évolution récente ». */
const PAIRES: readonly (readonly [string, string])[] = [
  ['la plume d’oie', 'le stylo bille'],
  ['la bougie', 'la lampe électrique'],
  ['la lettre postée', 'le téléphone portable'],
  ['le cheval', 'la voiture'],
  ['la lampe à huile', 'l’ampoule LED'],
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const ancien = rng.pick(PAIRES);
  const autre = rng.pick(PAIRES.filter((p) => p !== ancien));
  return choisir(rng, {
    q: 'Laquelle de ces inventions est la plus ancienne ?',
    bon: ancien[0],
    faux: [
      [ancien[1], `« ${maj(ancien[1])} » est l’objet récent qui a remplacé « ${ancien[0]} ».`] as Faux,
      [autre[1], `« ${maj(autre[1])} » est un objet récent, utilisé aujourd’hui.`] as Faux,
    ],
    indice: 'Demande-toi lequel on utilisait il y a très longtemps.',
    pourquoi: ['Compare l’âge des inventions proposées.', 'Choisis celle qui date d’avant les autres.'],
  });
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const [ancien, recent] = rng.pick(PAIRES);
  const autres = rng.shuffle(PAIRES.filter((p) => p[0] !== ancien && p[1] !== recent)).slice(0, 2);
  return choisir(rng, {
    q: `Parmi ces objets, lequel a remplacé « ${ancien} » au fil du temps ?`,
    bon: recent,
    faux: [ancien, ...autres.map((p) => p[1])].map((f): Faux => [
      f,
      f === ancien
        ? 'Cet objet est justement celui qu’on a remplacé.'
        : `« ${maj(f)} » répond à un autre besoin ou date d’une autre époque.`,
    ]),
    indice: 'Pense au même besoin, aujourd’hui.',
    pourquoi: ['Repère le besoin de l’ancien objet.', 'Cherche son équivalent moderne.'],
  });
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const suite = rng.pick(SUITES);
  return retenir(
    ranger(rng, {
      prompt: `Range ces objets de la plus ancienne invention à la plus récente : ${[...suite]
        .sort((a, b) => a.localeCompare(b, 'fr'))
        .join(' ; ')}.`,
      enOrdre: [...suite],
      hint: 'Demande-toi lequel on utilisait il y a 200 ans.',
      pourquoi: ['Compare l’âge de chaque objet.', 'Range du plus ancien au plus récent.'],
    }),
  );
};

const REMPLACEMENTS: readonly {
  readonly q: string;
  readonly accepte: readonly string[];
  readonly faux: readonly Faux[];
}[] = [
  {
    q: 'Complète : la lampe électrique a remplacé la ___.',
    accepte: ['bougie', 'chandelle', 'lampe à huile', 'la bougie', 'la lampe à huile'],
    faux: [
      ['ampoule', 'L’ampoule fait partie de la lampe électrique : elle ne l’a pas remplacée.'],
      ['pile', 'La pile fournit le courant : elle n’éclairait pas seule.'],
    ],
  },
  {
    q: 'Complète : le stylo bille a remplacé la ___.',
    accepte: ['plume', 'plume d’oie', 'stylo plume', 'la plume', 'le stylo plume'],
    faux: [
      ['bille', 'La bille fait partie du stylo bille.'],
      ['crayon', 'Le crayon sert à la même époque, mais n’a pas été remplacé par le stylo bille.'],
    ],
  },
  {
    q: 'Complète : pour se déplacer, la voiture a surtout remplacé la ___ tirée par un cheval.',
    accepte: ['calèche', 'chariot', 'charrette', 'la calèche', 'le chariot'],
    faux: [
      ['voiture', 'La voiture est l’objet récent : elle n’a rien remplacé.'],
      ['vélo', 'Le vélo est encore utilisé aujourd’hui.'],
      ['cheval', 'Le cheval tire l’ancien véhicule : ce n’est pas l’objet remplacé.'],
    ],
  },
  {
    q: 'Complète : le téléphone portable a remplacé le téléphone ___.',
    accepte: ['fixe', 'au mur', 'avec un fil', 'le téléphone fixe', 'fixe, relié au mur'],
    faux: [
      ['portable', 'Le téléphone portable est l’objet récent.'],
      ['à fil', 'Le fil fait partie de l’ancien téléphone fixe.'],
    ],
  },
  {
    q: 'Complète : aujourd’hui, on écrit avec un clavier. Avant, on écrivait avec une ___.',
    accepte: ['plume', 'plume d’oie', 'la plume'],
    faux: [
      ['bille', 'La bille fait partie du stylo bille.'],
      ['clavier', 'Le clavier est l’objet récent.'],
    ],
  },
  {
    q: 'Complète : la lampe électrique éclaire mieux que la ___ d’autrefois.',
    accepte: ['bougie', 'lampe à huile', 'chandelle', 'la bougie'],
    faux: [
      ['ampoule LED', 'L’ampoule LED est encore plus récente : elle n’est pas d’autrefois.'],
      ['lampe électrique', 'La lampe électrique est l’objet récent.'],
    ],
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const r = rng.pick(REMPLACEMENTS);
  return ecrire({
    q: r.q,
    mots: r.accepte,
    articles: ['la', 'le', 'une', 'un', 'les'],
    faux: r.faux,
    indice: 'Demande-toi quel objet on utilisait avant, il y a longtemps.',
    pourquoi: ['Repère l’objet moderne dans la phrase.', 'Cherche ce qu’il a remplacé.'],
  });
};

/** Frises inventées : trois objets d’époques différentes, repérés par une lettre. */
export const FRISES: readonly { readonly titre: string; readonly lignes: readonly [string, string, string] }[] = [
  {
    titre: 'Frise de l’éclairage (exemple inventé)',
    lignes: [
      'A : il y a 200 ans, la bougie.',
      'B : il y a 100 ans, la lampe à huile.',
      'C : aujourd’hui, la lampe électrique.',
    ],
  },
  {
    titre: 'Frise du message (exemple inventé)',
    lignes: [
      'A : il y a 120 ans, la lettre postée.',
      'B : il y a 60 ans, le téléphone fixe.',
      'C : aujourd’hui, le téléphone portable.',
    ],
  },
  {
    titre: 'Frise du déplacement (exemple inventé)',
    lignes: ['A : il y a 200 ans, le cheval.', 'B : il y a 100 ans, le vélo.', 'C : aujourd’hui, la voiture.'],
  },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const frise = rng.pick(FRISES);
  const recents = rng.int(0, 1) === 0;
  const bon = recents ? 'C' : 'A';
  return retenir(
    ecrit({
      prompt: `Lis la frise. Écris la lettre de l’objet ${recents ? 'le plus récent' : 'le plus ancien'}.`,
      figure: document(frise.titre, [...frise.lignes]),
      accepte: [bon, `objet ${bon}`, `l’objet ${bon}`],
      faux: (['A', 'B', 'C'] as const)
        .filter((l) => l !== bon)
        .map((l): Faux => [
          l,
          recents
            ? `La lettre ${l} désigne un objet plus ancien que celui d’aujourd’hui.`
            : `La lettre ${l} désigne un objet plus récent que le plus ancien.`,
        ]),
      hint: 'Compare les dates écrites sur chaque ligne.',
      pourquoi: [
        'Lis les trois lignes de la frise.',
        `Choisis la lettre ${recents ? 'de la date la plus récente' : 'de la date la plus ancienne'}.`,
      ],
    }),
  );
};

export const evolutionObjetCm1 = notionObjetsCm1({
  id: 'tcm1-evolution-objet',
  title: 'L’évolution d’un objet',
  memo: [
    'Un objet **évolue** avec le temps : ses matériaux et sa forme changent.',
    'Par exemple, la bougie a laissé place à la lampe électrique.',
    'Les objets évoluent pour mieux répondre au même **besoin**.',
  ],
  sens: [
    {
      type: 'histoire',
      text: 'Le transport ferroviaire a évolué depuis son apparition jusqu’à aujourd’hui.',
      source: 'cycle3-2020',
      citation:
        'par exemple l’évolution du transport ferroviaire (matériel et usages) depuis son apparition jusqu’à aujourd’hui.',
    },
    {
      type: 'usage',
      text: 'Voir un objet évoluer, c’est comprendre comment on répond mieux à un besoin.',
      source: 'cycle3-2020',
      citation:
        'Comparer des réponses à des besoins dans différents contextes ; par exemple se déplacer en milieu urbain ou rural.',
    },
  ],
  faits: ['evolutions-contexte', 'evolutions-contextes', 'comparer-reponses', 'detournement', 'innovation'],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
