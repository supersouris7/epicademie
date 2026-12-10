import type { Skill } from '../types.ts';
import { notionGuidee, type NotionGuidee } from './avant-la-france-guide.ts';
import type { Preuve } from './kit.ts';
import { PREUVES as P } from './guerres-europe-sources.ts';

/**
 * CM2, thème 3 « La France, des guerres mondiales à l’Union européenne » (lot hi-cm2-03, repassé par rp-hi-cm2-03).
 * Chaque fait cite sa source et la citation exacte (`guerres-europe-sources.ts`) ; les textes à lire du niveau 5 sont
 * écrits pour l’exercice.
 */
export const SOURCE = 'cycle3-2020';

const PROGRAMME = 'Programme du cycle 3 (BOEN n° 31 du 30 juillet 2020, version 2023), histoire, classe de CM2';

const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de CM2.';

/** Repère daté de la frise (niveau 3) : la citation porte la date. */
type Repere = Preuve & { readonly label: string; readonly date: string };

export interface NotionCm2 extends NotionGuidee {
  /** Du plus ancien au plus récent. */
  readonly frise: readonly Repere[];
}

/** Écritures acceptées d'un mot, avec ou sans article. */
const avec = (articles: readonly string[], ...mots: string[]) => [
  ...mots,
  ...articles.flatMap((a) => mots.map((m) => a + m)),
];

/** Écritures acceptées d'une année. */
const an = (annee: string) => avec(['en ', 'l’an ', 'l’année '], annee);

const ETATS_UNIS = avec(
  ['les ', 'aux '],
  'États-Unis',
  'Etats-Unis',
  'États Unis',
  'Etats Unis',
  'États-Unis d’Amérique',
  'Etats-Unis d’Amérique',
).concat('USA');
const RESISTANCE = avec(['la ', 'La '], 'Résistance', 'Resistance');
const SHOAH = avec(['la '], 'Shoah').concat(avec(['l’'], 'Holocauste'));
const ARC = avec(['l’', 'L’'], 'Arc de Triomphe');
const ONZE = avec(['le '], '11', '11 novembre', 'onze', 'onze novembre', '11 novembre 1918');

const FRISE_PREMIERE: readonly Repere[] = [
  { ...P.dates1418, label: 'Le début de la Grande Guerre', date: '1914' },
  { ...P.verdun, label: 'La bataille de Verdun', date: '1916' },
  { ...P.etatsUnis, label: 'L’entrée en guerre des États-Unis', date: '1917' },
  { ...P.rethondes, label: 'L’armistice signé à Rethondes', date: '1918' },
  { ...P.versailles, label: 'La paix signée à Versailles', date: '1919' },
];

