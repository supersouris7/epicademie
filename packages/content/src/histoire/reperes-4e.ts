import type { Skill } from '../types.ts';
import { notionGuidee, type NotionGuidee } from './avant-la-france-guide.ts';
import type { Preuve } from './kit.ts';
import { PREUVES } from './reperes-4e-sources.ts';

/**
 * 4e, « Repères de 4e » (lot hi-4e-04, repassé par rp-hi-4e-04) : compétences « Se repérer dans le temps » et lexique spécifique du programme du
 * cycle 4, appliquées aux trois thèmes d'histoire de 4e. Les repères chronologiques sont ceux des rubriques
 * « Principaux repères chronologiques à construire » des ressources Éduscol. Les textes à lire du niveau 5 sont écrits
 * pour l'exercice.
 */
export const SOURCE = 'cycle4-2020';

const PROGRAMME = 'Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020), histoire, classe de quatrième';

const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de quatrième.';

/** Repère daté de la remise en ordre (niveau 3), du plus ancien au plus récent. */
type Repere = Preuve & { readonly label: string; readonly date: string };

export interface NotionReperes extends NotionGuidee {
  readonly frise?: readonly Repere[];
}

const { theme1: T1, theme2: T2, theme3: T3 } = PREUVES;

/** Une année seule ou précédée de « en ». */
const annee = (a: string) => [a, `en ${a}`, `l’an ${a}`, `l’année ${a}`];

/** Écritures acceptées d'un siècle donné en chiffres romains. */
function siecle(roman: string, arabe: number, lettres: string): string[] {
  const rangs = [
    roman,
    `${roman}e`,
    `${roman}ème`,
    `${roman}eme`,
    `${arabe}`,
    `${arabe}e`,
    `${arabe}ème`,
    `${arabe}eme`,
    lettres,
  ];
  return [`${roman}e`, ...rangs.flatMap((r) => [`${r} siècle`, `${r} siecle`, `au ${r} siècle`]), ...rangs];
}

/** Un mot du vocabulaire, avec ou sans article. */
const mot = (word: string, ...articles: string[]) => [word, ...articles.map((a) => `${a}${word}`)];

// ——— Notion 1 : les repères chronologiques ———

const FRISE_REPERES: readonly Repere[] = [
  { label: 'Le début de la parution de l’Encyclopédie', date: '1751', ...PREUVES.parution },
  { label: 'Le début de la Révolution française', date: '1789', ...PREUVES.debutRevolution },
  { label: 'L’arrivée de Napoléon Bonaparte au pouvoir', date: '1799', ...PREUVES.napoleon },
  { label: 'L’adoption du suffrage universel en France', date: '1848', ...PREUVES.suffrage },
  { label: 'La proclamation de la Troisième République', date: '1870', ...PREUVES.proclamation },
  { label: 'La séparation des Églises et de l’État', date: '1905', ...PREUVES.separation },
];

