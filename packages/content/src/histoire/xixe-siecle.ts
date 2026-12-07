import type { Skill } from '../types.ts';
import { notionGuidee, type NotionGuidee } from './avant-la-france-guide.ts';
import type { Preuve } from './kit.ts';
import { PREUVES as P } from './xixe-siecle-sources.ts';

/**
 * 4e, thème 2 « L’Europe et le monde au XIXe siècle » (lot hi-4e-02, repassé par rp-hi-4e-02). Les faits sont dans
 * `xixe-siecle-sources.ts` avec leur citation exacte ; les textes à lire du niveau 5 sont écrits pour l'exercice.
 */
export const SOURCE_PROGRAMME = 'cycle4-2020';
export const SOURCE_RESSOURCE = 'eduscol-4e-xixe';

const PROGRAMME = 'Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020), histoire, classe de quatrième';

const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de quatrième.';

/** Repère daté de la remise en ordre (niveau 3), du plus ancien au plus récent. */
type Repere = Preuve & { readonly label: string; readonly date: string };

export interface NotionXixe extends NotionGuidee {
  readonly frise: readonly Repere[];
}

/** Écritures acceptées d'un mot, avec ou sans article ou préposition. */
const avec = (articles: readonly string[], ...mots: string[]) => [
  ...mots,
  ...articles.flatMap((a) => mots.map((m) => a + m)),
];

/** Écritures acceptées d'une année. */
const an = (annee: string) => avec(['en ', 'l’an ', 'l’année '], annee);

const ANGLETERRE = [
  ...avec(['l’', 'en '], 'Angleterre'),
  ...avec(['la ', 'en '], 'Grande-Bretagne'),
  ...avec(['le ', 'au '], 'Royaume-Uni'),
];

const CHARBON = ['charbon', 'le charbon', 'du charbon', 'houille', 'la houille', 'de la houille'];

const RANG = avec(
  ['la ', 'à la '],
  'seconde',
  'deuxième',
  '2e',
  '2ème',
  '2nde',
  'seconde révolution industrielle',
  'deuxième révolution industrielle',
);

// ——— Notion 1 : l’Europe de la « révolution industrielle » ———

const FRISE_INDUSTRIE: readonly Repere[] = [
  { ...P.famine, label: 'La grande famine irlandaise commence', date: '1845' },
  { ...P.juin1848, label: 'Les journées de juin en France', date: '1848' },
  { ...P.urbain, label: 'L’Angleterre est majoritairement urbaine', date: '1851' },
  { ...P.crise, label: 'Une crise bancaire éclate', date: '1873' },
  { ...P.crise, label: 'Le long ralentissement s’achève', date: '1896' },
];