const premiere: NotionCm2 = {
  id: 'hcm2-premiere-guerre',
  title: 'La Première Guerre mondiale',
  memo: [
    'La **Première Guerre mondiale** fait souffrir les soldats, les **poilus**, et les **civils**.',
    'Elle commence en 1914 ; Verdun a lieu en 1916, les États-Unis entrent en guerre en 1917.',
    'L’**armistice** arrête les combats en 1918, puis la paix est signée à Versailles en 1919.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Dès le début de 1915, les soldats ont un surnom familier et chaleureux : « poilu ».',
    source: P.poilus.source,
    citation:
      'Les statues de soldats ("poilus", dont la familiarité chaleureuse qui remonte aux premiers jours de 1915 est significative)',
  },
  frise: FRISE_PREMIERE,
  faits: [
    {
      ...P.dates1418,
      q: 'Quand se déroule la Première Guerre mondiale ?',
      a: 'de 1914 à 1918',
      wrong: [
        { label: 'de 1789 à 1799', why: 'Ces années sont celles de la Révolution française.' },
        { label: 'de 1939 à 1945', why: 'Ce sont les années de la Seconde Guerre mondiale.' },
        { label: 'de 1870 à 1871', why: 'Ces années sont trop anciennes : la Grande Guerre est au XXe siècle.' },
      ],
      gap: ['La Première Guerre mondiale commence en 1914 et finit en ', '.', ['1918']],
      indice: 'Cette guerre a lieu au début du XXe siècle.',
      etapes: [
        'Pense à la première des deux grandes guerres du XXe siècle.',
        'Retiens qu’elle commence en 1914. Elle dure quatre ans.',
      ],
    },
    {
      ...P.grandeGuerre,
      q: 'Quel autre nom donne-t-on à la Première Guerre mondiale ?',
      a: 'la Grande Guerre',
      wrong: [
        { label: 'la guerre de Cent Ans', why: 'La guerre de Cent Ans a lieu au Moyen Âge.' },
        { label: 'les guerres de religion', why: 'Les guerres de religion ont lieu au temps des rois.' },
        { label: 'la guerre froide', why: 'La guerre froide vient après la Seconde Guerre mondiale.' },
      ],
      gap: ['La Première Guerre mondiale est aussi appelée la ', '.', ['Grande Guerre']],
      indice: 'Son autre nom dit qu’elle est immense.',
      etapes: [
        'Pense à une guerre qui touche beaucoup de pays et de familles.',
        'Retiens que les gens la nomment avec un mot qui veut dire « immense ».',
      ],
    },
    {
      ...P.cessez,
      q: 'Quel jour de 1918 les combats s’arrêtent-ils ?',
      a: 'le 11 novembre',
      wrong: [
        { label: 'le 14 juillet', why: 'Le 14 juillet est le jour de la fête nationale.' },
        { label: 'le 8 mai', why: 'Le 8 mai rappelle la fin d’une autre guerre, en 1945.' },
        { label: 'le 28 juin', why: 'Le 28 juin 1919, on signe la paix, bien après les combats.' },
      ],
      gap: ['En 1918, les combats s’arrêtent le 11 ', '.', ['novembre']],
      indice: 'C’est un jour de cérémonie, en automne.',
      etapes: [
        'Pense à la cérémonie d’automne devant les monuments aux morts.',
        'Retiens que les combats s’arrêtent ce jour-là, à 11 heures.',
      ],
    },
    {
      ...P.armistice,
      q: 'Qu’est-ce qu’un armistice ?',
      a: 'un arrêt provisoire des combats pour négocier',
      wrong: [
        { label: 'le début d’une guerre', why: 'C’est le contraire : un armistice fait cesser les combats.' },
        { label: 'une grande bataille', why: 'Pendant un armistice, on ne se bat plus.' },
        { label: 'le traité de paix définitif', why: 'La paix définitive vient plus tard, avec un traité.' },
      ],
      gap: ['L’arrêt des combats signé le 11 novembre 1918 s’appelle l’', '.', ['armistice']],
      indice: 'On l’obtient avant de signer la paix.',
      etapes: [
        'Imagine deux armées qui cessent de tirer pour discuter.',
        'Retiens que cet arrêt est provisoire. La paix se signe ensuite.',
      ],
    },
    {
      ...P.versailles,
      q: 'Dans quelle ville la paix est-elle signée en juin 1919 ?',
      a: 'à Versailles',
      wrong: [
        { label: 'à Londres', why: 'Londres est la capitale du Royaume-Uni : la signature a lieu en France.' },
        { label: 'à Verdun', why: 'Verdun est le lieu d’une grande bataille en 1916.' },
        { label: 'à Rethondes', why: 'À Rethondes, on signe l’armistice en novembre 1918.' },
      ],
      gap: ['En juin 1919, la paix est signée à ', '.', ['Versailles', 'versailles']],
      indice: 'La signature vient après l’armistice de Rethondes.',
      etapes: [
        'Pense à la ville du célèbre château de Louis XIV.',
        'Retiens que la paix y est signée le 28 juin 1919.',
      ],
    },
    {
      ...P.morts,
      q: 'Combien de morts et disparus la guerre fait-elle pour la France ?',
      a: 'environ 1,4 million',
      wrong: [
        { label: 'environ 1 400', why: 'Ce nombre est mille fois trop petit : la guerre touche tout le pays.' },
        { label: 'environ 14 000', why: 'Ce nombre est cent fois trop petit : le bilan est bien plus lourd.' },
        { label: 'environ 140 millions', why: 'C’est bien plus que toute la population de la France.' },
      ],
      gap: ['Pour la France, la guerre fait environ 1,4 ', ' de morts et disparus.', ['million', 'millions']],
      indice: 'Le bilan est terrible pour tout le pays.',
      etapes: [
        'Imagine un pays où presque chaque village perd des habitants.',
        'Compte en millions : un million, c’est mille fois mille.',
      ],
    },
    {
      ...P.morts,
      q: 'Combien de morts et disparus la guerre fait-elle dans tous les pays réunis ?',
      a: 'plus de 9 millions',
      wrong: [
        { label: 'environ 9 000', why: 'Ce nombre est mille fois trop petit pour une guerre mondiale.' },
        { label: 'environ 90 000', why: 'Ce nombre est cent fois trop petit pour une guerre mondiale.' },
        { label: 'environ 900 millions', why: 'C’est cent fois trop grand.' },
      ],
      gap: [
        'Dans tous les pays réunis, plus de 9 ',
        ' de personnes meurent ou disparaissent.',
        ['millions', 'million'],
      ],
      indice: 'La guerre est mondiale : le bilan est immense.',
      etapes: [
        'Pense que cette guerre oppose de nombreux pays dans le monde.',
        'Compare : la France seule compte déjà 1,4 million de victimes.',
      ],
    },
    {
      ...P.civils,
      q: 'Comment appelle-t-on les personnes qui ne sont pas soldats ?',
      a: 'les civils',
      wrong: [
        { label: 'les poilus', why: 'Les poilus sont des soldats.' },
        { label: 'les alliés', why: 'Les alliés sont des pays qui combattent ensemble.' },
        { label: 'les combattants', why: 'Les combattants sont justement ceux qui font la guerre.' },
      ],
      gap: ['Les personnes qui ne sont pas soldats s’appellent les ', '.', ['civils']],
      indice: 'Les enfants du village en font partie.',
      etapes: [
        'Pense aux familles qui restent loin des combats.',
        'Retiens que la violence de la guerre les touche aussi.',
      ],
    },
  ],
  paires3: [
    ['Un armistice', 'un arrêt des combats'],
    ['Un poilu', 'un soldat français'],
    ['1916', 'la bataille de Verdun'],
  ],
  paires5: [
    ['Un armistice', 'un arrêt des combats'],
    ['Un poilu', 'un soldat français'],
    ['1916', 'la bataille de Verdun'],
    ['1917', 'les États-Unis entrent en guerre'],
    ['1919', 'la paix de Versailles'],
  ],
  ordre: {
    reperes: FRISE_PREMIERE.map((r) => r.label),
    reponse: '1914, 1916, 1917, 1918, puis 1919',
    indice: 'Le début de la guerre vient en premier.',
    etapes: [
      'Place le début en 1914, puis Verdun en 1916.',
      'Place les États-Unis en 1917. Termine par l’armistice puis la paix.',
    ],
  },
  libres: [
    {
      ...P.verdun,
      q: 'Écris le nom de la ville d’une grande bataille de 1916.',
      accepted: ['Verdun', 'à Verdun'],
      traps: [
        { text: 'Versailles', why: 'À Versailles, on signe la paix en 1919.' },
        { text: 'Rethondes', why: 'À Rethondes, on signe l’armistice en 1918.' },
      ],
      indice: 'Son nom finit par « dun ».',
      etapes: ['Pense à la longue bataille de février à décembre 1916.', 'Cherche cette ville de l’est de la France.'],
    },
    {
      ...P.poilus,
      q: 'Écris le surnom des soldats français de la Grande Guerre.',
      accepted: ['poilus', 'les poilus', 'poilu', 'le poilu'],
      traps: [
        { text: 'grognards', why: 'Les grognards sont des soldats de Napoléon.' },
        { text: 'résistants', why: 'On parle de résistants pendant la Seconde Guerre mondiale.' },
      ],
      indice: 'Le mot commence par « po ».',
      etapes: ['Pense aux soldats qui vivent dans les tranchées.', 'Cherche leur surnom familier, connu dès 1915.'],
    },
    {
      ...P.cessez,
      q: 'Écris l’année où les combats de la Grande Guerre s’arrêtent.',
      accepted: an('1918'),
      traps: [
        { text: '1914', why: 'En 1914, la guerre commence.' },
        { text: '1919', why: 'En 1919, on signe la paix, après l’arrêt des combats.' },
      ],
      indice: 'C’est quatre ans après le début.',
      etapes: ['Pars de 1914, l’année du début.', 'Ajoute les quatre années de combats.'],
    },
    {
      ...P.etatsUnis,
      q: 'Écris le nom du pays, capitale Washington, qui entre en guerre en 1917.',
      accepted: ETATS_UNIS,
      traps: [
        { text: 'Royaume-Uni', why: 'Le Royaume-Uni est engagé dans la guerre dès 1914.' },
        { text: 'Russie', why: 'La Russie est engagée dans la guerre dès 1914.' },
      ],
      indice: 'Son nom commence par « É ».',
      etapes: [
        'Cherche le grand pays situé de l’autre côté de l’océan Atlantique.',
        'Souviens-toi qu’il rejoint la guerre en 1917.',
      ],
    },
    {
      ...P.versailles,
      q: 'Écris le nom de la ville où la paix est signée en 1919.',
      accepted: ['Versailles', 'à Versailles'],
      traps: [
        { text: 'Verdun', why: 'Verdun est le lieu d’une bataille en 1916.' },
        { text: 'Rethondes', why: 'À Rethondes, on signe l’armistice en 1918.' },
      ],
      indice: 'Son nom commence par « Vers ».',
      etapes: ['Pense à la signature du 28 juin 1919.', 'Cherche la ville du célèbre château des rois.'],
    },
  ],
  docs: [
    {
      title: 'Le journal de Jeanne',
      lines: [
        '1914 : le père de Jeanne part à la guerre.',
        'Ses camarades et lui ont un surnom très connu.',
        'À la maison, Jeanne attend des nouvelles.',
        'En novembre 1918, les combats s’arrêtent enfin.',
      ],
      qs: [
        {
          ...P.poilus,
          q: 'Écris le surnom dont parle la ligne 2.',
          accepted: ['poilus', 'les poilus', 'poilu', 'le poilu'],
          traps: [
            { text: 'civils', why: 'Les civils ne sont pas soldats.' },
            { text: 'grognards', why: 'Les grognards sont des soldats de Napoléon.' },
          ],
          indice: 'Ce surnom commence par « po ».',
          etapes: [
            'Relis les lignes 1 et 2 : le père est soldat.',
            'Cherche le surnom des soldats français de cette guerre.',
          ],
        },
        {
          ...P.civils,
          q: 'Jeanne n’est pas soldat. Écris le nom donné aux gens qui ne combattent pas.',
          accepted: [
            'civils',
            'civil',
            'les civils',
            'un civil',
            'une civile',
            'civile',
            'des civils',
            'civiles',
            'les civiles',
            'des civiles',
          ],
          traps: [
            { text: 'poilus', why: 'Les poilus sont des soldats.' },
            { text: 'combattants', why: 'Jeanne ne combat pas.' },
          ],
          indice: 'Le mot commence par « ci ».',
          etapes: [
            'Relis la ligne 3 : Jeanne reste à la maison.',
            'Cherche le nom des personnes qui ne combattent pas.',
          ],
        },
        {
          ...P.armistice,
          q: 'En ligne 4, les combats cessent. Écris le nom de l’accord signé alors.',
          accepted: ['armistice', 'l’armistice', 'un armistice', 'l’armistice de 1918'],
          traps: [
            { text: 'traité', why: 'Le traité de paix est signé plus tard, en 1919.' },
            { text: 'victoire', why: 'La question porte sur l’accord qui arrête les combats.' },
          ],
          indice: 'Le mot commence par « ar ».',
          etapes: [
            'Relis la ligne 4 : les combats cessent.',
            'Cherche l’accord qui suspend les combats avant la paix.',
          ],
        },
      ],
    },
    {
      title: 'La ville de Louis',
      lines: [
        'En 1914, la guerre commence. Louis habite à Lens.',
        'En 1918, sa ville est détruite.',
        'Les habitants devront la reconstruire.',
      ],
      qs: [
        {
          ...P.dates1418,
          q: 'Calcule combien d’années séparent les dates des lignes 1 et 2.',
          accepted: ['4', 'quatre', '4 ans', 'quatre ans'],
          traps: [
            { text: '5', why: 'Calcule 1918 moins 1914, sans compter une année en plus.' },
            { text: '1918', why: '1918 est une année, pas une durée.' },
          ],
          indice: 'Fais une soustraction avec les deux années.',
          etapes: ['Relis les deux dates : 1914 et 1918.', 'Calcule la dernière année moins la première.'],
        },
        {
          ...P.versailles,
          q: 'Écris l’année où la paix est ensuite signée à Versailles.',
          accepted: an('1919'),
          traps: [
            { text: '1918', why: 'En 1918, on signe seulement l’armistice.' },
            { text: '1920', why: 'La paix est signée avant cette année.' },
          ],
          indice: 'La paix vient après l’arrêt des combats.',
          etapes: ['Relis la ligne 2 et note l’année.', 'Ajoute un an pour trouver la signature de la paix.'],
        },
      ],
    },
    {
      title: 'Le wagon',
      lines: [
        'La classe de Nora regarde la photo d’un wagon, dans une forêt.',
        'C’est là, en novembre 1918, que l’on signe un accord.',
        'Les combats s’arrêtent le même jour.',
      ],
      qs: [
        {
          ...P.cessez,
          q: 'Écris le jour de novembre dont parle la ligne 3.',
          accepted: ONZE,
          traps: [
            { text: '8', why: 'Le 8 est lié au mois de mai.' },
            { text: '14', why: 'Le 14 juillet est la fête nationale.' },
          ],
          indice: 'Des cérémonies ont lieu ce jour-là devant les monuments.',
          etapes: [
            'Relis les lignes 2 et 3 : un accord, puis le silence.',
            'Pense au jour de novembre des cérémonies.',
          ],
        },
        {
          ...P.rethondes,
          q: 'Écris le nom de l’accord signé dans ce wagon.',
          accepted: ['armistice', 'l’armistice', 'un armistice', 'l’armistice de 1918'],
          traps: [
            { text: 'traité de Versailles', why: 'Ce traité est signé à Versailles, en 1919.' },
            { text: 'traité de Rome', why: 'Ce traité concerne l’Europe, en 1957.' },
          ],
          indice: 'Le mot commence par « ar ».',
          etapes: ['Relis la ligne 3 : les combats s’arrêtent.', 'Cherche l’accord signé dans le wagon de Rethondes.'],
        },
      ],
    },
  ],
};

