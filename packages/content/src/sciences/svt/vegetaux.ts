import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { generer, surDocument, type Modele } from './nutrition-kit.ts';
import { associer, choisir, completer, ecart, ecrire, ranger } from './nutrition5-kit.ts';

// ——— Besoins des végétaux chlorophylliens : matières prélevées, photosynthèse, sèves, stockage ———

const NIVEAU1: readonly Modele[] = [
  choisir(
    'Où une plante enracinée dans le sol prélève-t-elle surtout l’eau ?',
    'Par ses racines',
    [
      ['Par ses fleurs', 'Les fleurs ne sont pas dans le sol : elles ne peuvent pas y prélever l’eau.'],
      ['Par ses fruits', 'Les fruits ne sont pas l’organe qui prélève l’eau du sol.'],
    ],
    'Pense à la partie de la plante qui est dans le sol.',
    [
      'Repère les parties de la plante : laquelle est enfoncée dans le sol ?',
      'Pense à son travail : elle fixe la plante et prélève l’eau.',
    ],
  ),
  choisir(
    'Quelle source d’énergie une plante verte utilise-t-elle pour fabriquer sa matière ?',
    'La lumière',
    [
      ['L’eau du sol', 'L’eau est une matière prélevée par la plante, pas sa source d’énergie.'],
      ['Les sels minéraux', 'Les sels minéraux sont des matières prélevées, pas une source d’énergie.'],
    ],
    'Pense à ce que reçoit une plante placée près d’une fenêtre.',
    [
      'Cherche ce qui apporte de l’énergie, et non une matière.',
      'Pense à une plante dans le noir : sa photosynthèse s’arrête.',
    ],
  ),
  choisir(
    'Quel gaz une plante verte prélève-t-elle pour la photosynthèse ?',
    'Le dioxyde de carbone',
    [
      ['La vapeur d’eau', 'La plante prend son eau dans le sol ; la photosynthèse utilise un autre gaz.'],
      ['Le dioxygène', 'La photosynthèse rejette du dioxygène : ce n’est pas le gaz qu’elle prélève.'],
    ],
    'C’est aussi un gaz rejeté par la respiration.',
    [
      'Compte les matières utilisées : eau, sels minéraux et un gaz.',
      'Distingue le gaz qui entre du dioxygène, qui sort.',
    ],
  ),
  choisir(
    'Quel pigment vert permet à une plante de réaliser la photosynthèse ?',
    'La chlorophylle',
    [
      ['L’amidon', 'L’amidon est une réserve de nourriture, pas un pigment.'],
      ['La sève', 'La sève est un liquide qui transporte des matières dans la plante.'],
    ],
    'Ce pigment donne leur couleur verte aux feuilles.',
    [
      'Cherche un pigment, c’est-à-dire une substance colorée.',
      'Écarte l’amidon, une réserve, et la sève, un liquide.',
    ],
  ),
];

