import type { Rng } from '../../rng.ts';
import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { ARBRE, CLASSER } from './donnees-classification.ts';
import { HOMME_SINGE, TOUS_PARENTS } from './donnees-evolution.ts';
import { generer, lierG, qcmDoc, qcmG, saisieG, surDoc, trousG, type Modele } from './genetique-kit.ts';

// ——— Parentés et évolution (3e) ———

/** Trois cas du Muséum : le vrai parent le plus proche, et l'être vivant qui lui ressemble sans être le plus proche. */
const CAS = [
  {
    sujet: 'le crocodile',
    vrai: 'La mésange',
    faux: 'Le lézard',
    phrase: 'Le crocodile est plus apparenté à la mésange qu’au lézard',
    inverse: 'Le crocodile est plus apparenté au lézard qu’à la mésange',
  },
  {
    sujet: 'l’araignée',
    vrai: 'Le crabe',
    faux: 'L’escargot',
    phrase: 'L’araignée est plus apparentée au crabe qu’à l’escargot',
    inverse: 'L’araignée est plus apparentée à l’escargot qu’au crabe',
  },
  {
    sujet: 'la truite',
    vrai: 'L’humain',
    faux: 'Le requin',
    phrase: 'La truite est plus apparentée à l’humain qu’au requin',
    inverse: 'La truite est plus apparentée au requin qu’à l’humain',
  },
] as const;

/** Élision devant un nom d’espèce : « de Alpa » → « d’Alpa », « que Irko » → « qu’Irko ». */
const voyelle = (n: string) => /^[AEIOU]/.test(n);
const de = (n: string) => (voyelle(n) ? `d’${n}` : `de ${n}`);
const que = (n: string) => (voyelle(n) ? `qu’${n}` : `que ${n}`);

const bas = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

/** Qui est le plus proche parent ? Trois propositions (niveau 1) ou quatre (niveau 2). */
const procheParent =
  (quatre: boolean): Modele =>
  (rng) => {
    const c = rng.pick(CAS);
    const fausses: [string, string][] = [
      [c.faux, `${c.phrase} : la ressemblance de forme peut tromper.`],
      [
        'Aucun des deux : ils n’ont pas d’ancêtre commun',
        'Tous les êtres vivants ont un lien de parenté : ils proviennent d’un même ancêtre.',
      ],
    ];
    if (quatre) fausses.push(['Les deux de la même façon', `${c.phrase}.`]);
    return qcmG(
      `Choisis le parent le plus proche de ${c.sujet}.`,
      c.vrai,
      fausses,
      'Une ressemblance de forme ne suffit pas.',
      `Retiens que ${bas(c.phrase)}.`,
      'Cherche qui partage l’ancêtre commun, pas la même forme.',
    )(rng);
  };

const NOMS = ['Alpa', 'Borna', 'Cuvi', 'Dalo', 'Evra', 'Fiko', 'Gumi', 'Pelka', 'Irko', 'Jelma'] as const;
const TRAITS = [
  'pattes palmées',
  'longue queue',
  'crête rouge',
  'ailes courtes',
  'dents pointues',
  'peau rayée',
  'museau allongé',
  'écailles bleues',
] as const;

interface Arbre {
  readonly especes: readonly string[];
  readonly lignes: readonly string[];
}

/**
 * Espèces imaginaires emboîtées : le caractère k est partagé par les n − k premières espèces (la dernière n'a que le
 * premier). La paire la plus proche est donc (0, 1) et la plus éloignée de la première est la dernière.
 */
const arbre = (rng: Rng, n: number): Arbre => {
  const especes = rng.shuffle([...NOMS]).slice(0, n);
  const traits = rng.shuffle([...TRAITS]).slice(0, n - 1);
  const lignes = traits.map((t, k) => {
    const porteurs = rng.shuffle(especes.slice(0, n - k));
    const liste = porteurs.length === n ? 'toutes les espèces' : porteurs.join(', ');
    return `Caractère « ${t} » : ${liste}.`;
  });
  return { especes, lignes };
};

const TITRE_ARBRE = 'Caractères d’espèces imaginaires';

