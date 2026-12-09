import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { compter, qcmGuide } from './classification-kit.ts';
import { ARBRE, CLASSER } from './donnees-classification.ts';
import { PROGRAMME } from './donnees.ts';
import { generer, surDocument, type Modele } from './nutrition-kit.ts';
import { associer, choisir, completer, ecrire } from './nutrition5-kit.ts';

// ——— L'espèce : ressemblance, reproduction, descendance fertile, nom scientifique ———

const NIVEAU1: readonly Modele[] = [
  choisir(
    'Que doivent pouvoir faire deux individus pour être reconnus de la même espèce ?',
    'Se reproduire entre eux et avoir des petits fertiles',
    [
      ['Vivre dans le même pays', 'Le pays ne définit pas l’espèce.'],
      ['Avoir exactement la même taille', 'Les individus d’une espèce diffèrent entre eux.'],
    ],
    'Pense à la génération suivante.',
    ['Pense à deux chiens et à leurs chiots.', 'Vérifie que les petits pourront avoir des petits plus tard.'],
  ),
  choisir(
    'Qu’est-ce qu’une descendance fertile ?',
    'Des petits qui pourront à leur tour avoir des petits',
    [
      ['Des petits très nombreux', 'Le nombre ne dit pas s’ils pourront se reproduire.'],
      ['Des petits qui mangent beaucoup', 'La nourriture n’a rien à voir avec ce mot.'],
    ],
    'Pense à la génération d’après.',
    ['Pense à un chiot devenu adulte.', 'Demande-toi ce que « fertile » lui permet de faire.'],
  ),
  choisir(
    'Dans la classification, quelle place occupe l’espèce ?',
    'La plus petite unité',
    [
      ['La plus grande boîte', 'La plus grande boîte contient toutes les autres.'],
      ['Une boîte qui contient les vertébrés', 'Les vertébrés réunissent de nombreuses espèces.'],
    ],
    'On y range des individus très proches.',
    [
      'Imagine des boîtes les unes dans les autres.',
      'Cherche la place de la boîte des individus qui se reproduisent ensemble.',
    ],
  ),
  choisir(
    'Deux chats de couleurs différentes ont des petits fertiles. Que peut-on dire ?',
    'Ils sont de la même espèce',
    [
      ['Ils sont d’espèces différentes à cause de leur couleur', 'Des individus d’une espèce peuvent différer.'],
      ['La couleur suffit à créer deux espèces', 'La couleur seule ne définit pas une espèce.'],
    ],
    'Regarde leurs petits.',
    ['Observe les petits : ils sont fertiles.', 'Retiens que la couleur peut changer dans une même espèce.'],
  ),
];

const NIVEAU2: readonly Modele[] = [
  choisir(
    'Un mulet naît d’un âne et d’une jument, la femelle du cheval. Il ne peut pas se reproduire. Que peut-on en déduire ?',
    'L’âne et le cheval sont d’espèces différentes',
    [
      ['L’âne et le cheval sont de la même espèce', 'Leur descendant ne peut pas se reproduire.'],
      ['Le mulet est une espèce à part entière qui se reproduit', 'Le mulet ne peut pas se reproduire.'],
      ['On ne peut rien dire sans comparer leurs couleurs', 'La couleur ne définit pas une espèce.'],
    ],
    'La descendance est-elle fertile ?',
    [
      'Regarde le petit : le mulet ne peut pas se reproduire.',
      'Compare avec la règle : une espèce donne des petits fertiles.',
    ],
  ),
  choisir(
    'Pourquoi la ressemblance ne suffit-elle pas pour dire que deux animaux sont de la même espèce ?',
    'Il faut aussi qu’ils aient ensemble une descendance fertile',
    [
      ['Parce que seuls les animaux d’un même pays forment une espèce', 'Le lieu de vie n’est pas la raison.'],
      [
        'Parce que les animaux d’une espèce sont toujours très différents',
        'Ils peuvent se ressembler, mais ce n’est pas suffisant seul.',
      ],
      ['Parce que la ressemblance n’existe pas', 'La ressemblance existe bien, elle ne suffit pas.'],
    ],
    'Pense à la reproduction.',
    ['Pense à l’âne et au cheval : ils se ressemblent.', 'Cherche ce qu’on doit vérifier chez leurs petits.'],
  ),
  choisir(
    'Dans le nom scientifique « Homo sapiens », que représente « Homo » ?',
    'Le nom de genre',
    [
      ['Le nom d’espèce', 'C’est le second mot qui désigne l’espèce.'],
      ['Le nom de la famille', 'Le nom scientifique d’une espèce ne commence pas par la famille.'],
      ['Un prénom', 'Ce n’est pas le prénom d’un individu.'],
    ],
    'Il s’écrit avec une majuscule.',
    ['Lis les deux mots dans l’ordre.', 'Retiens que le premier, avec majuscule, désigne le groupe le plus large.'],
  ),
  associer(
    'Associe chaque élément à sa description',
    [
      ['Espèce', 'plus petite unité de la classification'],
      ['Descendance fertile', 'petits capables de se reproduire'],
      ['Hybride stérile', 'petit d’un croisement qui n’a pas de descendants'],
    ],
    'Commence par le mot le plus familier.',
    ['Place d’abord la définition de l’espèce.', 'Distingue ensuite les petits qui auront des petits et les autres.'],
  ),
];

