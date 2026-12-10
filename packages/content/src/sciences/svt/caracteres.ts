import type { Skill } from '../../types.ts';
import { avecFiches, CARACTERES, communs, compter, fiches, Maj, qcmGuide } from './classification-kit.ts';
import { ARBRE, CLASSER } from './donnees-classification.ts';
import { PROGRAMME } from './donnees.ts';
import { generer, type Modele } from './nutrition-kit.ts';
import { associer, choisir, completer, ecrire } from './nutrition5-kit.ts';

// ——— Caractères partagés : ce que les êtres vivants possèdent en commun ———

const NIVEAU1: readonly Modele[] = [
  choisir(
    'Sur quoi se fonde-t-on pour réunir des êtres vivants dans un même groupe de la classification ?',
    'Sur les caractères qu’ils possèdent en commun',
    [
      ['Sur le lieu où ils vivent', 'Vivre au même endroit ne dit pas ce que les êtres vivants possèdent.'],
      [
        'Sur leur utilité pour les humains',
        'L’utilité sert à d’autres rangements, pas à la classification scientifique.',
      ],
    ],
    'Pense à ce que chaque être vivant « possède ».',
    [
      'Pense au rôle d’un groupe : réunir ce qui se ressemble vraiment.',
      'Cherche ce que chaque être vivant possède, comme des plumes.',
    ],
  ),
  choisir(
    'Quel caractère partagent tous les mammifères ?',
    'Des mamelles',
    [
      ['Des plumes', 'Les plumes sont le caractère des oiseaux.'],
      ['Six pattes', 'Six pattes, c’est le caractère des insectes.'],
    ],
    'Pense à la façon dont les petits sont nourris.',
    ['Pense à un chaton qui tète sa mère.', 'Cherche l’organe qui donne le lait au petit.'],
  ),
  choisir(
    'Quel caractère partagent tous les vertébrés ?',
    'Des vertèbres',
    [
      ['Des mamelles', 'Seuls les mammifères ont des mamelles.'],
      ['Un squelette externe', 'Le squelette externe est un caractère des arthropodes.'],
    ],
    'Le nom du groupe t’aide.',
    ['Lis bien le nom du groupe : vertébrés.', 'Cherche les os du dos qui ont un nom voisin.'],
  ),
  choisir(
    'Parmi ces animaux actuels, lesquels possèdent des plumes ?',
    'Les oiseaux',
    [
      ['Les mammifères', 'Les mammifères ont des mamelles, pas des plumes.'],
      ['Les insectes', 'Les insectes ont six pattes et un squelette externe, pas de plumes.'],
    ],
    'Pense aux animaux qui ont un bec.',
    [
      'Pense à un pigeon : observe ce qui couvre son corps.',
      'Retiens que la plume vient d’ancêtres communs à tous les oiseaux.',
    ],
  ),
  choisir(
    'Combien de pattes un insecte possède-t-il ?',
    'Six',
    [
      ['Huit', 'Huit pattes, c’est le cas des araignées, qui sont des arachnides.'],
      ['Quatre', 'Quatre membres caractérisent d’autres animaux, pas les insectes.'],
    ],
    'Pense à une fourmi et compte ses pattes de chaque côté.',
    ['Imagine une fourmi vue de dessus.', 'Compte trois pattes à gauche, puis trois à droite.'],
  ),
];