const FRISE_SECONDE: readonly Repere[] = [
  { ...P.pologne, label: 'L’Allemagne envahit la Pologne', date: '1939' },
  { ...P.appel, label: 'Le général de Gaulle appelle à combattre', date: '1940' },
  { ...P.victoire, label: 'La guerre finit en Europe', date: '1945' },
];

const seconde: NotionCm2 = {
  id: 'hcm2-seconde-guerre',
  title: 'La Seconde Guerre mondiale',
  memo: [
    'La **Seconde Guerre mondiale** (1939-1945) commence quand l’Allemagne envahit la Pologne.',
    'Après 1940, la **France combattante** et la **Résistance** refusent la **collaboration**.',
    'Pendant cette guerre, les nazis commettent la **Shoah**, le génocide des Juifs.',
  ],
  sens: {
    type: 'histoire',
    text: 'En 1948, un traité des Nations unies définit le crime de génocide.',
    source: P.genocideDefini.source,
    citation:
      "La Convention pour la prévention et la répression du crime de génocide des Nations unies, adoptée le 9 décembre 1948, est le premier traité relatif aux droits de l'Homme adopté par l'Assemblée générale des Nations unies. Elle donne une définition juridique du crime de génocide.",
  },
  frise: FRISE_SECONDE,
  faits: [
    {
      ...P.pologne,
      q: 'Quel pays l’Allemagne envahit-elle en septembre 1939 ?',
      a: 'la Pologne',
      wrong: [
        { label: 'le Japon', why: 'Le Japon est en Asie, très loin de l’Allemagne.' },
        { label: 'les États-Unis', why: 'Les États-Unis sont de l’autre côté de l’océan Atlantique.' },
        { label: 'l’Italie', why: 'En 1939, l’Allemagne envahit un pays situé à l’est, pas l’Italie.' },
      ],
      gap: ['En septembre 1939, l’Allemagne envahit la ', '.', ['Pologne', 'pologne']],
      indice: 'C’est un voisin de l’Allemagne, à l’est.',
      etapes: [
        'Regarde à l’est de l’Allemagne sur une carte d’Europe.',
        'Retiens que cette invasion ouvre la guerre, en septembre 1939.',
      ],
    },
    {
      ...P.appel,
      q: 'Qui appelle, le 18 juin 1940, à poursuivre le combat ?',
      a: 'le général de Gaulle',
      wrong: [
        { label: 'Napoléon Bonaparte', why: 'Napoléon vit bien avant, au temps de la Révolution et de l’Empire.' },
        { label: 'le maréchal Pétain', why: 'Le 17 juin 1940, Pétain annonce au contraire la fin des combats.' },
        { label: 'Jean Moulin', why: 'Jean Moulin unit la Résistance un peu plus tard.' },
      ],
      gap: ['Le 18 juin 1940, le général de ', ' parle à la radio de Londres.', ['Gaulle', 'gaulle']],
      indice: 'Ce général parle depuis Londres.',
      etapes: [
        'Pense au chef qui refuse la défaite et part en Angleterre.',
        'Retiens qu’il demande aux soldats de le rejoindre.',
      ],
    },
    {
      ...P.combattante,
      q: 'En 1942, quel nouveau nom prend la France libre ?',
      a: 'la France combattante',
      wrong: [
        { label: 'la collaboration', why: 'La collaboration aide l’occupant : la France libre le combat.' },
        { label: 'le régime de Vichy', why: 'Le régime de Vichy est dirigé par le maréchal Pétain.' },
        { label: 'l’Occupation', why: 'L’Occupation est la présence de l’armée ennemie.' },
      ],
      gap: ['En 1942, la France libre devient la France ', '.', ['combattante']],
      indice: 'Son nouveau nom montre qu’elle continue la lutte.',
      etapes: [
        'Pense à la France libre, créée par le général de Gaulle.',
        'Retiens qu’elle change de nom en juillet 1942.',
      ],
    },
    {
      ...P.vichy,
      q: 'Qui dirige le gouvernement au début du régime de Vichy ?',
      a: 'le maréchal Pétain',
      wrong: [
        { label: 'Napoléon Bonaparte', why: 'Napoléon vit bien avant, au temps de la Révolution et de l’Empire.' },
        { label: 'le général de Gaulle', why: 'De Gaulle refuse la défaite et agit depuis Londres.' },
        { label: 'Jean Moulin', why: 'Jean Moulin est un résistant.' },
      ],
      gap: ['Le régime de Vichy est dirigé par le maréchal ', '.', ['Pétain', 'pétain', 'Petain', 'petain']],
      indice: 'Il annonce la fin des combats en juin 1940.',
      etapes: [
        'Pense au chef du gouvernement de Vichy, en 1940.',
        'Souviens-toi : le 17 juin 1940, il annonce la fin des combats.',
      ],
    },
    {
      ...P.collaboration,
      q: 'Comment appelle-t-on le fait de se mettre au service de l’occupant ?',
      a: 'la collaboration',
      wrong: [
        { label: 'la Résistance', why: 'Résister, c’est au contraire lutter contre l’occupant.' },
        { label: 'la Libération', why: 'La Libération met fin à l’Occupation.' },
        { label: 'l’armistice', why: 'Un armistice est un arrêt des combats.' },
      ],
      gap: ['Se mettre au service de l’occupant, c’est la ', '.', ['collaboration']],
      indice: 'Le mot évoque un travail fait avec l’ennemi.',
      etapes: [
        'Pense au choix du régime de Vichy envers l’Allemagne.',
        'Retiens que ce choix aide l’occupant. La Résistance le combat.',
      ],
    },
    {
      ...P.moulin,
      q: 'Qui doit, en 1943, rassembler toute la Résistance ?',
      a: 'Jean Moulin',
      wrong: [
        { label: 'Louis XVI', why: 'Louis XVI est un roi du XVIIIe siècle.' },
        { label: 'Robert Schuman', why: 'Robert Schuman est connu pour la construction de l’Europe.' },
        { label: 'le maréchal Pétain', why: 'Pétain dirige le régime de Vichy.' },
      ],
      gap: ['En 1943, Jean ', ' doit rassembler la Résistance.', ['Moulin', 'moulin']],
      indice: 'Cet ancien préfet agit pour de Gaulle.',
      etapes: [
        'Pense au résistant envoyé par le général de Gaulle.',
        'Retiens qu’il réunit les groupes secrets de résistants.',
      ],
    },
    {
      ...P.motShoah,
      q: 'Quel mot désigne le génocide des Juifs par les nazis ?',
      a: 'la Shoah',
      wrong: [
        { label: 'l’Occupation', why: 'L’Occupation est la présence de l’armée ennemie dans un pays.' },
        { label: 'le Débarquement', why: 'Le Débarquement est l’arrivée des Alliés en 1944.' },
        { label: 'la collaboration', why: 'La collaboration est le fait de servir l’occupant.' },
      ],
      gap: ['L’école préfère le mot « ', ' » au mot « Holocauste ».', ['Shoah', 'shoah']],
      indice: 'C’est le mot choisi pour ce crime contre les Juifs.',
      etapes: [
        'Pense aux millions de Juifs tués par l’Allemagne nazie.',
        'Retiens que l’école préfère un mot à « Holocauste ».',
      ],
    },
    {
      ...P.roms,
      q: 'En plus des Juifs, quelle population les nazis exterminent-ils aussi ?',
      a: 'les Roms',
      wrong: [
        {
          label: 'les Britanniques',
          why: 'Les Britanniques combattent l’Allemagne : ils ne subissent pas de génocide.',
        },
        {
          label: 'les Américains',
          why: 'Les Américains combattent avec les Alliés : ils ne subissent pas de génocide.',
        },
        { label: 'les soldats alliés', why: 'Ce sont des combattants : on cherche une population persécutée.' },
      ],
      gap: [
        'En plus des Juifs, un autre peuple subit un génocide : les ',
        '.',
        ['Roms', 'roms', 'Tsiganes', 'tsiganes', 'Tziganes', 'tziganes'],
      ],
      indice: 'Ce peuple vit dans plusieurs pays d’Europe.',
      etapes: [
        'Pense aux autres victimes des persécutions nazies.',
        'Retiens : plus de 500 000 personnes de ce peuple sont exterminées.',
      ],
    },
    {
      ...P.victoire,
      q: 'Quel jour de 1945 la guerre finit-elle en Europe ?',
      a: 'le 8 mai',
      wrong: [
        { label: 'le 11 novembre', why: 'Le 11 novembre rappelle la fin de la guerre de 1914-1918.' },
        { label: 'le 14 juillet', why: 'Le 14 juillet est la fête nationale.' },
        { label: 'le 18 juin', why: 'Le 18 juin rappelle l’appel du général de Gaulle en 1940.' },
      ],
      gap: ['La guerre finit en Europe le 8 ', ' 1945.', ['mai']],
      indice: 'C’est un jour férié de printemps.',
      etapes: [
        'Pense à la victoire des Alliés sur l’Allemagne nazie.',
        'Retiens que c’est un jour de printemps, en 1945.',
      ],
    },
    {
      ...P.japon,
      q: 'Quel pays signe sa capitulation le 2 septembre 1945 ?',
      a: 'le Japon',
      wrong: [
        { label: 'la Pologne', why: 'La Pologne est envahie au début de la guerre.' },
        { label: 'la France', why: 'La France fait partie des vainqueurs en 1945.' },
        { label: 'l’Allemagne', why: 'L’Allemagne capitule plus tôt, en mai 1945.' },
      ],
      gap: ['Le 2 septembre 1945, la capitulation du ', ' termine la guerre.', ['Japon', 'japon']],
      indice: 'La guerre continue en Asie après le mois de mai.',
      etapes: [
        'Pense à la guerre qui continue en Asie.',
        'Retiens : la capitulation, c’est le fait de s’avouer vaincu.',
      ],
    },
  ],
  paires3: [
    ['La Résistance', 'la lutte contre l’occupant'],
    ['La collaboration', 'l’aide à l’occupant'],
    ['La Shoah', 'le génocide des Juifs'],
  ],
  paires5: [
    ['La Résistance', 'la lutte contre l’occupant'],
    ['La collaboration', 'l’aide à l’occupant'],
    ['La Shoah', 'le génocide des Juifs'],
    ['Vichy', 'le régime du maréchal Pétain'],
    ['8 mai 1945', 'la victoire en Europe'],
  ],
  ordre: {
    reperes: FRISE_SECONDE.map((r) => r.label),
    reponse: '1939, 1940, puis 1945',
    indice: 'La guerre commence avant la défaite de la France.',
    etapes: [
      'Place l’invasion de la Pologne en premier, en 1939.',
      'Place l’appel en 1940. Termine par la fin en 1945.',
    ],
  },
  libres: [
    {
      ...P.appel,
      q: 'Écris le nom de la ville d’où parle de Gaulle le 18 juin 1940.',
      accepted: ['Londres', 'à Londres'],
      traps: [
        { text: 'Paris', why: 'Paris va être occupée : de Gaulle est parti en Angleterre.' },
        { text: 'Vichy', why: 'Vichy est la ville du régime de Pétain.' },
      ],
      indice: 'Son nom commence par « Lon ».',
      etapes: [
        'Pense au pays où de Gaulle part en 1940.',
        'Cherche la ville d’où la radio anglaise diffuse son appel.',
      ],
    },
    {
      ...P.clandestins,
      q: 'Écris le nom de la lutte secrète contre l’occupant.',
      accepted: RESISTANCE,
      traps: [
        { text: 'collaboration', why: 'La collaboration, c’est aider l’occupant : c’est l’inverse.' },
        { text: 'Occupation', why: 'L’Occupation est la présence de l’armée ennemie.' },
      ],
      indice: 'Le mot commence par « Ré ».',
      etapes: ['Pense aux journaux interdits publiés en secret.', 'Cherche le nom donné à cette lutte cachée.'],
    },
    {
      ...P.debarquement,
      q: 'Écris le nom de la région où les Alliés débarquent en juin 1944.',
      accepted: ['Normandie', 'la Normandie', 'en Normandie'],
      traps: [
        { text: 'Bretagne', why: 'Le débarquement du 6 juin 1944 a lieu en Normandie, pas en Bretagne.' },
        { text: 'Alsace', why: 'L’Alsace n’a pas de côte sur la mer.' },
      ],
      indice: 'Ses plages sont au nord-ouest de la France.',
      etapes: ['Pense à une arrivée par la mer, en juin 1944.', 'Cherche la région des plages du Débarquement.'],
    },
    {
      ...P.motShoah,
      q: 'Écris le mot qui désigne le génocide des Juifs.',
      accepted: SHOAH,
      traps: [
        { text: 'Occupation', why: 'L’Occupation est la présence de l’armée ennemie.' },
        { text: 'armistice', why: 'Un armistice arrête les combats.' },
      ],
      indice: 'Le mot commence par « Sh ».',
      etapes: [
        'Pense au crime commis par l’Allemagne nazie contre les Juifs.',
        'Cherche le mot que l’école préfère à « Holocauste ».',
      ],
    },
    {
      ...P.france1939,
      q: 'Écris l’année où la France entre dans cette guerre.',
      accepted: an('1939'),
      traps: [
        { text: '1914', why: '1914 est le début de la Première Guerre mondiale.' },
        { text: '1945', why: '1945 est la fin de la guerre.' },
      ],
      indice: 'C’est l’année de l’invasion de la Pologne.',
      etapes: [
        'Pense au début de la guerre, avec l’invasion de la Pologne.',
        'Retiens que la France entre en guerre en septembre, cette année-là.',
      ],
    },
  ],
  docs: [
    {
      title: 'Le poste de radio',
      lines: [
        'Juin 1940 : l’armée française est battue.',
        'Louis écoute la radio de Londres.',
        'Un général français demande de continuer le combat.',
        'Louis distribue en secret un journal interdit.',
      ],
      qs: [
        {
          ...P.appel,
          q: 'Écris le nom du général de la ligne 3.',
          accepted: [
            'de Gaulle',
            'Gaulle',
            'le général de Gaulle',
            'général de Gaulle',
            'Charles de Gaulle',
            'le général Charles de Gaulle',
            'général Charles de Gaulle',
          ],
          traps: [
            { text: 'Pétain', why: 'Pétain annonce au contraire la fin des combats.' },
            { text: 'Moulin', why: 'Jean Moulin n’est pas général.' },
          ],
          indice: 'Il parle depuis Londres en juin 1940.',
          etapes: ['Relis la ligne 2 : la radio vient de Londres.', 'Souviens-toi de l’appel du 18 juin 1940.'],
        },
        {
          ...P.clandestins,
          q: 'En ligne 4, Louis agit en secret. Écris le nom de cette lutte.',
          accepted: RESISTANCE,
          traps: [
            { text: 'collaboration', why: 'Un journal interdit lutte contre l’occupant.' },
            { text: 'Occupation', why: 'L’Occupation est la présence de l’ennemi, pas une lutte.' },
          ],
          indice: 'Le mot commence par « Ré ».',
          etapes: ['Relis la ligne 4 : le journal est interdit.', 'Cherche le nom de la lutte contre l’occupant.'],
        },
      ],
    },
    {
      title: 'La famille de Sarah',
      lines: [
        'Paris, juillet 1942, pendant l’Occupation.',
        'Sarah est une enfant juive.',
        'La police française arrête sa famille.',
        'Beaucoup de Juifs seront emmenés de force dans des camps.',
      ],
      qs: [
        {
          ...P.livrer,
          q: 'Cette police sert un régime qui aide l’occupant. Écris la ville qui lui donne son nom.',
          accepted: ['Vichy', 'de Vichy', 'le régime de Vichy', 'régime de Vichy'],
          traps: [
            { text: 'Londres', why: 'À Londres, de Gaulle continue le combat.' },
            { text: 'Paris', why: 'Paris est la ville de la famille, pas le nom du régime.' },
          ],
          indice: 'Ce régime est dirigé par le maréchal Pétain.',
          etapes: [
            'Relis les lignes 1 à 3 : la police est française.',
            'Pense à la ville où s’installe le gouvernement de Pétain.',
          ],
        },
        {
          ...P.shoah,
          q: 'Cette famille est victime des nazis. Écris le nom du génocide des Juifs.',
          accepted: SHOAH,
          traps: [
            { text: 'Occupation', why: 'L’Occupation est la présence de l’armée ennemie.' },
            { text: 'Résistance', why: 'La Résistance lutte contre l’occupant.' },
          ],
          indice: 'Le mot commence par « Sh ».',
          etapes: [
            'Relis la ligne 2 : Sarah est visée parce qu’elle est juive.',
            'Cherche le nom du génocide qui tue des millions de Juifs.',
          ],
        },
      ],
    },
    {
      title: 'Le carnet d’Henri',
      lines: ['En 1939, Henri apprend le début de la guerre.', 'En 1945, il fête la victoire en Europe.'],
      qs: [
        {
          ...P.victoire,
          q: 'Calcule combien d’années séparent les dates des lignes 1 et 2.',
          accepted: ['6', 'six', '6 ans', 'six ans'],
          traps: [
            { text: '5', why: 'Calcule 1945 moins 1939, sans oublier une année.' },
            { text: '1945', why: '1945 est une année, pas une durée.' },
          ],
          indice: 'Fais une soustraction avec les deux années.',
          etapes: ['Relis les deux dates : 1939 et 1945.', 'Calcule la dernière année moins la première.'],
        },
        {
          ...P.victoire,
          q: 'Écris le mois de cette victoire en Europe, en 1945.',
          accepted: ['mai', 'en mai', '8 mai', 'le 8 mai'],
          traps: [
            { text: 'septembre', why: 'En septembre, c’est le Japon qui capitule, en Asie.' },
            { text: 'novembre', why: 'En novembre, on pense à l’armistice de 1918.' },
          ],
          indice: 'Le jour férié tombe au printemps.',
          etapes: ['Relis la ligne 2 : la guerre finit en Europe.', 'Pense au jour férié qui rappelle cette victoire.'],
        },
      ],
    },
  ],
};