const NIVEAU3: readonly Modele[] = [
  completer(
    'Complète la description d’une espèce.',
    ['Une espèce réunit des individus qui se ressemblent, se reproduisent entre eux et ont une descendance ', '.'],
    [['fertile', 'féconde', 'feconde']],
    'Les petits doivent pouvoir faire des petits.',
    [
      'Relis les critères : ressemblance, reproduction, puis les petits.',
      'Cherche l’adjectif : les petits peuvent avoir des petits.',
    ],
  ),
  ecrire(
    'Écris le mot : plus petite unité de la classification, qui réunit des individus féconds entre eux.',
    ['espèce', 'une espèce', 'l’espèce', 'espece', 'une espece', 'l’espece'],
    [
      ['genre', 'Le genre peut regrouper plusieurs espèces.'],
      ['famille', 'La famille est une boîte plus grande.'],
    ],
    'Homo sapiens en est une.',
    ['Pense à la plus petite boîte de la classification.', 'Rappelle-toi son nom : Homo sapiens en est une.'],
  ),
  ecrire(
    'Dans « Erinaceus europaeus » (un hérisson), écris le mot qui désigne le genre.',
    ['Erinaceus', 'erinaceus'],
    [
      ['europaeus', 'C’est le second mot : il désigne l’espèce à l’intérieur du genre.'],
      ['hérisson', 'C’est le nom courant, pas le nom de genre.'],
    ],
    'Un nom scientifique va du plus large au plus précis.',
    ['Sépare les deux mots du nom.', 'Prends le premier : il porte la majuscule.'],
  ),
  completer(
    'Complète : l’écriture d’un nom scientifique.',
    ['Le premier mot est le ', ' et prend une majuscule ; le second désigne l’', ' et reste en minuscules.'],
    [['genre'], ['espèce', 'espece']],
    'Le nom va du plus large au plus précis.',
    ['Lis un exemple : Homo sapiens.', 'Nomme le groupe de « Homo », puis celui de « sapiens ».'],
  ),
  ecrire(
    'Notre espèce a un nom scientifique en deux mots. Écris le second, qui suit le genre.',
    ['sapiens', 'Sapiens'],
    [
      ['Homo', 'C’est le premier mot : il désigne le genre.'],
      ['humain', 'C’est le nom courant, pas un mot du nom scientifique.'],
    ],
    'Il s’écrit en minuscules.',
    ['Sépare les deux mots du nom scientifique.', 'Prends le second : il reste en minuscules.'],
  ),
  ecrire(
    'Écris le mot qui désigne les petits d’un être vivant, puis les petits de ses petits, et ainsi de suite.',
    [
      'descendance',
      'la descendance',
      'une descendance',
      'sa descendance',
      'descendants',
      'les descendants',
      'ses descendants',
      'lignée',
      'la lignée',
      'sa lignée',
      'progéniture',
      'la progéniture',
      'sa progéniture',
      'postérité',
      'la postérité',
      'sa postérité',
    ],
    [
      ['espèce', 'Une espèce réunit tous les individus qui se reproduisent ensemble.'],
      ['ancêtres', 'Les ancêtres sont avant, pas après.'],
    ],
    'Le mot vient du verbe « descendre ».',
    ['Pense aux générations qui viennent après.', 'Trouve le nom à partir du verbe « descendre ».'],
  ),
];