const NIVEAU2: readonly Modele[] = [
  choisir(
    'Le loup et la baleine ne vivent pas au même endroit. Quel caractère permet pourtant de les réunir chez les mammifères ?',
    'Ils allaitent leurs petits avec des mamelles',
    [
      ['Ils vivent dans l’eau', 'Le loup ne vit pas dans l’eau, et le milieu de vie ne définit pas un groupe.'],
      ['Ils ont des plumes', 'Aucun des deux n’a de plumes.'],
      ['Ils chassent pour manger', 'Une façon de se nourrir ne définit pas le groupe des mammifères.'],
    ],
    'Cherche ce que leurs petits reçoivent.',
    ['Écarte le lieu de vie : le loup reste à terre.', 'Cherche ce que les deux femelles donnent à leurs petits.'],
  ),
  choisir(
    'Pourquoi une araignée n’est-elle pas un insecte ?',
    'Elle a huit pattes, alors qu’un insecte en a six',
    [
      ['Elle vit sur sa toile', 'Le lieu de vie ne permet pas de classer.'],
      ['Elle a un squelette externe', 'Les insectes en ont un aussi : ce caractère les réunit chez les arthropodes.'],
      ['Elle ne vole pas', 'Certains insectes ne volent pas : ce n’est pas le bon critère.'],
    ],
    'Compte les pattes.',
    ['Compte les pattes d’une araignée.', 'Compare avec les six pattes d’un insecte.'],
  ),
  choisir(
    'Un insecte et une araignée sont tous deux des arthropodes. Quel caractère partagent-ils ?',
    'Un squelette externe articulé',
    [
      ['Six pattes', 'L’araignée en a huit.'],
      ['Des vertèbres', 'Ni l’insecte ni l’araignée n’ont de vertèbres.'],
      ['Des mamelles', 'Les mamelles concernent les mammifères.'],
    ],
    'Leur partie dure est à l’extérieur du corps.',
    [
      'Pense à la partie dure d’un scarabée ou d’une araignée.',
      'Remarque qu’elle est à l’extérieur et qu’elle se plie.',
    ],
  ),
  choisir(
    'Dans quel cas décrit-on un caractère qui peut servir à classer ?',
    'Cet animal possède des plumes',
    [
      ['Cet animal n’a pas de plumes', 'Une absence ne dit pas ce que les animaux possèdent en commun.'],
      ['Cet animal est dangereux', 'C’est un avis sur le danger, pas un caractère que l’animal possède.'],
      ['Cet animal vit dans une forêt', 'C’est son milieu de vie, pas un caractère qu’il possède.'],
    ],
    'Seul ce qu’un être vivant possède compte.',
    ['Écarte les avis et les lieux de vie.', 'Garde ce que l’animal possède, pas ce qui lui manque.'],
  ),
  associer(
    'Associe chaque groupe à un caractère que ses membres partagent',
    [
      ['Les mammifères', 'des mamelles'],
      ['Les oiseaux', 'des plumes'],
      ['Les insectes', 'six pattes'],
    ],
    'Commence par le groupe dont le caractère t’est le plus familier.',
    ['Pense à un animal connu de chaque groupe : chat, pigeon, fourmi.', 'Observe ce que possède cet animal.'],
  ),
];

const NIVEAU3: readonly Modele[] = [
  completer(
    'Complète avec les bons mots de cette liste : mamelles, plumes, vertèbres.',
    ['Les vertébrés sont les animaux avec des ', '. Les mammifères sont les animaux à ', '.'],
    [
      ['vertèbres', 'vertebres'],
      ['mamelles', 'mamelle'],
    ],
    'Les deux mots ressemblent au nom des groupes.',
    ['Lis le nom de chaque groupe.', 'Trouve dans la liste le mot qui lui ressemble.'],
  ),
  ecrire(
    'Écris le nom du groupe des animaux à mamelles (au pluriel).',
    ['mammifères', 'les mammifères', 'mammifere', 'mammiferes', 'mammifère', 'les mammiferes'],
    [
      ['vertébrés', 'Les vertébrés sont définis par les vertèbres ; ce groupe est plus large.'],
      ['primates', 'Les primates sont un groupe de mammifères défini par le pouce opposable.'],
    ],
    'Pense au groupe qui réunit le loup et la baleine.',
    ['Pense au lait que boit un petit veau.', 'Cherche le nom du groupe formé à partir de « mamelle ».'],
  ),
  ecrire(
    'Humains et chimpanzés partagent un pouce qui peut venir toucher les autres doigts. Écris l’adjectif : un pouce…',
    ['opposable', 'opposables', 'pouce opposable'],
    [
      ['mobile', 'Un doigt peut être mobile sans venir en face des autres : cherche le mot précis.'],
      ['palmé', 'Palmé décrit des doigts reliés par une peau.'],
    ],
    'Ce pouce se place « en face » des autres doigts.',
    ['Touche ton index avec ton pouce.', 'Pense au mot « opposé » : le pouce vient en face.'],
  ),
  completer(
    'Complète : trier n’est pas classer.',
    ['Pour classer, on regroupe les êtres vivants selon les caractères qu’ils ', ' en ', '.'],
    [['possèdent', 'possedent', 'ont', 'partagent'], ['commun']],
    'On cherche ce qui réunit, pas ce qui sépare.',
    [
      'Distingue trier, qui sépare, et classer, qui regroupe.',
      'Cherche ce que les êtres vivants d’un groupe possèdent ensemble.',
    ],
  ),
  ecrire(
    'Écris le nom du groupe des animaux qui ont des vertèbres (au pluriel).',
    ['vertébrés', 'les vertébrés', 'vertébré', 'vertebres', 'les vertebres'],
    [
      ['mammifères', 'Les mammifères ne sont qu’une partie des animaux à vertèbres.'],
      ['arthropodes', 'Les arthropodes ont un squelette externe, pas de vertèbres.'],
    ],
    'Le nom du groupe ressemble à celui d’un os.',
    ['Pense aux os qui forment la colonne du dos.', 'Trouve le nom du groupe à partir du nom de ces os.'],
  ),
  ecrire(
    'Écris le nom du groupe des animaux à squelette externe qui ont six pattes (au pluriel).',
    ['insectes', 'les insectes', 'insecte'],
    [
      ['arachnides', 'Les arachnides ont huit pattes, pas six.'],
      ['arthropodes', 'Ce groupe est plus large : il contient aussi les araignées.'],
    ],
    'La fourmi en fait partie.',
    ['Compte les pattes : trois de chaque côté.', 'Cherche le groupe de la fourmi et de l’abeille.'],
  ),
];