const NIVEAU2: readonly Modele[] = [
  choisir(
    'Lors de la photosynthèse, quel gaz la plante rejette-t-elle ?',
    'Le dioxygène',
    [
      ['Le dioxyde de carbone', 'C’est le gaz prélevé par la photosynthèse, pas celui qu’elle rejette.'],
      ['Le diazote', 'La photosynthèse ne rejette pas de diazote.'],
      ['Aucun gaz', 'La photosynthèse s’accompagne d’un rejet de dioxygène.'],
    ],
    'C’est aussi le gaz que les organismes absorbent pour respirer.',
    [
      'Sépare ce que la photosynthèse prélève de ce qu’elle rejette.',
      'Souviens-toi : le dioxyde de carbone entre, un autre gaz sort.',
    ],
  ),
  choisir(
    'Par quels dispositifs de la feuille les gaz passent-ils entre l’air et l’intérieur de la plante ?',
    'Les stomates',
    [
      ['Les racines', 'Les racines fixent la plante et prélèvent l’eau et les sels minéraux dans le sol.'],
      ['Les grains d’amidon', 'L’amidon est une réserve : il ne fait pas passer les gaz.'],
      ['Les vaisseaux du bois', 'Ces canaux transportent la sève brute, pas les gaz de l’air.'],
    ],
    'Ils sont situés dans la « peau » de la feuille, notamment sur sa face inférieure.',
    [
      'Cherche un dispositif de la feuille, et non de la racine.',
      'Pense à de très petites ouvertures où les gaz passent.',
    ],
  ),
  choisir(
    'Quel liquide monte dans la plante en transportant l’eau et les sels minéraux ?',
    'La sève brute',
    [
      [
        'La sève élaborée',
        'La sève élaborée contient des matières issues de la photosynthèse : c’est l’autre sève qui monte.',
      ],
      ['L’amidon', 'L’amidon est une réserve solide en grains, pas un liquide qui circule.'],
      ['La chlorophylle', 'La chlorophylle est un pigment : elle ne transporte rien.'],
    ],
    'Elle n’a pas encore été « transformée » par la photosynthèse.',
    [
      'Distingue les deux sèves : l’une monte, l’autre descend.',
      'Cherche celle qui part des racines avec l’eau et les sels minéraux.',
    ],
  ),
  choisir(
    'Que signifie qu’une plante verte est « autotrophe » ?',
    'Elle fabrique sa matière organique à partir de matières minérales',
    [
      ['Elle se nourrit d’autres êtres vivants', 'C’est le cas des êtres vivants hétérotrophes, comme les animaux.'],
      ['Elle ne prélève rien dans son milieu', 'Elle prélève de l’eau, des sels minéraux et du dioxyde de carbone.'],
      ['Elle peut se passer de lumière', 'Une plante verte a besoin de lumière pour la photosynthèse.'],
    ],
    'Compare avec un animal : doit-il manger d’autres êtres vivants ? Et la plante ?',
    [
      'Compare avec un animal, qui doit manger d’autres êtres vivants.',
      'Observe la plante : elle fabrique sa matière avec des matières minérales.',
    ],
  ),
  associer(
    'Associe chaque élément à son rôle',
    [
      ['La racine', 'prélève l’eau et les sels minéraux'],
      ['Le stomate', 'laisse passer les gaz'],
      ['La chlorophylle', 'permet d’utiliser la lumière'],
    ],
    'Cherche ce qui est dans le sol, ce qui est une ouverture et ce qui est un pigment.',
    ['Commence par la racine : elle est dans le sol.', 'Puis distingue l’ouverture de la feuille et le pigment vert.'],
  ),
];

const NIVEAU3: readonly Modele[] = [
  completer(
    'Complète le bilan de la photosynthèse.',
    [
      'À la lumière, une plante verte utilise l’eau, des sels minéraux et le dioxyde de ',
      ' pour fabriquer de la matière organique, et elle rejette du ',
      '.',
    ],
    [['carbone'], ['dioxygène', 'dioxygene', 'oxygène', 'oxygene', 'O2', 'O₂']],
    'Le premier gaz entre dans la feuille, le second en sort.',
    ['Cherche d’abord le gaz que la feuille prélève dans l’air.', 'Puis cherche le gaz qu’elle rejette à la lumière.'],
  ),
  completer(
    'Complète les noms des deux sèves.',
    [
      'La sève ',
      ' monte avec l’eau et les sels minéraux ; la sève ',
      ' contient des matières fabriquées grâce à la photosynthèse.',
    ],
    [['brute'], ['élaborée', 'elaboree', 'élaboree', 'elaborée']],
    'L’une n’est pas encore transformée, l’autre l’a été.',
    [
      'Repère le premier trou : cette sève monte depuis les racines.',
      'Repère le second : cette sève a reçu des matières fabriquées.',
    ],
  ),
  ranger(
    'Remets dans l’ordre le trajet qui mène de l’eau du sol à la matière organique d’une feuille.',
    [
      'L’eau est dans le sol',
      'Les racines la prélèvent',
      'La sève brute la monte dans les vaisseaux',
      'La feuille l’utilise à la lumière pour fabriquer de la matière organique',
    ],
    'Pars du sol et monte jusqu’à la feuille.',
    ['Pars du sol, où se trouve l’eau.', 'Suis son chemin : racines, vaisseaux, puis feuille.'],
  ),
  ecrire(
    'Écris le nom du phénomène par lequel une plante verte fabrique de la matière organique à la lumière.',
    [
      'photosynthèse',
      'la photosynthèse',
      'photosynthese',
      'la photosynthese',
      'photosynthèse chlorophyllienne',
      'la photosynthèse chlorophyllienne',
    ],
    [
      ['respiration', 'La respiration est un échange de gaz : absorption de dioxygène et rejet de dioxyde de carbone.'],
      ['chlorophylle', 'La chlorophylle est le pigment qui permet ce phénomène, pas le phénomène.'],
    ],
    'Son nom associe l’idée de lumière et celle de fabrication.',
    [
      'Repère les indices : une plante verte, de la lumière, une fabrication.',
      'Distingue ce phénomène de la respiration, qui est un échange de gaz.',
    ],
  ),
];