const reperes: NotionReperes = {
  id: 'h4-reperes-chronologiques',
  title: 'Les repères chronologiques de 4e',
  memo: [
    'Un **repère** est un fait daté : il t’aide à situer les autres faits.',
    'Accroche chaque date à un acteur : en 1882, Jules Ferry et l’école.',
    'Compare les dates voisines, comme 1789 et 1799, avant de répondre.',
  ],
  sens: {
    type: 'usage',
    text: 'Avec des repères datés, tu peux mettre en relation des faits d’une même période.',
    source: 'cycle4-2020',
    citation: 'Mettre en relation des faits d’une époque ou d’une période donnée.',
  },
  faits: [
    {
      q: 'Quel repère du XVIIIe siècle s’étend de 1751 à 1772 ?',
      a: 'la parution de l’Encyclopédie',
      wrong: [
        { label: 'l’affaire Dreyfus', why: 'L’affaire Dreyfus va de 1894 à 1906, à la fin du XIXe siècle.' },
        {
          label: 'le pouvoir de Napoléon Bonaparte',
          why: 'Napoléon Bonaparte est au pouvoir à partir de 1799, bien après.',
        },
        { label: 'l’essor de la traite', why: 'L’essor de la traite est daté des années 1670 aux années 1750.' },
      ],
      gap: ['De 1751 à 1772 se déroule la parution de l’', '.', ['Encyclopédie']],
      ...PREUVES.parution,
      indice: 'Pense à une grande œuvre des Lumières, en plusieurs volumes.',
      etapes: [
        'Place ces années au milieu du XVIIIe siècle, avant la Révolution.',
        'Cherche une publication longue : elle a demandé vingt et un ans.',
      ],
    },
    {
      q: 'Quel événement débute en 1789 ?',
      a: 'la Révolution française',
      wrong: [
        { label: 'la Troisième République', why: 'La Troisième République est proclamée en 1870.' },
        { label: 'l’affaire Dreyfus', why: 'L’affaire Dreyfus commence en 1894.' },
        {
          label: 'la seconde révolution industrielle',
          why: 'La seconde révolution industrielle commence dans les années 1870.',
        },
      ],
      gap: ['En 1789 commence la ', ' française.', ['Révolution']],
      ...PREUVES.debutRevolution,
      indice: 'Pense au grand bouleversement qui met fin à l’Ancien Régime.',
      etapes: [
        'Regarde l’année : elle appartient à la fin du XVIIIe siècle.',
        'Écarte les faits de 1870 et de 1894, qui viennent bien plus tard.',
      ],
    },
    {
      q: 'Quel personnage est au pouvoir de 1799 à 1814/1815 ?',
      a: 'Napoléon Bonaparte',
      wrong: [
        { label: 'Jules Ferry', why: 'Jules Ferry agit sous la Troisième République, vers 1882.' },
        { label: 'Louis XIV', why: 'Louis XIV meurt en 1715, bien avant 1799.' },
        { label: 'Victor Schoelcher', why: 'Schoelcher est l’homme de l’abolition de 1848, pas un chef d’État.' },
      ],
      gap: ['De 1799 à 1814/1815, ', ' Bonaparte est au pouvoir.', ['Napoléon']],
      ...PREUVES.napoleon,
      indice: 'Pense à un général qui devient ensuite empereur.',
      etapes: [
        'Place ces années juste après la Révolution.',
        'Cherche qui dirige la France à ce moment-là, à partir de 1799.',
      ],
    },
    {
      q: 'Quel repère de 4e est daté des années 1670 aux années 1750 ?',
      a: 'l’essor de la traite',
      wrong: [
        { label: 'l’affaire Dreyfus', why: 'L’affaire Dreyfus va de 1894 à 1906.' },
        { label: 'la « seconde mondialisation »', why: 'La seconde mondialisation est datée de 1870 à 1914.' },
        { label: 'la parution de l’Encyclopédie', why: 'L’Encyclopédie paraît de 1751 à 1772.' },
      ],
      gap: [
        'Des années 1670 aux années 1750 se produit l’essor de la ',
        '.',
        [
          'traite',
          'traite négrière',
          'traite negriere',
          'traite atlantique',
          'traite des esclaves',
          'traite des Africains',
          'traite des Noirs',
        ],
      ],
      ...PREUVES.essorTraite,
      indice: 'Pense à un commerce d’êtres humains à travers l’Atlantique.',
      etapes: [
        'Place ces années avant l’Encyclopédie, qui commence en 1751.',
        'Distingue la montée de ce commerce de son sommet, à la fin du siècle.',
      ],
    },
    {
      q: 'Quand la traite atteint-elle son apogée, d’après les repères de 4e ?',
      a: 'à la fin du XVIIIe siècle',
      wrong: [
        { label: 'au début du XXe siècle', why: 'Au XXe siècle, la traite atlantique a disparu.' },
        { label: 'au Moyen Âge', why: 'Le repère concerne le XVIIIe siècle, après le Moyen Âge.' },
        { label: 'dans les années 1670', why: 'Les années 1670 marquent le début de l’essor, pas l’apogée.' },
      ],
      gap: ['L’apogée de la traite se situe à la fin du ', ' siècle.', siecle('XVIII', 18, 'dix-huitième')],
      ...PREUVES.apogeeTraite,
      indice: 'Pense au siècle des Lumières.',
      etapes: [
        'Retiens d’abord la montée, des années 1670 aux années 1750.',
        'Cherche le sommet : il vient après la montée, avant 1801.',
      ],
    },
    {
      q: 'Où et quand la révolution industrielle débute-t-elle ?',
      a: 'en Angleterre, au dernier tiers du XVIIIe siècle',
      wrong: [
        { label: 'en France, en 1900', why: '1900 est l’année de l’exposition universelle de Paris.' },
        {
          label: 'en Allemagne, au XXe siècle',
          why: 'L’Allemagne s’industrialise dès le milieu du XIXe siècle, après l’Angleterre.',
        },
        {
          label: 'en Angleterre, dans les années 1870',
          why: 'Les années 1870 ouvrent la seconde révolution industrielle, plus tard.',
        },
      ],
      gap: [
        'La révolution industrielle débute au dernier tiers du XVIIIe siècle en ',
        '.',
        ['Angleterre', 'Grande-Bretagne'],
      ],
      ...PREUVES.debutsIndustrie,
      indice: 'Pense à un pays situé de l’autre côté de la Manche.',
      etapes: [
        'Cherche le pays qui s’industrialise le premier.',
        'Distingue ces débuts de la seconde phase, après 1870.',
      ],
    },
    {
      q: 'Quel nom porte le repère de 1848 en Europe ?',
      a: 'le « Printemps des peuples »',
      wrong: [
        { label: 'la « seconde mondialisation »', why: 'La seconde mondialisation est datée de 1870 à 1914.' },
        { label: 'les « Trois Glorieuses »', why: 'Les Trois Glorieuses datent de juillet 1830.' },
        { label: 'la « Belle Époque »', why: 'La Belle Époque est bien plus tardive que 1848.' },
      ],
      gap: ['En 1848 se produit le « Printemps des ', ' » en Europe.', ['peuples']],
      ...PREUVES.printemps,
      indice: 'Pense à une saison qui évoque un réveil des nations.',
      etapes: [
        'Souviens-toi : en 1848, des révoltes touchent plusieurs pays d’Europe.',
        'Écarte la « seconde mondialisation », qui commence seulement en 1870.',
      ],
    },
    {
      q: 'Quand la seconde révolution industrielle commence-t-elle ?',
      a: 'dans les années 1870',
      wrong: [
        { label: 'dans les années 1750', why: 'Les années 1750 closent l’essor de la traite, bien plus tôt.' },
        { label: 'en 1789', why: '1789 est le début de la Révolution française, un fait politique.' },
        { label: 'dans les années 1820', why: 'Les années 1820 sont l’époque de la première industrialisation.' },
      ],
      gap: ['La seconde révolution industrielle commence dans les années ', '.', ['1870']],
      ...PREUVES.secondeRevolution,
      indice: 'Pense à la phase de l’électricité et du pétrole.',
      etapes: [
        'Distingue-la de la première phase, née au XVIIIe siècle.',
        'Place son début dans le dernier tiers du XIXe siècle.',
      ],
    },
    {
      q: 'Quelles dates encadrent la « seconde mondialisation » et la relance de la colonisation ?',
      a: '1870-1914',
      wrong: [
        { label: '1751-1772', why: '1751-1772 est la parution de l’Encyclopédie.' },
        { label: '1799-1815', why: '1799-1815 correspond au pouvoir de Napoléon Bonaparte.' },
        { label: '1894-1906', why: '1894-1906 est l’affaire Dreyfus.' },
      ],
      gap: ['La seconde mondialisation et la relance de la colonisation vont de 1870 à ', '.', ['1914']],
      ...PREUVES.mondialisation,
      indice: 'Pense à la période qui précède la Première Guerre mondiale.',
      etapes: [
        'Cherche le début : le dernier tiers du XIXe siècle.',
        'Cherche la fin : l’année où éclate la Première Guerre mondiale.',
      ],
    },
    {
      q: 'Quel droit est adopté en France en 1848 ?',
      a: 'le suffrage universel masculin',
      wrong: [
        { label: 'le droit de vote des femmes', why: 'Les femmes restent exclues du vote au XIXe siècle.' },
        { label: 'la séparation des Églises et de l’État', why: 'La séparation date de 1905.' },
        { label: 'l’école gratuite et obligatoire', why: 'Le repère de l’école de Jules Ferry est 1882.' },
      ],
      gap: ['En 1848, la France adopte le suffrage ', ' masculin.', ['universel', 'universel masculin']],
      ...PREUVES.suffrage,
      indice: 'Pense à la façon de voter obtenue en 1848.',
      etapes: [
        'Souviens-toi : juste avant 1848, seuls les plus imposés votent.',
        'Retiens la limite : les femmes ne votent pas encore.',
      ],
    },
    {
      q: 'Quel régime est proclamé en 1870 ?',
      a: 'la Troisième République',
      wrong: [
        { label: 'le Second Empire', why: 'Le Second Empire est proclamé en 1852 et s’effondre en 1870.' },
        { label: 'la Première République', why: 'La Première République date de 1792.' },
        { label: 'la monarchie de Juillet', why: 'La monarchie de Juillet commence en 1830.' },
      ],
      gap: ['En 1870 est proclamée la Troisième ', '.', ['République']],
      ...PREUVES.proclamation,
      indice: 'Pense au régime qui suit la défaite de l’Empire.',
      etapes: ['Souviens-toi : le Second Empire s’effondre en 1870.', 'Cherche le régime proclamé à sa place.'],
    },
    {
      q: 'Quel repère associe-t-on à Jules Ferry en 1882 ?',
      a: 'l’école gratuite, laïque et obligatoire',
      wrong: [
        { label: 'le suffrage universel masculin', why: 'Le suffrage universel masculin date de 1848.' },
        { label: 'la séparation des Églises et de l’État', why: 'La séparation date de 1905.' },
        { label: 'la proclamation de la République', why: 'La Troisième République est proclamée en 1870.' },
      ],
      gap: ['En 1882, le repère de Jules Ferry est l’école gratuite, ', ' et obligatoire.', ['laïque', 'laique']],
      ...PREUVES.ferryEcole,
      indice: 'Pense à trois qualités d’une grande loi sur l’école.',
      etapes: [
        'Regarde l’acteur : Jules Ferry agit pour l’école.',
        'Retiens trois mots : gratuite, laïque, obligatoire.',
      ],
    },
    {
      q: 'Quelle crise politique va de 1894 à 1906 ?',
      a: 'l’affaire Dreyfus',
      wrong: [
        { label: 'la Révolution française', why: 'La Révolution commence en 1789.' },
        { label: 'le « Printemps des peuples »', why: 'Il date de 1848.' },
        { label: 'la Commune de Paris', why: 'La Commune de Paris a lieu en 1871.' },
      ],
      gap: ['De 1894 à 1906 se déroule l’affaire ', '.', ['Dreyfus']],
      ...PREUVES.dreyfus,
      indice: 'Pense à un capitaine accusé à tort.',
      etapes: [
        'Place ces années sous la Troisième République.',
        'Cherche la crise qui divise le pays à la fin du XIXe siècle.',
      ],
    },
  ],
  paires3: [
    ['1789', 'Début de la Révolution française'],
    ['1848', 'Suffrage universel masculin en France'],
    ['1905', 'Séparation des Églises et de l’État'],
  ],
  paires5: [
    ['1751-1772', 'Parution de l’Encyclopédie'],
    ['1799', 'Début du pouvoir de Napoléon Bonaparte'],
    ['1870', 'Proclamation de la Troisième République'],
    ['1894-1906', 'Affaire Dreyfus'],
    ['1900', 'Exposition universelle de Paris'],
  ],
  frise: FRISE_REPERES,
  ordre: {
    reperes: FRISE_REPERES.map((r) => r.label),
    indice: 'Cherche d’abord le fait du XVIIIe siècle le plus ancien.',
    etapes: [
      'Place d’abord les trois faits du XVIIIe siècle, de l’Encyclopédie à Bonaparte.',
      'Range ensuite 1848, 1870 et 1905.',
    ],
    reponse: '1751, 1789, 1799, 1848, 1870 puis 1905',
  },
  libres: [
    {
      q: 'En quelle année commence la Révolution française ?',
      accepted: annee('1789'),
      traps: [
        { text: '1799', why: '1799 est l’arrivée de Napoléon Bonaparte au pouvoir.' },
        { text: '1848', why: '1848 est le suffrage universel et le « Printemps des peuples ».' },
      ],
      ...PREUVES.debutRevolution,
      indice: 'Pense à la fin du XVIIIe siècle.',
      etapes: [
        'Retiens que la Révolution rompt avec l’Ancien Régime.',
        'Compare avec 1799 : Bonaparte arrive au pouvoir dix ans après.',
      ],
    },
    {
      q: 'En quelle année Napoléon Bonaparte arrive-t-il au pouvoir ?',
      accepted: annee('1799'),
      traps: [
        { text: '1789', why: '1789 est le début de la Révolution, dix ans plus tôt.' },
        { text: '1804', why: '1804 est l’établissement de l’Empire : Bonaparte est déjà au pouvoir depuis 1799.' },
      ],
      ...PREUVES.napoleon,
      indice: 'Pense à la toute fin du XVIIIe siècle, avant l’Empire.',
      etapes: [
        'Distingue l’arrivée au pouvoir de l’Empire, établi en 1804.',
        'Place ce fait dix ans après le début de la Révolution.',
      ],
    },
    {
      q: 'En quelle année la Troisième République est-elle proclamée ?',
      accepted: annee('1870'),
      traps: [
        { text: '1875', why: '1875 est l’adoption des lois constitutionnelles, pas la proclamation.' },
        { text: '1848', why: '1848 est la naissance de la Deuxième République.' },
      ],
      ...PREUVES.proclamation,
      indice: 'Pense à l’année où le Second Empire s’effondre.',
      etapes: ['Distingue la proclamation des lois de 1875.', 'Cherche l’année de la chute de Napoléon III.'],
    },
    {
      q: 'En quelle année les Églises et l’État sont-ils séparés ?',
      accepted: annee('1905'),
      traps: [
        { text: '1882', why: '1882 est le repère de l’école de Jules Ferry.' },
        { text: '1906', why: '1906 est la fin de l’affaire Dreyfus.' },
      ],
      ...PREUVES.separation,
      indice: 'Pense au tout début du XXe siècle.',
      etapes: [
        'Distingue ce fait de la loi sur l’école, en 1882.',
        'Place-le juste avant la fin de l’affaire Dreyfus.',
      ],
    },
    {
      q: 'En quelle année se tient l’exposition universelle de Paris retenue comme repère ?',
      accepted: annee('1900'),
      traps: [
        { text: '1889', why: 'Le repère de 4e est l’exposition de 1900, au tournant du siècle.' },
        { text: '1914', why: '1914 ferme la période de la seconde mondialisation.' },
      ],
      ...PREUVES.exposition,
      indice: 'Pense à la dernière année d’un siècle.',
      etapes: [
        'Place ce fait au tournant entre deux siècles.',
        'Écarte 1914, qui ferme la « seconde mondialisation ».',
      ],
    },
    {
      q: 'En quelle année débute l’affaire Dreyfus ?',
      accepted: annee('1894'),
      traps: [
        { text: '1906', why: '1906 est la fin de l’affaire.' },
        { text: '1898', why: '1898 est l’année de « J’accuse… ! » de Zola : l’affaire a déjà commencé.' },
      ],
      ...PREUVES.dreyfus,
      indice: 'Pense à la dernière décennie du XIXe siècle.',
      etapes: [
        'Distingue le début de l’affaire de sa fin, en 1906.',
        'Place le début avant « J’accuse… ! », publié en 1898.',
      ],
    },
  ],
  docs: [
    {
      title: 'Les dates d’un cahier',
      lines: [
        'Un élève recopie trois faits sans leurs dates.',
        'Fait A : « la France adopte le suffrage universel et abolit l’esclavage dans ses colonies ».',
        'Fait B : « une grande Encyclopédie commence à paraître ».',
        'Fait C : « un capitaine est condamné, puis la crise divise le pays ».',
      ],
      qs: [
        {
          ...PREUVES.suffrage,
          q: 'Écris l’année du fait A.',
          accepted: annee('1848'),
          traps: [
            { text: '1789', why: '1789 est le début de la Révolution : le suffrage universel vient plus tard.' },
            { text: '1870', why: '1870 est la proclamation de la Troisième République.' },
          ],
          indice: 'Pense à l’année du « Printemps des peuples ».',
          etapes: [
            'Repère les deux décisions : voter et abolir l’esclavage.',
            'Cherche l’année qui les réunit, au milieu du XIXe siècle.',
          ],
        },
        {
          ...PREUVES.parution,
          q: 'Écris l’année où commence le fait B.',
          accepted: annee('1751'),
          traps: [
            { text: '1772', why: '1772 est la fin de la parution, pas son début.' },
            { text: '1789', why: '1789 est le début de la Révolution, après la parution.' },
          ],
          indice: 'Pense au milieu du siècle des Lumières.',
          etapes: ['Repère l’œuvre : elle paraît en plusieurs volumes.', 'Cherche la première année de sa parution.'],
        },
        {
          ...PREUVES.dreyfus,
          q: 'Écris l’année où commence le fait C.',
          accepted: annee('1894'),
          traps: [
            { text: '1906', why: '1906 est la fin de l’affaire.' },
            { text: '1898', why: 'En 1898, l’affaire a déjà commencé.' },
          ],
          indice: 'Pense à la dernière décennie du XIXe siècle.',
          etapes: ['Pense à l’affaire du capitaine Dreyfus.', 'Distingue son début de sa fin, en 1906.'],
        },
      ],
    },
    {
      title: 'Une grande foule à Paris',
      lines: [
        'Un guide raconte une promenade à Paris.',
        '« L’exposition universelle attire des foules. C’est la dernière année du XIXe siècle. »',
        'Il ajoute : « La grande crise du capitaine Dreyfus n’est pas encore terminée. »',
      ],
      qs: [
        {
          ...PREUVES.exposition,
          q: 'En quelle année la scène se passe-t-elle ?',
          accepted: annee('1900'),
          traps: [
            { text: '1901', why: '1901 est la première année du XXe siècle.' },
            { text: '1889', why: 'L’année 1889 n’est pas la dernière du siècle.' },
          ],
          indice: 'Pense qu’un siècle finit par une année en 00.',
          etapes: [
            'Lis la deuxième ligne : c’est la dernière année du siècle.',
            'Applique la règle : la dernière année d’un siècle finit par 00.',
          ],
        },
        {
          ...PREUVES.proclamation,
          q: 'Quel régime gouverne la France pendant cette scène ?',
          accepted: [
            'Troisième République',
            'la Troisième République',
            'Troisieme Republique',
            'IIIe République',
            'la IIIe République',
            '3e République',
            'la 3e République',
            '3ème République',
            'la 3ème République',
            'IIIème République',
            'la IIIème République',
          ],
          traps: [
            { text: 'Second Empire', why: 'Le Second Empire disparaît en 1870.' },
            { text: 'Deuxième République', why: 'La Deuxième République précède le Second Empire.' },
          ],
          indice: 'Pense au régime proclamé en 1870.',
          etapes: [
            'Utilise la deuxième ligne pour dater la scène.',
            'Cherche le régime en place depuis la chute du Second Empire.',
          ],
        },
        {
          ...PREUVES.dreyfus,
          q: 'En quelle année la crise dont parle le guide se termine-t-elle ?',
          accepted: annee('1906'),
          traps: [
            { text: '1894', why: '1894 est le début de l’affaire.' },
            { text: '1905', why: '1905 est la séparation des Églises et de l’État.' },
          ],
          indice: 'Pense au début du XXe siècle.',
          etapes: [
            'Souviens-toi : l’affaire Dreyfus s’ouvre en 1894.',
            'Cherche sa fin, juste après la loi de séparation.',
          ],
        },
      ],
    },
  ],
};