const arbre3: Modele = (rng) => {
  const a = arbre(rng, 3);
  const [s0 = '', s1 = '', s2 = ''] = a.especes;
  return surDoc(
    TITRE_ARBRE,
    a.lignes,
    saisieG(
      `Écris l’espèce la plus proche parente ${de(s0)}.`,
      [s1, s1.toLowerCase()],
      [[s2, `${s2} ne partage que le premier caractère : elle est moins proche ${de(s0)} ${que(s1)}.`]],
      'Cherche l’espèce qui partage le plus de caractères avec elle.',
      `Remarque ${que(s0)} et ${s1} partagent un caractère de plus : un ancêtre commun leur est propre.`,
      'Compte les caractères que chaque espèce partage avec elle.',
    ),
  )(rng);
};

const arbre4 =
  (question: 'proche' | 'eloignee'): Modele =>
  (rng) => {
    const a = arbre(rng, 4);
    const [s0 = '', s1 = '', s2 = '', s3 = ''] = a.especes;
    const proche = question === 'proche';
    return surDoc(
      TITRE_ARBRE,
      a.lignes,
      saisieG(
        proche ? `Écris l’espèce la plus proche parente ${de(s0)}.` : `Écris l’espèce la moins apparentée à ${s0}.`,
        proche ? [s1, s1.toLowerCase()] : [s3, s3.toLowerCase()],
        proche
          ? [
              [s2, `${s2} partage moins de caractères avec ${s0} ${que(s1)}.`],
              [s3, `${s3} ne partage que le premier caractère.`],
            ]
          : [
              [s1, `${s1} partage le plus de caractères avec ${s0} : c’est la plus proche.`],
              [s2, `${s2} partage plus de caractères avec ${s0} ${que(s3)}.`],
            ],
        'Compte les caractères communs avec elle.',
        'Remarque que plus deux espèces partagent de caractères, plus leur ancêtre commun est récent.',
        'Compte les caractères que chaque espèce partage avec elle.',
      ),
    )(rng);
  };

const arbre5 =
  (question: 'proche' | 'paire'): Modele =>
  (rng) => {
    const a = arbre(rng, 5);
    const [s0 = '', s1 = '', s2 = '', s3 = '', s4 = ''] = a.especes;
    if (question === 'proche')
      return qcmDoc(rng, TITRE_ARBRE, a.lignes, {
        prompt: `Choisis l’espèce la plus proche parente ${de(s0)}.`,
        bonne: s1,
        fausses: [s2, s3, s4].map((s) => [s, `${s} partage moins de caractères avec ${s0} ${que(s1)}.`] as const),
        indice: 'Compte les caractères communs avec elle.',
        pourquoi: 'Remarque que plus deux espèces partagent de caractères, plus leur ancêtre commun est récent.',
        regarde: 'Compte les caractères que chaque espèce partage avec elle.',
      });
    return qcmDoc(rng, TITRE_ARBRE, a.lignes, {
      prompt: 'Choisis les deux espèces dont l’ancêtre commun est le plus récent.',
      bonne: `${s0} et ${s1}`,
      fausses: [
        [`${s0} et ${s4}`, `${s4} ne partage que le premier caractère avec les autres.`],
        [`${s2} et ${s3}`, 'Cette paire partage moins de caractères que la paire la plus proche.'],
        [`${s3} et ${s4}`, `${s4} ne partage que le premier caractère.`],
      ],
      indice: 'Cherche la paire qui partage le plus de caractères.',
      pourquoi: 'Compare : la paire qui partage le plus de caractères a l’ancêtre commun le plus récent.',
      regarde: 'Compte les caractères que chaque paire partage.',
    });
  };