const industrie: NotionXixe = {
  id: 'h4-revolution-industrielle',
  title: 'L’Europe de la « révolution industrielle »',
  memo: [
    'La **révolution industrielle** part d’Angleterre au XVIIIe siècle, puis gagne d’autres pays.',
    'Charbon et vapeur marquent la première ; électricité et pétrole, la seconde, après 1870.',
    'L’industrie développe le **salariat** et pose la **question sociale**, c’est-à-dire le sort des ouvriers.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'L’Angleterre est majoritairement urbaine depuis 1851 ; la France reste rurale jusqu’aux années 1930.',
    source: P.urbain.source,
    citation: P.urbain.quote,
  },
  frise: FRISE_INDUSTRIE,
  faits: [
    {
      ...P.debuts,
      q: 'Dans quel pays la « révolution industrielle » commence-t-elle ?',
      a: 'en Angleterre',
      wrong: [
        {
          label: 'en Italie',
          why: 'Le nord de l’Italie s’industrialise dans les années 1820 et 1830, après les débuts.',
        },
        { label: 'en Allemagne', why: 'L’Allemagne s’industrialise à partir du milieu du XIXe siècle.' },
        { label: 'en France', why: 'La France s’industrialise à partir des années 1820 et 1830.' },
      ],
      gap: ['Le premier pays à connaître la « révolution industrielle » est l’', '.', ANGLETERRE],
      indice: 'Pense à un pays situé de l’autre côté de la Manche.',
      etapes: [
        'Cherche le pays parti le premier, avant la France et l’Allemagne.',
        'Retiens la date de départ : le dernier tiers du XVIIIe siècle.',
      ],
    },
    {
      ...P.premiere,
      q: 'Quelle énergie marque la première révolution industrielle ?',
      a: 'le charbon',
      wrong: [
        { label: 'l’électricité', why: 'L’électricité marque la seconde révolution industrielle, après 1870.' },
        { label: 'le pétrole', why: 'Le pétrole marque la seconde révolution industrielle.' },
        { label: 'le gaz naturel', why: 'La première phase repose sur une roche extraite des mines.' },
      ],
      gap: [
        'Avec le moteur à vapeur, l’énergie de la première révolution industrielle est le ',
        '.',
        ['charbon', 'houille'],
      ],
      indice: 'Pense à ce que les mineurs sortent de terre.',
      etapes: [
        'Repère la machine de cette époque : le moteur à vapeur.',
        'Cherche la roche que l’on brûle pour produire la vapeur.',
      ],
    },
    {
      ...P.seconde,
      q: 'Quelles énergies marquent la seconde révolution industrielle ?',
      a: 'l’électricité et le pétrole',
      wrong: [
        { label: 'le bois et le vent', why: 'Ces énergies sont bien plus anciennes que l’industrie.' },
        { label: 'le charbon et la force animale', why: 'La force animale ne caractérise pas cette nouvelle phase.' },
        {
          label: 'le charbon et la vapeur seulement',
          why: 'Le charbon et la vapeur caractérisent la première révolution industrielle.',
        },
      ],
      gap: ['La seconde révolution industrielle s’appuie sur l’électricité et le ', '.', ['pétrole', 'petrole']],
      indice: 'Pense au moteur à explosion des premières automobiles.',
      etapes: [
        'Place cette phase à partir des années 1870.',
        'Cherche les énergies nouvelles, différentes de la vapeur.',
      ],
    },
    {
      ...P.caracteres,
      q: 'Comment appelle-t-on les travailleurs payés par un salaire ?',
      a: 'des salariés',
      wrong: [
        { label: 'des esclaves', why: 'Un esclave appartient à un maître.' },
        { label: 'des seigneurs', why: 'Un seigneur domine des terres : il appartient surtout au Moyen Âge.' },
        { label: 'des patrons', why: 'Le patron emploie des travailleurs et les paie.' },
      ],
      gap: [
        'Ces travailleurs reçoivent un salaire. Avec un mot de la même famille, ce sont des ',
        '.',
        ['salariés', 'salaries', 'salarié'],
      ],
      indice: 'Le mot cherché ressemble au nom de la somme reçue.',
      etapes: ['Observe le début du mot « salaire ».', 'Cherche le mot qui désigne la personne payée ainsi.'],
    },
    {
      ...P.femmes,
      q: 'Au XIXe siècle, en France, quelle part des ouvriers les femmes représentent-elles ?',
      a: 'un tiers',
      wrong: [
        { label: 'un dixième', why: 'Leur part est bien plus grande qu’un sur dix.' },
        { label: 'les trois quarts', why: 'Les femmes sont nombreuses, mais pas majoritaires.' },
        { label: 'la moitié', why: 'Leur part est importante, mais inférieure à la moitié.' },
      ],
      gap: ['En France, les femmes représentent le ', ' des ouvriers.', ['tiers', '1/3']],
      indice: 'Les femmes sont nombreuses, mais minoritaires.',
      etapes: ['Imagine un groupe de trois ouvriers en France.', 'Compte une femme dans ce groupe.'],
    },
    {
      ...P.urbain,
      q: 'Quel pays est majoritairement urbain depuis 1851 ?',
      a: 'l’Angleterre',
      wrong: [
        { label: 'la France', why: 'La France reste majoritairement rurale jusqu’aux années 1930.' },
        { label: 'l’Irlande', why: 'Beaucoup d’Irlandais émigrent, faute de développement économique.' },
        { label: 'aucun pays', why: 'Un pays d’Europe a déjà plus d’habitants en ville qu’à la campagne.' },
      ],
      gap: ['Depuis 1851, un pays est majoritairement urbain : l’', '.', ANGLETERRE],
      indice: 'C’est aussi le pays qui s’est industrialisé le premier.',
      etapes: [
        'Compare les pays : lequel a eu des usines avant les autres ?',
        'Retiens que les usines attirent les habitants vers les villes.',
      ],
    },
    {
      ...P.emigration,
      q: 'Que font beaucoup d’habitants des régions sans développement économique, comme en Irlande ?',
      a: 'ils émigrent',
      wrong: [
        { label: 'ils deviennent patrons', why: 'Ces régions offrent peu de débouchés.' },
        { label: 'ils créent de grandes usines', why: 'C’est justement le développement économique qui leur manque.' },
        { label: 'ils restent tous sur place', why: 'Beaucoup tentent leur chance ailleurs.' },
      ],
      gap: [
        'Quitter son pays pour s’installer ailleurs, c’est l’',
        '.',
        ['émigration', 'emigration', 'exil', 'expatriation'],
      ],
      indice: 'Pense aux Irlandais qui embarquent pour les États-Unis.',
      etapes: [
        'Imagine une famille qui ne trouve plus de quoi vivre.',
        'Cherche ce qu’elle décide : partir vers un autre pays.',
      ],
    },
    {
      ...P.questionSociale,
      q: 'Quel sort désigne surtout « la question sociale » ?',
      a: 'celui des ouvriers',
      wrong: [
        { label: 'celui des rois', why: 'La question sociale ne concerne pas les souverains.' },
        { label: 'celui des seigneurs', why: 'La seigneurie appartient à une autre époque.' },
        { label: 'celui des banquiers', why: 'La question sociale vise des travailleurs en difficulté.' },
      ],
      gap: ['La « question sociale » concerne surtout le sort des ', '.', ['ouvriers', 'ouvrier', 'travailleurs']],
      indice: 'Pense à ceux qui travaillent dans les usines.',
      etapes: [
        'Cherche qui vit alors dans des conditions très pénibles.',
        'Retiens que leur misère devient un problème pour toute la société.',
      ],
    },
    {
      ...P.crise,
      q: 'Par quel type de crise la crise de 1873 commence-t-elle ?',
      a: 'une crise bancaire',
      wrong: [
        { label: 'une famine en Irlande', why: 'La grande famine irlandaise commence en 1845.' },
        { label: 'une pénurie de charbon', why: 'Le texte officiel place son origine dans les banques.' },
        { label: 'une révolte d’esclaves', why: 'Il s’agit d’un choc économique, pas d’une révolte.' },
      ],
      gap: [
        'La crise de 1873 commence par une crise ',
        '.',
        ['bancaire', 'financière', 'financiere', 'des banques', 'boursière', 'boursiere'],
      ],
      indice: 'Pense aux établissements qui prêtent de l’argent.',
      etapes: [
        'Cherche le secteur de l’argent et des prêts.',
        'Souviens-toi : la croissance ralentit ensuite jusqu’en 1896.',
      ],
    },
    {
      ...P.transports,
      q: 'Quelle grande transformation naît avec l’industrialisation ?',
      a: 'la révolution des transports',
      wrong: [
        { label: 'la réforme grégorienne', why: 'C’est une réforme de l’Église au Moyen Âge.' },
        { label: 'les grandes découvertes', why: 'Elles datent surtout des XVe et XVIe siècles.' },
        { label: 'la fin des voyages', why: 'Les déplacements se transforment : ils ne cessent pas.' },
      ],
      gap: [
        'Avec le chemin de fer, l’industrialisation fait naître une profonde révolution des ',
        '.',
        ['transports', 'transport'],
      ],
      indice: 'Pense à ce qui permet de voyager.',
      etapes: [
        'Imagine des marchandises et des voyageurs sur des rails.',
        'Cherche le domaine qui sert à se déplacer.',
      ],
    },
  ],
  paires3: [
    ['Salariat', 'travail payé par un salaire'],
    ['Émigration', 'départ vers un autre pays'],
    ['Socialisme', 'critique du capitalisme'],
  ],
  paires5: [
    ['Première révolution industrielle', 'charbon et vapeur'],
    ['Seconde révolution industrielle', 'électricité et pétrole'],
    ['Question sociale', 'sort des ouvriers'],
    ['Angleterre', 'pionnière du syndicalisme'],
    ['Irlande', 'famine de 1845'],
  ],
  ordre: {
    reperes: FRISE_INDUSTRIE.map((r) => r.label),
    reponse: '1845, 1848, 1851, 1873, puis 1896',
    indice: 'Commence par la famine en Irlande.',
    etapes: [
      'Place d’abord la famine de 1845, puis les journées de juin 1848.',
      'Continue avec 1851 et 1873. Termine par 1896.',
    ],
  },
  libres: [
    {
      ...P.salariat,
      q: 'Écris le nom du régime où le travail est payé par un salaire.',
      accepted: avec(['le ', 'un '], 'salariat'),
      traps: [
        { text: 'servage', why: 'Le servage est une dépendance des paysans au Moyen Âge.' },
        { text: 'esclavage', why: 'L’esclave appartient à un maître.' },
      ],
      indice: 'Pense à la situation de ceux qui reçoivent une paie.',
      etapes: [
        'Pense à tous les travailleurs payés par un salaire.',
        'Cherche le nom de leur situation, terminé par « -at ».',
      ],
    },
    {
      ...P.syndicalisme,
      q: 'Écris le nom du mouvement des travailleurs unis pour se défendre, où l’Angleterre est pionnière.',
      accepted: avec(['le ', 'un '], 'syndicalisme', 'trade-unionisme'),
      traps: [
        {
          text: 'socialisme',
          why: 'Le socialisme est une doctrine : ici, il s’agit d’un mouvement de travailleurs organisés.',
        },
        { text: 'capitalisme', why: 'Le capitalisme n’est pas un mouvement de travailleurs.' },
      ],
      indice: 'Le mot finit par « -isme ».',
      etapes: [
        'Pense aux travailleurs qui s’unissent pour se défendre.',
        'Pars du mot « syndicat » pour trouver ce nom.',
      ],
    },
    {
      ...P.premiere,
      q: 'Écris le nom de l’énergie, tirée des mines, de la première révolution industrielle.',
      accepted: CHARBON,
      traps: [
        { text: 'pétrole', why: 'Le pétrole marque la seconde révolution industrielle.' },
        { text: 'électricité', why: 'L’électricité marque la seconde révolution industrielle.' },
      ],
      indice: 'Les mineurs l’extraient du sous-sol.',
      etapes: ['Pense à la machine à vapeur.', 'Cherche la roche noire que l’on brûle.'],
    },
    {
      ...P.seconde,
      q: 'Écris le rang de la révolution industrielle marquée par l’électricité et le pétrole.',
      accepted: RANG,
      traps: [
        { text: 'première', why: 'La première repose surtout sur le charbon et la vapeur.' },
        { text: 'troisième', why: 'Au XIXe siècle, on distingue seulement deux phases.' },
      ],
      indice: 'Elle commence à partir des années 1870.',
      etapes: ['Compare avec la phase du charbon et de la vapeur.', 'Cherche le mot qui dit qu’elle vient après.'],
    },
  ],
  docs: [
    {
      title: 'Le carnet d’une ouvrière',
      lines: [
        'Un carnet imaginé, daté de 1840, dans une ville textile.',
        'Je travaille de longues heures à la filature, contre un petit salaire.',
        'Les machines tournent grâce à la vapeur, produite en brûlant une roche noire.',
      ],
      qs: [
        {
          ...P.salariat,
          q: 'Écris le nom du régime de travail décrit à la ligne 2.',
          accepted: avec(['le ', 'un '], 'salariat'),
          traps: [
            { text: 'esclavage', why: 'L’ouvrière reçoit un salaire : elle n’appartient pas à un maître.' },
            { text: 'servage', why: 'Le servage concerne les paysans du Moyen Âge.' },
          ],
          indice: 'Observe comment l’ouvrière est payée.',
          etapes: ['Relis la ligne 2 : le travail est payé.', 'Cherche le nom du régime formé sur « salaire ».'],
        },
        {
          ...P.premiere,
          q: 'Écris le nom de la roche brûlée à la ligne 3.',
          accepted: CHARBON,
          traps: [
            { text: 'pétrole', why: 'Le pétrole est un liquide, pas une roche.' },
            { text: 'bois', why: 'Le bois n’est pas une roche.' },
          ],
          indice: 'Elle vient des mines.',
          etapes: [
            'Relis la ligne 3 : la roche sert à produire la vapeur.',
            'Pense à l’énergie de la première révolution industrielle.',
          ],
        },
      ],
    },
    {
      title: 'Un voyageur en 1890',
      lines: [
        'Un récit imaginé décrit une grande ville industrielle.',
        'Les rues sont éclairées à l’électricité.',
        'Une voiture à pétrole passe devant moi.',
      ],
      qs: [
        {
          ...P.seconde,
          q: 'À quelle révolution industrielle ces nouveautés appartiennent-elles ? Écris son rang.',
          accepted: RANG,
          traps: [
            { text: 'première', why: 'La première repose surtout sur le charbon et la vapeur.' },
            { text: 'troisième', why: 'En 1890, on est dans la phase commencée vers 1870.' },
          ],
          indice: 'Regarde les énergies citées et la date.',
          etapes: [
            'Relis les lignes 2 et 3 : repère les deux énergies.',
            'Place-les dans la phase commencée à partir des années 1870.',
          ],
        },
      ],
    },
    {
      title: 'La lettre de Seán',
      lines: [
        'Lettre imaginée d’un jeune Irlandais, écrite en 1847.',
        'La famine ravage notre campagne depuis deux ans.',
        'Je m’embarque pour l’Amérique afin de m’y installer.',
      ],
      qs: [
        {
          ...P.famine,
          q: 'Écris l’année où cette famine a commencé.',
          accepted: an('1845'),
          traps: [
            { text: '1847', why: '1847 est l’année de la lettre : la famine dure déjà.' },
            { text: '1848', why: 'En 1848, la famine en est à sa dernière année.' },
          ],
          indice: 'Compare la date de la lettre et la ligne 2.',
          etapes: ['Repère la date de la lettre à la ligne 1.', 'Retire à cette date la durée donnée à la ligne 2.'],
        },
        {
          ...P.emigration,
          q: 'Écris le nom du phénomène que montre la ligne 3.',
          accepted: [
            'émigration',
            'emigration',
            'l’émigration',
            'une émigration',
            'exil',
            'l’exil',
            'un exil',
            'exode',
            'l’exode',
            'un exode',
            'expatriation',
            'l’expatriation',
          ],
          traps: [
            { text: 'immigration', why: 'Vu depuis l’Irlande, qu’il quitte, ce n’est pas le mot juste.' },
            { text: 'colonisation', why: 'Seán part s’installer : il ne conquiert pas un territoire.' },
          ],
          indice: 'Pense au départ vu depuis le pays quitté.',
          etapes: ['Relis la ligne 3 : Seán quitte son pays.', 'Cherche le nom de ce départ pour vivre ailleurs.'],
        },
      ],
    },
    {
      title: 'Une année agitée',
      lines: [
        'Un résumé imaginé raconte des événements en Europe.',
        'Cette année-là, la révolution traverse plusieurs pays.',
        'En juin, à Paris, des ouvriers se soulèvent à cause de leur misère.',
      ],
      qs: [
        {
          ...P.juin1848,
          q: 'Écris l’année de ces événements.',
          accepted: an('1848'),
          traps: [
            { text: '1789', why: '1789 est le début de la Révolution française.' },
            { text: '1873', why: '1873 est l’année d’une crise bancaire.' },
          ],
          indice: 'Pense aux journées de juin en France.',
          etapes: [
            'Relis la ligne 3 : repère le mois et la ville.',
            'Rappelle-toi la révolution qui traverse l’Europe au milieu du siècle.',
          ],
        },
        {
          ...P.questionSociale,
          q: 'Écris l’expression qui désigne le problème posé par le sort des ouvriers.',
          accepted: avec(['la ', 'une '], 'question sociale'),
          traps: [
            { text: 'crise bancaire', why: 'La crise bancaire concerne les banques, en 1873.' },
            { text: 'traite', why: 'La traite est un commerce d’êtres humains.' },
          ],
          indice: 'L’expression compte deux mots.',
          etapes: ['Pense à la misère évoquée à la ligne 3.', 'Cherche l’expression qui commence par « question ».'],
        },
      ],
    },
  ],
};