const FRISE_EUROPE: readonly Repere[] = [
  { ...P.schuman, label: 'La déclaration de Robert Schuman', date: '1950' },
  { ...P.ceca, label: 'La naissance de la CECA', date: '1951' },
  { ...P.rome, label: 'Le traité de Rome', date: '1957' },
  { ...P.maastricht, label: 'Le traité de Maastricht', date: '1992' },
];

const europe: NotionCm2 = {
  id: 'hcm2-construction-europeenne',
  title: 'La construction européenne',
  memo: [
    'Après les guerres, des pays d’Europe veulent construire la **paix**.',
    'En 1950, Robert Schuman propose de mettre en commun charbon et **acier**.',
    'La **CECA** (1951), le traité de Rome (1957) puis Maastricht (1992) bâtissent l’**Union européenne**.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'L’hymne européen n’a pas de paroles : sa musique évoque la liberté, la paix et la solidarité.',
    source: P.hymneSansParoles.source,
    citation:
      "Cet hymne sans paroles évoque, grâce au langage universel de la musique, les idéaux de liberté, de paix et de solidarité incarnés par l'Europe.",
  },
  frise: FRISE_EUROPE,
  faits: [
    {
      ...P.paix,
      q: 'Après 1945, pourquoi des pays d’Europe veulent-ils s’unir ?',
      a: 'pour mettre fin aux guerres',
      wrong: [
        { label: 'pour avoir un seul roi', why: 'L’Europe n’est pas un royaume.' },
        { label: 'pour supprimer toutes les langues', why: 'L’union ne vise pas à supprimer les langues.' },
        {
          label: 'pour préparer une nouvelle guerre',
          why: 'C’est le contraire : ils veulent éviter un nouveau conflit.',
        },
      ],
      gap: ['Après 1945, des pays d’Europe s’unissent pour arrêter les guerres et vivre en ', '.', ['paix']],
      indice: 'Pense à ce que l’Europe vient de vivre.',
      etapes: [
        'Pense aux deux guerres mondiales qui viennent de ravager l’Europe.',
        'Retiens que les pays veulent empêcher un nouveau conflit.',
      ],
    },
    {
      ...P.schuman,
      q: 'Qui propose, le 9 mai 1950, de réunir le charbon et l’acier ?',
      a: 'Robert Schuman',
      wrong: [
        { label: 'Jules Ferry', why: 'Jules Ferry est lié à l’école de la République, bien avant.' },
        { label: 'Jean Moulin', why: 'Jean Moulin est un résistant de la Seconde Guerre mondiale.' },
        { label: 'Charles de Gaulle', why: 'De Gaulle est connu pour l’appel du 18 juin 1940.' },
      ],
      gap: ['La déclaration du 9 mai 1950 est prononcée par Robert ', '.', ['Schuman', 'schuman']],
      indice: 'Il est alors ministre des affaires étrangères.',
      etapes: [
        'Pense au ministre français qui parle le 9 mai 1950.',
        'Retiens que sa proposition lance la construction de l’Europe.',
      ],
    },
    {
      ...P.six,
      q: 'Combien de pays réunit la CECA à ses débuts ?',
      a: 'six pays',
      wrong: [
        { label: 'deux pays', why: 'La France et l’Allemagne ne sont pas seules.' },
        { label: 'vingt-sept pays', why: 'L’Union s’est agrandie bien plus tard.' },
        { label: 'douze pays', why: 'Douze est le nombre d’étoiles du drapeau, pas des fondateurs.' },
      ],
      gap: ['Au départ, la CECA réunit ', ' pays.', ['six', '6']],
      indice: 'Pense aux premiers pays réunis, bien moins nombreux qu’aujourd’hui.',
      etapes: ['Compte l’Allemagne, la France, l’Italie et les Pays-Bas.', 'Ajoute la Belgique et le Luxembourg.'],
    },
    {
      ...P.rome,
      q: 'Quel traité crée la CEE en 1957 ?',
      a: 'le traité de Rome',
      wrong: [
        { label: 'l’édit de Nantes', why: 'L’édit de Nantes est un texte d’un roi, bien plus ancien.' },
        { label: 'le traité de Versailles', why: 'Le traité de Versailles met fin à la Grande Guerre en 1919.' },
        { label: 'le traité de Maastricht', why: 'Maastricht arrive plus tard, en 1992.' },
      ],
      gap: ['En 1957, la CEE est créée par le traité de ', '.', ['Rome', 'rome']],
      indice: 'Il arrive quelques années après la CECA.',
      etapes: ['Pense au traité signé en 1957 en Italie.', 'Retiens qu’il porte le nom de la capitale italienne.'],
    },
    {
      ...P.union,
      q: 'Quel traité crée officiellement l’Union européenne ?',
      a: 'le traité de Maastricht',
      wrong: [
        { label: 'le traité de Versailles', why: 'Il met fin à la Grande Guerre en 1919.' },
        { label: 'le traité de Rome', why: 'Rome crée la CEE en 1957, avant l’Union.' },
        { label: 'la déclaration Schuman', why: 'C’est une proposition de 1950, pas un traité.' },
      ],
      gap: ['L’Union européenne est créée par le traité de ', '.', ['Maastricht', 'maastricht']],
      indice: 'Il est signé aux Pays-Bas en 1992.',
      etapes: ['Pense au traité signé en 1992 aux Pays-Bas.', 'Retiens qu’il s’applique à partir de 1993.'],
    },
    {
      ...P.drapeau,
      q: 'Combien d’étoiles dorées compte le drapeau européen ?',
      a: '12',
      wrong: [
        { label: '50', why: 'Le cercle compte beaucoup moins d’étoiles.' },
        { label: '6', why: 'Six est le nombre des pays fondateurs.' },
        { label: '27', why: 'Le nombre d’étoiles ne suit pas le nombre de pays.' },
      ],
      gap: ['Le drapeau européen porte un cercle de ', ' étoiles dorées.', ['12', 'douze']],
      indice: 'Ce nombre ne change pas quand un nouveau pays arrive.',
      etapes: [
        'Imagine un drapeau bleu avec un cercle d’étoiles dorées.',
        'Compte une douzaine d’étoiles : le nombre ne change pas avec les pays.',
      ],
    },
    {
      ...P.devise,
      q: 'Quelle est la devise de l’Union européenne ?',
      a: '« Unie dans la diversité »',
      wrong: [
        { label: '« Liberté, Égalité, Fraternité »', why: 'C’est la devise de la République française.' },
        { label: '« Chacun pour soi »', why: 'L’Union cherche au contraire à rassembler.' },
        { label: '« Tous pareils »', why: 'La devise parle de pays différents mais unis.' },
      ],
      gap: ['La devise européenne est « Unie dans la ', ' ».', ['diversité', 'diversite']],
      indice: 'Elle dit que les pays sont différents et réunis.',
      etapes: [
        'Pense à des pays différents qui avancent ensemble.',
        'Retiens le mot qui veut dire « le fait d’être différents ».',
      ],
    },
    {
      ...P.hymne,
      q: 'Qui a composé la musique de l’hymne européen ?',
      a: 'Beethoven',
      wrong: [
        { label: 'Louis XIV', why: 'Louis XIV est un roi, pas le compositeur de cette musique.' },
        { label: 'Victor Hugo', why: 'Victor Hugo est un écrivain.' },
        { label: 'Mozart', why: 'La musique vient de la Neuvième symphonie d’un autre compositeur.' },
      ],
      gap: ['La musique de l’hymne européen est de Ludwig van ', '.', ['Beethoven', 'beethoven']],
      indice: 'Il a écrit la Neuvième symphonie.',
      etapes: [
        'Pense au compositeur de la célèbre Neuvième symphonie.',
        'Retiens qu’il met en musique « l’Ode à la joie ».',
      ],
    },
  ],
  paires3: [
    ['La CECA', 'le charbon et l’acier'],
    ['La CEE', 'le traité de Rome'],
    ['Le 9 mai', 'la fête de l’Europe'],
  ],
  paires5: [
    ['La CECA', 'le charbon et l’acier'],
    ['La CEE', 'le traité de Rome'],
    ['Le 9 mai', 'la fête de l’Europe'],
    ['Maastricht', 'la naissance de l’Union'],
    ['L’euro', 'une monnaie commune'],
  ],
  ordre: {
    reperes: FRISE_EUROPE.map((r) => r.label),
    reponse: '1950, 1951, 1957, puis 1992',
    indice: 'La déclaration vient avant les traités.',
    etapes: [
      'Place la déclaration en 1950, puis la CECA en 1951.',
      'Place Rome en 1957. Termine par Maastricht en 1992.',
    ],
  },
  libres: [
    {
      ...P.euro,
      q: 'Écris le nom de la monnaie commune lancée en 1999.',
      accepted: ['euro', 'l’euro', 'un euro', 'euros', 'les euros'],
      traps: [
        { text: 'franc', why: 'Le franc est l’ancienne monnaie de la France.' },
        { text: 'dollar', why: 'Le dollar est la monnaie des États-Unis.' },
      ],
      indice: 'Le mot commence par « eu ».',
      etapes: ['Pense à la monnaie que tu utilises aujourd’hui en France.', 'Retiens qu’elle apparaît en 1999.'],
    },
    {
      ...P.journeeEurope,
      q: 'Écris le mois où l’on célèbre l’Europe, le 9.',
      accepted: ['mai', 'en mai', 'le 9 mai', '9 mai'],
      traps: [
        { text: 'novembre', why: 'En novembre, on se souvient de l’armistice de 1918.' },
        { text: 'juillet', why: 'En juillet, on fête le 14 juillet.' },
      ],
      indice: 'Ce jour rappelle la déclaration de Schuman.',
      etapes: [
        'Pense à la déclaration de Robert Schuman, en 1950.',
        'Retiens que la Journée de l’Europe rappelle cette date.',
      ],
    },
    {
      ...P.francoAllemand,
      q: 'En 1950, Schuman veut réunir le charbon français et celui d’un voisin. Écris ce pays.',
      accepted: ['Allemagne', 'l’Allemagne'],
      traps: [
        { text: 'Italie', why: 'L’Italie rejoint le projet, mais la proposition nomme un autre voisin.' },
        { text: 'Pologne', why: 'La Pologne ne touche pas la France.' },
      ],
      indice: 'Ce voisin de l’est était un ancien ennemi.',
      etapes: [
        'Cherche le voisin que la France a combattu pendant les deux guerres.',
        'Retiens que Schuman veut unir ces deux anciens ennemis.',
      ],
    },
    {
      ...P.rome,
      q: 'Écris la ville du traité de 1957 qui crée la CEE.',
      accepted: ['Rome', 'à Rome'],
      traps: [
        { text: 'Maastricht', why: 'Le traité de Maastricht date de 1992.' },
        { text: 'Versailles', why: 'Le traité de Versailles date de 1919.' },
      ],
      indice: 'Son nom commence par « Ro ».',
      etapes: ['Pense au traité qui porte le nom d’une capitale.', 'Cherche la grande ville d’Italie.'],
    },
    {
      ...P.maastricht,
      q: 'Écris l’année de la signature du traité de Maastricht.',
      accepted: an('1992'),
      traps: [
        { text: '1993', why: 'En 1993, le traité commence à s’appliquer.' },
        { text: '1957', why: 'En 1957, on signe le traité de Rome.' },
      ],
      indice: 'C’est dans les années 1990.',
      etapes: ['Pense que ce traité crée l’Union européenne.', 'Retiens l’année qui précède son application en 1993.'],
    },
  ],
  docs: [
    {
      title: 'Le charbon en commun',
      lines: [
        'En 1950, l’Europe sort à peine d’une terrible guerre.',
        'Un ministre français propose une idée neuve.',
        'La France et un voisin partageraient charbon et acier.',
        'Ainsi, aucun ne préparerait seul des armes contre l’autre.',
      ],
      qs: [
        {
          ...P.schuman,
          q: 'Écris le nom de famille du ministre de la ligne 2.',
          accepted: ['Schuman', 'Robert Schuman'],
          traps: [
            { text: 'Moulin', why: 'Jean Moulin est un résistant de la guerre.' },
            { text: 'Ferry', why: 'Jules Ferry vit bien avant, au temps de la IIIe République.' },
          ],
          indice: 'Son prénom est Robert.',
          etapes: ['Relis la ligne 1 et note l’année.', 'Souviens-toi du ministre de la déclaration du 9 mai.'],
        },
        {
          ...P.francoAllemand,
          q: 'Écris le nom du voisin de la ligne 3.',
          accepted: ['Allemagne', 'l’Allemagne'],
          traps: [
            { text: 'Italie', why: 'L’idée de 1950 réunit d’abord la France et un autre pays.' },
            { text: 'Espagne', why: 'L’Espagne ne fait pas partie des six premiers pays.' },
          ],
          indice: 'C’était un ancien ennemi de la France.',
          etapes: [
            'Relis les lignes 3 et 4 : des armes contre l’autre.',
            'Cherche le pays combattu pendant les deux guerres mondiales.',
          ],
        },
      ],
    },
    {
      title: 'La classe en fête',
      lines: [
        'La classe de Nora fête l’Europe au printemps.',
        'Elle dessine un drapeau bleu avec des étoiles dorées.',
        'Un élève joue l’hymne européen.',
      ],
      qs: [
        {
          ...P.drapeau,
          q: 'Écris combien d’étoiles la classe doit dessiner.',
          accepted: ['12', 'douze', '12 étoiles', 'douze étoiles'],
          traps: [
            { text: '6', why: 'Six est le nombre des pays fondateurs.' },
            { text: '27', why: 'Les étoiles ne comptent pas les pays.' },
          ],
          indice: 'Ce nombre ne dépend pas des pays de l’Union.',
          etapes: ['Relis la ligne 2 : un drapeau bleu.', 'Souviens-toi du cercle d’étoiles, signe d’unité.'],
        },
        {
          ...P.hymne,
          q: 'Écris le nom du compositeur de la musique de la ligne 3.',
          accepted: ['Beethoven', 'Ludwig van Beethoven', 'van Beethoven'],
          traps: [
            { text: 'Mozart', why: 'La musique vient d’un autre compositeur.' },
            { text: 'Hugo', why: 'Victor Hugo est un écrivain.' },
          ],
          indice: 'Il a écrit la Neuvième symphonie.',
          etapes: ['Relis la ligne 3 : l’hymne est joué.', 'Pense à la Neuvième symphonie et à son compositeur.'],
        },
      ],
    },
    {
      title: 'Les grandes étapes',
      lines: [
        'En 1951, des pays créent la CECA.',
        'En 1957, ils signent un traité et créent la CEE.',
        'Plus tard, une monnaie commune apparaît.',
      ],
      qs: [
        {
          ...P.rome,
          q: 'Calcule combien d’années séparent les dates des lignes 1 et 2.',
          accepted: ['6', 'six', '6 ans', 'six ans'],
          traps: [
            { text: '7', why: 'Calcule 1957 moins 1951, sans année en plus.' },
            { text: '1957', why: '1957 est une année, pas une durée.' },
          ],
          indice: 'Fais une soustraction avec les deux années.',
          etapes: ['Relis les dates : 1951 et 1957.', 'Calcule la deuxième année moins la première.'],
        },
        {
          ...P.euro,
          q: 'Écris le nom de la monnaie de la ligne 3.',
          accepted: ['euro', 'l’euro', 'un euro', 'euros', 'les euros'],
          traps: [
            { text: 'franc', why: 'Le franc est l’ancienne monnaie de la France.' },
            { text: 'dollar', why: 'Le dollar est la monnaie des États-Unis.' },
          ],
          indice: 'Le mot commence par « eu ».',
          etapes: [
            'Relis la ligne 3 : une monnaie commune.',
            'Pense aux pièces que l’on utilise aujourd’hui en France.',
          ],
        },
      ],
    },
  ],
};