// ——— Notion 2 : la frise ———

const FRISE_FRISE: readonly Repere[] = [
  { label: 'Le Code noir', date: '1685', ...T1.codeDate },
  { label: 'Le traité de Paris, qui fait perdre le Canada à la France', date: '1763', ...T1.traiteParis },
  { label: 'La promulgation du Code civil', date: '1804', ...T1.codeCivil },
  { label: 'Le début de la conquête de l’Algérie', date: '1830', ...T2.algerie },
  { label: 'La conférence de Berlin sur le partage de l’Afrique', date: '1885', ...T2.berlin },
  { label: 'L’exposition universelle de Paris', date: '1900', ...PREUVES.exposition },
];

const frise: NotionReperes = {
  id: 'h4-frise',
  title: 'La frise de 4e : siècles, périodes et ruptures',
  memo: [
    'Une **frise chronologique** range les faits du plus ancien au plus récent.',
    'Un **siècle** commence en 01 et finit en 00 : 1800 termine le XVIIIe siècle.',
    'Repère chaque **rupture**, ce qui change, et chaque **continuité**, ce qui dure.',
  ],
  sens: {
    type: 'usage',
    text: 'Une frise montre une chronologie : des faits présentés dans l’ordre où ils se succèdent.',
    source: 'academie-chronologie',
    citation: 'Ensemble de faits historiques présentés dans l’ordre de leur succession.',
  },
  faits: [
    {
      q: 'D’après le programme, la période étudiée en 4e va de quel événement à quel autre ?',
      a: 'de la mort de Louis XIV à l’installation de la Troisième République',
      wrong: [
        { label: 'de la préhistoire à l’Antiquité', why: 'C’est la période étudiée en 6e.' },
        { label: 'de la chute de Rome à la prise de Constantinople', why: 'C’est le Moyen Âge, vu en 5e.' },
        {
          label: 'de la Première Guerre mondiale à nos jours',
          why: 'Le XXe siècle est étudié en 3e.',
        },
      ],
      gap: [
        'La 4e va de la mort de Louis ',
        ' à l’installation de la Troisième République.',
        ['XIV', '14', 'quatorze'],
      ],
      ...PREUVES.couvre,
      indice: 'Pense à un grand roi puis à un régime durable.',
      etapes: [
        'Repère le point de départ : un règne qui s’achève en 1715.',
        'Cherche l’arrivée : le régime républicain installé après 1870.',
      ],
    },
    {
      q: 'Dans quelle période entre-t-on avec la Révolution française de 1789 ?',
      a: 'l’époque contemporaine',
      wrong: [
        { label: 'le Moyen Âge', why: 'Le Moyen Âge s’achève au XVe siècle.' },
        { label: 'l’Antiquité', why: 'L’Antiquité est bien plus ancienne.' },
        { label: 'les Temps modernes', why: 'Les Temps modernes se terminent à la Révolution.' },
      ],
      gap: ['L’histoire ', ' va de 1789 à nos jours.', ['contemporaine']],
      ...PREUVES.contemporaine,
      indice: 'Pense à la période qui vient après les Temps modernes.',
      etapes: [
        'Place 1789 comme la frontière entre deux périodes.',
        'Cherche le nom de la période qui dure encore aujourd’hui.',
      ],
    },
    {
      q: 'Par quel événement les Temps modernes se terminent-ils ?',
      a: 'la Révolution française',
      wrong: [
        { label: 'la découverte de l’Amérique', why: 'En 1492, les Temps modernes commencent à peine.' },
        { label: 'la mort de Louis XIV', why: 'Louis XIV meurt en 1715, avant la fin de la période.' },
        { label: 'la proclamation de la Troisième République', why: 'En 1870, on est déjà à l’époque contemporaine.' },
      ],
      gap: ['Les Temps modernes se terminent avec la ', ' française.', ['Révolution']],
      ...PREUVES.modernes,
      indice: 'Pense à ce qui se passe en France en 1789.',
      etapes: [
        'Retiens que les Temps modernes précèdent l’époque contemporaine.',
        'Cherche le grand événement qui sépare ces deux périodes.',
      ],
    },
    {
      q: 'L’année 1789 appartient à quel siècle ?',
      a: 'au XVIIIe siècle',
      wrong: [
        { label: 'au XVIIe siècle', why: 'Le XVIIe siècle va de 1601 à 1700.' },
        { label: 'au XIXe siècle', why: 'Le XIXe siècle ne commence qu’en 1801.' },
        { label: 'au XXe siècle', why: 'Le XXe siècle va de 1901 à 2000.' },
      ],
      gap: ['L’année 1789 appartient au ', ' siècle.', siecle('XVIII', 18, 'dix-huitième')],
      ...PREUVES.siecle,
      indice: 'Pense qu’un siècle dure cent ans.',
      etapes: [
        'Observe le découpage : le XVIIIe siècle va de 1701 à 1800.',
        'Vérifie que 1789 se trouve entre ces deux années.',
      ],
    },
    {
      q: 'L’année 1905 appartient à quel siècle ?',
      a: 'au XXe siècle',
      wrong: [
        { label: 'au XVIIIe siècle', why: 'Le XVIIIe siècle va de 1701 à 1800.' },
        { label: 'au XIXe siècle', why: 'Le XIXe siècle s’achève avec l’année 1900.' },
        { label: 'au XXIe siècle', why: 'Le XXIe siècle commence en 2001.' },
      ],
      gap: ['La loi de séparation de 1905 date du ', ' siècle.', siecle('XX', 20, 'vingtième')],
      ...PREUVES.siecle,
      indice: 'Pense que le siècle change après une année en 00.',
      etapes: [
        'Observe le découpage : 1900 termine un siècle.',
        'Place 1905 après cette limite, dans le siècle suivant.',
      ],
    },
    {
      q: 'Avec quel ensemble politique la Déclaration des droits de l’homme et du citoyen marque-t-elle une rupture ?',
      a: 'l’Ancien Régime',
      wrong: [
        { label: 'la Troisième République', why: 'La Troisième République naît en 1870, après 1789.' },
        { label: 'l’Empire de Napoléon', why: 'L’Empire vient après 1789.' },
        { label: 'la monarchie de Juillet', why: 'Elle commence en 1830.' },
      ],
      gap: ['Les principes de 1789 rompent avec ce qu’on appelle désormais l’Ancien ', '.', ['Régime', 'regime']],
      ...PREUVES.ruptureAncienRegime,
      indice: 'Pense à la société d’avant la Révolution.',
      etapes: [
        'Repère le sens d’une rupture : un grand changement.',
        'Cherche ce que la Déclaration de 1789 remplace.',
      ],
    },
    {
      q: 'En 1848, quel changement est une rupture « brusque » ?',
      a: 'le passage du suffrage censitaire au suffrage universel',
      wrong: [
        { label: 'le début de la traite atlantique', why: 'La traite commence bien avant 1848.' },
        { label: 'la mise en place de l’école de Jules Ferry', why: 'Elle date de 1882.' },
        { label: 'la loi de séparation', why: 'La séparation date de 1905.' },
      ],
      gap: ['En 1848, on passe du système censitaire au suffrage ', '.', ['universel', 'universel masculin']],
      ...PREUVES.ruptureVote,
      indice: 'Pense à la façon de voter.',
      etapes: [
        'Souviens-toi : juste avant 1848, le vote dépend d’un impôt.',
        'Cherche ce qui remplace brusquement ce système.',
      ],
    },
    {
      q: 'Dans le commerce international du XVIIIe siècle, quelle continuité observe-t-on ?',
      a: 'les circuits inaugurés au siècle précédent',
      wrong: [
        {
          label: 'les routes de l’empire romain',
          why: 'La continuité porte sur les circuits du siècle précédent, le XVIIe.',
        },
        { label: 'les chemins de fer', why: 'Le chemin de fer se développe avec l’industrialisation, plus tard.' },
        { label: 'les marchés de la préhistoire', why: 'La préhistoire est bien trop ancienne.' },
      ],
      gap: [
        'Le commerce international du XVIIIe siècle se développe dans la ',
        ' des circuits inaugurés au siècle précédent.',
        ['continuité', 'continuite', 'continuation', 'lignée', 'lignee', 'suite'],
      ],
      ...PREUVES.continuiteCommerce,
      indice: 'Pense à ce qui dure d’un siècle à l’autre.',
      etapes: ['Repère le sens d’une continuité : ce qui dure.', 'Cherche les routes déjà ouvertes au XVIIe siècle.'],
    },
    {
      q: 'Combien de régimes politiques se succèdent en France de 1815 à 1914 ?',
      a: 'cinq',
      wrong: [
        { label: 'un seul', why: 'La France change plusieurs fois de régime au XIXe siècle.' },
        { label: 'deux', why: 'Il y a bien plus de deux régimes entre 1815 et 1914.' },
        { label: 'douze', why: 'C’est beaucoup trop : Éduscol compte cinq régimes.' },
      ],
      gap: ['De 1815 à 1914, ', ' régimes différents se succèdent en France.', ['cinq', '5']],
      ...PREUVES.regimes,
      indice: 'Pense aux monarchies, aux républiques et à un empire.',
      etapes: [
        'Compte la Restauration, la monarchie de Juillet et la Deuxième République.',
        'Ajoute le Second Empire et la Troisième République.',
      ],
    },
    {
      q: 'Quel repère termine l’affaire Dreyfus, commencée en 1894 ?',
      a: '1906',
      wrong: [
        { label: '1870', why: '1870 est antérieur au début de l’affaire.' },
        { label: '1898', why: 'En 1898, l’affaire est en plein débat, elle n’est pas finie.' },
        { label: '1914', why: '1914 ferme le thème, mais l’affaire est terminée avant.' },
      ],
      gap: ['L’affaire Dreyfus va de 1894 à ', '.', ['1906']],
      ...PREUVES.dreyfus,
      indice: 'Pense au tout début du XXe siècle.',
      etapes: ['Retiens le début de l’affaire : 1894.', 'Cherche la fin, un an après la séparation de 1905.'],
    },
  ],
  paires3: [
    ['XVIIIe siècle', 'de 1701 à 1800'],
    ['XIXe siècle', 'de 1801 à 1900'],
    ['XXe siècle', 'de 1901 à 2000'],
  ],
  paires5: [
    ['1751-1772', 'une durée de 21 ans'],
    ['1894-1906', 'une durée de 12 ans'],
    ['1848-1870', 'une durée de 22 ans'],
    ['1799-1814', 'une durée de 15 ans'],
    ['1870-1914', 'une durée de 44 ans'],
  ],
  frise: FRISE_FRISE,
  ordre: {
    reperes: FRISE_FRISE.map((r) => r.label),
    indice: 'Cherche d’abord le texte qui concerne les Antilles sous Louis XIV.',
    etapes: [
      'Place d’abord le Code noir, puis le traité de Paris et le Code civil.',
      'Range ensuite l’Algérie, la conférence de Berlin et l’exposition universelle.',
    ],
    reponse: '1685, 1763, 1804, 1830, 1885 puis 1900',
  },
  libres: [
    {
      q: 'À quel siècle appartient l’année 1800 ? (chiffres romains)',
      accepted: siecle('XVIII', 18, 'dix-huitième'),
      traps: [
        { text: 'XIXe', why: 'Le XIXe siècle commence en 1801 : 1800 est la dernière année du XVIIIe.' },
        { text: 'XVIIe', why: 'Le XVIIe siècle s’achève en 1700.' },
      ],
      ...PREUVES.bornes,
      indice: 'Regarde les deux derniers chiffres : ils sont à zéro.',
      etapes: [
        'Retiens qu’un siècle commence en 01 et finit en 00.',
        'Place 1800 : cette année termine le siècle commencé en 1701.',
      ],
    },
    {
      q: 'À quel siècle appartient l’année 1900 ? (chiffres romains)',
      accepted: siecle('XIX', 19, 'dix-neuvième'),
      traps: [
        { text: 'XXe', why: 'Le XXe siècle commence en 1901.' },
        { text: 'XVIIIe', why: 'Le XVIIIe siècle s’achève en 1800.' },
      ],
      ...PREUVES.bornes,
      indice: 'Regarde les deux derniers chiffres : ils sont à zéro.',
      etapes: [
        'Retiens qu’un siècle commence en 01 et finit en 00.',
        'Place 1900 : cette année termine le siècle commencé en 1801.',
      ],
    },
    {
      q: 'L’Encyclopédie paraît de 1751 à 1772 : combien d’années sa parution dure-t-elle ?',
      accepted: ['21', '21 ans', '21 années'],
      traps: [
        { text: '31', why: 'Refais la soustraction : 1772 − 1751.' },
        { text: '23', why: 'Calcule 1772 − 1751 avec soin.' },
      ],
      ...PREUVES.parution,
      indice: 'Soustrais la première année de la dernière.',
      etapes: ['Repère les deux bornes : 1751 et 1772.', 'Calcule 1772 − 1751.'],
    },
    {
      q: 'Combien d’années séparent le début de la Révolution (1789) de l’arrivée de Napoléon Bonaparte au pouvoir (1799) ?',
      accepted: ['10', '10 ans', 'dix ans', 'dix', '10 années'],
      traps: [
        { text: '9', why: 'Calcule 1799 − 1789.' },
        { text: '15', why: '15 ans séparent 1799 de 1814, pas 1789 de 1799.' },
      ],
      ...PREUVES.napoleon,
      indice: 'Soustrais la première année de la dernière.',
      etapes: ['Repère les deux bornes : 1789 et 1799.', 'Calcule 1799 − 1789.'],
    },
    {
      q: 'L’affaire Dreyfus va de 1894 à 1906 : combien d’années dure-t-elle ?',
      accepted: ['12', '12 ans', 'douze', 'douze ans', '12 années'],
      traps: [
        { text: '22', why: '22 ans séparent 1848 de 1870 : recalcule 1906 − 1894.' },
        { text: '8', why: 'Calcule 1906 − 1894.' },
      ],
      ...PREUVES.dreyfus,
      indice: 'Soustrais la première année de la dernière.',
      etapes: ['Repère les deux bornes : 1894 et 1906.', 'Calcule 1906 − 1894.'],
    },
    {
      q: 'Combien d’années séparent la proclamation de la Troisième République (1870) de la séparation des Églises et de l’État (1905) ?',
      accepted: ['35', '35 ans', '35 années'],
      traps: [
        { text: '25', why: 'Refais la soustraction : 1905 − 1870.' },
        { text: '30', why: 'Calcule 1905 − 1870 sans arrondir.' },
      ],
      ...PREUVES.separation,
      indice: 'Soustrais la première année de la dernière.',
      etapes: ['Repère les deux bornes : 1870 et 1905.', 'Calcule 1905 − 1870.'],
    },
  ],
  docs: [
    {
      title: 'La frise de la classe',
      lines: [
        'La classe trace une frise découpée en siècles.',
        'Chaque bande de la frise représente un siècle.',
        'Un élève doit placer les étiquettes « 1789 », « 1800 » et « 1905 ».',
      ],
      qs: [
        {
          ...PREUVES.bornes,
          q: 'Écris en chiffres romains le siècle de la bande qui reçoit « 1800 ».',
          accepted: siecle('XVIII', 18, 'dix-huitième'),
          traps: [
            { text: 'XIXe', why: 'La bande du XIXe siècle commence en 1801.' },
            { text: 'XVIIe', why: 'La bande du XVIIe siècle s’arrête en 1700.' },
          ],
          indice: 'Regarde les deux derniers chiffres de cette étiquette.',
          etapes: ['Retiens qu’une année en 00 termine un siècle.', 'Range 1800 avec les années 1701 et suivantes.'],
        },
        {
          ...PREUVES.siecle,
          q: 'Écris en chiffres romains le siècle de la bande qui reçoit « 1905 ».',
          accepted: siecle('XX', 20, 'vingtième'),
          traps: [
            { text: 'XIXe', why: 'Le XIXe siècle s’achève avec l’année 1900.' },
            { text: 'XXIe', why: 'Le XXIe siècle commence en 2001.' },
          ],
          indice: 'Pense à la limite de l’année 1900.',
          etapes: ['Repère la limite : 1900 termine un siècle.', 'Place 1905 dans le siècle qui commence en 1901.'],
        },
        {
          ...PREUVES.separation,
          q: 'Combien d’années séparent la plus ancienne étiquette de la plus récente ?',
          accepted: ['116', '116 ans', '116 années', 'cent seize', 'cent seize ans'],
          traps: [
            { text: '105', why: '105 ans séparent 1800 de 1905 : pars de la plus ancienne étiquette.' },
            { text: '11', why: '11 ans séparent 1789 de 1800 : va jusqu’à la plus récente.' },
          ],
          indice: 'Choisis les deux années extrêmes, puis soustrais.',
          etapes: ['Repère les extrêmes : 1789 et 1905.', 'Calcule 1905 − 1789.'],
        },
      ],
    },
    {
      title: 'Deux observations d’élève',
      lines: [
        'Au XVIIIe siècle, les marchands utilisent des circuits ouverts au siècle d’avant.',
        'En 1789, des principes nouveaux fondent un autre ordre politique.',
        'La classe doit nommer ce qui dure et ce qui change.',
      ],
      qs: [
        {
          ...PREUVES.continuiteCommerce,
          q: 'Quel mot, de la famille de « continuer », désigne ce que montre la première ligne ?',
          accepted: [
            'continuité',
            'une continuité',
            'la continuité',
            'continuation',
            'une continuation',
            'la continuation',
          ],
          traps: [
            { text: 'rupture', why: 'Une rupture est un grand changement, or ces circuits durent.' },
            { text: 'durée', why: 'Une durée est un temps mesuré, pas un phénomène qui se prolonge.' },
          ],
          indice: 'Pense à ce qui se prolonge d’une époque à l’autre.',
          etapes: [
            'Observe la première ligne : les circuits restent les mêmes.',
            'Cherche le contraire d’un grand changement.',
          ],
        },
        {
          ...PREUVES.ruptureAncienRegime,
          q: 'Quel mot, de la famille de « rompre », désigne le changement de la deuxième ligne ?',
          accepted: ['rupture', 'une rupture', 'la rupture'],
          traps: [
            { text: 'continuité', why: 'Une continuité est ce qui dure, or tout change en 1789.' },
            { text: 'siècle', why: 'Un siècle est une durée de cent ans, pas un changement.' },
          ],
          indice: 'Pense à un changement brutal, comme une corde qui casse.',
          etapes: [
            'Observe la deuxième ligne : un ordre nouveau apparaît.',
            'Cherche le mot pour un grand changement.',
          ],
        },
        {
          ...PREUVES.ruptureAncienRegime,
          q: 'Quel nom donne-t-on à l’ordre politique que ces principes remplacent ?',
          accepted: ['Ancien Régime', 'l’Ancien Régime', "l'Ancien Régime", 'Ancien Regime', 'l’Ancien Regime'],
          traps: [
            { text: 'Empire', why: 'L’Empire vient après 1789.' },
            { text: 'République', why: 'La République vient après 1789.' },
          ],
          indice: 'Pense à la société d’avant la Révolution.',
          etapes: [
            'Repère la date : les principes sont proclamés en 1789.',
            'Cherche le nom donné à la société d’avant.',
          ],
        },
      ],
    },
  ],
};