const NIVEAU4: readonly Modele[] = [
  associer(
    'Associe chaque situation à la conclusion',
    [
      ['Petits fertiles ensemble', 'une même espèce'],
      ['Petits stériles ensemble', 'deux espèces différentes'],
      ['Seulement une ressemblance', 'on ne peut pas conclure'],
      ['Premier mot d’un nom scientifique', 'le genre'],
      ['Second mot d’un nom scientifique', 'l’espèce dans le genre'],
    ],
    'Demande-toi toujours si les petits peuvent se reproduire.',
    ['Demande-toi d’abord si les petits peuvent se reproduire.', 'Puis repère la place de chaque mot dans le nom.'],
  ),
  choisir(
    'Deux populations d’une même espèce restent séparées pendant très longtemps. Que peut-il se produire ?',
    'Elles finissent par ne plus pouvoir se reproduire entre elles',
    [
      ['Elles deviennent forcément identiques', 'Sans échanges, les populations divergent.'],
      ['L’une devient l’ancêtre de l’autre', 'Elles descendent toutes deux d’une même population.'],
      ['Rien ne peut jamais changer', 'Les êtres vivants changent au fil des générations.'],
      ['Elles forment aussitôt la même famille', 'La séparation les rend au contraire de plus en plus différentes.'],
    ],
    '« Dès qu’on cesse d’échanger… »',
    ['Imagine deux groupes séparés par une montagne.', 'Pense que chacun change de son côté, sans échanges.'],
  ),
  ecrire(
    'Un mulet ne peut pas avoir de petits. Écris l’adjectif qui le qualifie.',
    ['stérile', 'sterile', 'infertile', 'infécond', 'infecond'],
    [
      ['fertile', 'Fertile signifie justement qu’on peut avoir des petits.'],
      ['hybride', 'Il est bien un hybride, mais on cherche l’adjectif qui dit qu’il ne se reproduit pas.'],
    ],
    'C’est le contraire de « fertile ».',
    ['Pense au contraire de « fertile ».', 'Retiens que la plupart des hybrides entre espèces sont dans ce cas.'],
  ),
  ecrire(
    'Écris le mot qui désigne un animal né de deux espèces différentes, comme le mulet.',
    ['hybride', 'un hybride'],
    [
      ['mutant', 'Le mot « mutant » ne dit pas que les parents sont de deux espèces différentes.'],
      ['ancêtre', 'Un ancêtre est un être du passé dont on descend.'],
    ],
    'Le mot désigne le résultat d’un croisement entre deux lignées différentes.',
    [
      'Remarque que le mulet a deux parents d’espèces différentes.',
      'Cherche le nom d’un petit né d’un tel croisement.',
    ],
  ),
];

const POPULATIONS = ['Rouge', 'Verte', 'Bleue', 'Dorée', 'Grise', 'Brune'] as const;

type Resultat = 'fertiles' | 'steriles' | 'aucun';

const PHRASES: Readonly<Record<Resultat, (n: number) => string>> = {
  fertiles: (n) => `${n} petits, tous capables d’avoir des petits à leur tour`,
  steriles: (n) => `${n} petits, aucun ne peut avoir de petits`,
  aucun: () => 'aucun petit, même après plusieurs essais',
};

const RESUMES: Readonly<Record<Resultat, string>> = {
  fertiles: 'petits fertiles',
  steriles: 'petits stériles',
  aucun: 'aucun petit',
};

/** Croisements imaginés entre une population témoin et d'autres : le document les détaille. */
const croisements = (rng: Rng, resultats: readonly Resultat[]) => {
  const [temoin = '', ...noms] = rng.shuffle(POPULATIONS);
  const liste = rng.shuffle(resultats).map((resultat, k) => ({ nom: noms[k] ?? '', resultat }));
  const nom = (r: Resultat) => liste.find((c) => c.resultat === r)?.nom ?? '';
  return {
    temoin,
    liste,
    fertile: nom('fertiles'),
    sterile: nom('steriles'),
    aucun: nom('aucun'),
    lignes: liste.map((c) => `Population ${temoin} × population ${c.nom} : ${PHRASES[c.resultat](rng.int(3, 9))}.`),
  };
};

const UN_DE_CHAQUE = ['fertiles', 'steriles', 'aucun'] as const;

const doc = (c: ReturnType<typeof croisements>, q: QuestionDraft): QuestionDraft =>
  surDocument('Croisements imaginés dans des conditions naturelles', c.lignes, {
    ...q,
    prompt: `Croisements avec la population ${c.temoin} (${c.liste.map((x) => `${x.nom} : ${RESUMES[x.resultat]}`).join(' ; ')}). ${q.prompt}`,
  });