const NIVEAU4: readonly Modele[] = [
  associer(
    'Associe chaque groupe à son caractère',
    [
      ['Vertébrés', 'des vertèbres'],
      ['Mammifères', 'des mamelles'],
      ['Primates', 'un pouce opposable'],
      ['Oiseaux', 'des plumes'],
      ['Arachnides', 'huit pattes'],
    ],
    'Fais d’abord les associations dont tu es sûr.',
    ['Place d’abord les paires que tu connais.', 'Termine avec les groupes qui restent.'],
  ),
  choisir(
    'Pourquoi « les invertébrés » n’est-il pas un bon groupe de la classification ?',
    'Il réunit des animaux sur une absence, sans dire ce qu’ils possèdent en commun',
    [
      ['Il contient trop peu d’animaux', 'Le nombre d’animaux n’est pas le problème.'],
      ['Les animaux sans vertèbres ne sont pas des êtres vivants', 'Ce sont bien des êtres vivants.'],
      ['Aucun animal n’a de vertèbres', 'De nombreux animaux en ont : les vertébrés.'],
      ['Ses animaux vivent tous au même endroit', 'Le milieu de vie ne joue aucun rôle ici.'],
    ],
    'Regarde le début du mot : « in- ».',
    ['Remarque le début du mot : « in- » veut dire « sans ».', 'Pense qu’une pierre non plus n’a pas de vertèbres.'],
  ),
  choisir(
    'Une clé de détermination pose des questions à la suite sur un être vivant. À quoi sert-elle ?',
    'Identifier un être vivant, sans construire la classification',
    [
      ['Construire la classification à elle seule', 'La clé aide à trouver un nom, elle ne construit pas les groupes.'],
      ['Mesurer l’âge d’un fossile', 'Elle ne sert pas à dater.'],
      ['Prouver que deux animaux sont de la même famille', 'Pour cela, on compare les caractères partagés.'],
      ['Compter les individus d’un milieu', 'Compter, c’est faire un inventaire.'],
    ],
    'Trier et classer sont deux gestes différents.',
    ['Imagine un animal inconnu trouvé dans ton jardin.', 'Distingue trouver son nom et construire des groupes.'],
  ),
  ecrire(
    'Un animal possède huit pattes locomotrices et un squelette externe. Écris le nom de son groupe (au pluriel).',
    ['arachnides', 'les arachnides', 'arachnide', 'un arachnide'],
    [
      ['insectes', 'Les insectes ont six pattes, pas huit.'],
      ['crustacés', 'Les crustacés sont un autre groupe d’arthropodes, comme le crabe.'],
      ['vertébrés', 'Un squelette externe n’est pas fait de vertèbres.'],
    ],
    'Les insectes ont six pattes : cherche un autre groupe.',
    ['Compte les pattes : huit, pas six.', 'Pense au groupe de l’araignée.'],
  ),
  ecrire(
    'Écris en deux mots qui a probablement transmis un même caractère à plusieurs espèces.',
    [
      'ancêtre commun',
      'un ancêtre commun',
      'ancetre commun',
      'un ancetre commun',
      'ancêtres communs',
      'ancetres communs',
    ],
    [
      ['milieu de vie', 'Un milieu ne transmet pas de caractère.'],
      ['hasard', 'La transmission passe par la descendance : cherche de qui ces espèces descendent.'],
    ],
    'Pense à la descendance.',
    [
      'Pense à un caractère transmis des parents aux petits.',
      'Cherche dans le passé celui dont ces espèces descendent.',
    ],
  ),
];

const PROFILS = ['primate', 'mammifere', 'oiseau', 'insecte', 'arachnide'] as const;