const FRISE_MEMOIRE: readonly Repere[] = [
  { ...P.rethondes, label: 'L’armistice est signé à Rethondes', date: '1918' },
  { ...P.inconnu, label: 'Le Soldat inconnu est enterré à Paris', date: '1921' },
  { ...P.victoire, label: 'La victoire sur l’Allemagne nazie', date: '1945' },
];

const memoire: NotionCm2 = {
  id: 'hcm2-lieux-memoire',
  title: 'Les lieux de mémoire des deux guerres',
  memo: [
    'Un **lieu de mémoire**, comme la tombe du **Soldat inconnu** (1921), garde le souvenir.',
    'Le 11 novembre rappelle l’armistice de 1918, le 8 mai la victoire de 1945.',
    'Le 27 mai honore la Résistance ; le 27 janvier rappelle **Auschwitz** et les génocides.',
  ],
  sens: {
    type: 'usage',
    text: 'Cela t’aide à comprendre les cérémonies du 11 novembre devant les monuments aux morts.',
    source: P.ceremonies.source,
    citation: 'Chaque année, le 11 novembre donne lieu à des cérémonies devant les monuments aux morts.',
  },
  frise: FRISE_MEMOIRE,
  faits: [
    {
      ...P.definition,
      q: 'Qu’est-ce qu’un lieu de mémoire ?',
      a: 'un lieu choisi pour entretenir le souvenir',
      wrong: [
        {
          label: 'un magasin de souvenirs de vacances',
          why: 'Ce n’est pas un commerce : on y rappelle des événements importants.',
        },
        { label: 'un lieu où l’on oublie le passé', why: 'C’est le contraire : on veut se souvenir.' },
        {
          label: 'une école où l’on apprend par cœur',
          why: 'Le mot « mémoire » désigne ici le souvenir d’événements passés.',
        },
      ],
      gap: ['Dans un lieu de mémoire, on entretient le ', ' du passé.', ['souvenir']],
      indice: 'Pense au sens du mot « mémoire ».',
      etapes: [
        'Pense à un monument ou à un ancien champ de bataille.',
        'Retiens que des personnes choisissent de ne pas oublier ce lieu.',
      ],
    },
    {
      ...P.recueillement,
      q: 'Comment se comporte-t-on dans un lieu de mémoire ?',
      a: 'avec respect et recueillement',
      wrong: [
        { label: 'comme dans un parc d’attractions', why: 'Ce n’est pas un lieu de jeu.' },
        {
          label: 'comme dans une cour de récréation',
          why: 'On n’y crie pas et on n’y joue pas : c’est un lieu de souvenir.',
        },
        { label: 'comme n’importe où, sans faire attention', why: 'Ce n’est pas un endroit comme un autre.' },
      ],
      gap: ['Dans un lieu de mémoire, le silence attentif s’appelle le ', '.', ['recueillement']],
      indice: 'On pense aux disparus avec calme.',
      etapes: [
        'Imagine une visite devant un monument aux morts.',
        'Retiens que l’on y reste calme pour penser aux disparus.',
      ],
    },
    {
      ...P.monuments,
      q: 'Que construit-on dans les communes après la Grande Guerre ?',
      a: 'des monuments aux morts',
      wrong: [
        { label: 'des châteaux forts', why: 'Les châteaux forts datent du Moyen Âge.' },
        { label: 'des arènes romaines', why: 'Les arènes datent de l’Antiquité.' },
        { label: 'des grands magasins', why: 'Les grands magasins sont des commerces, pas des lieux du souvenir.' },
      ],
      gap: ['De 1920 à 1925, on construit des monuments aux ', '.', ['morts', 'Morts']],
      indice: 'Ils rappellent les habitants disparus à la guerre.',
      etapes: [
        'Pense à la grande pierre dressée sur la place du village.',
        'Retiens que de nombreux villages en construisent après 1918.',
      ],
    },
    {
      ...P.inconnu,
      q: 'Sous quel monument de Paris repose le Soldat inconnu ?',
      a: 'l’Arc de Triomphe',
      wrong: [
        { label: 'la tour Eiffel', why: 'La tour Eiffel n’abrite pas de tombe.' },
        { label: 'le château de Versailles', why: 'Versailles est une autre ville, liée aux rois.' },
        { label: 'le Vélodrome d’hiver', why: 'Ce stade est lié à la rafle de 1942.' },
      ],
      gap: ['Le Soldat inconnu repose sous l’Arc de ', '.', ['Triomphe', 'triomphe']],
      indice: 'Une flamme du souvenir brûle à cet endroit.',
      etapes: [
        'Imagine une flamme qui brûle sous un grand arc à Paris.',
        'Retiens que ce soldat y est enterré en 1921.',
      ],
    },
    {
      ...P.mai27,
      q: 'Quelle journée a lieu le 27 mai ?',
      a: 'la Journée nationale de la Résistance',
      wrong: [
        { label: 'la Journée de l’Europe', why: 'La Journée de l’Europe a lieu le 9 mai.' },
        { label: 'la fête nationale', why: 'La fête nationale est le 14 juillet.' },
        { label: 'la fête de l’armistice', why: 'L’armistice est rappelé le 11 novembre.' },
      ],
      gap: [
        'Le 27 mai, c’est la Journée nationale de la ',
        '.',
        ['Résistance', 'résistance', 'Resistance', 'resistance'],
      ],
      indice: 'Elle rappelle une réunion secrète à Paris en 1943.',
      etapes: [
        'Pense à la réunion secrète de 1943 contre l’occupant.',
        'Retiens que le 27 mai honore ceux qui ont lutté.',
      ],
    },
    {
      ...P.deportation,
      q: 'Quel dimanche est consacré au souvenir de la Déportation ?',
      a: 'le dernier dimanche d’avril',
      wrong: [
        { label: 'le premier dimanche de janvier', why: 'Une loi de 1954 place ce jour en avril, pas en janvier.' },
        { label: 'le dimanche avant Noël', why: 'Une loi de 1954 place ce jour en avril, pas en décembre.' },
        { label: 'le troisième dimanche de juin', why: 'Une loi de 1954 place ce jour en avril, pas en juin.' },
      ],
      gap: ['Le dernier dimanche du mois d’', ', on pense aux victimes de la Déportation.', ['avril']],
      indice: 'C’est un dimanche de printemps, à la fin du mois.',
      etapes: [
        'Pense aux personnes emmenées de force dans des camps.',
        'Retiens qu’une loi de 1954 fixe leur journée au printemps.',
      ],
    },
    {
      ...P.janvier27,
      q: 'Quel camp nazi est découvert le 27 janvier 1945 ?',
      a: 'Auschwitz',
      wrong: [
        { label: 'Verdun', why: 'Verdun est une bataille de 1916, pas un camp.' },
        { label: 'Rethondes', why: 'Rethondes est le lieu de l’armistice de 1918.' },
        { label: 'Versailles', why: 'À Versailles, on signe la paix en 1919.' },
      ],
      gap: ['Le 27 janvier rappelle la découverte du camp d’', '.', ['Auschwitz', 'auschwitz']],
      indice: 'Il est lié à la journée du souvenir des génocides.',
      etapes: [
        'Pense à la journée du souvenir des génocides, en hiver.',
        'Retiens que ce camp est découvert en janvier 1945.',
      ],
    },
    {
      ...P.victoire,
      q: 'De quoi se souvient-on le 8 mai ?',
      a: 'de la victoire de 1945',
      wrong: [
        { label: 'de la prise de la Bastille', why: 'La prise de la Bastille est liée au 14 juillet.' },
        { label: 'de l’armistice de 1918', why: 'L’armistice de 1918 est rappelé le 11 novembre.' },
        { label: 'de la naissance de l’euro', why: 'L’euro n’est pas fêté ce jour-là.' },
      ],
      gap: ['Le 8 ', ', on se souvient de la victoire de 1945.', ['mai']],
      indice: 'C’est un jour férié du printemps.',
      etapes: [
        'Pense à la fin de la Seconde Guerre mondiale en Europe.',
        'Retiens que ce jour de printemps rappelle la victoire.',
      ],
    },
  ],
  paires3: [
    ['Le 11 novembre', 'l’armistice de 1918'],
    ['Le 8 mai', 'la victoire de 1945'],
    ['Le 27 mai', 'la Résistance'],
  ],
  paires5: [
    ['Le 11 novembre', 'l’armistice de 1918'],
    ['Le 8 mai', 'la victoire de 1945'],
    ['Le 27 mai', 'la Résistance'],
    ['Le 27 janvier', 'la mémoire des génocides'],
    ['Dernier dimanche d’avril', 'la Déportation'],
  ],
  ordre: {
    reperes: FRISE_MEMOIRE.map((r) => r.label),
    reponse: '1918, 1921, puis 1945',
    indice: 'La fin de la Grande Guerre vient d’abord.',
    etapes: [
      'Place l’armistice en 1918, puis le soldat en 1921.',
      'Termine par la victoire de la Seconde Guerre, en 1945.',
    ],
  },
  libres: [
    {
      ...P.inconnu,
      q: 'Écris le nom du monument de Paris où repose le Soldat inconnu.',
      accepted: ARC,
      traps: [
        { text: 'tour Eiffel', why: 'La tour Eiffel n’abrite pas de tombe.' },
        { text: 'Panthéon', why: 'Le Soldat inconnu est enterré sous un arc, pas au Panthéon.' },
      ],
      indice: 'Son nom commence par « A ».',
      etapes: ['Pense à la flamme qui brûle sur sa tombe.', 'Cherche le grand monument en forme d’arche à Paris.'],
    },
    {
      ...P.rethondes,
      q: 'Écris le jour de novembre où l’on se souvient de l’armistice.',
      accepted: ONZE,
      traps: [
        { text: '8', why: 'Le 8 est lié au mois de mai.' },
        { text: '14', why: 'Le 14 juillet est la fête nationale.' },
      ],
      indice: 'C’est un jour de cérémonie en automne.',
      etapes: ['Pense à l’arrêt des combats en 1918.', 'Retiens que ce jour est commémoré chaque automne.'],
    },
    {
      ...P.victoire,
      q: 'Écris le jour de mai où l’on se souvient de la victoire de 1945.',
      accepted: avec(['le '], '8', '8 mai', 'huit', 'huit mai', '8 mai 1945'),
      traps: [
        { text: '9', why: 'Le 9 mai est la Journée de l’Europe.' },
        { text: '27', why: 'Le 27 mai rappelle la Résistance.' },
      ],
      indice: 'C’est un jour férié du printemps.',
      etapes: ['Pense à la fin de la guerre en Europe.', 'Retiens que ce jour est férié en France.'],
    },
    {
      ...P.noms,
      q: 'Écris ce que l’on grave sur un monument aux morts pour chaque disparu.',
      accepted: [
        'nom',
        'noms',
        'le nom',
        'les noms',
        'son nom',
        'leur nom',
        'leurs noms',
        'des noms',
        'nom et prénom',
        'le nom et le prénom',
        'son nom et son prénom',
      ],
      traps: [
        { text: 'dessin', why: 'Pour reconnaître chaque personne, on écrit en lettres.' },
        { text: 'portrait', why: 'Les monuments portent surtout des listes écrites.' },
      ],
      indice: 'C’est ce qui sert à appeler une personne.',
      etapes: ['Imagine la longue liste gravée sur la pierre.', 'Cherche ce qui permet de reconnaître chaque disparu.'],
    },
    {
      ...P.janvier27,
      q: 'Écris le nom du camp découvert le 27 janvier 1945.',
      accepted: ['Auschwitz', 'le camp d’Auschwitz', 'camp d’Auschwitz', 'Auschwitz-Birkenau'],
      traps: [
        { text: 'Verdun', why: 'Verdun est une bataille de 1916.' },
        { text: 'Rethondes', why: 'À Rethondes, on signe l’armistice.' },
      ],
      indice: 'Son nom commence par « Au ».',
      etapes: ['Pense à la journée du souvenir des génocides.', 'Cherche le camp nazi découvert en janvier 1945.'],
    },
  ],
  docs: [
    {
      title: 'Sur la place du village',
      lines: [
        'Au village se dresse un monument de pierre.',
        'Une longue liste y est gravée, avec les dates 1914-1918.',
        'Le 11 novembre, les élèves y déposent des fleurs.',
        'Ils gardent le silence un instant.',
      ],
      qs: [
        {
          ...P.noms,
          q: 'D’après la ligne 2, écris le nom de ce genre de monument : monument aux …',
          accepted: ['morts', 'monument aux morts', 'le monument aux morts'],
          traps: [
            { text: 'vainqueurs', why: 'La liste rappelle des personnes disparues.' },
            { text: 'rois', why: 'Les dates sont celles de la Grande Guerre.' },
          ],
          indice: 'La liste rappelle des soldats qui ne sont pas revenus.',
          etapes: ['Relis la ligne 2 : une liste et des dates de guerre.', 'Cherche qui l’on honore sur ce monument.'],
        },
        {
          ...P.recueillement,
          q: 'Écris le nom de l’attitude de silence et de respect de la ligne 4.',
          accepted: ['recueillement', 'le recueillement', 'un recueillement'],
          traps: [
            { text: 'ennui', why: 'Le silence montre le respect, pas l’ennui.' },
            { text: 'punition', why: 'Les élèves honorent les disparus : ils ne sont pas punis.' },
          ],
          indice: 'Le mot commence par « rec ».',
          etapes: ['Relis la ligne 4 : les élèves se taisent.', 'Cherche le mot pour penser calmement à des disparus.'],
        },
      ],
    },
    {
      title: 'La plage',
      lines: [
        'La classe visite une plage de Normandie.',
        'En juin 1944, des soldats alliés y arrivent par la mer.',
        'Une guide raconte leur histoire.',
      ],
      qs: [
        {
          ...P.debarquement,
          q: 'Écris le nom de cette arrivée de soldats par la mer.',
          accepted: [
            'débarquement',
            'debarquement',
            'le débarquement',
            'le debarquement',
            'un débarquement',
            'un debarquement',
            'débarquement de Normandie',
            'le débarquement de Normandie',
          ],
          traps: [
            { text: 'armistice', why: 'Un armistice arrête les combats.' },
            { text: 'déportation', why: 'La Déportation emmène des personnes de force dans des camps.' },
          ],
          indice: 'Le mot commence par « dé ».',
          etapes: [
            'Relis la ligne 2 : des soldats arrivent par bateau.',
            'Cherche le mot pour descendre d’un bateau sur la côte.',
          ],
        },
        {
          ...P.definition,
          q: 'Cette plage rappelle le passé. Complète : c’est un lieu de …',
          accepted: [
            'mémoire',
            'memoire',
            'souvenir',
            'lieu de mémoire',
            'un lieu de mémoire',
            'lieu de memoire',
            'lieu de souvenir',
            'recueillement',
            'lieu de recueillement',
          ],
          traps: [
            { text: 'vacances', why: 'On y vient pour se souvenir d’un événement.' },
            { text: 'jeux', why: 'On y raconte l’histoire de soldats.' },
          ],
          indice: 'Pense à ce que la classe vient y chercher.',
          etapes: [
            'Relis la ligne 3 : une guide raconte le passé.',
            'Cherche comment on nomme un lieu qui garde le passé.',
          ],
        },
      ],
    },
    {
      title: 'La visite à Paris',
      lines: [
        'Un matin de novembre, Karim visite Paris.',
        'Il voit une flamme sous un grand arc.',
        'Un soldat dont on ignore le nom y repose.',
      ],
      qs: [
        {
          ...P.inconnu,
          q: 'Complète le nom donné au soldat de la ligne 3 : le Soldat …',
          accepted: ['inconnu', 'Soldat inconnu', 'le Soldat inconnu'],
          traps: [
            { text: 'connu', why: 'La ligne 3 dit que son nom est ignoré.' },
            { text: 'victorieux', why: 'Le texte ne parle pas de victoire.' },
          ],
          indice: 'La ligne 3 dit que son nom est ignoré.',
          etapes: ['Relis la ligne 3 : personne ne connaît son nom.', 'Cherche le contraire du mot « connu ».'],
        },
        {
          ...P.inconnu,
          q: 'Écris le nom du monument de la ligne 2.',
          accepted: ARC,
          traps: [
            { text: 'tour Eiffel', why: 'La tour Eiffel n’a pas la forme d’un arc.' },
            { text: 'Panthéon', why: 'Le soldat repose sous un arc.' },
          ],
          indice: 'Son nom commence par « A ».',
          etapes: [
            'Relis la ligne 2 : une flamme sous un arc.',
            'Pense au grand monument de la tombe du soldat à Paris.',
          ],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly NotionCm2[] = [premiere, seconde, europe, memoire];

/** Notion guidée du CM2 : sources de la frise ajoutées au modèle commun. */
function skill(n: NotionCm2): Skill {
  const base = notionGuidee(n, SOURCE, CREDIT, { source: PROGRAMME, version: 2 });
  const frise = n.frise.flatMap((r) => (r.source ? [r.source] : []));
  return { ...base, lesson: { ...base.lesson, sources: [...new Set([...(base.lesson.sources ?? []), ...frise])] } };
}

export const SKILLS: readonly Skill[] = NOTIONS.map(skill);
