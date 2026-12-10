import type { Skill } from '../../types.ts';
import { avecFiches, communs, compter, fiches, Maj, qcmGuide } from './classification-kit.ts';
import { CLASSER } from './donnees-classification.ts';
import { PROGRAMME } from './donnees.ts';
import { generer, type Modele } from './nutrition-kit.ts';
import { associer, choisir, completer, ecrire, ranger } from './nutrition5-kit.ts';

// ——— Groupes emboîtés : des boîtes les unes dans les autres, de la plus large à l'espèce ———

const NIVEAU1: readonly Modele[] = [
  choisir(
    'Comment la classification actuelle organise-t-elle les êtres vivants ?',
    'En groupes emboîtés les uns dans les autres',
    [
      ['En une échelle avec les meilleurs en haut', 'L’idée d’une échelle des êtres est aujourd’hui reconnue fausse.'],
      ['En liste par ordre alphabétique', 'L’ordre des noms ne dit rien des caractères partagés.'],
    ],
    'Imagine des boîtes.',
    ['Imagine des boîtes de tailles différentes.', 'Range les petites à l’intérieur des grandes.'],
  ),
  choisir(
    'Les mammifères ont des vertèbres. Dans quelle boîte la boîte des mammifères se range-t-elle ?',
    'La boîte des vertébrés',
    [
      ['La boîte des oiseaux', 'Les mammifères n’ont pas de plumes.'],
      ['La boîte des insectes', 'Les insectes n’ont pas de vertèbres.'],
    ],
    'Le caractère « vertèbres » définit la boîte plus grande.',
    ['Cherche le caractère cité : les vertèbres.', 'Trouve la boîte dont le nom vient de ce caractère.'],
  ),
  choisir(
    'Quelle est la plus petite boîte de la classification ?',
    'L’espèce',
    [
      ['Les vertébrés', 'Cette boîte contient de nombreuses boîtes plus petites.'],
      ['Les mammifères', 'Les mammifères contiennent plusieurs groupes, puis des espèces.'],
    ],
    'Elle réunit des individus capables de se reproduire entre eux.',
    [
      'Pars d’une grande boîte et ouvre les boîtes à l’intérieur.',
      'Garde celle qui réunit des individus capables de se reproduire.',
    ],
  ),
  choisir(
    'Dans des groupes emboîtés, que peut contenir une grande boîte ?',
    'Des boîtes plus petites',
    [
      ['Seulement un être vivant', 'Une grande boîte réunit beaucoup d’êtres vivants.'],
      ['Des êtres vivants sans aucun caractère commun', 'Les membres d’un groupe partagent au moins un caractère.'],
    ],
    'Pense à des tiroirs dans une armoire.',
    ['Pense à une armoire avec des tiroirs.', 'Regarde ce qu’on peut glisser dans un grand tiroir.'],
  ),
];

const CHAINES: readonly { readonly boites: readonly [string, string, string, string]; readonly exemple: string }[] = [
  { boites: ['vertébrés', 'mammifères', 'primates', 'hominidés'], exemple: 'le gorille' },
  { boites: ['vertébrés', 'mammifères', 'carnivores', 'canidés'], exemple: 'le loup' },
  { boites: ['vertébrés', 'mammifères', 'primates', 'hominidés'], exemple: 'le chimpanzé' },
];

const NIVEAU2: readonly Modele[] = [
  choisir(
    'Le hérisson est un mammifère. Que peut-on affirmer à coup sûr ?',
    'C’est aussi un vertébré',
    [
      ['C’est aussi un oiseau', 'La boîte des oiseaux est une autre boîte : le hérisson n’a pas de plumes.'],
      ['C’est aussi un insecte', 'Un insecte n’a pas de vertèbres.'],
      ['Tous les vertébrés sont des hérissons', 'La grande boîte contient bien d’autres animaux.'],
    ],
    'Dans quelle boîte la boîte des mammifères se trouve-t-elle ?',
    ['Place le hérisson dans la boîte des mammifères.', 'Remarque que cette boîte est dans celle des vertébrés.'],
  ),
  choisir(
    'Un animal est un vertébré. Est-ce forcément un mammifère ?',
    'Non : la boîte des vertébrés contient aussi d’autres groupes',
    [
      ['Oui : les deux mots désignent la même boîte', 'Les mammifères forment une boîte plus petite.'],
      ['Oui, s’il est assez grand', 'La taille ne définit aucune de ces boîtes.'],
      ['Non : un vertébré n’a pas de vertèbres', 'Un vertébré a justement des vertèbres.'],
    ],
    'La grande boîte contient-elle une seule petite boîte ?',
    ['Pense à un pigeon : il a des vertèbres.', 'Vérifie s’il a aussi des mamelles.'],
  ),
  choisir(
    'Les araignées appartiennent aux arachnides. Dans quel grand groupe les arachnides se rangent-ils ?',
    'Les arthropodes',
    [
      ['Les vertébrés', 'Les araignées n’ont pas de vertèbres.'],
      ['Les insectes', 'Les insectes sont une autre boîte, à six pattes.'],
      ['Les mammifères', 'Les araignées n’ont pas de mamelles.'],
    ],
    'Leur squelette est à l’extérieur et articulé.',
    [
      'Observe le squelette d’une araignée : il est dehors.',
      'Cherche le grand groupe des squelettes externes articulés.',
    ],
  ),
  associer(
    'Associe chaque animal à la plus petite boîte proposée où il entre',
    [
      ['Le loup', 'les canidés'],
      ['Le chimpanzé', 'les primates'],
      ['L’araignée', 'les arachnides'],
    ],
    'Choisis la boîte la plus précise pour chacun.',
    ['Cherche pour chaque animal la boîte la plus précise.', 'Commence par celui que tu connais le mieux.'],
  ),
];