// ——— Notion 3 : les acteurs ———

const FRISE_ACTEURS: readonly Repere[] = [
  { label: 'Colbert crée la Compagnie des Indes orientales', date: '1664', ...T1.colbert },
  { label: 'Montesquieu fait paraître « L’Esprit des Lois »', date: '1748', ...T1.montesquieuEsclavage },
  { label: 'Olympe de Gouges publie sa Déclaration', date: '1791', ...T1.gouges },
  { label: 'Bonaparte prend le pouvoir par un coup d’État', date: '1799', ...T1.brumaire },
  { label: 'Schoelcher fait abolir l’esclavage', date: '1848', ...T2.decret },
  { label: 'Marguerite Durand fonde « La Fronde »', date: '1897', ...T3.fronde },
];

const acteurs: NotionReperes = {
  id: 'h4-acteurs',
  title: 'Les acteurs de 4e',
  memo: [
    'Un **acteur** de l’histoire est une personne ou un groupe qui agit sur son époque.',
    'Associe chaque acteur à une action, à une date et à un siècle.',
    'Ne retiens pas seulement les chefs : des savants, des écrivains et des femmes agissent aussi.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'En histoire, un acteur peut être un groupe entier, et pas seulement une personne.',
    source: 'eduscol-4e-xviiie',
    citation: 'Ces acteurs peuvent être bien sûr collectifs.',
  },
  faits: [
    {
      q: 'Quel ministre est à l’origine de la Compagnie des Indes orientales, créée en 1664 ?',
      a: 'Colbert',
      wrong: [
        { label: 'Jules Ferry', why: 'Jules Ferry agit au XIXe siècle.' },
        { label: 'Guizot', why: 'Guizot est un ministre de la monarchie de Juillet, au XIXe siècle.' },
        { label: 'Turgot', why: 'Turgot est ministre au début du règne de Louis XVI, au XVIIIe siècle.' },
      ],
      gap: ['La Compagnie des Indes orientales est créée en 1664 par ', '.', ['Colbert']],
      ...T1.colbert,
      indice: 'Pense à un grand ministre de Louis XIV.',
      etapes: [
        'Place 1664 : c’est le XVIIe siècle, sous Louis XIV.',
        'Cherche le ministre qui développe le commerce du royaume.',
      ],
    },
    {
      q: 'Quel auteur critique l’esclavage dans « L’Esprit des Lois » (1748) ?',
      a: 'Montesquieu',
      wrong: [
        { label: 'Colbert', why: 'Colbert est un ministre du XVIIe siècle, lié au Code noir.' },
        { label: 'Napoléon Bonaparte', why: 'Bonaparte agit à partir de la Révolution.' },
        { label: 'Voltaire', why: 'L’ouvrage cité est de Montesquieu.' },
      ],
      gap: ['Dans « L’Esprit des Lois » (1748), ', ' critique l’esclavage.', ['Montesquieu']],
      ...T1.montesquieuEsclavage,
      indice: 'Pense à un auteur des Lumières qui étudie les lois.',
      etapes: ['Repère le titre : le livre porte sur les lois.', 'Cherche son auteur, qui y critique l’esclavage.'],
    },
    {
      q: 'Qui dirige l’Encyclopédie avec D’Alembert ?',
      a: 'Diderot',
      wrong: [
        { label: 'Kant', why: 'Kant est un philosophe allemand qui définit les Lumières.' },
        { label: 'Robespierre', why: 'Robespierre est un acteur de la Révolution.' },
        { label: 'Schoelcher', why: 'Schoelcher agit au XIXe siècle.' },
      ],
      gap: ['L’Encyclopédie est celle de ', ' et D’Alembert.', ['Diderot']],
      ...T1.encyclopedie,
      indice: 'Pense aux auteurs de l’Encyclopédie.',
      etapes: ['Souviens-toi : l’ouvrage est dirigé par deux hommes.', 'Cherche le compagnon de D’Alembert.'],
    },
    {
      q: 'Quel souverain de Prusse se dit « philosophe » et se réclame des Lumières ?',
      a: 'Frédéric II',
      wrong: [
        { label: 'Louis XIV', why: 'Louis XIV est un roi de France mort en 1715.' },
        { label: 'Louis-Philippe', why: 'Louis-Philippe est un roi des Français du XIXe siècle.' },
        { label: 'Napoléon III', why: 'Napoléon III est empereur à partir de 1852.' },
      ],
      gap: ['Le souverain de Prusse qui se dit « philosophe » est ', ' II.', ['Frédéric', 'Frederic']],
      ...PREUVES.frederic,
      indice: 'Pense à un roi de Prusse ami des Lumières.',
      etapes: ['Repère le pays : la Prusse, et non la France.', 'Cherche le souverain qui se dit « philosophe ».'],
    },
    {
      q: 'Quel groupe fonde en 1775 la première société pour l’abolition de l’esclavage ?',
      a: 'les quakers',
      wrong: [
        { label: 'les négociants', why: 'Les négociants sont des commerçants en gros.' },
        { label: 'les préfets', why: 'Les préfets administrent les départements.' },
        { label: 'les conservateurs de 1877', why: 'Il s’agit d’un camp politique français du XIXe siècle.' },
      ],
      gap: ['En 1775, les ', ' créent la première société pour l’abolition de l’esclavage.', ['quakers']],
      ...PREUVES.quakers,
      indice: 'Pense à un groupe religieux des futurs États-Unis.',
      etapes: [
        'Remarque que l’acteur est ici un groupe, pas un homme seul.',
        'Cherche ceux qui s’organisent contre l’esclavage dès 1775.',
      ],
    },
    {
      q: 'Quelle femme publie en 1791 la Déclaration des droits de la femme et de la citoyenne ?',
      a: 'Olympe de Gouges',
      wrong: [
        { label: 'Marguerite Durand', why: 'Marguerite Durand fonde le journal « La Fronde » en 1897.' },
        { label: 'Eugénie Niboyet', why: 'Eugénie Niboyet agit en 1848.' },
        { label: 'Hubertine Auclert', why: 'Hubertine Auclert milite sous la Troisième République.' },
      ],
      gap: [
        'La Déclaration des droits de la femme et de la citoyenne (1791) est publiée par Olympe de ',
        '.',
        ['Gouges'],
      ],
      ...T1.gouges,
      indice: 'Pense à une femme de la Révolution française.',
      etapes: ['Place 1791 : la Révolution est en cours.', 'Écarte les militantes qui agissent au XIXe siècle.'],
    },
    {
      q: 'Sous quel révolutionnaire le régime de la Terreur est-il instauré ?',
      a: 'Robespierre',
      wrong: [
        { label: 'Guizot', why: 'Guizot gouverne au XIXe siècle.' },
        { label: 'Diderot', why: 'Diderot est un auteur des Lumières, qui dirige l’Encyclopédie.' },
        { label: 'Zola', why: 'Zola est un écrivain de la fin du XIXe siècle.' },
      ],
      gap: ['Le régime de la Terreur est instauré sous ', '.', ['Robespierre']],
      ...T1.terreur,
      indice: 'Pense à un chef de la Révolution.',
      etapes: ['Place la Terreur pendant la Révolution française.', 'Cherche le révolutionnaire qui l’instaure.'],
    },
    {
      q: 'Quel homme politique est associé à l’abolition de l’esclavage de 1848 ?',
      a: 'Victor Schoelcher',
      wrong: [
        { label: 'Joseph Gallieni', why: 'Gallieni agit à Madagascar, pendant la colonisation.' },
        { label: 'Louis-Napoléon Bonaparte', why: 'Il est élu président en décembre 1848, après le décret.' },
        { label: 'Jules Ferry', why: 'Jules Ferry agit surtout dans les années 1880.' },
      ],
      gap: ['Le décret d’abolition de 1848 doit beaucoup à Victor ', '.', ['Schoelcher', 'Schœlcher']],
      ...T2.decretSenat,
      indice: 'Pense à un homme lié à l’abolition de 1848.',
      etapes: [
        'Repère le fait : un décret abolit l’esclavage en 1848.',
        'Cherche l’homme qui réussit à imposer ce décret.',
      ],
    },
    {
      q: 'Quel homme politique est associé, en 1882, à l’école gratuite, laïque et obligatoire ?',
      a: 'Jules Ferry',
      wrong: [
        { label: 'Colbert', why: 'Colbert est un ministre du XVIIe siècle.' },
        { label: 'Robespierre', why: 'Robespierre est un acteur de la Révolution.' },
        { label: 'Guizot', why: 'Guizot gouverne sous la monarchie de Juillet, avant 1848.' },
      ],
      gap: ['En 1882, l’école gratuite, laïque et obligatoire est associée à Jules ', '.', ['Ferry']],
      ...PREUVES.ferryEcole,
      indice: 'Pense à un ministre de la Troisième République.',
      etapes: ['Place 1882 sous la Troisième République.', 'Cherche le ministre lié aux lois sur l’école.'],
    },
    {
      q: 'Quel savant fait le voyage à bord du Beagle (1831-1836) puis publie une théorie sur l’origine des espèces ?',
      a: 'Charles Darwin',
      wrong: [
        { label: 'Hubert Lyautey', why: 'Lyautey agit au Maroc, pendant la colonisation.' },
        { label: 'Émile Zola', why: 'Zola est un écrivain.' },
        { label: 'Kant', why: 'Kant est un philosophe du XVIIIe siècle.' },
      ],
      gap: ['Le savant du voyage du Beagle est Charles ', '.', ['Darwin']],
      ...PREUVES.darwin,
      indice: 'Pense à un savant qui voyage en bateau.',
      etapes: [
        'Repère les indices : un voyage en bateau et les espèces.',
        'Cherche le savant qui explique leur origine.',
      ],
    },
    {
      q: 'Quel écrivain publie « J’accuse… ! » pour défendre le capitaine Dreyfus ?',
      a: 'Émile Zola',
      wrong: [
        { label: 'Victor Schoelcher', why: 'Schoelcher est lié à l’abolition de l’esclavage.' },
        { label: 'Diderot', why: 'Diderot est un auteur du XVIIIe siècle.' },
        { label: 'Alfred Dreyfus', why: 'Dreyfus est l’accusé, il n’écrit pas ce texte.' },
      ],
      gap: ['« J’accuse… ! » est publié par Émile ', '.', ['Zola']],
      ...T3.jaccuse,
      indice: 'Pense à un grand romancier de la fin du XIXe siècle.',
      etapes: [
        'Repère l’affaire : le capitaine Dreyfus est accusé à tort.',
        'Cherche l’écrivain qui prend publiquement sa défense.',
      ],
    },
    {
      q: 'Quelle journaliste fonde en 1897 le quotidien « La Fronde » ?',
      a: 'Marguerite Durand',
      wrong: [
        { label: 'Olympe de Gouges', why: 'Olympe de Gouges agit pendant la Révolution.' },
        { label: 'Eugénie Niboyet', why: 'Niboyet crée « La voix des femmes » en 1848.' },
        { label: 'Hubertine Auclert', why: 'Auclert lance « La Citoyenne » en 1881.' },
      ],
      gap: ['« La Fronde » est fondé en 1897 par Marguerite ', '.', ['Durand']],
      ...T3.fronde,
      indice: 'Pense à une journaliste de la fin du XIXe siècle.',
      etapes: ['Place 1897 sous la Troisième République.', 'Distingue ce quotidien des journaux de 1848 et de 1881.'],
    },
  ],
  paires3: [
    ['Diderot', 'l’Encyclopédie'],
    ['Victor Schoelcher', 'l’abolition de l’esclavage'],
    ['Émile Zola', 'la défense de Dreyfus'],
  ],
  paires5: [
    ['Colbert', 'ministre lié à la Compagnie des Indes orientales'],
    ['Montesquieu', 'auteur de « L’Esprit des Lois »'],
    ['Olympe de Gouges', 'Déclaration des droits de la femme'],
    ['Eugénie Niboyet', '« La voix des femmes » en 1848'],
    ['Joseph Gallieni', 'action coloniale à Madagascar'],
  ],
  frise: FRISE_ACTEURS,
  ordre: {
    reperes: FRISE_ACTEURS.map((r) => r.label),
    indice: 'Cherche d’abord l’acteur qui agit sous Louis XIV.',
    etapes: [
      'Place Colbert, puis Montesquieu et Olympe de Gouges.',
      'Range ensuite Bonaparte, Schoelcher et Marguerite Durand.',
    ],
    reponse: '1664, 1748, 1791, 1799, 1848 puis 1897',
  },
  libres: [
    {
      q: 'Quel ministre de Louis XVI, au début de son règne, est lui-même un philosophe des Lumières ?',
      accepted: ['Turgot'],
      traps: [
        { text: 'Colbert', why: 'Colbert est un ministre de Louis XIV.' },
        { text: 'Guizot', why: 'Guizot est un ministre du XIXe siècle.' },
      ],
      ...PREUVES.turgot,
      indice: 'Pense à un ministre du XVIIIe siècle, proche des philosophes.',
      etapes: ['Repère le règne : celui de Louis XVI.', 'Cherche le principal ministre de ses débuts.'],
    },
    {
      q: 'Quel philosophe défend Calas, puis publie le « Traité sur la tolérance » ?',
      accepted: ['Voltaire'],
      traps: [
        { text: 'Montesquieu', why: 'Montesquieu est l’auteur de « L’Esprit des Lois ».' },
        { text: 'Diderot', why: 'Diderot dirige l’Encyclopédie.' },
      ],
      ...T1.tolerance,
      indice: 'Pense à un philosophe qui combat le fanatisme.',
      etapes: ['Repère l’affaire Calas : un procès à réviser.', 'Cherche l’auteur qui mobilise l’opinion pour Calas.'],
    },
    {
      q: 'Quel acteur de la colonisation française agit au Maroc ?',
      accepted: ['Lyautey', 'Hubert Lyautey'],
      traps: [
        { text: 'Gallieni', why: 'Gallieni est associé à Madagascar.' },
        { text: 'Ferry', why: 'Jules Ferry est un ministre associé à l’école et à la colonisation.' },
      ],
      ...T2.acteurs,
      indice: 'Pense aux acteurs de la colonisation.',
      etapes: [
        'Distingue Madagascar et le Maroc : deux acteurs différents.',
        'Cherche celui qui est associé au Maroc.',
      ],
    },
    {
      q: 'Quelle militante lance en 1881 le journal « La Citoyenne » pour défendre les droits des femmes ?',
      accepted: ['Hubertine Auclert', 'Auclert'],
      traps: [
        { text: 'Olympe de Gouges', why: 'Olympe de Gouges écrit en 1791, sous la Révolution.' },
        { text: 'Marguerite Durand', why: 'Marguerite Durand fonde « La Fronde » en 1897.' },
        { text: 'Eugénie Niboyet', why: 'Eugénie Niboyet crée « La voix des femmes » en 1848.' },
      ],
      ...PREUVES.auclert,
      indice: 'Pense à une militante du droit de vote.',
      etapes: ['Place 1881 sous la Troisième République.', 'Cherche la femme qui fonde ce journal.'],
    },
    {
      q: 'Quel ministre de la monarchie de Juillet refuse d’élargir le droit de vote ?',
      accepted: ['Guizot', 'François Guizot', 'Francois Guizot'],
      traps: [
        { text: 'Colbert', why: 'Colbert est un ministre de Louis XIV.' },
        { text: 'Turgot', why: 'Turgot est un ministre du XVIIIe siècle.' },
      ],
      ...T3.guizot,
      indice: 'Pense au principal ministre de Louis-Philippe.',
      etapes: ['Repère le régime : le vote dépend alors de l’impôt.', 'Cherche le ministre qui refuse toute réforme.'],
    },
    {
      q: 'Quel neveu de Napoléon Ier est élu président de la République en décembre 1848 ?',
      accepted: [
        'Louis-Napoléon Bonaparte',
        'Louis Napoléon Bonaparte',
        'Louis-Napoléon',
        'Louis Napoleon Bonaparte',
        'Louis Napoléon',
        'Louis Napoleon',
        'Louis-Napoleon',
        'Napoléon III',
        'Napoleon III',
      ],
      traps: [
        { text: 'Louis-Philippe', why: 'Louis-Philippe abdique en février 1848.' },
        { text: 'Napoléon Bonaparte', why: 'Napoléon Bonaparte est son oncle, au début du siècle.' },
      ],
      ...T3.president,
      indice: 'Pense au futur empereur du Second Empire.',
      etapes: ['Repère le lien familial : il est neveu de Napoléon Ier.', 'Cherche le président élu en décembre 1848.'],
    },
  ],
  docs: [
    {
      title: 'Des idées contre l’esclavage',
      lines: [
        'Au XVIIIe siècle, un auteur critique l’esclavage dans un livre sur les lois.',
        'En 1775, un groupe religieux d’Amérique du Nord fonde une société pour l’abolition.',
        'En 1848, un homme obtient le décret qui abolit l’esclavage dans les colonies françaises.',
      ],
      qs: [
        {
          ...T1.montesquieuEsclavage,
          q: 'Quel est le nom de l’auteur de la première ligne ?',
          accepted: ['Montesquieu'],
          traps: [
            { text: 'Voltaire', why: 'Voltaire écrit le « Traité sur la tolérance ».' },
            { text: 'Diderot', why: 'Diderot dirige l’Encyclopédie.' },
          ],
          indice: 'Pense à « L’Esprit des Lois ».',
          etapes: ['Repère le sujet du livre : les lois.', 'Cherche l’auteur des Lumières qui l’a écrit.'],
        },
        {
          ...PREUVES.quakers,
          q: 'Comment appelle-t-on les membres du groupe de la deuxième ligne ?',
          accepted: ['quakers', 'les quakers', 'des quakers', 'quaker'],
          traps: [
            { text: 'philosophes', why: 'Les philosophes sont des auteurs, pas ce groupe religieux.' },
            { text: 'négociants', why: 'Les négociants sont des commerçants en gros.' },
          ],
          indice: 'Pense à un acteur collectif des futurs États-Unis.',
          etapes: ['Remarque que l’acteur est un groupe religieux.', 'Retrouve son nom : il commence par la lettre q.'],
        },
        {
          ...T2.decretSenat,
          q: 'Quel est le nom de l’homme de la dernière ligne ?',
          accepted: ['Schoelcher', 'Victor Schoelcher', 'Schœlcher', 'Victor Schœlcher'],
          traps: [
            { text: 'Montesquieu', why: 'Montesquieu écrit au XVIIIe siècle, un siècle plus tôt.' },
            { text: 'Gallieni', why: 'Gallieni agit à Madagascar pendant la colonisation.' },
          ],
          indice: 'Pense à l’abolition de 1848.',
          etapes: ['Repère l’action : obtenir un décret.', 'Cherche l’homme politique lié à cette abolition.'],
        },
      ],
    },
    {
      title: 'Des femmes en action',
      lines: [
        'En 1791, une femme écrit une déclaration des droits pour les femmes.',
        'En 1848, une autre préside un club et crée « La voix des femmes ».',
        'En 1897, une journaliste fonde le quotidien « La Fronde ».',
      ],
      qs: [
        {
          ...T1.gouges,
          q: 'Quel est le nom de la femme de la première ligne ?',
          accepted: ['Olympe de Gouges', 'de Gouges', 'Gouges'],
          traps: [
            { text: 'Eugénie Niboyet', why: 'Eugénie Niboyet agit en 1848.' },
            { text: 'Hubertine Auclert', why: 'Hubertine Auclert milite sous la Troisième République.' },
          ],
          indice: 'Pense à la Révolution française.',
          etapes: ['Place 1791 pendant la Révolution.', 'Cherche l’autrice de la Déclaration des droits de la femme.'],
        },
        {
          ...T3.niboyet,
          q: 'Quel est le nom de la femme de la deuxième ligne ?',
          accepted: ['Eugénie Niboyet', 'Niboyet', 'Eugenie Niboyet'],
          traps: [
            { text: 'Marguerite Durand', why: 'Marguerite Durand fonde « La Fronde » en 1897.' },
            { text: 'Olympe de Gouges', why: 'Olympe de Gouges agit pendant la Révolution.' },
          ],
          indice: 'Pense à l’année 1848 et à ses clubs.',
          etapes: ['Repère le journal : « La voix des femmes ».', 'Cherche la présidente du club des femmes.'],
        },
        {
          ...T3.fronde,
          q: 'Quel est le nom de la journaliste de la dernière ligne ?',
          accepted: ['Marguerite Durand', 'Durand'],
          traps: [
            { text: 'Eugénie Niboyet', why: 'Eugénie Niboyet crée un journal en 1848.' },
            { text: 'Hubertine Auclert', why: 'Hubertine Auclert lance « La Citoyenne » en 1881.' },
          ],
          indice: 'Pense à la fin du XIXe siècle.',
          etapes: ['Repère le titre du quotidien : « La Fronde ».', 'Cherche la journaliste qui le fonde.'],
        },
      ],
    },
  ],
};