// ——— Notion 2 : conquêtes et sociétés coloniales ———

const FRISE_COLONIALES: readonly Repere[] = [
  { ...P.algerie, label: 'La conquête de l’Algérie commence', date: '1830' },
  { ...P.protectorats, label: 'La Tunisie devient un protectorat', date: '1881' },
  { ...P.berlin, label: 'La conférence de Berlin se tient', date: '1885' },
  { ...P.adoua, label: 'En Afrique, les Italiens sont battus à Adoua', date: '1896' },
];

const coloniales: NotionXixe = {
  id: 'h4-conquetes-coloniales',
  title: 'Conquêtes et sociétés coloniales',
  memo: [
    'Au XIXe siècle, les **conquêtes coloniales** renforcent la domination de l’Europe sur le monde.',
    'Une **colonie** dépend d’une **métropole** ; sous **protectorat**, un État garde certains pouvoirs.',
    'La **société coloniale** est inégale, et les conquêtes rencontrent des **résistances**.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'La reprise des conquêtes aboutit à la colonisation des trois quarts de la planète.',
    source: P.troisQuarts.source,
    citation: P.troisQuarts.quote,
  },
  frise: FRISE_COLONIALES,
  faits: [
    {
      ...P.colonie,
      q: 'Qu’est-ce qu’une colonie ?',
      a: 'un territoire hors d’Europe conquis par une puissance européenne',
      wrong: [
        { label: 'un État indépendant qui commerce avec l’Europe', why: 'Une colonie n’est pas indépendante.' },
        {
          label: 'un État d’Europe qui domine des terres lointaines',
          why: 'C’est la métropole : la colonie est le territoire dominé.',
        },
        { label: 'une ville d’Europe gouvernée par ses habitants', why: 'La colonie est située hors d’Europe.' },
      ],
      gap: [
        'Un territoire hors d’Europe, conquis par une puissance européenne, est une ',
        '.',
        ['colonie', 'possession'],
      ],
      indice: 'Pense au territoire dominé, pas au pays qui domine.',
      etapes: [
        'Repère deux idées : un territoire lointain et une conquête.',
        'Cherche le mot qui désigne ce territoire dominé.',
      ],
    },
    {
      ...P.metropole,
      q: 'Comment appelle-t-on un État par rapport à ses colonies ?',
      a: 'la métropole',
      wrong: [
        { label: 'le protectorat', why: 'Le protectorat est un régime de tutelle.' },
        { label: 'le comptoir', why: 'Un comptoir est un établissement de commerce au loin.' },
        { label: 'l’indigène', why: 'Ce mot désigne un habitant originaire du pays colonisé.' },
      ],
      gap: ['Vu depuis ses colonies, l’État qui les domine est la ', '.', ['métropole', 'metropole']],
      indice: 'Les ordres partent de ce pays.',
      etapes: ['Imagine une colonie qui reçoit des ordres.', 'Cherche le nom du pays d’où ils viennent.'],
    },
    {
      ...P.protectorat,
      q: 'Dans quel régime un État puissant contrôle-t-il un autre État qui garde certains pouvoirs ?',
      a: 'le protectorat',
      wrong: [
        { label: 'la république', why: 'Une république est une forme de gouvernement.' },
        { label: 'la monarchie absolue', why: 'C’est le pouvoir sans limite d’un roi.' },
        { label: 'l’indépendance', why: 'Un État indépendant n’est contrôlé par aucun autre.' },
      ],
      gap: ['Le régime de tutelle qui laisse certains pouvoirs à l’État dominé est le ', '.', ['protectorat']],
      indice: 'Le mot ressemble à « protection ».',
      etapes: [
        'Observe l’échange : une protection contre un contrôle.',
        'Pars du verbe « protéger » pour trouver ce nom.',
      ],
    },
    {
      ...P.superiorite,
      q: 'Qu’est-ce qui donne à l’Europe un avantage dans les conquêtes ?',
      a: 'ses progrès techniques, sur terre et sur mer',
      wrong: [
        { label: 'une population très peu nombreuse', why: 'Une faible population n’est pas un avantage militaire.' },
        { label: 'l’absence de navires', why: 'La maîtrise des mers est essentielle.' },
        { label: 'le refus de tout commerce', why: 'Les États cherchent au contraire à commercer.' },
      ],
      gap: ['Grâce à ses navires, l’Europe a une supériorité militaire et ', ' considérable.', ['maritime', 'navale']],
      indice: 'Pense à la façon d’atteindre des terres lointaines.',
      etapes: [
        'Demande-toi comment les troupes atteignent des terres lointaines.',
        'Retiens que la maîtrise des mers compte beaucoup.',
      ],
    },
    {
      ...P.motifs,
      q: 'Que cherchent notamment les États rivaux en conquérant ?',
      a: 'des matières premières et des débouchés',
      wrong: [
        { label: 'la fin de leur commerce', why: 'La conquête vise à développer les échanges.' },
        { label: 'la perte de leur puissance', why: 'Les conquêtes sont recherchées pour le prestige.' },
        { label: 'des terres sans ressources', why: 'Les ressources sont au contraire convoitées.' },
      ],
      gap: [
        'Les États rivaux cherchent des matières premières et des ',
        ' pour leurs produits.',
        ['débouchés', 'debouches', 'débouché', 'marchés', 'marches', 'clients', 'acheteurs'],
      ],
      indice: 'Une usine doit vendre ce qu’elle fabrique.',
      etapes: [
        'Pense aux usines : elles achètent, fabriquent, puis vendent.',
        'Cherche le mot qui désigne les lieux de vente.',
      ],
    },
    {
      ...P.algerie,
      q: 'Quelle conquête la France commence-t-elle en 1830 ?',
      a: 'celle de l’Algérie',
      wrong: [
        { label: 'celle de Madagascar', why: 'Madagascar est associée à Gallieni, plus tard.' },
        { label: 'celle du Maroc', why: 'Le Maroc est associé à Lyautey, plus tard.' },
        { label: 'celle de la Tunisie', why: 'La Tunisie devient un protectorat en 1881.' },
      ],
      gap: ['En 1830, la France commence la conquête de l’', '.', ['Algérie', 'Algerie']],
      indice: 'Ce pays est au sud de la Méditerranée.',
      etapes: ['Regarde en Afrique du Nord, face à la France.', 'Écarte la Tunisie, placée sous protectorat en 1881.'],
    },
    {
      ...P.inegalite,
      q: 'Qu’est-ce qui caractérise une société coloniale ?',
      a: 'la hiérarchie des pouvoirs et l’inégalité des droits',
      wrong: [
        {
          label: 'l’égalité complète des droits',
          why: 'Les colonisés n’ont pas les mêmes droits que les colonisateurs.',
        },
        { label: 'l’absence de différences entre habitants', why: 'Les situations sont très inégales.' },
        { label: 'la domination des colonisés sur les colons', why: 'Le rapport de domination est inverse.' },
      ],
      gap: [
        'Dans une société coloniale, les droits sont marqués par l’',
        ' entre les habitants.',
        ['inégalité', 'inegalite'],
      ],
      indice: 'Les habitants ont-ils tous les mêmes droits ?',
      etapes: [
        'Compare la situation d’un colon et celle d’un colonisé.',
        'Retiens que cette différence de traitement va jusqu’au racisme.',
      ],
    },
    {
      ...P.resistances,
      q: 'Comment des populations réagissent-elles aux conquêtes ?',
      a: 'par de vives résistances',
      wrong: [
        { label: 'par un accord enthousiaste de tous', why: 'Les conquêtes se heurtent à des oppositions.' },
        { label: 'en ignorant les conquérants', why: 'La conquête bouleverse la vie.' },
        { label: 'seulement par des accords entre égaux', why: 'Il y a des guerres et des traités inégaux.' },
      ],
      gap: [
        'Les conquêtes ne se sont pas faites sans de vives ',
        '.',
        ['résistances', 'resistances', 'résistance', 'révoltes', 'revoltes', 'oppositions'],
      ],
      indice: 'Les populations n’acceptent pas toujours la domination.',
      etapes: ['Imagine un peuple dont on prend le territoire.', 'Cherche le mot pour son refus de se soumettre.'],
    },
    {
      ...P.berlin,
      q: 'Quelle réunion de 1885 est un moment clé du partage de l’Afrique ?',
      a: 'la conférence de Berlin',
      wrong: [
        { label: 'la conférence de Paris', why: 'La conférence de 1885 sur l’Afrique n’a pas lieu à Paris.' },
        { label: 'la conférence de Londres', why: 'La conférence de 1885 sur l’Afrique n’a pas lieu à Londres.' },
        { label: 'la conférence de Vienne', why: 'La conférence de 1885 sur l’Afrique n’a pas lieu à Vienne.' },
      ],
      gap: ['En 1885, la conférence de ', ' est un moment clé du partage de l’Afrique.', ['Berlin']],
      indice: 'Pense à une grande ville allemande.',
      etapes: ['Repère la date : 1885.', 'Cherche la ville où les puissances se réunissent.'],
    },
    {
      ...P.clemenceau,
      q: 'Face à quel adversaire Jules Ferry défend-il la colonisation en 1885 ?',
      a: 'Clemenceau',
      wrong: [
        { label: 'Bonaparte', why: 'Bonaparte appartient au début du siècle.' },
        { label: 'Colbert', why: 'Colbert est un ministre de Louis XIV.' },
        { label: 'Schoelcher', why: 'Schoelcher est connu pour l’abolition de 1848.' },
      ],
      gap: ['En 1885, Jules Ferry fait face à un adversaire : George ', '.', ['Clemenceau', 'Clémenceau']],
      indice: 'Cet homme politique critique la politique coloniale.',
      etapes: [
        'Rappelle-toi le débat de 1885 à l’Assemblée.',
        'Cherche l’homme politique qui s’oppose alors à Jules Ferry.',
      ],
    },
  ],
  paires3: [
    ['Colonie', 'territoire conquis'],
    ['Métropole', 'pays qui domine'],
    ['Protectorat', 'tutelle sur un État'],
  ],
  paires5: [
    ['Algérie', 'conquête dès 1830'],
    ['Tunisie', 'protectorat en 1881'],
    ['Madagascar', 'Gallieni'],
    ['Maroc', 'Lyautey'],
    ['Adoua', 'défaite italienne'],
  ],
  ordre: {
    reperes: FRISE_COLONIALES.map((r) => r.label),
    reponse: '1830, 1881, 1885, puis 1896',
    indice: 'Commence par la conquête en Afrique du Nord.',
    etapes: [
      'Place d’abord l’Algérie en 1830, puis la Tunisie en 1881.',
      'Continue avec la conférence de 1885. Termine par 1896.',
    ],
  },
  libres: [
    {
      ...P.metropole,
      q: 'Écris le nom donné à un État par rapport à ses colonies.',
      accepted: avec(['la ', 'une '], 'métropole', 'metropole'),
      traps: [
        { text: 'protectorat', why: 'Le protectorat est un régime de tutelle.' },
        { text: 'colonie', why: 'La colonie est le territoire dominé.' },
      ],
      indice: 'Les ordres partent de ce pays.',
      etapes: ['Pense au pays qui domine.', 'Cherche son nom quand on le regarde depuis ses colonies.'],
    },
    {
      ...P.protectorats,
      q: 'Écris le nom du régime imposé à la Tunisie en 1881.',
      accepted: avec(['le ', 'un '], 'protectorat'),
      traps: [
        { text: 'colonie', why: 'La Tunisie garde certains pouvoirs : le mot précis est différent.' },
        { text: 'indépendance', why: 'La Tunisie perd une partie de son autonomie.' },
      ],
      indice: 'L’État dominé garde certains pouvoirs.',
      etapes: ['Rappelle-toi que la France contrôle alors la Tunisie.', 'Cherche le mot formé sur « protéger ».'],
    },
    {
      ...P.indigene,
      q: 'Écris le mot de l’époque coloniale pour les populations originaires du pays.',
      accepted: [
        'indigènes',
        'indigène',
        'indigenes',
        'indigene',
        'les indigènes',
        'des indigènes',
        'un indigène',
        'l’indigène',
        'autochtones',
        'autochtone',
        'les autochtones',
        'des autochtones',
        'un autochtone',
        'l’autochtone',
        'colonisés',
        'colonisé',
        'les colonisés',
      ],
      traps: [
        { text: 'colons', why: 'Les colons viennent de la métropole.' },
        { text: 'émigrants', why: 'Les émigrants quittent leur pays.' },
      ],
      indice: 'Le mot désigne ceux qui vivaient là avant la conquête.',
      etapes: ['Distingue les habitants d’origine des nouveaux venus.', 'Cherche le mot du vocabulaire colonial.'],
    },
    {
      ...P.berlin,
      q: 'Écris le nom de la ville de la conférence de 1885 sur l’Afrique.',
      accepted: ['Berlin', 'à Berlin', 'conférence de Berlin', 'la conférence de Berlin'],
      traps: [
        { text: 'Paris', why: 'La conférence de 1885 sur l’Afrique ne se tient pas à Paris.' },
        { text: 'Londres', why: 'La conférence de 1885 sur l’Afrique ne se tient pas à Londres.' },
      ],
      indice: 'Pense à une grande ville allemande.',
      etapes: ['Repère la date de la conférence : 1885.', 'Cherche la ville qui donne son nom à la conférence.'],
    },
  ],
  docs: [
    {
      title: 'Un débat à la Chambre',
      lines: [
        'Compte rendu imaginé d’un débat de députés en 1885.',
        'Un député défend la colonisation devant ses collègues.',
        'Il veut trouver des marchés pour les usines.',
        'Un autre député, George, s’oppose vivement à lui.',
      ],
      qs: [
        {
          ...P.acteurs,
          q: 'Écris le nom du défenseur de la colonisation (ligne 2).',
          accepted: ['Jules Ferry', 'Ferry'],
          traps: [
            { text: 'Clemenceau', why: 'Clemenceau est son adversaire.' },
            { text: 'Gallieni', why: 'Gallieni agit à Madagascar : ce n’est pas ce débat.' },
          ],
          indice: 'Pense au grand débat de 1885.',
          etapes: [
            'Relis les lignes 1 et 2 : repère la date et la position.',
            'Cherche l’homme politique qui défend alors les conquêtes.',
          ],
        },
        {
          ...P.clemenceau,
          q: 'Écris le nom de famille du député de la ligne 4.',
          accepted: ['Clemenceau', 'Clémenceau', 'George Clemenceau', 'Georges Clemenceau'],
          traps: [
            { text: 'Ferry', why: 'Ferry défend la colonisation.' },
            { text: 'Schoelcher', why: 'Schoelcher est connu pour l’abolition de 1848.' },
          ],
          indice: 'Il s’oppose à Jules Ferry.',
          etapes: ['Relis la ligne 4 : le prénom est donné.', 'Rappelle-toi l’adversaire de Jules Ferry en 1885.'],
        },
        {
          ...P.ferry,
          q: 'De quel type est l’argument de la ligne 3 ? Écris un adjectif.',
          accepted: [
            'économique',
            'economique',
            'économiques',
            'un argument économique',
            'argument économique',
            'commercial',
            'un argument commercial',
            'commerciale',
            'industriel',
          ],
          traps: [
            { text: 'religieux', why: 'La ligne 3 ne parle pas de religion.' },
            { text: 'patriotique', why: 'La ligne 3 parle de ventes et d’usines.' },
          ],
          indice: 'La ligne 3 parle d’usines et de ventes.',
          etapes: [
            'Relis la ligne 3 : repère les mots « marchés » et « usines ».',
            'Demande-toi à quel domaine ils appartiennent.',
          ],
        },
      ],
    },
    {
      title: 'Un village sous administration',
      lines: [
        'Récit imaginé dans un territoire colonisé.',
        'Les colons possèdent les meilleures terres et font les lois.',
        'Les habitants originaires du pays n’ont pas les mêmes droits.',
        'Certains refusent de se soumettre.',
      ],
      qs: [
        {
          ...P.resistances,
          q: 'Écris le nom qui désigne le refus de la ligne 4.',
          accepted: [
            'résistance',
            'resistance',
            'la résistance',
            'une résistance',
            'résistances',
            'des résistances',
            'les résistances',
            'révolte',
            'la révolte',
            'une révolte',
            'révoltes',
            'des révoltes',
            'les révoltes',
            'rébellion',
            'la rébellion',
            'une rébellion',
            'opposition',
            'l’opposition',
            'une opposition',
            'insurrection',
            'l’insurrection',
            'une insurrection',
            'soulèvement',
            'le soulèvement',
            'un soulèvement',
            'insoumission',
            'l’insoumission',
          ],
          traps: [
            { text: 'émigration', why: 'Ces habitants ne partent pas.' },
            { text: 'protectorat', why: 'Le protectorat est un régime, pas un refus.' },
          ],
          indice: 'Pense à ceux qui luttent contre la domination.',
          etapes: ['Relis la ligne 4.', 'Transforme ce refus en un nom.'],
        },
        {
          ...P.indigene,
          q: 'Écris le mot de l’époque coloniale pour les habitants de la ligne 3.',
          accepted: [
            'indigènes',
            'indigène',
            'indigenes',
            'indigene',
            'les indigènes',
            'des indigènes',
            'un indigène',
            'l’indigène',
            'autochtones',
            'autochtone',
            'les autochtones',
            'des autochtones',
            'un autochtone',
            'l’autochtone',
            'colonisés',
            'colonisé',
            'les colonisés',
          ],
          traps: [
            { text: 'colons', why: 'Les colons sont cités à la ligne 2 : ils viennent d’ailleurs.' },
            { text: 'émigrants', why: 'Ces habitants n’ont pas quitté leur pays.' },
          ],
          indice: 'Ils vivaient là avant la conquête.',
          etapes: ['Relis la ligne 3 : repère leur origine.', 'Cherche le mot du vocabulaire colonial.'],
        },
      ],
    },
    {
      title: 'Une réunion de puissances',
      lines: [
        'Article imaginé daté de 1885.',
        'Des puissances européennes se réunissent en conférence.',
        'Elles fixent des règles pour leur partage colonial.',
      ],
      qs: [
        {
          ...P.berlin,
          q: 'Dans quelle ville se tient cette conférence ? Écris son nom.',
          accepted: ['Berlin', 'à Berlin'],
          traps: [
            { text: 'Paris', why: 'La conférence de 1885 sur ce partage ne se tient pas à Paris.' },
            { text: 'Londres', why: 'La conférence de 1885 sur ce partage ne se tient pas à Londres.' },
          ],
          indice: 'Pense à une grande ville allemande.',
          etapes: ['Relis les lignes 1 et 2 : repère la date.', 'Rappelle-toi la conférence de 1885.'],
        },
        {
          ...P.berlin,
          q: 'Quel continent est partagé lors de cette conférence ? Écris son nom.',
          accepted: avec(['l’', 'en '], 'Afrique'),
          traps: [
            { text: 'Asie', why: 'La conférence de 1885 porte sur un autre continent.' },
            { text: 'Amérique', why: 'La conférence de 1885 porte sur un autre continent.' },
          ],
          indice: 'La Méditerranée le sépare de l’Europe.',
          etapes: [
            'Relis la ligne 3 : il s’agit d’un partage colonial.',
            'Rappelle-toi quel continent est concerné en 1885.',
          ],
        },
      ],
    },
  ],
};