const NIVEAU3: readonly Modele[] = [
  (rng) => {
    const c = rng.pick(CHAINES);
    return ranger(
      `Range les boîtes qui contiennent ${c.exemple}, de la plus grande à la plus petite.`,
      c.boites,
      'La plus grande boîte contient toutes les autres.',
      ['Cherche d’abord la boîte qui contient toutes les autres.', 'Descends ensuite vers la boîte la plus précise.'],
    )(rng);
  },
  ranger(
    'Range ces boîtes de la plus grande à la plus petite.',
    ['arthropodes', 'arachnides', 'araignées'],
    'Une des trois boîtes contient les deux autres.',
    ['Cherche la boîte qui contient les deux autres.', 'Place les araignées à l’intérieur des arachnides.'],
  ),
  completer(
    'Range pour le hérisson ces deux groupes : mammifères et vertébrés.',
    ['On ouvre d’abord le grand tiroir des ', ', puis, à l’intérieur, le tiroir plus petit des ', '.'],
    [
      ['vertébrés', 'vertebres', 'Vertébrés'],
      ['mammifères', 'mammiferes', 'Mammifères'],
    ],
    'Le hérisson a des vertèbres et des mamelles.',
    ['Pense que le hérisson a des vertèbres et des mamelles.', 'Place la boîte la plus large en premier.'],
  ),
  ecrire(
    'Écris le nom de la plus petite boîte de la classification.',
    ['espèce', 'l’espèce', 'une espèce', 'espece', 'l’espece', 'une espece'],
    [
      ['famille', 'Une famille réunit plusieurs genres, donc plusieurs espèces.'],
      ['groupe', 'Toutes les boîtes sont des groupes : cherche le nom de la plus petite.'],
    ],
    'Ses membres peuvent se reproduire entre eux.',
    ['Pense à la boîte qui ne contient plus d’autre groupe ici.', 'Retrouve son nom : Homo sapiens en est une.'],
  ),
];

const NIVEAU4: readonly Modele[] = [
  ranger(
    'Range les boîtes qui contiennent le loup commun, de la plus grande à la plus petite.',
    ['Vertébrés', 'Mammifères', 'Carnivores', 'Canidés', 'Loup commun (espèce)'],
    'La famille des Canidés est plus petite que l’ordre des Carnivores.',
    [
      'Pars du caractère le plus répandu : les vertèbres.',
      'Retiens que la famille des Canidés est dans l’ordre des Carnivores.',
    ],
  ),
  associer(
    'Associe chaque boîte à celle qui la contient directement dans cette liste',
    [
      ['Mammifères', 'Vertébrés'],
      ['Primates', 'Mammifères'],
      ['Hominidés', 'Primates'],
      ['Arachnides', 'Arthropodes'],
      ['Araignées', 'Arachnides'],
    ],
    'Pour chacune, cherche la boîte juste plus grande.',
    ['Prends chaque boîte et cherche celle juste plus grande.', 'Vérifie que chaque réponse sert une seule fois.'],
  ),
  choisir(
    'Deux espèces sont rangées ensemble dans une toute petite boîte. Deux autres ne se rejoignent que dans une très grande boîte. Lesquelles sont les plus proches parentes ?',
    'Les deux espèces de la toute petite boîte',
    [
      ['Les deux espèces de la très grande boîte', 'Plus la boîte commune est grande, plus la parenté est éloignée.'],
      ['Les deux paires sont aussi proches', 'La taille de la boîte commune renseigne sur la parenté.'],
      ['On ne peut rien dire de la parenté avec des boîtes', 'Les boîtes sont organisées selon la parenté.'],
      ['Celles qui vivent au même endroit', 'Le milieu de vie ne donne pas le degré de parenté.'],
    ],
    'Relie la taille de la boîte à la proximité.',
    [
      'Imagine deux tiroirs : un très petit et un très grand.',
      'Pense que les proches parents partagent aussi les petits tiroirs.',
    ],
  ),
  ecrire(
    'Les humains appartiennent à la famille qui réunit aussi orangs-outans, gorilles, bonobos et chimpanzés. Écris son nom (au pluriel).',
    ['hominidés', 'les hominidés', 'hominides', 'les hominides', 'hominidé'],
    [
      ['primates', 'Les primates forment une boîte plus grande, qui contient les babouins aussi.'],
      ['mammifères', 'Cette boîte est bien plus grande.'],
      ['vertébrés', 'Cette boîte est la plus grande de toutes celles-là.'],
    ],
    'On appelle souvent ses membres les « grands singes ».',
    [
      'Relis la liste : humains, gorilles, chimpanzés.',
      'Cherche la famille des « grands singes », plus petite que les primates.',
    ],
  ),
];