// ——— Notion 4 : le vocabulaire historique ———

const vocabulaire: NotionReperes = {
  id: 'h4-vocabulaire-historique',
  title: 'Le vocabulaire historique de 4e',
  memo: [
    'Un mot précis, comme **négociant**, remplace une longue explication.',
    'Demande-toi s’il désigne une personne, un système, une doctrine ou un territoire.',
    'Distingue les mots proches : un armateur équipe des navires, un négociant vend en gros.',
  ],
  sens: {
    type: 'histoire',
    text: 'Le socialisme s’est développé en Europe à partir du XIXe siècle, après la révolution industrielle.',
    source: 'academie-socialisme',
    citation:
      'Doctrine, fondée sur la critique du capitalisme, qui se développa en Europe à partir du xixe siècle à la suite de la révolution industrielle, et qui visait à instaurer une société plus égalitaire',
  },
  faits: [
    {
      q: 'Comment appelle-t-on la personne qui se livre au commerce en gros ?',
      a: 'un négociant',
      wrong: [
        { label: 'un préfet', why: 'Le préfet administre un département.' },
        { label: 'un affranchi', why: 'Un affranchi est libéré de sa servitude.' },
        { label: 'un armateur', why: 'L’armateur équipe des navires.' },
      ],
      gap: [
        'Au XVIIIe siècle, le marchand qui fait le commerce en gros, par exemple du sucre des colonies, s’appelle un ',
        ' (mot qui commence par « nég »).',
        ['négociant', 'negociant'],
      ],
      ...T1.negociant,
      indice: 'Pense à celui qui achète et vend de grandes quantités.',
      etapes: ['Repère l’activité : le commerce en gros.', 'Distingue ce marchand de celui qui équipe les navires.'],
    },
    {
      q: 'Comment appelle-t-on celui qui équipe un navire pour le commerce ?',
      a: 'un armateur',
      wrong: [
        { label: 'un salarié', why: 'Le salarié travaille contre un salaire.' },
        { label: 'un colon', why: 'Le colon s’installe dans un territoire conquis.' },
        {
          label: 'un négociant',
          why: 'Le négociant vend et achète en gros : équiper un navire est l’affaire de l’armateur.',
        },
      ],
      gap: ['Celui qui équipe un navire pour le commerce est un ', '.', ['armateur']],
      ...T1.armateur,
      indice: 'Pense à celui qui prépare un navire avant le départ.',
      etapes: ['Repère le verbe : équiper un navire.', 'Distingue ce métier de celui du marchand en gros.'],
    },
    {
      q: 'Quel mot désigne le commerce reliant l’Europe, l’Afrique de l’Ouest et l’Amérique ?',
      a: 'le commerce triangulaire',
      wrong: [
        { label: 'le commerce en droiture', why: 'Le commerce en droiture relie directement la colonie, sans traite.' },
        { label: 'le cabotage', why: 'Le cabotage longe les côtes.' },
        { label: 'le salariat', why: 'Le salariat est un régime de travail payé.' },
      ],
      gap: ['Le commerce reliant l’Europe, l’Afrique de l’Ouest et l’Amérique est dit ', '.', ['triangulaire']],
      ...T1.triangle,
      indice: 'Pense à la forme dessinée sur la carte.',
      etapes: [
        'Compte les trois sommets : Europe, Afrique, Amérique.',
        'Cherche l’adjectif qui vient de cette figure à trois côtés.',
      ],
    },
    {
      q: 'Comment appelle-t-on le pouvoir d’un monarque inspiré par les Lumières, qui dit servir son peuple ?',
      a: 'le despotisme éclairé',
      wrong: [
        { label: 'le suffrage censitaire', why: 'Le suffrage censitaire est un système électoral.' },
        { label: 'le protectorat', why: 'Le protectorat est une tutelle sur un autre État.' },
        { label: 'le socialisme', why: 'Le socialisme est une doctrine du XIXe siècle.' },
      ],
      gap: [
        'Un souverain inspiré par les Lumières, au service du peuple, pratique le despotisme ',
        '.',
        ['éclairé', 'eclaire'],
      ],
      ...T1.despote,
      indice: 'Pense à un monarque inspiré par les Lumières.',
      etapes: [
        'Repère le pouvoir : un seul souverain gouverne.',
        'Repère son inspiration : les Lumières, au service du peuple.',
      ],
    },
    {
      q: 'Quel système électoral réserve le vote à ceux qui paient le cens ?',
      a: 'le suffrage censitaire',
      wrong: [
        { label: 'le suffrage universel masculin', why: 'Il ouvre le vote à tous les hommes, sans condition d’impôt.' },
        { label: 'le plébiscite', why: 'Le plébiscite consulte tout le corps électoral.' },
        { label: 'la conscription', why: 'La conscription est un recrutement pour l’armée.' },
      ],
      gap: ['Le suffrage où seuls votent ceux qui paient le cens est le suffrage ', '.', ['censitaire']],
      ...T3.censitaire,
      indice: 'Pense au mot formé sur « cens ».',
      etapes: ['Repère la condition : il faut payer un impôt.', 'Cherche le suffrage qui porte le nom de cet impôt.'],
    },
    {
      q: 'Quel nom exact donner au suffrage de 1848, dont les femmes sont exclues ?',
      a: 'le suffrage universel masculin',
      wrong: [
        { label: 'le suffrage censitaire', why: 'Le suffrage censitaire dépend du paiement du cens.' },
        { label: 'le despotisme éclairé', why: 'C’est une conception du pouvoir d’un monarque, pas un suffrage.' },
        { label: 'le suffrage universel des femmes et des hommes', why: 'En 1848, les femmes ne votent pas.' },
      ],
      gap: ['Le « suffrage universel » de 1848 est en réalité un suffrage universel ', '.', ['masculin']],
      ...T3.masculin,
      indice: 'Pense à ceux qui ont réellement le droit de vote.',
      etapes: ['Souviens-toi : en 1848, les femmes ne votent pas.', 'Cherche le mot qui précise qui vote.'],
    },
    {
      q: 'Quel mot désigne la consultation directe de tout le corps électoral ?',
      a: 'un plébiscite',
      wrong: [
        { label: 'une conscription', why: 'La conscription est un recrutement.' },
        { label: 'un protectorat', why: 'Le protectorat est un régime de tutelle.' },
        { label: 'une grève', why: 'La grève est un arrêt de travail.' },
      ],
      gap: [
        'Sous Napoléon III, la consultation directe de tout le corps électoral s’appelle un ',
        ' (mot qui commence par « pléb »).',
        ['plébiscite', 'plebiscite'],
      ],
      ...T3.plebisciteMot,
      indice: 'Pense à un vote par oui ou par non.',
      etapes: [
        'Repère la méthode : on consulte directement les électeurs.',
        'Écarte la conscription, qui concerne l’armée.',
      ],
    },
    {
      q: 'Quel mot désigne un État considéré par rapport à ses colonies ?',
      a: 'la métropole',
      wrong: [
        { label: 'le protectorat', why: 'Le protectorat est un régime de tutelle sur un État.' },
        { label: 'la colonie', why: 'La colonie est le territoire conquis.' },
        { label: 'la municipalité', why: 'La municipalité gère une commune.' },
      ],
      gap: ['Un État considéré par rapport à ses colonies est la ', '.', ['métropole', 'metropole']],
      ...T2.metropole,
      indice: 'Pense au pays qui possède les colonies.',
      etapes: ['Distingue le territoire conquis de l’État qui le domine.', 'Cherche le mot qui désigne cet État.'],
    },
    {
      q: 'Comment appelle-t-on la tutelle d’un État puissant sur l’administration et les relations extérieures d’un autre ?',
      a: 'un protectorat',
      wrong: [
        { label: 'une métropole', why: 'La métropole est l’État qui possède des colonies.' },
        { label: 'un plébiscite', why: 'Le plébiscite est une consultation.' },
        { label: 'un salariat', why: 'Le salariat est un régime de travail.' },
      ],
      gap: ['Un État puissant qui contrôle un autre en échange de sa protection établit un ', '.', ['protectorat']],
      ...T2.protectorat,
      indice: 'Pense à une protection qui s’accompagne d’un contrôle.',
      etapes: [
        'Repère l’échange : protéger contre le contrôle d’un État.',
        'Distingue cette tutelle de la colonie et de la métropole.',
      ],
    },
    {
      q: 'Quel mot désigne le régime économique où le travail est payé par un salaire ?',
      a: 'le salariat',
      wrong: [
        { label: 'le socialisme', why: 'Le socialisme est une doctrine.' },
        { label: 'le servage', why: 'Le servage est une condition paysanne du Moyen Âge.' },
        { label: 'l’abolitionnisme', why: 'C’est la doctrine favorable à l’abolition de l’esclavage.' },
      ],
      gap: ['Le régime où le travail est rémunéré par un salaire est le ', '.', ['salariat']],
      ...T2.salariat,
      indice: 'Pense au mot formé sur « salaire ».',
      etapes: [
        'Repère l’échange : du travail contre une paie.',
        'Cherche le nom du régime entier, pas celui de la paie.',
      ],
    },
    {
      q: 'Quel mot désigne la neutralité religieuse et l’indépendance à l’égard des Églises ?',
      a: 'la laïcité',
      wrong: [
        { label: 'la conscription', why: 'La conscription est un recrutement.' },
        { label: 'le féminisme', why: 'Le féminisme réclame l’extension des droits des femmes.' },
        {
          label: 'la tolérance',
          why: 'La tolérance est le respect des croyances ; le mot demandé désigne la neutralité de l’État.',
        },
      ],
      gap: ['La neutralité religieuse de l’État s’appelle la ', '.', ['laïcité', 'laicite']],
      ...T3.laicite,
      indice: 'Pense à un mot formé sur « laïque ».',
      etapes: [
        'Repère l’idée : l’État ne dépend d’aucune Église.',
        'Distingue cette neutralité de la simple tolérance.',
      ],
    },
    {
      q: 'Quel mouvement réclame la reconnaissance ou l’extension des droits de la femme ?',
      a: 'le féminisme',
      wrong: [
        {
          label: 'le socialisme',
          why: 'Le socialisme vise une société plus égalitaire, à partir de la critique du capitalisme.',
        },
        { label: 'l’abolitionnisme', why: 'Il vise l’abolition de l’esclavage.' },
        { label: 'le despotisme', why: 'C’est une forme de pouvoir.' },
      ],
      gap: ['Le mouvement pour les droits des femmes est le ', '.', ['féminisme', 'feminisme']],
      ...T3.feminisme,
      indice: 'Pense à un mouvement pour les femmes.',
      etapes: [
        'Repère le but : étendre les droits des femmes.',
        'Écarte le socialisme et l’abolitionnisme, qui visent autre chose.',
      ],
    },
  ],
  paires3: [
    ['Armateur', 'Personne qui équipe un navire'],
    ['Plébiscite', 'Consultation directe de tout le corps électoral'],
    ['Métropole', 'État considéré par rapport à ses colonies'],
  ],
  paires5: [
    ['Salariat', 'Travail rémunéré par un salaire'],
    ['Protectorat', 'Tutelle d’un État puissant sur un autre'],
    ['Abolitionnisme', 'Doctrine favorable à la fin de l’esclavage'],
    ['Laïcité', 'Neutralité religieuse'],
    ['Conscription', 'Enrôlement, recrutement de soldats'],
  ],
  libres: [
    {
      q: 'Quel mot désigne la personne libérée de sa servitude ?',
      accepted: [...mot('affranchi', 'un ', 'l’', "l'"), ...mot('affranchie', 'une ', 'l’', "l'")],
      traps: [
        { text: 'colon', why: 'Le colon s’installe dans une colonie.' },
        { text: 'salarié', why: 'Le salarié est payé pour son travail ; il n’est pas question de servitude.' },
      ],
      ...T2.affranchi,
      indice: 'Pense à une personne qui n’est plus esclave.',
      etapes: [
        'Repère le mot « servitude » : l’état d’un esclave ou d’un serf.',
        'Cherche le mot formé sur le verbe qui veut dire « rendre libre ».',
      ],
    },
    {
      q: 'Quel mot en « -isme » désigne la doctrine favorable à l’abolition de l’esclavage ?',
      accepted: mot('abolitionnisme', 'l’', "l'"),
      traps: [
        { text: 'socialisme', why: 'Le socialisme vise une société plus égalitaire.' },
        { text: 'féminisme', why: 'Le féminisme concerne les droits des femmes.' },
      ],
      ...T2.abolitionnisme,
      indice: 'Pense au verbe « abolir ».',
      etapes: ['Repère le but : supprimer l’esclavage.', 'Trouve le nom de la doctrine à partir de « abolition ».'],
    },
    {
      q: 'Dans le suffrage censitaire, quel nom précis, de quatre lettres, porte l’impôt qu’il faut payer pour être électeur ?',
      accepted: mot('cens', 'le ', 'un '),
      traps: [
        { text: 'plébiscite', why: 'Le plébiscite est une consultation électorale.' },
        { text: 'conscription', why: 'La conscription est un recrutement militaire.' },
      ],
      ...PREUVES.cens,
      indice: 'Pense au mot caché dans « censitaire ».',
      etapes: ['Repère le système : le suffrage censitaire.', 'Enlève la fin de l’adjectif pour trouver l’impôt.'],
    },
    {
      q: 'Quel mot, qui commence par « cons- », désigne le recrutement des soldats ?',
      accepted: mot('conscription', 'la '),
      traps: [
        { text: 'plébiscite', why: 'Le plébiscite est une consultation.' },
        { text: 'salariat', why: 'Le salariat concerne le travail payé.' },
      ],
      ...T3.conscriptionMot,
      indice: 'Pense à l’armée et aux jeunes appelés.',
      etapes: ['Repère l’action : faire entrer des hommes dans l’armée.', 'Écarte le plébiscite, qui est un vote.'],
    },
    {
      q: 'Quel mot préfère-t-on à « révolution industrielle » pour la montée de l’industrie hors d’Angleterre ?',
      accepted: [...mot('industrialisation', 'l’', "l'")],
      traps: [
        { text: 'mondialisation', why: 'La mondialisation désigne les échanges à l’échelle du monde.' },
        { text: 'colonisation', why: 'La colonisation est la conquête de territoires.' },
      ],
      ...PREUVES.industrialisation,
      indice: 'Pense au mot formé sur « industrie ».',
      etapes: [
        'Distingue un changement brusque d’une montée progressive.',
        'Cherche le nom qui désigne la montée de l’industrie.',
      ],
    },
    {
      q: 'Quel mot désigne le régime économique où le travail est payé par un salaire ?',
      accepted: mot('salariat', 'le '),
      traps: [
        { text: 'salaire', why: 'Le salaire est la paie ; le mot demandé désigne le régime tout entier.' },
        { text: 'socialisme', why: 'Le socialisme est une doctrine.' },
      ],
      ...T2.salariat,
      indice: 'Pense au mot formé sur « salaire ».',
      etapes: [
        'Repère l’échange : du travail contre une paie.',
        'Cherche le nom du régime entier, pas celui de la paie.',
      ],
    },
  ],
  docs: [
    {
      title: 'Un port au XVIIIe siècle',
      lines: [
        'Dans un port atlantique, un homme équipe des navires.',
        'Ses bateaux relient l’Europe, l’Afrique de l’Ouest et l’Amérique ; des êtres humains y sont déportés en esclavage.',
        'Un autre homme vend en gros le sucre rapporté des colonies.',
      ],
      qs: [
        {
          ...T1.armateur,
          q: 'Quel est le métier de l’homme de la première ligne ?',
          accepted: ['armateur', 'un armateur', 'l’armateur', "l'armateur"],
          traps: [
            { text: 'négociant', why: 'Le négociant vend en gros : ici, on équipe des navires.' },
            { text: 'colon', why: 'Le colon s’installe dans un territoire conquis.' },
          ],
          indice: 'Pense à celui qui prépare le départ des navires.',
          etapes: ['Repère l’action : équiper des navires.', 'Distingue-le du marchand de la dernière ligne.'],
        },
        {
          ...T1.triangle,
          q: 'D’après la forme de leur trajet, comment appelle-t-on le commerce de ces bateaux ?',
          accepted: ['commerce triangulaire', 'le commerce triangulaire', 'triangulaire', 'un commerce triangulaire'],
          traps: [
            { text: 'cabotage', why: 'Le cabotage longe les côtes.' },
            { text: 'commerce en droiture', why: 'La droiture relie directement la colonie.' },
          ],
          indice: 'Pense à la forme du trajet sur la carte.',
          etapes: ['Compte les trois sommets du trajet.', 'Nomme le commerce d’après cette forme.'],
        },
        {
          ...T1.negociant,
          q: 'Quel est le métier de l’homme de la dernière ligne ?',
          accepted: [
            'négociant',
            'un négociant',
            'le négociant',
            'negociant',
            'un negociant',
            'grossiste',
            'un grossiste',
            'le grossiste',
          ],
          traps: [
            { text: 'armateur', why: 'L’armateur équipe les navires.' },
            { text: 'salarié', why: 'Le salarié travaille contre un salaire.' },
          ],
          indice: 'Pense à celui qui achète et vend de grandes quantités.',
          etapes: ['Repère l’action : vendre en gros.', 'Distingue-le de celui qui équipe les navires.'],
        },
      ],
    },
    {
      title: 'Trois situations du XIXe siècle',
      lines: [
        'Un État puissant contrôle un autre État, en échange de sa protection.',
        'Dans une usine, les ouvriers reçoivent une paie pour leur travail.',
        'Des penseurs critiquent le capitalisme et veulent plus d’égalité.',
      ],
      qs: [
        {
          ...T2.protectorat,
          q: 'Quel mot, de la famille de « protéger », correspond à la première ligne ?',
          accepted: ['protectorat', 'un protectorat', 'le protectorat'],
          traps: [
            { text: 'métropole', why: 'La métropole est l’État qui possède des colonies.' },
            { text: 'colonie', why: 'Une colonie est un territoire conquis et dominé directement.' },
          ],
          indice: 'Pense à une protection qui permet un contrôle.',
          etapes: [
            'Repère l’échange : protection contre contrôle.',
            'Cherche le mot de la même famille que « protéger ».',
          ],
        },
        {
          ...T2.salariat,
          q: 'Quel mot désigne le régime de travail de la deuxième ligne ?',
          accepted: ['salariat', 'le salariat', 'un salariat'],
          traps: [
            { text: 'salaire', why: 'Le salaire est la paie, pas le régime tout entier.' },
            { text: 'socialisme', why: 'Le socialisme est une doctrine.' },
          ],
          indice: 'Pense au nom de la paie du travailleur.',
          etapes: ['Repère l’échange : travail contre paie.', 'Trouve le nom du régime à partir de cette paie.'],
        },
        {
          ...T2.socialisme,
          q: 'Quelle doctrine, dont le nom commence par « soc », correspond à la dernière ligne ?',
          accepted: ['socialisme', 'le socialisme'],
          traps: [
            { text: 'salariat', why: 'Le salariat est un régime de travail, pas une doctrine.' },
            { text: 'abolitionnisme', why: 'Il vise la fin de l’esclavage.' },
          ],
          indice: 'Pense à une doctrine née au temps des usines.',
          etapes: [
            'Repère les deux idées : critiquer et égaliser.',
            'Écarte les mots qui désignent un travail ou l’esclavage.',
          ],
        },
      ],
    },
  ],
};