const memeEspece: Modele = (rng) => {
  const c = croisements(rng, UN_DE_CHAQUE);
  return doc(
    c,
    qcmGuide(
      rng,
      {
        prompt: `Quelle population appartient à la même espèce que la population ${c.temoin} ?`,
        bonne: `La population ${c.fertile}`,
        fausses: [
          [`La population ${c.sterile}`, 'Les petits existent, mais ils ne peuvent pas se reproduire.'],
          [`La population ${c.aucun}`, 'Aucun petit n’est obtenu avec cette population.'],
        ],
        indice: 'Cherche des petits qui pourront à leur tour en avoir.',
        explication: ['Lis le résultat de chaque croisement.', 'Garde celui dont les petits peuvent avoir des petits.'],
      },
      60,
    ),
  );
};

const steriles: Modele = (rng) => {
  const c = croisements(rng, UN_DE_CHAQUE);
  return doc(
    c,
    qcmGuide(
      rng,
      {
        prompt: `Pourquoi les populations ${c.temoin} et ${c.sterile} ne sont-elles pas de la même espèce ?`,
        bonne: 'Leurs petits ne peuvent pas avoir de petits à leur tour',
        fausses: [
          ['Elles n’ont jamais eu de petits ensemble', 'Dans ce croisement, des petits sont nés.'],
          ['Leurs petits sont trop nombreux', 'Le nombre de petits ne compte pas.'],
          ['Leurs noms de couleur sont différents', 'Le nom d’une population ne définit pas une espèce.'],
        ],
        indice: 'Relis ce que deviennent les petits.',
        explication: [
          `Lis la ligne de la population ${c.sterile}.`,
          'Compare avec la règle : une même espèce donne des petits fertiles.',
        ],
      },
      60,
    ),
  );
};

const nombreMemeEspece: Modele = (rng) => {
  const fertiles = rng.int(1, 3);
  const c = croisements(rng, [...Array.from({ length: fertiles }, (): Resultat => 'fertiles'), 'steriles', 'aucun']);
  return doc(
    c,
    compter(
      `Combien de ces populations forment avec la population ${c.temoin} une même espèce ?`,
      fertiles,
      [
        [fertiles + 1, 'Tu as compté un croisement dont les petits ne peuvent pas se reproduire.'],
        [fertiles + 2, 'Toutes les populations ne donnent pas une descendance fertile.'],
      ],
      'Une descendance fertile est indispensable.',
      ['Lis le résultat de chaque croisement.', 'Garde seulement les croisements dont les petits sont fertiles.'],
    ),
  );
};

const nomEspece: Modele = (rng) => {
  const c = croisements(rng, UN_DE_CHAQUE);
  return doc(
    c,
    qcmGuide(
      rng,
      {
        prompt: `La population ${c.temoin} a un nom scientifique en deux mots. Quel nom reçoit la population ${c.fertile} ?`,
        bonne: 'Le même nom en deux mots',
        fausses: [
          [
            'Seulement le même nom de genre, avec un autre nom d’espèce',
            'Les deux populations sont de la même espèce : le second mot ne change pas.',
          ],
          ['Un nom en deux mots entièrement différent', 'Une même espèce porte un seul nom scientifique.'],
          ['Aucun nom, car sa couleur diffère', 'La couleur ne change pas le nom d’espèce.'],
        ],
        indice: 'Une espèce a un seul nom scientifique.',
        explication: [
          'Remarque que les deux populations forment une seule espèce.',
          'Pense qu’une espèce garde un seul nom : genre, puis espèce.',
        ],
      },
      60,
    ),
  );
};

const NIVEAU5: readonly Modele[] = [memeEspece, steriles, nombreMemeEspece, nomEspece];

export const espece: Skill = {
  id: 'v5-espece',
  title: 'La notion d’espèce',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Une **espèce** réunit des individus qui se reproduisent entre eux et ont des petits **fertiles**.',
      'Se ressembler ne suffit pas : un petit **hybride** stérile montre deux espèces différentes.',
      'Une espèce a un nom en deux mots, comme Homo sapiens : genre, puis espèce.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « la classification du vivant » ; Muséum national d’Histoire naturelle ; Dictionnaire de l’Académie française, article « espèce ».`,
    sources: [PROGRAMME, CLASSER, 'mnhn-espece', ARBRE, 'academie-espece', 'academie-mulet', 'academie-hybride'],
  },
  sens: [
    {
      type: 'usage',
      text: 'Les noms d’espèces sont souvent en latin, pour que les scientifiques parlent la même langue.',
      source: CLASSER,
      citation:
        'Généralement, les noms seront en latin pour que tous les scientifiques communiquent dans la même langue.',
    },
  ],
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