/** Animaux imaginaires répartis dans les boîtes des vertébrés et des arthropodes. */
const PROFILS = ['primate', 'mammifere', 'oiseau', 'insecte', 'arachnide'] as const;

const dansLaBoite: Modele = (rng) => {
  const liste = fiches(rng, PROFILS);
  const boite = rng.pick([
    { nom: 'vertébrés', profils: ['primate', 'mammifere', 'oiseau'] },
    { nom: 'mammifères', profils: ['primate', 'mammifere'] },
    { nom: 'arthropodes', profils: ['insecte', 'arachnide'] },
  ] as const);
  const n = boite.profils.length;
  return avecFiches(
    rng,
    liste,
    compter(
      `Combien d’animaux entrent dans la boîte des ${boite.nom} ?`,
      n,
      [
        [5, 'Tous les animaux ne sont pas dans cette boîte : cherche le caractère qui la définit.'],
        [n - 1, 'Il en manque un : les boîtes plus petites comptent aussi dans la grande.'],
      ],
      'Quel caractère définit la boîte ? Cherche-le dans les fiches, y compris dans les boîtes plus petites.',
      [
        `Cherche le caractère qui définit la boîte des ${boite.nom}.`,
        'Repère-le dans chaque fiche, même à côté d’autres caractères.',
      ],
    ),
  );
};

const plusPetiteBoite: Modele = (rng) => {
  const liste = fiches(rng, PROFILS);
  const [p, m, o, i, araignee] = liste;
  const cas = rng.pick([
    { a: p, b: m, bonne: 'Les mammifères' },
    { a: p, b: o, bonne: 'Les vertébrés' },
    { a: m, b: o, bonne: 'Les vertébrés' },
    { a: i, b: araignee, bonne: 'Les arthropodes' },
  ]);
  const tous: readonly (readonly [string, string])[] = [
    [
      'Les vertébrés',
      cas.bonne === 'Les arthropodes'
        ? `${Maj(cas.a.nom)} n’a pas de vertèbres.`
        : 'Il existe une boîte plus petite qui contient les deux.',
    ],
    ['Les mammifères', `Les deux animaux n’ont pas tous des mamelles : vérifie ${cas.b.nom}.`],
    ['Les primates', 'Les deux animaux n’ont pas tous un pouce opposable.'],
    ['Les arthropodes', `${Maj(cas.a.nom)} n’a pas de squelette externe.`],
  ];
  const q = qcmGuide(
    rng,
    {
      prompt: `Quelle est la plus petite boîte qui contient à la fois ${cas.a.nom} et ${cas.b.nom} ?`,
      bonne: cas.bonne,
      fausses: tous.filter(([label]) => label !== cas.bonne),
      indice: 'Liste les caractères communs aux deux fiches, puis prends le plus précis.',
      explication: [
        `Compare les deux fiches et note : ${communs(cas.a.profil, cas.b.profil).join(' et ')}.`,
        'Choisis la boîte du caractère commun le plus précis.',
      ],
    },
    60,
  );
  return avecFiches(rng, liste, q);
};

const NIVEAU5: readonly Modele[] = [dansLaBoite, plusPetiteBoite];

export const groupesEmboites: Skill = {
  id: 'v5-groupes-emboites',
  title: 'Les groupes emboîtés',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'La classification forme des **groupes emboîtés**, comme des boîtes les unes dans les autres.',
      'Le chimpanzé est dans les primates, les mammifères et les **vertébrés**.',
      'La plus petite boîte est l’**espèce**.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Les grands groupes d’êtres vivants » ; programme du cycle 3 : « classification en groupes emboités » ; Muséum national d’Histoire naturelle.`,
    sources: [PROGRAMME, 'cycle3-2020', CLASSER, 'mnhn-humain', 'mnhn-arthropode', 'mnhn-araignee', 'cnrtl-primate'],
  },
  sens: [
    {
      type: 'metier',
      text: 'La systématique est la science qui organise les espèces.',
      source: CLASSER,
      citation: 'La systématique est la science qui met en place un système d’organisation des espèces',
    },
  ],
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