// ——— Notion 3 : l’abolition de l’esclavage ———

const FRISE_ABOLITION: readonly Repere[] = [
  { ...P.revolte, label: 'Révolte des esclaves de Saint-Domingue', date: '1791' },
  { ...P.trois, label: 'La Convention abolit l’esclavage', date: '1794' },
  { ...P.trois, label: 'Napoléon rétablit l’esclavage', date: '1802' },
  { ...P.haiti, label: 'Haïti devient indépendante', date: '1804' },
  { ...P.traiteAnglaise, label: 'L’Angleterre interdit la traite', date: '1808' },
  { ...P.decret, label: 'Abolition définitive en France', date: '1848' },
];

const abolition: NotionXixe = {
  id: 'h4-abolition-esclavage',
  title: 'L’abolition de l’esclavage, un long processus',
  memo: [
    'L’**abolition** de l’esclavage est un **long processus**, avec des retours en arrière.',
    'En France, la Convention abolit l’esclavage en 1794, puis Napoléon le rétablit en 1802.',
    'Le **décret** du 27 avril 1848, porté par Victor Schoelcher, l’abolit définitivement.',
  ],
  sens: {
    type: 'histoire',
    text: 'Victor Schoelcher a aussi obtenu, dès 1848, des écoles gratuites et obligatoires dans les colonies.',
    source: P.ecoles.source,
    citation: P.ecoles.quote,
  },
  frise: FRISE_ABOLITION,
  faits: [
    {
      ...P.decret,
      q: 'Qui fait promulguer le décret d’abolition du 27 avril 1848 ?',
      a: 'Victor Schoelcher',
      wrong: [
        { label: 'Napoléon Bonaparte', why: 'Bonaparte rétablit l’esclavage en 1802.' },
        { label: 'Colbert', why: 'Colbert est un ministre de Louis XIV, bien avant 1848.' },
        { label: 'Jules Ferry', why: 'Jules Ferry défend la colonisation à la fin du siècle.' },
      ],
      gap: ['Le décret du 27 avril 1848 est porté par Victor ', '.', ['Schoelcher', 'Schœlcher']],
      indice: 'Il est le chef de file des abolitionnistes français.',
      etapes: ['Cherche un homme politique de 1848.', 'Rappelle-toi qui mène en France le combat contre l’esclavage.'],
    },
    {
      ...P.decret,
      q: 'En quelle année l’esclavage est-il définitivement aboli en France ?',
      a: '1848',
      wrong: [
        { label: '1794', why: 'L’abolition de 1794 n’est pas définitive.' },
        { label: '1802', why: '1802 est l’année du rétablissement.' },
        { label: '1789', why: 'En 1789, l’esclavage n’est pas encore aboli.' },
      ],
      gap: ['L’esclavage est définitivement aboli en France en ', '.', ['1848']],
      indice: 'C’est l’année de la Deuxième République.',
      etapes: ['Écarte l’abolition de 1794, annulée ensuite.', 'Cherche la date du décret porté par Schoelcher.'],
    },
    {
      ...P.trois,
      q: 'Que se passe-t-il en 1802 pour l’esclavage dans les colonies françaises ?',
      a: 'Napoléon le rétablit',
      wrong: [
        { label: 'il est aboli pour la première fois', why: 'La première abolition est antérieure.' },
        { label: 'il est aboli définitivement', why: 'L’abolition définitive date de 1848.' },
        { label: 'la traite est interdite', why: 'La France interdit la traite en 1818.' },
      ],
      gap: ['En 1802, l’esclavage est ', ' par Napoléon.', ['rétabli', 'retabli', 'restauré', 'restaure']],
      indice: 'C’est un retour en arrière.',
      etapes: ['Rappelle-toi la décision de 1794.', 'Demande-toi ce que Napoléon change huit ans après.'],
    },
    {
      ...P.principe,
      q: 'Au nom de quel principe la République abolit-elle l’esclavage en 1794 ?',
      a: 'les hommes sont libres et égaux en droits',
      wrong: [
        { label: 'le roi est maître de ses sujets', why: 'La France est alors une République.' },
        { label: 'les maîtres possèdent des personnes', why: 'L’abolition remet cela en cause.' },
        { label: 'seuls les nobles sont libres', why: 'La Révolution rejette les privilèges de naissance.' },
      ],
      gap: ['En 1794, on abolit l’esclavage car tous les hommes sont libres et ', ' en droits.', ['égaux', 'egaux']],
      indice: 'Pense à la Déclaration des droits de l’homme.',
      etapes: [
        'Rappelle-toi les grandes idées de la Révolution.',
        'Associe à la liberté la seconde idée sur les droits.',
      ],
    },
    {
      ...P.revolte,
      q: 'Où les esclaves se révoltent-ils en août 1791 ?',
      a: 'à Saint-Domingue',
      wrong: [
        { label: 'à Madagascar', why: 'Madagascar est une conquête plus tardive.' },
        { label: 'en Algérie', why: 'La conquête de l’Algérie commence en 1830.' },
        { label: 'au Maroc', why: 'Le Maroc n’est pas le lieu de cette révolte.' },
      ],
      gap: ['En août 1791, les esclaves de Saint-', ' se révoltent.', ['Domingue']],
      indice: 'C’est une colonie française des Antilles.',
      etapes: [
        'Cherche une colonie française située aux Antilles.',
        'Retiens que cette révolte conduit à l’indépendance.',
      ],
    },
    {
      ...P.haiti,
      q: 'Quel nom prend Saint-Domingue à son indépendance en 1804 ?',
      a: 'Haïti',
      wrong: [
        { label: 'Martinique', why: 'La Martinique est une autre île.' },
        { label: 'Guadeloupe', why: 'La Guadeloupe est une autre île.' },
        { label: 'La Réunion', why: 'La Réunion est dans l’océan Indien.' },
      ],
      gap: ['En 1804, Saint-Domingue devient indépendante sous le nom d’', '.', ['Haïti', 'Haiti']],
      indice: 'Le nom commence par la lettre H.',
      etapes: ['Repère la date : 1804, après la révolte de 1791.', 'Cherche le nom du nouvel État des Antilles.'],
    },
    {
      ...P.traiteAnglaise,
      q: 'Quel pays interdit la traite à ses ressortissants en 1808 ?',
      a: 'l’Angleterre',
      wrong: [
        { label: 'la France', why: 'La France interdit la traite en 1818.' },
        { label: 'le Portugal', why: 'La décision de 1808 est celle d’un autre pays.' },
        { label: 'l’Espagne', why: 'La décision de 1808 est celle d’un autre pays.' },
      ],
      gap: ['En 1808, la traite est interdite à ses ressortissants par l’', '.', ANGLETERRE],
      indice: 'Le mouvement abolitionniste y a un large écho populaire.',
      etapes: ['Écarte la France, qui décide en 1818.', 'Cherche le pays où l’opinion soutient fortement l’abolition.'],
    },
    {
      ...P.traiteFrancaise,
      q: 'En quelle année la France interdit-elle la traite ?',
      a: '1818',
      wrong: [
        { label: '1848', why: 'En 1848, c’est l’esclavage lui-même qui est aboli.' },
        { label: '1802', why: '1802 est l’année du rétablissement.' },
        { label: '1831', why: 'En 1831, la France accepte le droit de visite des navires.' },
      ],
      gap: ['La France interdit la traite en ', '.', ['1818']],
      indice: 'La date vient dix ans après la décision anglaise.',
      etapes: ['Pars de la décision anglaise de 1808.', 'Ajoute dix ans pour trouver la décision française.'],
    },
    {
      ...P.abolitionnisme,
      q: 'Comment appelle-t-on la doctrine favorable à la fin de l’esclavage ?',
      a: 'l’abolitionnisme',
      wrong: [
        { label: 'l’absolutisme', why: 'L’absolutisme concerne le pouvoir d’un roi.' },
        { label: 'le socialisme', why: 'Le socialisme critique le capitalisme.' },
        { label: 'le protectorat', why: 'C’est un régime de tutelle sur un État.' },
      ],
      gap: ['La doctrine favorable à la fin de l’esclavage est l’', '.', ['abolitionnisme']],
      indice: 'Le mot vient du verbe « abolir ».',
      etapes: ['Pars du mot « abolition ».', 'Ajoute la terminaison des noms de doctrines.'],
    },
    {
      ...P.afrique,
      q: 'Au XIXe siècle, que devient le nombre d’esclaves sur le continent africain ?',
      a: 'il augmente',
      wrong: [
        { label: 'il tombe à zéro dès 1808', why: 'La décision anglaise ne supprime pas l’esclavage partout.' },
        { label: 'il disparaît en 1848', why: 'Le décret de 1848 concerne les colonies françaises.' },
        { label: 'il reste exactement stable', why: 'Le nombre change au cours du siècle.' },
      ],
      gap: [
        'Au XIXe siècle, le nombre d’esclaves en Afrique ',
        '.',
        ['augmente', 'croît', 'croit', 'progresse', 's’accroît', 's’accroit', 'grandit'],
      ],
      indice: 'La fin de la traite atlantique ne règle pas tout.',
      etapes: [
        'Distingue la traite atlantique et l’esclavage en Afrique.',
        'Retiens que l’un recule, mais pas l’autre.',
      ],
    },
  ],
  paires3: [
    ['Abolition', 'suppression officielle'],
    ['Affranchi', 'personne libérée'],
    ['Abolitionnisme', 'doctrine contre l’esclavage'],
  ],
  paires5: [
    ['1794', 'abolition par la Convention'],
    ['1802', 'rétablissement'],
    ['1808', 'interdiction anglaise de la traite'],
    ['1818', 'interdiction française de la traite'],
    ['1848', 'abolition définitive'],
  ],
  ordre: {
    reperes: FRISE_ABOLITION.map((r) => r.label),
    reponse: '1791, 1794, 1802, 1804, 1808, puis 1848',
    indice: 'Commence par la révolte des esclaves.',
    etapes: ['Place d’abord la révolte de 1791, puis 1794 et 1802.', 'Continue avec 1804 et 1808. Termine par 1848.'],
  },
  libres: [
    {
      ...P.decret,
      q: 'Écris le nom de l’homme qui fait promulguer le décret du 27 avril 1848.',
      accepted: ['Victor Schoelcher', 'Schoelcher', 'Victor Schœlcher', 'Schœlcher'],
      traps: [
        { text: 'Napoléon', why: 'Napoléon rétablit l’esclavage en 1802.' },
        { text: 'Colbert', why: 'Colbert est un ministre de Louis XIV.' },
      ],
      indice: 'Il dirige le combat abolitionniste en France.',
      etapes: ['Pense à la Deuxième République.', 'Cherche le chef de file des abolitionnistes français.'],
    },
    {
      ...P.haiti,
      q: 'Écris le nom pris par Saint-Domingue à son indépendance.',
      accepted: ['Haïti', 'Haiti'],
      traps: [
        { text: 'Martinique', why: 'La Martinique est une autre île.' },
        { text: 'Guadeloupe', why: 'La Guadeloupe est une autre île.' },
      ],
      indice: 'Le nom commence par la lettre H.',
      etapes: ['Rappelle-toi la révolte de 1791.', 'Cherche le nom du pays né en 1804.'],
    },
    {
      ...P.affranchi,
      q: 'Écris le mot qui désigne une personne libérée de l’esclavage.',
      accepted: ['affranchi', 'affranchie', 'un affranchi', 'une affranchie', 'l’affranchi', 'l’affranchie'],
      traps: [
        { text: 'colon', why: 'Un colon vient de la métropole.' },
        { text: 'salarié', why: 'Un salarié est payé : le mot cherché dit qu’on l’a libéré.' },
      ],
      indice: 'Le mot vient d’un verbe qui veut dire « rendre libre ».',
      etapes: ['Pense au verbe « affranchir ».', 'Pars de ce verbe pour nommer la personne.'],
    },
    {
      ...P.trois,
      q: 'Écris l’année où Napoléon rétablit l’esclavage.',
      accepted: an('1802'),
      traps: [
        { text: '1794', why: '1794 est l’année de la première abolition.' },
        { text: '1848', why: '1848 est l’année de l’abolition définitive.' },
      ],
      indice: 'C’est huit ans après la première abolition.',
      etapes: ['Rappelle-toi l’année de la décision de la Convention.', 'Ajoute huit ans à cette année.'],
    },
  ],
  docs: [
    {
      title: 'Un témoignage des Antilles',
      lines: [
        'Récit imaginé d’un homme des Antilles françaises.',
        'En 1848, un décret de la République met fin à l’esclavage.',
        'Me voici libéré : je ne suis plus la propriété d’un maître.',
      ],
      qs: [
        {
          ...P.decret,
          q: 'Écris le nom de l’homme qui a porté le décret de la ligne 2.',
          accepted: ['Victor Schoelcher', 'Schoelcher', 'Victor Schœlcher', 'Schœlcher'],
          traps: [
            { text: 'Napoléon', why: 'Napoléon avait rétabli l’esclavage.' },
            { text: 'Ferry', why: 'Jules Ferry agit à la fin du siècle.' },
          ],
          indice: 'Il est le chef de file des abolitionnistes français.',
          etapes: ['Relis la ligne 2 : repère la date.', 'Cherche l’homme politique qui obtient ce décret.'],
        },
        {
          ...P.affranchi,
          q: 'Écris le mot qui désigne un ancien esclave, comme l’homme de la ligne 3.',
          accepted: avec(['un ', 'l’'], 'affranchi'),
          traps: [
            { text: 'colon', why: 'Un colon vient de la métropole.' },
            { text: 'salarié', why: 'La ligne 3 parle de liberté, pas de salaire.' },
          ],
          indice: 'Pense au verbe qui veut dire « rendre libre ».',
          etapes: ['Relis la ligne 3 : il vient d’être libéré.', 'Cherche le nom donné à un ancien esclave.'],
        },
      ],
    },
    {
      title: 'Les notes d’un élève',
      lines: [
        'Un élève imaginé résume ses recherches.',
        'La Convention a d’abord supprimé l’esclavage.',
        'Plus tard, un général devenu chef de l’État l’a remis en place.',
      ],
      qs: [
        {
          ...P.trois,
          q: 'Écris le nom du général de la ligne 3.',
          accepted: ['Napoléon', 'Napoleon', 'Bonaparte', 'Napoléon Bonaparte', 'Napoleon Bonaparte', 'Napoléon Ier'],
          traps: [
            { text: 'Schoelcher', why: 'Schoelcher agit pour l’abolition.' },
            { text: 'Louis XIV', why: 'Louis XIV règne avant la Révolution.' },
          ],
          indice: 'Il devient ensuite empereur.',
          etapes: [
            'Relis la ligne 3 : il s’agit d’un militaire au pouvoir.',
            'Cherche qui rétablit l’esclavage dans les colonies.',
          ],
        },
        {
          ...P.trois,
          q: 'Écris l’année de la décision de la ligne 2.',
          accepted: an('1794'),
          traps: [
            { text: '1802', why: '1802 est l’année du retour de l’esclavage.' },
            { text: '1848', why: 'En 1848, c’est la Deuxième République qui agit.' },
          ],
          indice: 'La Convention siège pendant la Révolution.',
          etapes: ['Relis la ligne 2 : repère qui décide.', 'Rappelle-toi la première abolition française.'],
        },
      ],
    },
    {
      title: 'Dans un port anglais',
      lines: [
        'Journal imaginé d’un marin anglais en 1810.',
        'Depuis deux ans, la loi nous interdit un commerce.',
        'Nous ne pouvons plus acheter et transporter des captifs africains.',
      ],
      qs: [
        {
          ...P.traiteAnglaise,
          q: 'Écris le nom du commerce décrit à la ligne 3.',
          accepted: avec(
            ['la ', 'une '],
            'traite',
            'traite des esclaves',
            'traite négrière',
            'traite atlantique',
            'traite des Noirs',
          ).concat(
            'commerce des esclaves',
            'le commerce des esclaves',
            'commerce triangulaire',
            'le commerce triangulaire',
          ),
          traps: [
            { text: 'émigration', why: 'Les captifs sont emmenés de force.' },
            { text: 'esclavage', why: 'L’esclavage est la situation des personnes : ici, c’est leur commerce.' },
          ],
          indice: 'Le mot le plus court commence par la lettre T.',
          etapes: [
            'Relis la ligne 3 : des personnes sont achetées et transportées.',
            'Cherche le mot d’histoire pour ce commerce.',
          ],
        },
        {
          ...P.traiteAnglaise,
          q: 'Écris l’année de la loi de la ligne 2.',
          accepted: an('1808'),
          traps: [
            { text: '1810', why: '1810 est l’année du journal : la loi est antérieure.' },
            { text: '1818', why: '1818 est l’année de l’interdiction française.' },
          ],
          indice: 'Compare la date du journal et la ligne 2.',
          etapes: ['Repère l’année à la ligne 1.', 'Retire à cette date la durée donnée à la ligne 2.'],
        },
      ],
    },
    {
      title: 'Une colonie en révolte',
      lines: [
        'Récit imaginé sur une colonie française des Antilles.',
        'En 1791, les esclaves de Saint-Domingue se soulèvent.',
        'En 1804, le pays devient indépendant et change de nom.',
      ],
      qs: [
        {
          ...P.haiti,
          q: 'Écris le nouveau nom du pays de la ligne 3.',
          accepted: ['Haïti', 'Haiti'],
          traps: [
            { text: 'Martinique', why: 'La Martinique est une autre île.' },
            { text: 'Guadeloupe', why: 'La Guadeloupe est une autre île.' },
          ],
          indice: 'Le nom commence par la lettre H.',
          etapes: ['Relis les lignes 2 et 3.', 'Nomme l’État né de cette révolte.'],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly NotionXixe[] = [industrie, coloniales, abolition];

export const SKILLS: readonly Skill[] = NOTIONS.map((n) => {
  const skill = notionGuidee(n, SOURCE_PROGRAMME, CREDIT, { source: PROGRAMME, version: 2 });
  const reperes = n.frise.flatMap((r) => (r.source ? [r.source] : []));
  const sources = [...new Set([...(skill.lesson.sources ?? []), ...reperes, SOURCE_RESSOURCE])];
  return { ...skill, lesson: { ...skill.lesson, sources } };
});