const NIVEAU1: readonly Modele[] = [
  qcmG(
    'Choisis ce qui explique les caractères communs aux humains et aux chimpanzés.',
    'Ils ont un ancêtre commun qui les a transmis',
    [
      ['Les humains descendent des chimpanzés', 'L’humain ne descend pas du singe : l’idée est fausse.'],
      ['Ils vivent au même endroit', 'Vivre au même endroit n’explique pas des caractères hérités.'],
    ],
    'Pense à un être vivant du passé.',
    'Souviens-toi que les caractères communs sont légués par un ancêtre commun.',
    'Pense aux mots « ancêtre commun ».',
  ),
  qcmG(
    'L’humain descend-il du chimpanzé ?',
    'Non : humains et chimpanzés ont un ancêtre commun',
    [
      ['Oui, directement du chimpanzé actuel', 'L’idée que l’humain descendrait du singe est totalement fausse.'],
      ['Oui, mais seulement du gorille', 'Aucun singe actuel n’est notre ancêtre : nous avons un ancêtre commun.'],
    ],
    'Pense aux mots « ancêtre commun ».',
    'Retiens que humains et chimpanzés sont des cousins, nés d’un ancêtre commun.',
    'Pense à ce que partagent des cousins.',
  ),
  qcmG(
    'Choisis ce que montre un arbre de parenté.',
    'Les liens de parenté entre des groupes d’êtres vivants',
    [
      ['Le poids de chaque être vivant', 'Un arbre de parenté ne montre pas les poids.'],
      ['L’âge de chaque individu', 'Un arbre de parenté ne montre pas l’âge des individus.'],
    ],
    'Pense au mot « parenté ».',
    'Souviens-toi qu’il montre qui est proche parent de qui.',
    'Pense au mot « parenté ».',
  ),
  qcmG(
    'Complète la phrase : tous les êtres vivants ont un lien de parenté, car ils proviennent…',
    'd’un même ancêtre',
    [
      ['d’un même milieu', 'Des êtres vivants de milieux très différents sont aussi parents.'],
      ['d’une même espèce actuelle', 'Ils ne descendent pas d’une espèce qui vit aujourd’hui.'],
    ],
    'Pense à la première cellule apparue sur Terre.',
    'Rappelle-toi que tous les êtres vivants proviennent d’un même ancêtre.',
    'Pense à l’origine de la vie.',
  ),
  qcmG(
    'Complète la phrase : un caractère partagé par plusieurs espèces a été légué par…',
    'un ancêtre commun',
    [
      ['le milieu où elles vivent aujourd’hui', 'Un caractère hérité vient d’un ancêtre, pas du milieu actuel.'],
      ['un ancêtre propre à chaque espèce', 'Un caractère partagé a été légué à plusieurs espèces à la fois.'],
    ],
    'Pense à un parent lointain de toutes ces espèces.',
    'Souviens-toi que le caractère vient d’un ancêtre commun à ces espèces.',
    'Pense au mot « commun ».',
  ),
  procheParent(false),
];

const NIVEAU2: readonly Modele[] = [
  procheParent(true),
  procheParent(true),
  qcmG(
    'Quelle phrase est exacte ?',
    'Humains et chimpanzés ont un ancêtre commun : ce sont des cousins',
    [
      ['Les humains descendent des chimpanzés', 'Ils ne sont pas nos pères ou nos frères, mais des cousins.'],
      ['Les chimpanzés descendent des humains', 'Ils ne descendent pas de nous : nous avons un ancêtre commun.'],
      ['Humains et chimpanzés n’ont aucun lien de parenté', 'Tous les êtres vivants ont un lien de parenté.'],
    ],
    'Demande-toi si un singe qui vit aujourd’hui peut être notre ancêtre.',
    'Retiens que humains et chimpanzés sont cousins, issus d’un ancêtre commun.',
    'Pense à ce que sont des cousins.',
  ),
  qcmG(
    'Choisis ce qu’est l’ancêtre commun de deux espèces.',
    'Un être vivant du passé dont les deux espèces descendent',
    [
      ['L’une des deux espèces actuelles', 'Aucune espèce actuelle n’est l’ancêtre de l’autre : ce sont des cousines.'],
      ['Un être vivant qui vit encore aujourd’hui', 'L’ancêtre commun appartient au passé.'],
      ['Le plus ancien fossile du monde', 'L’ancêtre commun n’est pas forcément le plus ancien fossile.'],
    ],
    'Pense à un parent lointain des deux espèces.',
    'Souviens-toi que les deux espèces descendent d’un même être vivant du passé.',
    'Pense au mot « commun ».',
  ),
  qcmG(
    'Choisis le schéma qui représente le mieux la parenté entre les espèces.',
    'Un arbre qui se ramifie à partir d’ancêtres communs',
    [
      [
        'Une échelle avec l’humain au sommet',
        'Les espèces actuelles sont au bout de branches : aucune n’est l’ancêtre des autres.',
      ],
      [
        'Un tableau rangé par taille',
        'Les ressemblances globales sont parfois trompeuses : la taille ne mesure pas la parenté.',
      ],
      ['Une liste alphabétique', 'L’ordre alphabétique ne montre aucun lien de parenté.'],
    ],
    'Pense à un schéma qui montre des branches.',
    'Rappelle-toi que l’arbre du vivant montre les relations de parenté.',
    'Pense au mot « arbre ».',
  ),
  lierG(
    'Associe chaque mot à ce qu’il désigne',
    [
      ['Ancêtre commun', 'être du passé dont plusieurs espèces descendent'],
      ['Arbre de parenté', 'schéma qui montre qui est proche parent de qui'],
      ['Caractère partagé', 'caractère légué par un ancêtre commun'],
    ],
    'Commence par le mot le plus familier.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par le mot que tu connais le mieux.',
  ),
];