/** Les accents ne sont pas évalués ici : chaque réponse écrite est aussi acceptée sans eux. */
const sansAccents = (accepted: readonly string[]) => [
  ...new Set([...accepted, ...accepted.map((a) => a.normalize('NFD').replace(/\p{M}/gu, ''))]),
];

const tolerante = <Q extends { readonly accepted: readonly string[] }>(q: Q): Q => ({
  ...q,
  accepted: sansAccents(q.accepted),
});

export const NOTIONS: readonly NotionReperes[] = [reperes, frise, acteurs, vocabulaire].map((n) => ({
  ...n,
  faits: n.faits.map((f) => ({ ...f, gap: [f.gap[0], f.gap[1], sansAccents(f.gap[2])] as const })),
  libres: n.libres.map(tolerante),
  docs: n.docs.map((d) => ({ ...d, qs: d.qs.map(tolerante) })),
}));

export const SKILLS: readonly Skill[] = NOTIONS.map((n) => {
  const skill = notionGuidee(n, SOURCE, CREDIT, { source: PROGRAMME, version: 2 });
  const dates = (n.frise ?? []).flatMap((r) => (r.source ? [r.source] : []));
  const sources = [...new Set([...(skill.lesson.sources ?? []), ...dates])];
  return { ...skill, lesson: { ...skill.lesson, sources } };
});