const NIVEAU4: readonly Modele[] = [
  ecrire(
    'Une plante met en réserve, sous forme de grains, une partie de la matière qu’elle a fabriquée. Écris le nom de cette substance, abondante dans les céréales.',
    ['amidon', 'l’amidon', 'de l’amidon'],
    [
      ['chlorophylle', 'La chlorophylle est le pigment vert, pas une réserve.'],
      ['sève', 'La sève transporte des matières ; elle n’est pas la réserve en grains.'],
    ],
    'Cette substance se présente sous forme de grains blancs.',
    [
      'Cherche une réserve de nourriture, et non un pigment ou un liquide.',
      'Pense aux céréales, qui en contiennent beaucoup.',
    ],
  ),
  ecrire(
    'Les racines d’une plante et les filaments d’un champignon forment une symbiose. Écris son nom précis.',
    [
      'mycorhize',
      'une mycorhize',
      'la mycorhize',
      'mycorhizes',
      'des mycorhizes',
      'mycorrhize',
      'une mycorrhize',
      'la mycorrhize',
      'mycorrhizes',
      'des mycorrhizes',
    ],
    [
      ['stomate', 'Un stomate est un dispositif de la feuille qui laisse passer les gaz.'],
      ['racine', 'La racine ne désigne que la partie de la plante, pas l’association avec le champignon.'],
    ],
    'Il commence par la lettre « m » et se forme sous terre.',
    [
      'Repère les deux partenaires : des racines et un champignon.',
      'Cherche un mot qui commence par « myco », qui évoque le champignon.',
    ],
  ),
  ecrire(
    'Une plante est bien éclairée et reçoit eau et sels minéraux, mais son air est privé d’un gaz : la photosynthèse s’arrête. Écris le nom de ce gaz.',
    ['dioxyde de carbone', 'le dioxyde de carbone', 'CO2', 'le CO2', 'CO₂', 'gaz carbonique', 'le gaz carbonique'],
    [
      ['dioxygène', 'La photosynthèse rejette du dioxygène : ce n’est pas la matière qui lui manque.'],
      ['lumière', 'La plante est éclairée, et la lumière n’est pas un gaz.'],
    ],
    'Liste les matières utilisées par la photosynthèse, puis cherche celle qui vient de l’air.',
    [
      'Cherche les besoins : lumière, eau, sels minéraux et un gaz.',
      'Élimine ce que la plante reçoit déjà : il reste le gaz.',
    ],
  ),
  associer(
    'Associe chaque lieu ou transport à son rôle',
    [
      ['La feuille verte', 'fabrique de la matière organique à la lumière'],
      ['La racine', 'prélève l’eau dans le sol'],
      ['La sève brute', 'monte l’eau et les sels minéraux'],
      ['La sève élaborée', 'transporte des matières issues de la photosynthèse'],
      ['La graine de céréale', 'met de l’amidon en réserve'],
    ],
    'Distingue les lieux de prélèvement, de fabrication, de transport et de stockage.',
    [
      'Commence par les lieux : feuille, racine et graine.',
      'Puis sépare les deux sèves : l’une monte, l’autre transporte des matières fabriquées.',
    ],
  ),
];