const NIVEAU3: readonly Modele[] = [
  saisieG(
    'Écris le mot : être vivant du passé dont plusieurs espèces descendent.',
    [
      'ancêtre commun',
      'ancêtre',
      'ancetre commun',
      'ancetre',
      'l’ancêtre commun',
      'un ancêtre commun',
      'ancêtres communs',
    ],
    [
      ['cousin', 'Un cousin est une espèce actuelle, pas un être vivant du passé.'],
      ['fossile', 'Un fossile est une trace d’un être vivant ; ce n’est pas le nom de l’ancêtre.'],
    ],
    'Pense à un parent lointain de toutes ces espèces.',
    'Retiens qu’il s’agit de l’ancêtre commun.',
    'Pense aux mots « ancêtre » et « commun ».',
  ),
  trousG(
    'Complète la phrase sur les humains et les chimpanzés.',
    ['Humains et chimpanzés ont un ', ' commun : ce sont des ', '.'],
    [
      ['ancêtre', 'ancetre'],
      ['cousins', 'cousin'],
    ],
    'Le premier mot désigne un être vivant du passé ; le second, un lien de famille.',
    'Retiens qu’ils descendent d’un même ancêtre et qu’ils sont cousins.',
    'Lis la phrase en entier avant de répondre.',
  ),
  saisieG(
    'Écris le nom du schéma en branches qui montre les liens de parenté.',
    [
      'arbre de parenté',
      'arbre du vivant',
      'arbre',
      'un arbre de parenté',
      'l’arbre du vivant',
      'arbre phylogénétique',
    ],
    [
      ['tableau', 'Un tableau ne montre pas les branches qui partent d’ancêtres communs.'],
      ['échelle', 'Les espèces ne se rangent pas sur une échelle : elles sont au bout de branches.'],
    ],
    'Il a des branches.',
    'Retiens que ce schéma s’appelle un arbre de parenté.',
    'Pense au mot « arbre ».',
  ),
  trousG(
    'Complète la phrase sur l’origine des êtres vivants.',
    ['Tous les êtres vivants proviennent d’un même ', ', la première ', ' apparue sur Terre.'],
    [['ancêtre', 'ancetre'], ['cellule']],
    'Pense à ce que partagent tous les êtres vivants.',
    'Rappelle-toi que tous les êtres vivants proviennent de la première cellule.',
    'Lis la phrase en entier avant de répondre.',
  ),
  arbre3,
  arbre3,
];

const NIVEAU4: readonly Modele[] = [
  arbre4('proche'),
  arbre4('eloignee'),
  saisieG(
    'Un élève affirme : « L’humain descend du chimpanzé. » Complète la correction : humains et chimpanzés sont des…',
    ['cousins', 'des cousins', 'cousin', 'les cousins'],
    [
      ['frères', 'Ils ne sont pas nos pères ou nos frères, mais des cousins.'],
      ['pères', 'Ils ne sont pas nos pères ou nos frères, mais des cousins.'],
    ],
    'Pense à des parents qui ont un grand-parent commun.',
    'Retiens que humains et chimpanzés sont des cousins.',
    'Pense à ce que partagent des cousins.',
  ),
  saisieG(
    'Complète la phrase : les ressemblances globales sont parfois…',
    ['trompeuses', 'trompeuse'],
    [
      ['sûres', 'Le crocodile ressemble au lézard, mais il est plus apparenté à la mésange.'],
      ['utiles', 'Une ressemblance globale ne suffit pas pour établir une parenté.'],
    ],
    'Pense au crocodile et au lézard.',
    'Retiens qu’une ressemblance de forme peut tromper.',
    'Pense à un exemple vu dans le cours.',
  ),
  lierG(
    'Associe chaque idée à ce qu’elle dit',
    [
      ['Ancêtre commun', 'être du passé dont des espèces descendent'],
      ['Arbre de parenté', 'schéma en branches des liens de parenté'],
      ['Caractère partagé', 'légué par un ancêtre commun'],
      ['Cousins', 'issus d’un même ancêtre, sans descendre l’un de l’autre'],
      ['Ressemblance globale', 'peut tromper sur la parenté'],
    ],
    'Commence par les idées dont tu es sûr.',
    'Souviens-toi du sens de chaque idée.',
    'Commence par les idées dont tu es sûr.',
  ),
];