/** Combien de caractères partagent deux animaux imaginaires. */
const compterCommuns: Modele = (rng) => {
  const liste = fiches(rng, PROFILS);
  const [p, m, o, i, a] = liste;
  const [x, y] = rng.pick([
    [p, m],
    [p, o],
    [m, o],
    [i, a],
  ] as const);
  const partages = communs(x.profil, y.profil);
  const n = partages.length;
  return avecFiches(
    rng,
    liste,
    compter(
      `Combien de caractères ${x.nom} et ${y.nom} partagent-ils ?`,
      n,
      [
        [n + 1, 'Tu as compté un caractère que les deux animaux ne possèdent pas tous les deux.'],
        [n - 1, 'Il en manque un : compare toute la liste des deux fiches.'],
      ],
      'Cherche dans les deux fiches les caractères identiques.',
      [
        'Lis les deux fiches citées, caractère par caractère.',
        `Garde ceux qui sont sur les deux : ${partages.join(' et ')}.`,
      ],
    ),
  );
};

const groupeParCaractere: Modele = (rng) => {
  const liste = fiches(rng, ['primate', 'mammifere', 'oiseau', 'vertebre', 'insecte']);
  const caractere = rng.pick(['des vertèbres', 'des mamelles'] as const);
  const n = liste.filter((x) => CARACTERES[x.profil].includes(caractere)).length;
  return avecFiches(
    rng,
    liste,
    compter(
      `Combien d’animaux entrent dans le groupe défini par « ${caractere} » ?`,
      n,
      [
        [5, 'Tous les animaux ne possèdent pas ce caractère : relis chaque fiche.'],
        [n - 1, 'Il en manque un : vérifie aussi les animaux qui ont d’autres caractères en plus.'],
      ],
      'Un animal peut avoir ce caractère et d’autres encore.',
      [`Cherche « ${caractere} » dans chaque fiche.`, 'Garde l’animal même s’il possède aussi d’autres caractères.'],
    ),
  );
};

const partageSaufUn: Modele = (rng) => {
  const liste = fiches(rng, PROFILS);
  const [p, m, o, i, a] = liste;
  const cas = rng.pick([
    { x: p, y: m, sauf: o, bonne: 'Des mamelles' },
    { x: m, y: o, sauf: i, bonne: 'Des vertèbres' },
    { x: i, y: a, sauf: m, bonne: 'Un squelette externe articulé' },
  ]);
  const tous = [
    ['Des vertèbres', 'des vertèbres'],
    ['Des mamelles', 'des mamelles'],
    ['Un pouce opposable', 'un pouce opposable'],
    ['Un squelette externe articulé', 'un squelette externe articulé'],
  ] as const;
  const pourquoi = (c: string) => {
    const sans = [cas.x, cas.y].find((f) => !CARACTERES[f.profil].includes(c));
    return sans
      ? `La fiche montre que ${sans.nom} n’a pas ce caractère.`
      : `${Maj(cas.sauf.nom)} possède aussi ce caractère : il ne le distingue pas des deux autres.`;
  };
  const q = qcmGuide(
    rng,
    {
      prompt: `Quel caractère ${cas.x.nom} et ${cas.y.nom} partagent-ils, alors que ${cas.sauf.nom} ne l’a pas ?`,
      bonne: cas.bonne,
      fausses: tous.filter(([label]) => label !== cas.bonne).map(([label, c]) => [label, pourquoi(c)]),
      indice: 'Le caractère doit figurer sur les deux premières fiches citées, mais pas sur la troisième.',
      explication: [
        `Compare les fiches : cherche ce que ${cas.x.nom} et ${cas.y.nom} ont tous les deux.`,
        `Écarte ensuite ce que possède aussi ${cas.sauf.nom}.`,
      ],
    },
    60,
  );
  return avecFiches(rng, liste, q);
};

const NIVEAU5: readonly Modele[] = [compterCommuns, groupeParCaractere, partageSaufUn];

export const caracteresPartages: Skill = {
  id: 'v5-caracteres-partages',
  title: 'Les caractères partagés',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Un **caractère** est ce qu’un être vivant possède, comme des plumes ou des vertèbres.',
      'Pour classer, réunis les êtres vivants qui ont des **caractères partagés**.',
      'Le hérisson et la baleine ont des mamelles : ce sont des **mammifères**.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Caractères partagés et classification. » ; Muséum national d’Histoire naturelle.`,
    sources: [
      PROGRAMME,
      CLASSER,
      ARBRE,
      'mnhn-cetace',
      'mnhn-arthropode',
      'mnhn-insecte',
      'mnhn-araignee',
      'cnrtl-primate',
    ],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'Les cétacés, comme tous les mammifères, allaitent leurs petits.',
      source: 'mnhn-cetace',
      citation: 'Comme tous les mammifères, les Cétacés donnent naissance à des petits qui sont allaités',
    },
  ],
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