const serie = (rng: Parameters<Modele>[0]) => {
  const bas = rng.int(2, 6);
  // Écart toujours supérieur à `bas` : l’erreur « valeur recopiée » ne se confond pas avec la réponse.
  const haut = bas + rng.int(7, 12);
  return {
    bas,
    haut,
    lines: [
      'Des plants identiques sont suivis 3 semaines. La matière produite est mesurée en grammes.',
      `Pot A : lumière, eau, sels minéraux, air normal → ${haut} g.`,
      `Pot B : comme A, mais sans sels minéraux → ${bas} g.`,
      'Pot C : comme A, mais à l’obscurité → 0 g.',
    ],
    releve: `Pot A (tout ce qu’il faut) : ${haut} g ; pot B (sans sels minéraux) : ${bas} g ; pot C (obscurité) : 0 g.`,
  };
};

const NIVEAU5: readonly Modele[] = [
  (rng) => {
    const s = serie(rng);
    return surDocument(
      'Carnet de culture',
      s.lines,
      ecart(
        `${s.releve} Combien de grammes de matière le pot A a-t-il produits de plus que le pot B ?`,
        s.haut,
        s.bas,
        'Compare les deux pots qui ne diffèrent que par les sels minéraux.',
        [
          'Lis la production du pot A, puis celle du pot B.',
          'Compare-les : un écart se calcule avec une soustraction.',
        ],
      ),
    );
  },
  (rng) => {
    const s = serie(rng);
    return surDocument(
      'Carnet de culture',
      s.lines,
      choisir(
        `${s.releve} Quelle conclusion la comparaison des pots A et C permet-elle ?`,
        'La plante a besoin de lumière pour produire de la matière',
        [
          [
            'La plante a besoin de sels minéraux pour produire de la matière',
            'Entre A et C, les sels minéraux ne changent pas : c’est la lumière qui change.',
          ],
          [
            'L’eau est inutile à la plante',
            'Les deux pots reçoivent de l’eau : cette comparaison ne dit rien sur l’eau.',
          ],
          ['La plante produit plus à l’obscurité', 'Le pot C ne produit rien, contrairement au pot A.'],
        ],
        'Repère la seule différence entre les deux pots.',
        [
          'Compare les pots A et C, ligne par ligne.',
          'Repère la seule condition qui change : c’est elle que l’on teste.',
        ],
      )(rng),
    );
  },
  (rng) => {
    const s = serie(rng);
    return surDocument(
      'Carnet de culture',
      s.lines,
      choisir(
        `${s.releve} Quelle paire de pots permet de tester le besoin en sels minéraux ?`,
        'A et B',
        [
          ['A et C', 'Entre A et C, c’est la lumière qui change.'],
          ['B et C', 'Entre B et C, deux conditions changent à la fois : on ne peut pas conclure.'],
        ],
        'Il faut deux pots qui ne diffèrent que par une seule condition.',
        [
          'Cherche deux pots qui diffèrent par une seule condition.',
          'Vérifie que cette condition est bien la présence des sels minéraux.',
        ],
      )(rng),
    );
  },
];

export const vegetaux: Skill = {
  id: 'v5-besoins-vegetaux',
  title: 'Les besoins des végétaux',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Une plante verte prélève eau et sels minéraux par ses racines ; ses **stomates** laissent passer le **dioxyde de carbone**.',
      'Avec la lumière et la **chlorophylle**, elle fabrique sa **matière organique** et rejette du dioxygène : c’est la **photosynthèse** ; elle est **autotrophe**.',
      'La **sève brute** monte, la **sève élaborée** transporte des matières fabriquées ; l’**amidon** est une réserve ; une **mycorhize** unit racines et champignon.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Relier les besoins des cellules d’une plante chlorophyllienne (CO2, eau, sels minéraux et énergie lumineuse), les lieux de production ou de prélèvement de matière et de stockage et les systèmes de transport au sein de la plante. »`,
    sources: [
      PROGRAMME,
      'academie-photosynthese',
      'academie-chlorophylle',
      'academie-autotrophe',
      'cnrtl-racine',
      'cnrtl-stomate',
      'cnrtl-seve',
      'cnrtl-amidon',
      'academie-mycorhize',
    ],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'De nombreux végétaux, notamment les céréales, gardent des réserves d’amidon.',
      source: 'cnrtl-amidon',
      citation: 'constituant la réserve alimentaire de nombreux végétaux, notamment des céréales',
    },
  ],
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