const humainChimpanze: Modele = (rng) =>
  qcmDoc(
    rng,
    'Extrait d’une fiche sur les chimpanzés (texte écrit pour l’exercice)',
    [
      'Humains et chimpanzés partagent 98 % de leurs gènes codants.',
      'Ils ont un ancêtre commun, un singe hominoïde vieux de 5 à 10 millions d’années.',
    ],
    {
      prompt: 'Choisis la conclusion que permet ce document.',
      bonne: 'Humains et chimpanzés sont des cousins : ils descendent d’un ancêtre commun',
      fausses: [
        [
          'Les humains descendent des chimpanzés actuels',
          'Le document parle d’un ancêtre commun, pas d’une descendance directe.',
        ],
        [
          'Humains et chimpanzés forment une seule espèce',
          'Ce sont deux espèces différentes, issues d’un même ancêtre.',
        ],
        ['Ils n’ont aucun lien de parenté', 'Le document cite un ancêtre commun : ils sont parents.'],
      ],
      indice: 'Cherche la ligne qui parle de l’ancêtre.',
      pourquoi: 'Remarque que la deuxième ligne cite un ancêtre commun : ce lien fait d’eux des cousins.',
      regarde: 'Lis les deux lignes du document.',
    },
  );

const ressemblanceTrompeuse: Modele = (rng) => {
  const c = rng.pick(CAS);
  return qcmDoc(rng, 'Extrait d’un arbre de parenté (texte)', [`${c.phrase}.`], {
    prompt: 'Choisis la phrase exacte d’après ce document.',
    bonne: c.phrase,
    fausses: [
      [c.inverse, 'Le document dit l’inverse : une ressemblance de forme peut tromper sur la parenté.'],
      [`${c.faux} n’a aucun lien de parenté avec ${c.sujet}`, 'Tous les êtres vivants ont un lien de parenté.'],
    ],
    indice: 'Cherche, dans le document, qui est le plus proche parent.',
    pourquoi: 'Remarque que la parenté se lit sur l’arbre, pas sur la forme du corps.',
    regarde: 'Lis la phrase du document.',
  });
};

const NIVEAU5: readonly Modele[] = [arbre5('proche'), arbre5('paire'), humainChimpanze, ressemblanceTrompeuse];

export const parentesEvolution: Skill = {
  id: 'v3-parentes',
  title: 'Parentés et évolution',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'Tous les êtres vivants ont un lien de parenté : ils viennent d’un même ancêtre.',
      source: TOUS_PARENTS,
      citation:
        'Tous les êtres vivants qui existent, ou ont existé, ont un lien de parenté puisqu’ils proviennent d’un même ancêtre',
    },
    {
      type: 'savais-tu',
      text: 'La truite est plus proche parente de l’humain que du requin.',
      source: ARBRE,
      citation: 'La truite est plus apparentée à vous qu’à un requin',
    },
  ],
  lesson: {
    memo: [
      'Un caractère partagé par des espèces a été légué par un **ancêtre commun** : un ancêtre que ces espèces seules ont en commun.',
      'Un **arbre de parenté** montre ces liens ; les ressemblances globales trompent : le crocodile est plus apparenté à la mésange qu’au lézard.',
      'L’humain ne descend pas du singe : humains et chimpanzés sont des cousins, issus d’un même ancêtre.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Relier l’étude des relations de parenté entre les êtres vivants, et l’évolution. » ; Muséum national d’Histoire naturelle.`,
    sources: [PROGRAMME, ARBRE, CLASSER, TOUS_PARENTS, HOMME_SINGE],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
