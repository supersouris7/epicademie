import type { Skill } from '../types.ts';
import { notion, type Citation, type Notion } from './kit.ts';

/**
 * 6e, « Apprendre à vivre dans une société démocratique » (lot em-6e-01). Chaque fait cite le programme d'EMC du
 * 13 juin 2024 (registre `emc-2024`) ou une page de vie-publique.fr, avec sa citation exacte (pages relevées sur
 * leurs copies d’archive web.archive.org). La notion
 * « citoyenneté » porte la partie « Représenter les autres et servir l'intérêt général » du programme ;
 * « institutions de proximité » en reprend les échelles de représentation (collège, commune, département, région).
 * La vie privée relève du lot em-6e-02. Les textes à lire du niveau 5 sont écrits pour l'exercice.
 */

const PROGRAMME =
  'Programme d’enseignement moral et civique (13 juin 2024), classe de 6e : « Apprendre à vivre dans une société démocratique »';
const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de 6e.';

/** Citation d'une fiche du registre des sources, publiée par vie-publique.fr. */
const vp =
  (id: string) =>
  (quote: string): Citation => ({ quote, from: { id, label: 'le site Vie publique' } });
const prog = (quote: string): Citation => ({ quote });

/** Explication guidée : l'indice, puis ce qu'il faut faire pour trouver (la réponse en gras suit). */
const guide = (indice: string, ensuite: string) => ({ etapes: [indice, ensuite] as const });

const citoyen = vp('vie-publique-citoyen');
const journeeLaicite = vp('vie-publique-laicite-journee');
const chronoLaicite = vp('vie-publique-laicite-chrono');
const commune = vp('vie-publique-commune');
const conseilMunicipal = vp('vie-publique-conseil-municipal');
const departement = vp('vie-publique-departement');
const conseilDepartemental = vp('vie-publique-conseil-departemental');
const conseilRegional = vp('vie-publique-conseil-regional');
const cide = vp('vie-publique-cide');
const libertesLaicite = vp('vie-publique-laicite-liberte');

// ——— Citations exactes ———

const REPRESENTANTS = prog(
  'Les représentantes et représentants, choisis par un vote, portent la parole des autres, participent à des délibérations collectives et à la prise de décision',
);
const ECHELLES = prog(
  'à toutes les échelles (classe, collège, commune, département, région, pays, Union européenne), ils répondent à des besoins collectifs : éducation, santé, secours, transport, enjeux du développement durable et de la transition écologique',
);
const INTERET = prog(
  'l’intérêt général est l’intérêt commun de tous les membres de la société. Il n’est pas toujours compatible avec les intérêts de chacun',
);
const GENERATIONS = prog(
  'dans une perspective de développement durable, la définition de l’intérêt général prend en compte les générations futures',
);
const RESPONSABLES = prog(
  'les représentants élus sont responsables : ils expriment la parole des électeurs et suivent les règles des assemblées et des conseils dans lesquels ils sont élus',
);
const NATIONALITE_CITOYEN = citoyen('le citoyen français a nécessairement la nationalité française');
const DROITS_POLITIQUES = citoyen('des droits politiques : droit de voter, de se présenter à une élection');
const IMPOTS = citoyen("payer ses impôts (afin de participer au financement des charges supportées par l'État)");
const ETRANGERS = citoyen(
  "le droit de vote est réservé aux citoyens français et, pour certaines élections, aux ressortissants des pays de l'Union européenne",
);

const GARANTIE = prog(
  'La laïcité garantit la liberté de conscience et l’égalité de toutes les citoyennes et tous les citoyens, quelles que soient leurs croyances ou opinions',
);
const NEUTRALITE = prog(
  'la neutralité de l’État à l’égard des religions et le libre exercice des cultes (loi de 1905)',
);
const CONSCIENCE = prog(
  'la liberté de conscience est celle de croire, celle de ne pas croire, celle aussi de changer de croyance ou de religion',
);
const JURIDIQUE = prog('la laïcité est un principe juridique et non une opinion');
const ESPACE_NEUTRE = prog('elle crée un espace neutre à l’abri des prosélytismes');
const REGLES_SCOLAIRES = prog('la laïcité impose des règles à tous les membres de la communauté scolaire');
const JOURNEE_LAICITE = prog(
  'La Journée de la laïcité du 9 décembre est l’occasion de valoriser les projets conduits sur ce thème',
);
const LOI_1905 = journeeLaicite(
  "Le 9 décembre est la date anniversaire de la promulgation de la loi de 1905 concernant la séparation des Églises et de l'État",
);
const ARTICLE_2 = journeeLaicite('la République ne reconnaît, ne salarie ni ne subventionne aucun culte');
const LOI_2004 = chronoLaicite(
  'Dans les écoles, les collèges et les lycées publics, le port de signes ou tenues par lesquels les élèves manifestent ostensiblement une appartenance religieuse est interdit',
);
const DIALOGUE = chronoLaicite(
  "la mise en œuvre d'une procédure disciplinaire est précédée d'un dialogue avec l'élève",
);
const DISCRETS = libertesLaicite("les signes discrets d'appartenance religieuse restent autorisés");

const COMMUNE_PETITE = commune('La commune est la collectivité qui agit sur le plus petit territoire');
const GESTION_COMMUNE = commune('elles sont gérées par le conseil municipal et par le maire');
const ELECTION_MAIRE = commune('Le maire est élu par le conseil municipal');
const ECOLES = commune('gestion des écoles élémentaires et maternelles');
const ASSEMBLEE_MUNICIPALE = conseilMunicipal(
  "Le conseil municipal est l'assemblée des élus représentant les habitants de la commune",
);
const BUDGET = conseilMunicipal('vote le budget, approuve le compte administratif');
const COLLEGES = departement('la construction, l’entretien et l’équipement des collèges');
const SECOURS = departement(
  'Le service départemental d’incendie et de secours (SDIS) est chargé de la protection contre les incendies',
);
const SIX_ANS = conseilDepartemental('conseillers départementaux élus pour six ans');
const LYCEES = conseilRegional('construction, entretien et équipement des lycées');
const TRANSPORT = conseilRegional('le transport, qui est désormais le premier poste budgétaire des régions');
const COLLEGE_INSTANCES = prog(
  'À partir des missions du délégué de classe et des autres fonctions représentatives au collège (éco-délégués, représentants au conseil de la vie collégienne)',
);

const ADOPTION = cide(
  'La Convention internationale des droits de l’enfant (CIDE) a été adoptée le 20 novembre 1989 aux Nations unies',
);
const DEFINITION_ENFANT = cide('tout être humain âgé de moins de 18 ans');
const FRANCE_RATIFIE = cide('ratifier la Convention, le 7 août 1990');
const CONTRAIGNANT = cide('La CIDE est un texte contraignant pour les États qui l’ont ratifiée');
const RESPONSABILITE_ETATS = cide('Ces derniers sont directement responsables du respect des droits des enfants');
const EDUCATION = cide('le droit à l’éducation');
const OPINIONS = cide("le respect des opinions de l'enfant sur toute question qui le concerne");
const NOM = cide('le droit d’avoir un nom, une nationalité, une identité');
const VIOLENCE = cide(
  'le droit d’être protégé de la violence, de la maltraitance et de toute forme d’abus et d’exploitation',
);
const LOISIRS = cide('le droit de jouer et d’avoir des loisirs');
const JOURNEE = cide('chaque 20 novembre, la journée internationale des droits de l’enfant est célébrée');
const DEVOIRS = prog(
  'définir ce que sont des droits, notamment la liberté de conscience, et expliquer que des devoirs découlent de ces droits',
);

// ——— Notion 1 : la citoyenneté ———

const citoyennete: Notion = {
  id: 'em6-citoyennete',
  version: 2,
  title: 'La citoyenneté : élire, représenter, servir l’intérêt général',
  hint: 'Repense au mémo : qui est citoyen, comment on désigne un représentant et pour qui il agit.',
  programme: PROGRAMME,
  credit: CREDIT,
  guide: true,
  sens: [
    {
      type: 'savais-tu',
      text: 'Pour certaines élections, des étrangers de l’Union européenne peuvent aussi voter en France.',
      source: 'vie-publique-citoyen',
      citation: ETRANGERS.quote,
    },
  ],
  memo: [
    'Un **citoyen** français a la **nationalité** française et des **droits politiques** : voter, être candidat.',
    'Un **représentant**, choisi par un vote, porte la parole des autres : le **délégué** de classe.',
    'Les élus visent l’**intérêt général**, l’intérêt de tous, y compris des générations futures.',
  ],
  faits: [
    {
      ...REPRESENTANTS,
      q: 'Dans une démocratie représentative, quel est le rôle d’un représentant ?',
      a: 'porter la parole des autres et participer aux décisions',
      wrong: [
        {
          label: 'décider seul selon ses goûts',
          why: 'Un représentant parle pour les autres, pas seulement pour lui.',
        },
        {
          label: 'punir ceux qui n’ont pas voté pour lui',
          why: 'Un représentant ne punit pas : il porte la parole et délibère.',
        },
        {
          label: 'défendre uniquement ses amis',
          why: 'Il représente tous ceux au nom de qui il a été choisi.',
        },
      ],
      gap: ['Les représentants, choisis par un ', ', portent la parole des autres.', ['vote', 'scrutin', 'suffrage']],
      ...guide(
        'Pense à ton délégué de classe : pour qui parle-t-il ?',
        'Retrouve son rôle : il a été choisi par un vote et il redit ce que la classe pense.',
      ),
      explain: 'Choisi par un vote, le représentant parle au nom des autres et participe aux décisions collectives.',
    },
    {
      ...INTERET,
      q: 'Qu’est-ce que l’intérêt général ?',
      a: 'l’intérêt commun de tous les membres de la société',
      wrong: [
        { label: 'l’intérêt de la personne la plus riche', why: 'La richesse ne fait pas l’intérêt de tous.' },
        {
          label: 'la somme des envies de chacun',
          why: 'L’intérêt général n’est pas toujours compatible avec les intérêts de chacun.',
        },
        {
          label: 'l’intérêt du groupe le plus bruyant',
          why: 'Un groupe ne représente pas à lui seul tous les membres de la société.',
        },
      ],
      gap: ['L’intérêt ', ' est l’intérêt commun de tous les membres de la société.', ['général', 'general']],
      ...guide(
        'Compare un choix pour toi seul et un choix qui sert toute la classe.',
        'Repère le bon sens du mot : ce qui profite à tous, pas à une seule personne.',
      ),
      explain: 'L’intérêt général dépasse les envies particulières : il concerne tous les membres de la société.',
    },
    {
      ...GENERATIONS,
      q: 'Dans une perspective de développement durable, qui l’intérêt général prend-il aussi en compte ?',
      a: 'les générations futures',
      wrong: [
        {
          label: 'seulement les adultes d’aujourd’hui',
          why: 'Le développement durable pense aussi à ceux qui viendront après.',
        },
        { label: 'seulement les élus', why: 'Les élus servent la société entière.' },
        {
          label: 'seulement les électeurs',
          why: 'Ceux qui ne votent pas encore, ou pas encore nés, comptent aussi.',
        },
      ],
      gap: ['L’intérêt général prend en compte les ', ' futures.', ['générations', 'generations']],
      ...guide(
        'Pense à un arbre planté aujourd’hui : qui en profitera dans vingt ans ?',
        'Repère qui est concerné : les enfants d’aujourd’hui et ceux qui naîtront plus tard.',
      ),
      explain: 'Protéger l’environnement aujourd’hui, c’est aussi penser aux personnes qui vivront demain.',
    },
    {
      ...RESPONSABLES,
      q: 'Les représentants élus sont responsables. Que doivent-ils faire ?',
      a: 'exprimer la parole des électeurs et suivre les règles de leur assemblée',
      wrong: [
        { label: 'faire ce qu’ils veulent après l’élection', why: 'L’élection ne libère pas des règles.' },
        {
          label: 'changer seuls les règles de leur conseil quand ils le souhaitent',
          why: 'Un élu suit les règles de son conseil, il ne les décide pas seul.',
        },
        {
          label: 'obéir seulement à un ami influent',
          why: 'L’élu exprime la parole des électeurs, pas celle d’une personne.',
        },
      ],
      gap: [
        'Les représentants élus expriment la parole des ',
        ' et suivent les règles de leur assemblée.',
        ['électeurs', 'electeurs', 'électrices et électeurs', 'citoyens', 'autres'],
      ],
      ...guide(
        'Imagine un délégué élu : à qui doit-il rendre des comptes ?',
        'Retiens : il redit la parole de ceux qui l’ont élu et il suit les règles du conseil.',
      ),
      explain: 'Être responsable, c’est rendre fidèlement la parole des électeurs en respectant les règles.',
    },
    {
      ...NATIONALITE_CITOYEN,
      q: 'Quelle condition faut-il remplir pour avoir le statut de citoyen français ?',
      a: 'avoir la nationalité française',
      wrong: [
        { label: 'être propriétaire d’une maison', why: 'Être propriétaire n’est pas une condition de citoyenneté.' },
        { label: 'habiter Paris', why: 'La ville où l’on habite ne change pas ce statut.' },
        {
          label: 'payer des impôts, quelle que soit sa nationalité',
          why: 'Un étranger paie aussi des impôts : cela ne fait pas de lui un citoyen français.',
        },
      ],
      gap: ['Le citoyen français a nécessairement la ', ' française.', ['nationalité', 'nationalite']],
      ...guide(
        'Pense au pays auquel tu appartiens officiellement.',
        'Élimine ce qui ne change pas ton pays : une maison ou une ville ne font pas un citoyen.',
      ),
      explain: 'La nationalité française donne le statut juridique de citoyen, avec des droits et des devoirs.',
    },
    {
      ...DROITS_POLITIQUES,
      q: 'Lequel de ces droits est un droit politique ?',
      a: 'se présenter à une élection',
      wrong: [
        { label: 'aller à l’école', why: 'Le droit à l’éducation est un droit social.' },
        { label: 'se marier', why: 'Se marier est un droit civil.' },
        { label: 'être propriétaire', why: 'Être propriétaire est un droit civil.' },
      ],
      gap: [
        'Voter et se présenter à une élection sont des droits ',
        '.',
        ['politiques', 'politique', 'civiques', 'civique'],
      ],
      ...guide(
        'Cherche le droit qui sert à choisir ou à devenir un représentant.',
        'Élimine les droits de la vie de tous les jours : école, mariage, maison.',
      ),
      explain: 'Les droits politiques permettent de participer à la vie publique : voter et être candidat.',
    },
    {
      ...IMPOTS,
      q: 'À quoi servent les impôts que le citoyen doit payer ?',
      a: 'à financer les dépenses de l’État, au service de tous',
      wrong: [
        { label: 'à acheter le droit de vote', why: 'Le droit de vote ne s’achète pas.' },
        {
          label: 'à payer ses propres loisirs',
          why: 'L’impôt finance des charges collectives, pas des achats personnels.',
        },
        {
          label: 'à rémunérer seulement les candidats aux élections',
          why: 'L’impôt finance l’ensemble des charges de l’État.',
        },
      ],
      gap: ['Payer ses ', ' est un devoir du citoyen.', ['impôts', 'impots', 'impôt', 'impot']],
      ...guide(
        'Pense à ce que paient tous les habitants pour l’école et les secours.',
        'Retiens : l’argent des impôts finance les dépenses de l’État, au service de tous.',
      ),
      explain: 'Les impôts permettent de participer au financement des dépenses de l’État, au service de tous.',
    },
    {
      ...ETRANGERS,
      avance: true,
      q: 'À qui le droit de vote est-il réservé en France ?',
      a: 'aux citoyens français et, pour certaines élections, à des citoyens de l’Union européenne',
      wrong: [
        { label: 'à toute personne qui visite la France', why: 'Un visiteur ne vote pas en France.' },
        {
          label: 'aux seuls habitants de la capitale',
          why: 'Le droit de vote ne dépend pas de la ville habitée.',
        },
        {
          label: 'à tous les habitants, quels que soient leur nationalité et le scrutin',
          why: 'Un étranger résidant en France ne jouit pas pleinement des droits politiques.',
        },
      ],
      gap: [
        'Pour certaines élections, les ressortissants de l’Union ',
        ' peuvent aussi voter en France.',
        ['européenne', 'europeenne'],
      ],
      ...guide(
        'Pense au lien entre le droit de vote et la citoyenneté.',
        'Retiens : le vote est réservé aux citoyens français, et à des Européens pour certaines élections.',
      ),
      explain: 'Le vote est lié à la citoyenneté, avec une ouverture à l’Union européenne pour certains scrutins.',
    },
  ],
  paires3: [
    ['Intérêt général', 'L’intérêt commun de tous'],
    ['Représentant', 'Celui qui porte la parole des autres'],
    ['Impôt', 'Argent versé pour financer des dépenses collectives'],
  ],
  paires5: [
    ['Intérêt général', 'L’intérêt commun de tous'],
    ['Représentant', 'Celui qui porte la parole des autres'],
    ['Impôt', 'Argent versé pour financer des dépenses collectives'],
    ['Vote', 'Moyen de choisir ses représentants'],
    ['Nationalité française', 'Condition pour être citoyen français'],
  ],
  libres: [
    {
      ...INTERET,
      q: 'Comment appelle-t-on ce qui profite à tous les membres de la société, et que les élus doivent servir ? (deux mots)',
      accepted: ['intérêt général', 'l’intérêt général', 'interet general'],
      traps: [
        { text: 'intérêt particulier', why: 'L’intérêt particulier est celui d’une personne ou d’un petit groupe.' },
        { text: 'intérêt personnel', why: 'L’intérêt personnel ne concerne qu’une personne.' },
      ],
      ...guide(
        'Cherche le nom de ce qui profite à tous les membres de la société.',
        'Retrouve les deux mots : ce qui sert tout le monde, à l’opposé de l’intérêt d’une personne.',
      ),
      explain: 'On parle d’intérêt général quand le but est le bien commun de tous.',
    },
    {
      ...REPRESENTANTS,
      q: 'Par quel moyen les représentants sont-ils choisis ? (un mot)',
      accepted: [
        'vote',
        'le vote',
        'un vote',
        'par un vote',
        'scrutin',
        'un scrutin',
        'suffrage',
        'élection',
        'élections',
        'une élection',
        'election',
      ],
      traps: [
        { text: 'tirage au sort', why: 'Le programme parle de représentants choisis par un vote.' },
        { text: 'impôt', why: 'L’impôt finance des dépenses : il ne désigne personne.' },
      ],
      ...guide(
        'Pense à ce que tu fais en classe pour choisir un délégué.',
        'Retiens le mot : on choisit un représentant en votant, c’est un vote ou un scrutin.',
      ),
      explain: 'Les représentants sont choisis par un vote.',
    },
    {
      ...NATIONALITE_CITOYEN,
      q: 'Quel lien juridique avec la France faut-il avoir pour être citoyen français ? (un mot)',
      accepted: [
        'nationalité',
        'la nationalité',
        'nationalité française',
        'la nationalité française',
        'nationalite',
        'la nationalite',
      ],
      traps: [
        { text: 'résidence', why: 'Résider en France ne suffit pas pour être citoyen français.' },
        { text: 'impôt', why: 'Payer l’impôt est un devoir, pas ce qui fait la citoyenneté.' },
      ],
      ...guide(
        'Cherche ce qui relie une personne à son pays, en droit.',
        'Retrouve le mot : être français, c’est avoir la nationalité française.',
      ),
      explain: 'Le citoyen français a la nationalité française.',
    },
  ],
  docs: [
    {
      title: 'Le choix des délégués',
      lines: [
        'La classe de 6e B élit ses deux délégués.',
        'Noa propose : « Je ne demanderai des casiers neufs que pour mes amis. »',
        'Inès répond : « Je porterai les demandes de toute la classe au conseil. »',
        'Les élèves votent, puis Inès est élue. Noa dit qu’il l’aidera à recueillir les idées.',
      ],
      qs: [
        {
          ...REPRESENTANTS,
          q: 'Quelle promesse correspond au rôle d’une représentante ?',
          a: 'porter les demandes de toute la classe',
          wrong: [
            { label: 'servir seulement ses amis', why: 'Une représentante parle pour toute la classe.' },
            { label: 'décider sans écouter personne', why: 'Représenter, c’est porter la parole des autres.' },
            { label: 'obliger les élèves à voter pour elle', why: 'Un vote doit laisser chacun libre de choisir.' },
          ],
          ...guide(
            'Relis ce que promet Inès : pour qui parle-t-elle ?',
            'Compare avec Noa : Inès porte les demandes de toute la classe, donc elle représente.',
          ),
          explain: 'Inès promet de porter la parole de tous : c’est le rôle d’une représentante.',
        },
        {
          ...INTERET,
          q: 'Pourquoi la proposition de Noa ne sert-elle pas l’intérêt général ?',
          a: 'elle ne profite qu’à ses amis',
          wrong: [
            { label: 'elle coûte forcément trop cher', why: 'Le texte ne parle pas de prix.' },
            { label: 'elle parle de casiers', why: 'Le sujet n’est pas le problème : le problème est qui en profite.' },
            { label: 'elle est faite avant le vote', why: 'Faire des propositions avant un vote est normal.' },
          ],
          ...guide(
            'Regarde à qui profitent les casiers neufs dans la proposition de Noa.',
            'Compare : une mesure qui sert seulement des amis ne sert pas tout le monde.',
          ),
          explain: 'L’intérêt général est commun à tous : une mesure réservée à quelques amis ne le sert pas.',
        },
      ],
    },
    {
      title: 'Le parc du quartier',
      lines: [
        'Au conseil des jeunes, on prépare un avis sur un terrain vide.',
        'Un habitant veut un parking pour sa seule boutique.',
        'Une élue propose de planter des arbres et d’installer des bancs ouverts à tous.',
        'Elle ajoute : « Ces arbres serviront aussi à ceux qui grandiront ici plus tard. »',
      ],
      qs: [
        {
          ...GENERATIONS,
          q: 'À quoi l’élue pense-t-elle en parlant de « ceux qui grandiront ici plus tard » ?',
          a: 'aux générations futures',
          wrong: [
            { label: 'aux seuls commerçants', why: 'Elle parle de ceux qui grandiront, pas des commerçants.' },
            { label: 'aux élus d’autrefois', why: 'Elle regarde vers l’avenir, pas vers le passé.' },
            { label: 'à elle seule', why: 'Sa phrase concerne d’autres personnes, à venir.' },
          ],
          ...guide(
            'Relis la dernière phrase de l’élue : de qui parle-t-elle ?',
            'Repère « plus tard » : elle pense à des enfants qui ne sont pas encore là.',
          ),
          explain: 'Une décision d’intérêt général pense aussi aux générations futures.',
        },
        {
          ...INTERET,
          q: 'Quelle idée montre que l’intérêt général et l’intérêt de chacun peuvent différer ?',
          a: 'le parking voulu pour une seule boutique',
          wrong: [
            { label: 'les bancs ouverts à tous', why: 'Ces bancs profitent à tous : ils vont dans le sens commun.' },
            { label: 'le fait de préparer un avis', why: 'Préparer un avis est la manière de délibérer.' },
            { label: 'le terrain vide', why: 'Un terrain vide n’est pas un intérêt défendu par quelqu’un.' },
          ],
          ...guide(
            'Cherche l’idée qui ne profite qu’à une seule personne.',
            'Compare le parking pour une boutique et les bancs ouverts à tous.',
          ),
          explain: 'Le parking sert une seule boutique, alors que le parc profite à tous.',
        },
      ],
    },
  ],
};

// ——— Notion 2 : la laïcité ———

const laicite: Notion = {
  id: 'em6-laicite',
  version: 2,
  title: 'La laïcité à l’École',
  hint: 'Demande-toi ce que la loi permet à chaque personne et ce qu’elle demande à l’État.',
  programme: PROGRAMME,
  credit: CREDIT,
  guide: true,
  sens: [
    {
      type: 'histoire',
      text: 'Le 9 décembre rappelle la loi de 1905 sur la séparation des Églises et de l’État.',
      source: 'vie-publique-laicite-journee',
      citation: LOI_1905.quote,
    },
  ],
  memo: [
    'La **laïcité** garantit la **liberté de conscience** : croire, ne pas croire ou changer de religion.',
    'Selon la loi de 1905, l’État est neutre : c’est la **neutralité** envers les religions.',
    'À l’école, la loi de 2004 interdit aux élèves les signes religieux portés **ostensiblement**.',
    'L’école met les élèves à l’abri du **prosélytisme** : insister pour faire changer quelqu’un de croyance.',
  ],
  faits: [
    {
      ...GARANTIE,
      q: 'Quelle liberté la laïcité garantit-elle à tous les citoyens ?',
      a: 'la liberté de conscience',
      wrong: [
        { label: 'la liberté de ne suivre aucune règle', why: 'La laïcité impose au contraire des règles communes.' },
        {
          label: 'la liberté d’imposer sa religion aux autres',
          why: 'La liberté de conscience protège chacun contre les pressions.',
        },
        {
          label: 'la liberté de choisir les lois qui s’appliquent à soi',
          why: 'La loi s’applique à tous de la même façon.',
        },
      ],
      gap: [
        'La laïcité garantit la liberté de ',
        ', c’est-à-dire le droit de croire, de ne pas croire ou de changer de religion.',
        ['conscience'],
      ],
      ...guide(
        'Pense à ce que chacun peut choisir librement dans sa tête et son cœur.',
        'Retiens : la laïcité protège le choix de croire, de ne pas croire ou de changer.',
      ),
      explain:
        'Chacun reste libre de ses croyances, et tous les citoyens sont égaux, quelles que soient leurs opinions.',
    },
    {
      ...CONSCIENCE,
      q: 'Que permet la liberté de conscience ?',
      a: 'de croire, de ne pas croire ou de changer de religion',
      wrong: [
        { label: 'de croire seulement à la religion de sa famille', why: 'On peut aussi changer de croyance.' },
        { label: 'de croire, mais jamais de ne pas croire', why: 'Ne pas croire est aussi protégé.' },
        {
          label: 'de choisir à la place des autres leur religion',
          why: 'La liberté de conscience appartient à chaque personne.',
        },
      ],
      gap: [
        'La liberté de conscience est celle de croire, de ne pas croire, et aussi de ',
        ' de religion.',
        ['changer'],
      ],
      ...guide(
        'Compte les choix possibles : croire, et quoi d’autre ?',
        'Retiens les trois choix : croire, ne pas croire, ou passer d’une croyance à une autre.',
      ),
      explain: 'La liberté de conscience protège trois choix : croire, ne pas croire, changer.',
    },
    {
      ...NEUTRALITE,
      q: 'Selon la loi de 1905, quelle attitude l’État adopte-t-il à l’égard des religions ?',
      a: 'la neutralité',
      wrong: [
        {
          label: 'l’interdiction de toutes les religions',
          why: 'La loi garantit au contraire le libre exercice des cultes.',
        },
        { label: 'le choix d’une religion officielle', why: 'La République ne reconnaît aucun culte.' },
        {
          label: 'la préférence pour la religion la plus pratiquée',
          why: 'La neutralité ne favorise aucune religion.',
        },
      ],
      gap: ['La loi de 1905 fonde la ', ' de l’État à l’égard des religions.', ['neutralité', 'neutralite']],
      ...guide(
        'Imagine un arbitre de match : il ne soutient aucune équipe.',
        'Compare avec l’État : il ne favorise ni ne combat aucune religion.',
      ),
      explain: 'L’État ne favorise ni ne combat aucune religion : il est neutre.',
    },
    {
      ...ARTICLE_2,
      avance: true,
      q: 'D’après l’article 2 de la loi de 1905, que fait la République vis-à-vis des cultes ?',
      a: 'elle n’en reconnaît, n’en salarie ni n’en subventionne aucun',
      wrong: [
        { label: 'elle paie les ministres de tous les cultes', why: 'L’article dit qu’elle n’en salarie aucun.' },
        { label: 'elle finance le culte majoritaire', why: 'Elle n’en subventionne aucun.' },
        { label: 'elle reconnaît un culte officiel', why: 'Elle n’en reconnaît aucun.' },
      ],
      gap: ['La République ne reconnaît, ne salarie ni ne ', ' aucun culte.', ['subventionne', 'finance']],
      ...guide(
        'Lis la loi mot à mot : elle écarte trois choses pour les cultes.',
        'Retiens : la République ne reconnaît, ne paie et ne finance aucun culte.',
      ),
      explain: 'C’est le principe de séparation : aucun culte n’est officiel ni financé par la République.',
    },
    {
      ...LOI_1905,
      q: 'Sur quoi porte la loi du 9 décembre 1905 ?',
      a: 'la séparation des Églises et de l’État',
      wrong: [
        {
          label: 'le droit de vote aux élections',
          why: 'La loi de 1905 traite des religions et de l’État, pas du vote.',
        },
        {
          label: 'la protection des droits de l’enfant',
          why: 'Les droits de l’enfant relèvent d’un autre texte, la Convention internationale.',
        },
        {
          label: 'le choix d’une religion officielle',
          why: 'C’est l’inverse : la République ne reconnaît aucun culte.',
        },
      ],
      gap: ['La loi de 1905 concerne la ', ' des Églises et de l’État.', ['séparation', 'separation']],
      ...guide(
        'Observe les mots « Églises » et « État » : que fait la loi entre eux ?',
        'Retiens : la loi de 1905 sépare les Églises et l’État. Chaque 9 décembre, on fête la laïcité.',
      ),
      explain: 'La loi du 9 décembre 1905 sépare les Églises et l’État ; le 9 décembre est la journée de la laïcité.',
    },
    {
      ...LOI_2004,
      q: 'Dans les collèges publics, qu’est-ce que la loi de 2004 interdit aux élèves ?',
      a: 'les signes religieux portés de façon ostensible',
      wrong: [
        { label: 'de croire en une religion', why: 'La liberté de conscience reste entière.' },
        { label: 'tout vêtement de couleur', why: 'La loi ne vise pas les couleurs mais les signes religieux.' },
        { label: 'tout signe religieux, même discret', why: 'Les signes discrets restent autorisés.' },
      ],
      gap: [
        'Dans les collèges publics, les signes qui manifestent ',
        ' une appartenance religieuse sont interdits aux élèves.',
        ['ostensiblement'],
      ],
      ...guide(
        'Pense à un signe très visible, qu’on remarque tout de suite.',
        'Retiens : la loi interdit les signes très visibles, pas la croyance elle-même.',
      ),
      explain: 'La loi de 2004 interdit ce qui manifeste ostensiblement, c’est-à-dire très visiblement, une religion.',
    },
    {
      ...DISCRETS,
      avance: true,
      q: 'Qu’en est-il des signes religieux discrets portés par un élève ?',
      a: 'ils restent autorisés',
      wrong: [
        { label: 'ils sont interdits comme tous les signes', why: 'La loi vise les signes ostensibles.' },
        { label: 'ils sont autorisés seulement le mercredi', why: 'La loi ne fixe pas de jour.' },
        {
          label: 'ils sont réservés aux adultes',
          why: 'La loi concerne les élèves, et les signes discrets leur restent permis.',
        },
      ],
      gap: ['Les signes ', ' d’appartenance religieuse restent autorisés pour les élèves.', ['discrets', 'discret']],
      ...guide(
        'Pense à un petit objet porté sous un vêtement.',
        'Retiens : un signe discret, que personne ne remarque, reste autorisé pour un élève.',
      ),
      explain: 'Seuls les signes portés de façon ostensible sont interdits.',
    },
    {
      ...DIALOGUE,
      avance: true,
      q: 'Avant une procédure disciplinaire liée à la loi de 2004, que prévoit le texte ?',
      a: 'un dialogue avec l’élève',
      wrong: [
        { label: 'une exclusion immédiate', why: 'La loi demande d’abord un échange.' },
        { label: 'une amende pour la famille', why: 'La loi ne parle pas d’amende : elle prévoit un dialogue.' },
        { label: 'un vote de la classe', why: 'La classe ne vote pas sur le cas d’un élève.' },
      ],
      gap: [
        'La procédure disciplinaire est précédée d’un ',
        ' avec l’élève.',
        ['dialogue', 'échange', 'echange', 'entretien'],
      ],
      ...guide(
        'Pense à ce qui vient avant la sanction, quand l’élève et l’adulte se retrouvent.',
        'Retiens : on discute d’abord avec l’élève, la sanction vient après.',
      ),
      explain: 'On commence par discuter avec l’élève avant toute sanction.',
    },
    {
      ...JURIDIQUE,
      q: 'Qu’est-ce que la laïcité ?',
      a: 'un principe juridique',
      wrong: [
        { label: 'une religion', why: 'La laïcité n’est pas une croyance.' },
        { label: 'une opinion personnelle', why: 'C’est une règle de droit, pas une opinion.' },
        {
          label: 'l’athéisme',
          why: 'L’athéisme est une option philosophique personnelle, différente de la laïcité.',
        },
      ],
      gap: ['La laïcité est un principe ', ' et non une opinion.', ['juridique']],
      ...guide(
        'Demande-toi si la laïcité est une croyance ou une règle écrite.',
        'Retiens : c’est une règle de droit, valable pour tous, pas un avis personnel.',
      ),
      explain: 'La laïcité est inscrite dans le droit : elle diffère des convictions personnelles.',
    },
  ],
  paires3: [
    ['Liberté de conscience', 'Croire, ne pas croire ou changer'],
    ['Neutralité de l’État', 'Ne favoriser aucune religion'],
    ['Loi de 1905', 'Séparation des Églises et de l’État'],
  ],
  paires5: [
    ['Liberté de conscience', 'Croire, ne pas croire ou changer'],
    ['Neutralité de l’État', 'Ne favoriser aucune religion'],
    ['Loi de 1905', 'Séparation des Églises et de l’État'],
    ['Loi de 2004', 'Signes religieux ostensibles interdits aux élèves'],
    ['9 décembre', 'Journée de la laïcité'],
  ],
  libres: [
    {
      ...JOURNEE_LAICITE,
      q: 'Quel jour de l’année célèbre-t-on la journée de la laïcité à l’École ? (jour et mois)',
      accepted: ['9 décembre', 'le 9 décembre', '9 decembre', 'le 9 decembre', '09/12', '9/12'],
      traps: [
        { text: '14 juillet', why: 'Le 14 juillet est la fête nationale.' },
        { text: '20 novembre', why: 'Le 20 novembre est la journée des droits de l’enfant.' },
      ],
      ...guide(
        'Rappelle-toi la date de la loi de séparation de 1905.',
        'Retiens : c’est le jour anniversaire de la loi de 1905, fêté dans les écoles.',
      ),
      explain: 'Le 9 décembre rappelle la loi de 1905.',
    },
    {
      ...GARANTIE,
      q: 'Croire, ne pas croire ou changer de religion : la laïcité garantit ce choix. C’est la liberté de … ? (un mot)',
      accepted: ['conscience', 'la conscience', 'liberté de conscience', 'la liberté de conscience'],
      traps: [
        { text: 'circulation', why: 'La liberté de circulation est un autre droit.' },
        { text: 'la presse', why: 'La liberté de la presse concerne les journaux.' },
      ],
      ...guide(
        'Rappelle-toi le mot qui désigne le droit de croire ou non.',
        'Retiens : on parle de liberté de conscience, pas de liberté de la presse ou de circulation.',
      ),
      explain: 'La laïcité protège la liberté de conscience.',
    },
    {
      ...ESPACE_NEUTRE,
      q: 'Quel mot désigne les pressions pour convertir quelqu’un, dont l’école protège les élèves ? (commence par « pro »)',
      accepted: ['prosélytisme', 'proselytisme', 'le prosélytisme', 'le proselytisme', 'prosélytismes'],
      traps: [
        {
          text: 'protection',
          why: 'La protection est le but de l’école, pas la pression contre laquelle elle protège.',
        },
        { text: 'programme', why: 'Le programme dit ce qu’on apprend.' },
      ],
      ...guide(
        'Rappelle-toi le mémo : le mot a 12 lettres, il commence par « prosé » et finit par « -tisme ».',
        'Retiens le mot : cette pression pour convaincre s’appelle le prosélytisme.',
      ),
      explain: 'Le prosélytisme cherche à convaincre d’adopter une religion : l’école laïque en protège les élèves.',
    },
  ],
  docs: [
    {
      title: 'Le règlement intérieur',
      lines: [
        'Yanis entre en 6e et lit le règlement intérieur de son collège public.',
        'Il porte sous son pull une petite médaille que sa grand-mère lui a offerte.',
        'Un camarade lui dit : « Tu dois croire comme moi, sinon tu n’es pas mon ami. »',
        'La conseillère rappelle que chacun reste libre de croire ou de ne pas croire.',
      ],
      qs: [
        {
          ...DISCRETS,
          q: 'La médaille de Yanis est-elle permise par la loi de 2004 ?',
          a: 'oui, car c’est un signe discret',
          wrong: [
            { label: 'non, tout signe est interdit', why: 'Les signes discrets restent autorisés.' },
            { label: 'non, seuls les adultes peuvent en porter', why: 'La loi permet les signes discrets aux élèves.' },
            { label: 'oui, parce qu’un cadeau est toujours permis', why: 'Ce qui compte est la discrétion du signe.' },
          ],
          ...guide(
            'Regarde où Yanis porte sa médaille : est-elle visible ?',
            'Compare avec la loi : seuls les signes ostensibles sont interdits aux élèves.',
          ),
          explain: 'Cachée sous le pull, la médaille ne manifeste pas ostensiblement une religion.',
        },
        {
          ...ESPACE_NEUTRE,
          q: 'Pourquoi la remarque du camarade pose-t-elle problème au collège public ?',
          a: 'elle fait pression sur Yanis au sujet de ses croyances',
          wrong: [
            { label: 'elle critique le règlement intérieur', why: 'La remarque ne parle pas du règlement.' },
            { label: 'elle concerne la couleur de son pull', why: 'La remarque concerne les croyances.' },
            { label: 'elle l’empêche de rentrer chez lui', why: 'Il n’est pas question de se déplacer.' },
          ],
          ...guide(
            'Relis la phrase du camarade : que demande-t-il à Yanis ?',
            'Repère la pression : il veut que Yanis croie comme lui, ce que l’école doit empêcher.',
          ),
          explain: 'Faire pression pour qu’un élève croie comme soi, c’est du prosélytisme, que l’école doit empêcher.',
        },
      ],
    },
    {
      title: 'Une question en classe',
      lines: [
        'En classe, Lou demande : « La laïcité veut-elle dire que la religion est interdite en France ? »',
        'La professeure explique que l’État ne reconnaît aucun culte.',
        'Elle précise que chacun peut pratiquer librement le sien, dans le cadre de la loi.',
        'Au collège public, les mêmes règles s’appliquent à tous les membres de la communauté scolaire.',
      ],
      qs: [
        {
          ...NEUTRALITE,
          q: 'Quelle réponse corrige l’idée de Lou ?',
          a: 'les cultes peuvent s’exercer librement et l’État reste neutre',
          wrong: [
            {
              label: 'toutes les religions sont interdites',
              why: 'La professeure dit que chacun peut pratiquer le sien.',
            },
            { label: 'l’État choisit une seule religion', why: 'L’État ne reconnaît aucun culte.' },
            { label: 'seule la religion de la majorité est permise', why: 'La liberté concerne tous les cultes.' },
          ],
          ...guide(
            'Relis la question de Lou, puis la réponse de la professeure.',
            'Retiens : l’État ne choisit aucun culte et chacun pratique librement le sien.',
          ),
          explain: 'La laïcité associe la neutralité de l’État et le libre exercice des cultes.',
        },
        {
          ...REGLES_SCOLAIRES,
          q: 'À qui les règles de la laïcité s’appliquent-elles au collège ?',
          a: 'à tous les membres de la communauté scolaire',
          wrong: [
            {
              label: 'aux élèves de 6e seulement',
              why: 'Les règles concernent tous les membres de la communauté scolaire.',
            },
            { label: 'aux seuls élèves croyants', why: 'Les règles sont les mêmes pour tous.' },
            { label: 'à la professeure uniquement', why: 'La règle ne concerne pas qu’une personne.' },
          ],
          ...guide(
            'Relis la dernière ligne du texte : à qui s’appliquent les règles ?',
            'Retiens : les mêmes règles valent pour tous les membres de l’établissement.',
          ),
          explain: 'La laïcité impose des règles à tous les membres de la communauté scolaire.',
        },
      ],
    },
  ],
};

// ——— Notion 3 : les institutions de proximité ———

const institutions: Notion = {
  id: 'em6-institutions-proximite',
  version: 2,
  title: 'Les institutions de proximité : collège, commune, département, région',
  hint: 'Repère l’échelle : le collège, la commune, le département ou la région, puis sa mission.',
  programme: PROGRAMME,
  credit: CREDIT,
  guide: true,
  sens: [
    {
      type: 'usage',
      text: 'Un collège public est construit, entretenu et équipé par le département.',
      source: 'vie-publique-departement',
      citation: COLLEGES.quote,
    },
  ],
  memo: [
    'La **commune** est la **collectivité territoriale** la plus proche : son **conseil municipal** élit le maire.',
    'Les écoles dépendent de la commune, les collèges du **département**, les lycées de la **région**.',
    'Au collège, le **délégué** de classe et l’**éco-délégué** portent la parole des élèves.',
  ],
  faits: [
    {
      ...ECHELLES,
      q: 'À quelles échelles des représentants répondent-ils à des besoins collectifs ?',
      a: 'de la classe jusqu’à l’Union européenne',
      wrong: [
        {
          label: 'seulement à l’échelle du pays',
          why: 'La représentation existe aussi plus près de toi, dès la classe.',
        },
        { label: 'seulement dans la classe', why: 'Elle existe aussi dans la commune, le pays et au-delà.' },
        { label: 'seulement dans la commune', why: 'La commune n’est qu’une échelle parmi d’autres.' },
      ],
      gap: [
        'À toutes les ',
        ', des représentants répondent à des besoins collectifs.',
        ['échelles', 'echelles', 'niveaux'],
      ],
      ...guide(
        'Pense à la plus petite échelle, ta classe, puis aux plus grandes.',
        'Retiens la liste : classe, collège, commune, département, région, pays, Union européenne.',
      ),
      explain:
        'Classe, collège, commune, département, région, pays, Union européenne : chaque échelle a ses représentants.',
    },
    {
      ...COMMUNE_PETITE,
      q: 'Quelle collectivité territoriale agit sur le plus petit territoire ?',
      a: 'la commune',
      wrong: [
        { label: 'la région', why: 'La région regroupe de nombreuses communes.' },
        { label: 'l’Union européenne', why: 'L’Union européenne réunit des pays entiers.' },
        { label: 'le département', why: 'Un département comprend de nombreuses communes.' },
      ],
      gap: ['La collectivité qui agit sur le plus petit territoire est la ', '.', ['commune']],
      ...guide(
        'Imagine des cercles autour de chez toi, du plus petit au plus grand.',
        'Compare : le département, la région et l’Union européenne couvrent chacun beaucoup de communes.',
      ),
      explain: 'La commune est l’échelon le plus proche des habitants.',
    },
    {
      ...GESTION_COMMUNE,
      q: 'Qui gère la commune ?',
      a: 'le conseil municipal et le maire',
      wrong: [
        { label: 'le conseil régional et son président', why: 'Ils gèrent la région.' },
        { label: 'le conseil de classe et le principal', why: 'Ils concernent un collège.' },
        { label: 'le conseil départemental et son président', why: 'Ils gèrent le département.' },
      ],
      gap: ['La commune est gérée par le conseil ', ' et par le maire.', ['municipal']],
      ...guide(
        'Pense à l’assemblée installée à la mairie de ta ville.',
        'Retiens : le conseil municipal et le maire gèrent la commune.',
      ),
      explain: 'Le conseil municipal et le maire gèrent la commune.',
    },
    {
      ...ELECTION_MAIRE,
      q: 'Qui élit le maire ?',
      a: 'le conseil municipal',
      wrong: [
        { label: 'le préfet', why: 'Le maire est élu, il n’est pas désigné par le préfet.' },
        { label: 'le conseil de la vie collégienne', why: 'Ce conseil représente les collégiens.' },
        {
          label: 'les habitants, par un vote direct pour le maire',
          why: 'Les habitants élisent le conseil municipal, qui élit ensuite le maire.',
        },
      ],
      gap: ['Le maire est élu par le conseil ', '.', ['municipal']],
      ...guide(
        'Pense à qui vote d’abord : les habitants élisent une assemblée.',
        'Retiens : les habitants élisent le conseil, puis ce conseil élit le maire.',
      ),
      explain: 'Les habitants élisent le conseil municipal, qui choisit à son tour le maire.',
    },
    {
      ...ASSEMBLEE_MUNICIPALE,
      q: 'Qu’est-ce que le conseil municipal ?',
      a: 'l’assemblée des élus qui représentent les habitants de la commune',
      wrong: [
        { label: 'une association de commerçants', why: 'Le conseil est formé d’élus.' },
        { label: 'le groupe des employés de la mairie', why: 'Les employés ne sont pas des élus.' },
        { label: 'l’assemblée des élus de la région', why: 'C’est le conseil régional.' },
      ],
      gap: [
        'Le conseil municipal est l’assemblée des élus représentant les ',
        ' de la commune.',
        ['habitants', 'citoyens', 'électeurs', 'electeurs'],
      ],
      ...guide(
        'Demande-toi de qui les conseillers municipaux portent la parole.',
        'Retiens : le conseil réunit des élus qui représentent les habitants de la commune.',
      ),
      explain: 'Les conseillers municipaux représentent les habitants de la commune.',
    },
    {
      ...ECOLES,
      q: 'Qui gère les écoles publiques maternelles et élémentaires ?',
      a: 'la commune',
      wrong: [
        { label: 'la région', why: 'La région s’occupe des lycées.' },
        { label: 'le département', why: 'Le département s’occupe des collèges.' },
        { label: 'l’Union européenne', why: 'Ce n’est pas son rôle.' },
      ],
      gap: ['Les écoles publiques maternelles et élémentaires sont gérées par la ', '.', ['commune']],
      ...guide(
        'Pense à l’école de ton quartier : quelle collectivité est la plus proche ?',
        'Retiens : écoles, commune ; collèges, département ; lycées, région.',
      ),
      explain: 'Écoles : la commune ; collèges : le département ; lycées : la région.',
    },
    {
      ...COLLEGES,
      q: 'Quelle collectivité construit, entretient et équipe les collèges ?',
      a: 'le département',
      wrong: [
        { label: 'la commune', why: 'La commune gère les écoles maternelles et élémentaires.' },
        { label: 'la région', why: 'La région gère les lycées.' },
        { label: 'la classe', why: 'Une classe n’est pas une collectivité.' },
      ],
      gap: [
        'Les collèges sont construits et entretenus par le ',
        '.',
        ['département', 'departement', 'conseil départemental'],
      ],
      ...guide(
        'Pense à la suite des établissements : écoles, collèges, lycées.',
        'Retiens : le département construit, entretient et équipe les collèges.',
      ),
      explain: 'Les collèges relèvent du département.',
    },
    {
      ...LYCEES,
      q: 'Quelle collectivité s’occupe de la construction et de l’équipement des lycées ?',
      a: 'la région',
      wrong: [
        { label: 'la commune', why: 'La commune gère les écoles primaires.' },
        { label: 'le département', why: 'Le département gère les collèges.' },
        { label: 'le conseil de la vie collégienne', why: 'Ce conseil ne construit pas d’établissement.' },
      ],
      gap: ['Les lycées sont construits et équipés par la ', '.', ['région', 'region']],
      ...guide(
        'Pense à la collectivité qui couvre le plus grand territoire des trois.',
        'Retiens : la région construit, entretient et équipe les lycées.',
      ),
      explain: 'Les lycées relèvent de la région.',
    },
    {
      ...SECOURS,
      avance: true,
      q: 'Quel service départemental est chargé de la protection contre les incendies ?',
      a: 'le service d’incendie et de secours (SDIS)',
      wrong: [
        { label: 'le centre communal d’action sociale', why: 'Ce centre aide les personnes fragiles.' },
        { label: 'le service des transports régionaux', why: 'Il concerne les déplacements.' },
        { label: 'le conseil de la vie collégienne', why: 'Il représente les élèves.' },
      ],
      gap: ['Le service départemental d’incendie et de ', ' protège contre les incendies.', ['secours']],
      ...guide(
        'Pense aux pompiers : à quelle échelle sont-ils organisés ?',
        'Retiens : au niveau du département, le SDIS protège contre les incendies.',
      ),
      explain: 'Le département organise les secours contre les incendies.',
    },
    {
      ...TRANSPORT,
      avance: true,
      q: 'Quel domaine est devenu le premier poste de dépenses des régions ?',
      a: 'le transport',
      wrong: [
        { label: 'les écoles maternelles', why: 'Les écoles maternelles relèvent de la commune.' },
        { label: 'les collèges', why: 'Les collèges relèvent du département.' },
        { label: 'les pompiers', why: 'Les secours contre l’incendie sont départementaux.' },
      ],
      gap: ['Le premier poste de dépenses des régions est le ', '.', ['transport', 'transports']],
      ...guide(
        'Pense à ce qui permet de se déplacer d’une ville à l’autre.',
        'Retiens : le transport est le premier poste budgétaire des régions.',
      ),
      explain: 'Les régions consacrent leur premier budget au transport.',
    },
    {
      ...BUDGET,
      q: 'Quelle décision revient au conseil municipal ?',
      a: 'voter le budget de la commune',
      wrong: [
        { label: 'voter les lois du pays', why: 'Les lois sont votées par le Parlement.' },
        { label: 'élire le président de la République', why: 'Ce sont les citoyens qui l’élisent.' },
        { label: 'construire les lycées', why: 'Les lycées relèvent de la région.' },
      ],
      gap: ['Le conseil municipal vote le ', ' de la commune.', ['budget']],
      ...guide(
        'Pense à un plan qui compte l’argent reçu et l’argent dépensé.',
        'Retiens : le conseil municipal vote ce plan pour la commune.',
      ),
      explain: 'Le budget prévoit les recettes et les dépenses : le conseil municipal le vote.',
    },
    {
      ...SIX_ANS,
      avance: true,
      q: 'Pour combien de temps les conseillers départementaux sont-ils élus ?',
      a: 'six ans',
      wrong: [
        { label: 'un an', why: 'Ce mandat dure bien plus longtemps qu’une année.' },
        { label: 'dix ans', why: 'La durée du mandat est de six ans.' },
        { label: 'toute la vie', why: 'Un mandat est limité dans le temps.' },
      ],
      gap: ['Les conseillers départementaux sont élus pour ', ' ans.', ['six', '6']],
      ...guide(
        'Pense à un mandat : une durée fixée, ni un an ni toute la vie.',
        'Retiens : les conseillers départementaux sont élus pour six ans.',
      ),
      explain: 'Un mandat dure un temps fixé : six ans pour les conseillers départementaux.',
    },
  ],
  paires3: [
    ['Commune', 'Écoles maternelles et élémentaires'],
    ['Département', 'Collèges'],
    ['Région', 'Lycées'],
  ],
  paires5: [
    ['Commune', 'Écoles maternelles et élémentaires'],
    ['Département', 'Collèges'],
    ['Région', 'Lycées'],
    ['Conseil municipal', 'Élit le maire'],
    ['Délégué de classe', 'Porte la parole de sa classe'],
  ],
  libres: [
    {
      ...COLLEGES,
      q: 'Quelle collectivité territoriale s’occupe des bâtiments des collèges ?',
      accepted: [
        'département',
        'le département',
        'departement',
        'le departement',
        'conseil départemental',
        'le conseil départemental',
      ],
      traps: [
        { text: 'la commune', why: 'La commune gère les écoles maternelles et élémentaires.' },
        { text: 'la région', why: 'La région s’occupe des lycées.' },
      ],
      ...guide(
        'Pense à l’échelle intermédiaire : plus grande que la commune, plus petite que la région.',
        'Retiens : le département construit et entretient les collèges.',
      ),
      explain: 'C’est le département qui construit et entretient les collèges.',
    },
    {
      ...ELECTION_MAIRE,
      q: 'Quelle assemblée élit le maire ? (deux mots)',
      accepted: ['conseil municipal', 'le conseil municipal'],
      traps: [
        { text: 'conseil régional', why: 'Le conseil régional gère la région.' },
        { text: 'conseil départemental', why: 'Le conseil départemental gère le département.' },
      ],
      ...guide(
        'Pense à l’assemblée élue par les habitants de la commune.',
        'Retiens : le maire est élu par le conseil municipal.',
      ),
      explain: 'Le maire est élu par le conseil municipal.',
    },
    {
      ...LYCEES,
      q: 'Quelle collectivité territoriale s’occupe des lycées ?',
      accepted: ['région', 'la région', 'region', 'la region', 'conseil régional', 'le conseil régional'],
      traps: [
        { text: 'le département', why: 'Le département s’occupe des collèges.' },
        { text: 'la commune', why: 'La commune s’occupe des écoles primaires.' },
      ],
      ...guide(
        'Pense à la collectivité qui couvre le plus grand territoire des trois.',
        'Retiens : la région s’occupe des lycées.',
      ),
      explain: 'La région construit et équipe les lycées.',
    },
  ],
  docs: [
    {
      title: 'Trois demandes d’habitants',
      lines: [
        'Au collège public, le toit d’une salle de classe fuit.',
        'Dans le village, des parents demandent des travaux à l’école maternelle publique.',
        'Une lycéenne signale que le toit de son lycée est abîmé.',
        'Chaque demande doit être envoyée à la bonne collectivité.',
      ],
      qs: [
        {
          ...COLLEGES,
          q: 'À qui revient l’entretien du bâtiment du collège ?',
          a: 'au département',
          wrong: [
            { label: 'à la commune', why: 'La commune s’occupe des écoles maternelles et élémentaires.' },
            { label: 'à la région', why: 'La région s’occupe des lycées.' },
            { label: 'au délégué de classe', why: 'Le délégué porte la parole, il n’entretient pas les bâtiments.' },
          ],
          ...guide(
            'Cherche le mot « collège » : quelle collectivité l’entretient ?',
            'Retiens : écoles, commune ; collèges, département ; lycées, région.',
          ),
          explain: 'L’entretien des collèges est une mission du département.',
        },
        {
          ...ECOLES,
          q: 'Qui doit examiner la demande pour l’école maternelle ?',
          a: 'la commune',
          wrong: [
            { label: 'le département', why: 'Le département s’occupe des collèges.' },
            { label: 'la région', why: 'La région s’occupe des lycées.' },
            { label: 'le conseil de la vie collégienne', why: 'Il concerne la vie au collège.' },
          ],
          ...guide(
            'Cherche l’école maternelle dans le texte, puis la collectivité qui la gère.',
            'Retiens : écoles, commune ; collèges, département ; lycées, région.',
          ),
          explain: 'La commune gère les écoles publiques de son territoire.',
        },
        {
          ...LYCEES,
          q: 'Qui s’occupe du toit du lycée ?',
          a: 'la région',
          wrong: [
            { label: 'la commune', why: 'La commune gère les écoles maternelles et élémentaires.' },
            { label: 'le département', why: 'Le département gère les collèges.' },
            { label: 'la lycéenne', why: 'Elle signale le problème, la collectivité le traite.' },
          ],
          ...guide(
            'Cherche le mot « lycée » dans le texte, puis la collectivité qui l’entretient.',
            'Retiens : écoles, commune ; collèges, département ; lycées, région.',
          ),
          explain: 'La région entretient les lycées.',
        },
      ],
    },
    {
      title: 'Porter une idée au collège',
      lines: [
        'Des élèves de 6e veulent installer des bacs de tri dans la cour.',
        'Ils en parlent à leur éco-délégué et à leur délégué de classe.',
        'L’idée sera discutée avec les représentants au conseil de la vie collégienne.',
        'Un élève propose de décider seul, sans consulter personne.',
      ],
      qs: [
        {
          ...COLLEGE_INSTANCES,
          q: 'Parmi ces personnes, lesquelles représentent les élèves au collège ?',
          a: 'le délégué, l’éco-délégué et les élus du conseil de la vie collégienne',
          wrong: [
            { label: 'le maire et ses adjoints', why: 'Ils représentent les habitants de la commune.' },
            {
              label: 'l’élève qui veut décider seul',
              why: 'Il n’a été choisi par personne pour représenter les autres.',
            },
            { label: 'les conseillers régionaux', why: 'Ils agissent à l’échelle de la région.' },
          ],
          ...guide(
            'Relis les personnes citées dans le texte : qui parle pour les élèves ?',
            'Retiens : au collège, les délégués et le conseil de la vie collégienne représentent les élèves.',
          ),
          explain:
            'Au collège, les délégués, les éco-délégués et les élus du conseil de la vie collégienne représentent les élèves.',
        },
        {
          ...REPRESENTANTS,
          q: 'Pourquoi passer par des représentants plutôt que décider seul ?',
          a: 'pour porter la parole des autres et discuter ensemble',
          wrong: [
            { label: 'pour que personne ne puisse proposer d’idée', why: 'Les représentants font remonter les idées.' },
            { label: 'pour décider sans écouter la classe', why: 'Représenter, c’est porter la parole des autres.' },
            { label: 'pour éviter tout débat', why: 'Les représentants participent aux délibérations.' },
          ],
          ...guide(
            'Regarde ce que propose l’élève qui veut décider seul.',
            'Compare : des représentants portent la parole de tous et discutent avant de décider.',
          ),
          explain: 'La démocratie représentative organise la parole de tous et la discussion avant la décision.',
        },
      ],
    },
  ],
};

// ——— Notion 4 : les droits de l'enfant ———

const droitsEnfant: Notion = {
  id: 'em6-droits-enfant',
  version: 2,
  title: 'Les droits de l’enfant et la CIDE',
  hint: 'Pense à la Convention internationale : qui est un enfant, quels droits il a, qui doit les faire respecter.',
  programme: PROGRAMME,
  credit: CREDIT,
  guide: true,
  sens: [
    {
      type: 'histoire',
      text: 'La Convention des droits de l’enfant a été adoptée le 20 novembre 1989 aux Nations unies.',
      source: 'vie-publique-cide',
      citation: ADOPTION.quote,
    },
  ],
  memo: [
    'La **Convention internationale des droits de l’enfant** (CIDE), adoptée en 1989, protège les moins de 18 ans.',
    'Elle garantit, par exemple, l’éducation, un nom, les loisirs et la protection contre la violence.',
    'Les États qui l’ont **ratifiée**, dont la France en 1990, doivent la respecter.',
  ],
  faits: [
    {
      ...ADOPTION,
      q: 'Quand la Convention internationale des droits de l’enfant a-t-elle été adoptée ?',
      a: 'le 20 novembre 1989',
      wrong: [
        { label: 'le 14 juillet 1789', why: 'Cette date renvoie à la Révolution française.' },
        { label: 'le 9 décembre 1905', why: 'C’est la date de la loi de séparation des Églises et de l’État.' },
        { label: 'le 7 août 1990', why: 'C’est la date à laquelle la France l’a ratifiée.' },
      ],
      gap: ['La Convention internationale des droits de l’enfant a été adoptée en ', ' (l’année).', ['1989']],
      ...guide(
        'Rappelle-toi la date de la journée internationale des droits de l’enfant.',
        'Retiens : la CIDE a été adoptée le 20 novembre 1989, aux Nations unies.',
      ),
      explain: 'La CIDE a été adoptée aux Nations unies le 20 novembre 1989.',
    },
    {
      ...DEFINITION_ENFANT,
      q: 'Pour la CIDE, qui est un enfant (en règle générale) ?',
      a: 'tout être humain de moins de 18 ans',
      wrong: [
        { label: 'toute personne de moins de 10 ans', why: 'La limite de la CIDE est 18 ans.' },
        { label: 'seulement les élèves de l’école primaire', why: 'Être élève n’est pas le critère.' },
        {
          label: 'toute personne de moins de 21 ans',
          why: 'La CIDE fixe la limite à 18 ans.',
        },
      ],
      gap: ['Pour la CIDE, un enfant est un être humain âgé de moins de ', ' ans.', ['18', 'dix-huit', 'dix huit']],
      ...guide(
        'Cherche la limite d’âge, au-delà de laquelle on n’est plus protégé comme enfant.',
        'Retiens : pour la CIDE, un enfant a moins de 18 ans.',
      ),
      explain: 'La CIDE retient 18 ans.',
    },
    {
      ...EDUCATION,
      q: 'Lequel de ces droits la CIDE garantit-elle à l’enfant ?',
      a: 'le droit à l’éducation',
      wrong: [
        {
          label: 'le droit de voter aux élections nationales',
          why: 'Le droit de vote est réservé aux citoyens adultes.',
        },
        { label: 'le droit de ne suivre aucune règle', why: 'Aucun droit ne supprime les règles communes.' },
        { label: 'le droit d’être élu maire', why: 'Un enfant ne peut pas être élu maire.' },
      ],
      gap: ['La CIDE reconnaît à l’enfant le droit à l’', '.', ['éducation', 'education', 'instruction']],
      ...guide(
        'Pense à ce que tu fais chaque jour au collège.',
        'Élimine les droits d’adultes : voter, être élu. Retiens : l’éducation est un droit de l’enfant.',
      ),
      explain: 'Le droit à l’éducation est l’un des droits énoncés par la CIDE.',
    },
    {
      ...OPINIONS,
      q: 'Que prévoit la CIDE sur les opinions de l’enfant ?',
      a: 'les respecter sur toute question qui le concerne',
      wrong: [
        { label: 'les interdire jusqu’à 18 ans', why: 'La CIDE protège au contraire l’expression de l’enfant.' },
        {
          label: 'les faire toujours suivre, quelles qu’elles soient',
          why: 'Respecter un avis ne veut pas dire qu’il décide seul.',
        },
        { label: 'les écouter seulement à l’école', why: 'Cela concerne toute question qui concerne l’enfant.' },
      ],
      gap: [
        'La CIDE demande le respect des ',
        ' de l’enfant sur toute question qui le concerne.',
        ['opinions', 'opinion', 'avis'],
      ],
      ...guide(
        'Pense à une décision qui te concerne : doit-on t’écouter ?',
        'Retiens : la CIDE demande de respecter l’opinion de l’enfant, sans qu’il décide seul.',
      ),
      explain: 'La Convention demande de respecter les opinions de l’enfant.',
    },
    {
      ...NOM,
      q: 'Quel droit lié à l’identité la CIDE garantit-elle ?',
      a: 'avoir un nom et une nationalité',
      wrong: [
        {
          label: 'changer de pays quand il le veut',
          why: 'La Convention parle ici d’un nom, d’une nationalité et d’une identité, pas de voyager librement.',
        },
        { label: 'choisir ses parents', why: 'Personne ne choisit ses parents.' },
        { label: 'garder un nom secret pour tous', why: 'Il s’agit d’avoir un nom reconnu.' },
      ],
      gap: ['Tout enfant a le droit d’avoir un nom, une ', ' et une identité.', ['nationalité', 'nationalite']],
      ...guide(
        'Pense à ce qui te fait reconnaître officiellement : prénom, nom, et quoi encore ?',
        'Retiens : un nom, une nationalité et une identité aident à être reconnu et protégé.',
      ),
      explain: 'Un nom et une nationalité permettent d’être reconnu et protégé.',
    },
    {
      ...VIOLENCE,
      q: 'Contre quoi la CIDE protège-t-elle l’enfant ?',
      a: 'la violence, la maltraitance et l’exploitation',
      wrong: [
        { label: 'toute leçon à apprendre', why: 'Apprendre fait partie du droit à l’éducation.' },
        { label: 'toute règle de ses parents', why: 'Les règles protègent souvent l’enfant.' },
        { label: 'tout désaccord avec un camarade', why: 'Un désaccord n’est pas une violence.' },
      ],
      gap: ['L’enfant a le droit d’être protégé de la violence et de la ', '.', ['maltraitance']],
      ...guide(
        'Pense à ce dont un enfant doit être protégé pour grandir en sécurité.',
        'Retiens : la CIDE protège de la violence, de la maltraitance et de l’exploitation.',
      ),
      explain: 'La protection contre la violence est un droit fondamental de l’enfant.',
    },
    {
      ...LOISIRS,
      q: 'Parmi ces activités, laquelle la CIDE reconnaît-elle comme un droit ?',
      a: 'jouer et avoir des loisirs',
      wrong: [
        { label: 'travailler à plein temps à tout âge', why: 'La CIDE protège les enfants de l’exploitation.' },
        { label: 'faire la guerre', why: 'La CIDE protège l’enfant de la violence : ce n’est pas un de ses droits.' },
        { label: 'conduire une voiture', why: 'Ce n’est pas un droit énoncé par la CIDE.' },
      ],
      gap: ['L’enfant a le droit de jouer et d’avoir des ', '.', ['loisirs', 'loisir']],
      ...guide(
        'Élimine ce qui ferait du mal à un enfant ou qui est hors de son âge.',
        'Retiens : jouer et avoir des loisirs sont des droits de l’enfant.',
      ),
      explain: 'Se reposer et jouer comptent aussi pour grandir.',
    },
    {
      ...CONTRAIGNANT,
      avance: true,
      q: 'Quelle valeur la CIDE a-t-elle pour les États qui l’ont ratifiée ?',
      a: 'c’est un texte contraignant : ils doivent le respecter',
      wrong: [
        { label: 'c’est un simple conseil', why: 'La CIDE est contraignante pour ces États.' },
        { label: 'c’est une règle pour une seule école', why: 'Elle engage des États.' },
        { label: 'c’est un texte sans effet', why: 'Les États sont responsables du respect de ces droits.' },
      ],
      gap: ['Pour les États qui l’ont ratifiée, la CIDE est un texte ', '.', ['contraignant', 'obligatoire']],
      ...guide(
        'Demande-toi si un État peut ignorer un texte qu’il a ratifié.',
        'Retiens : un texte contraignant oblige les États qui l’ont ratifié à le respecter.',
      ),
      explain: 'Ratifier la Convention engage l’État à faire respecter les droits des enfants.',
    },
    {
      ...FRANCE_RATIFIE,
      avance: true,
      q: 'En quelle année la France a-t-elle ratifié la CIDE ?',
      a: '1990',
      wrong: [
        { label: '1945', why: 'La Convention n’existait pas encore.' },
        { label: '1989', why: '1989 est l’année de son adoption aux Nations unies.' },
        { label: '2005', why: 'La ratification est antérieure.' },
      ],
      gap: ['La France a ratifié la Convention en ', ' (l’année).', ['1990']],
      ...guide(
        'Souviens-toi : ratifier vient après l’adoption du texte, pas en même temps.',
        'Retiens : adopté en 1989, le texte est ratifié par la France le 7 août 1990.',
      ),
      explain: 'La France l’a ratifiée le 7 août 1990, un an après son adoption.',
    },
    {
      ...DEVOIRS,
      q: 'Quel lien le programme établit-il entre les droits et les devoirs ?',
      a: 'des devoirs découlent des droits',
      wrong: [
        { label: 'les droits suppriment les devoirs', why: 'Les droits s’accompagnent au contraire de devoirs.' },
        { label: 'seuls les adultes ont des devoirs', why: 'Le lien vaut aussi pour les élèves.' },
        { label: 'droits et devoirs n’ont aucun rapport', why: 'Les devoirs découlent des droits.' },
      ],
      gap: ['Des ', ' découlent des droits : respecter ceux des autres.', ['devoirs', 'devoir', 'obligations']],
      ...guide(
        'Pense à ton droit de parler : que doivent faire les autres quand tu parles ?',
        'Retiens : tes droits s’accompagnent de devoirs, par exemple écouter l’avis des autres.',
      ),
      explain: 'Si tu as un droit, les autres l’ont aussi : tu as le devoir de le respecter.',
    },
  ],
  paires3: [
    ['Enfant selon la CIDE', 'Moins de 18 ans'],
    ['Droit à l’éducation', 'Pouvoir apprendre'],
    ['Droit à une identité', 'Avoir un nom et une nationalité'],
  ],
  paires5: [
    ['Enfant selon la CIDE', 'Moins de 18 ans'],
    ['Droit à l’éducation', 'Pouvoir apprendre'],
    ['Droit à une identité', 'Avoir un nom et une nationalité'],
    ['Droit à la protection', 'Être à l’abri de la violence'],
    ['20 novembre', 'Journée des droits de l’enfant'],
  ],
  libres: [
    {
      ...ADOPTION,
      q: 'Quel texte, adopté aux Nations unies en 1989, protège les droits des moins de 18 ans ? Écris son sigle.',
      accepted: [
        'CIDE',
        'la CIDE',
        'Convention internationale des droits de l’enfant',
        'la Convention internationale des droits de l’enfant',
        "Convention internationale des droits de l'enfant",
        "la Convention internationale des droits de l'enfant",
      ],
      traps: [
        { text: 'DDHC', why: 'La DDHC est la Déclaration des droits de l’homme et du citoyen de 1789.' },
        { text: 'ONU', why: 'L’ONU, les Nations unies, est l’organisation où la Convention a été adoptée.' },
      ],
      ...guide(
        'Cherche une convention faite pour les enfants, puis prends l’initiale de ses mots importants.',
        'Prends l’initiale de chaque mot : Convention, Internationale, Droits, Enfant.',
      ),
      explain: 'La Convention internationale des droits de l’enfant, adoptée en 1989, se note CIDE.',
    },
    {
      ...JOURNEE,
      q: 'Quel jour célèbre-t-on la journée internationale des droits de l’enfant ? (jour et mois)',
      accepted: ['20 novembre', 'le 20 novembre', '20/11'],
      traps: [
        { text: '9 décembre', why: 'Le 9 décembre est la journée de la laïcité.' },
        { text: '14 juillet', why: 'Le 14 juillet est la fête nationale française.' },
      ],
      ...guide(
        'Rappelle-toi la date d’adoption de la Convention.',
        'Retiens : on célèbre la journée le jour anniversaire de l’adoption, le 20 novembre.',
      ),
      explain: 'La journée rappelle l’adoption de la Convention le 20 novembre 1989.',
    },
    {
      ...DEFINITION_ENFANT,
      q: 'Selon la CIDE, en dessous de quel âge est-on en général un enfant ? (un nombre)',
      accepted: ['18', '18 ans', 'dix-huit', 'dix-huit ans', 'dix huit', 'dix huit ans'],
      traps: [
        { text: '16', why: 'La CIDE retient 18 ans.' },
        { text: '15', why: 'La CIDE retient 18 ans, pas 15.' },
      ],
      ...guide(
        'Cherche l’âge de la majorité retenu par la Convention.',
        'Retiens : sous 18 ans, on est un enfant pour la CIDE.',
      ),
      explain: 'La CIDE protège les êtres humains de moins de 18 ans.',
    },
  ],
  docs: [
    {
      title: 'Le débat sur la cantine',
      lines: [
        'Une commission du collège prépare un changement des horaires de la cantine.',
        'Camille, 11 ans, veut donner son avis, car elle mange à la cantine.',
        'Un adulte lui dit d’abord : « Ce n’est pas à toi de parler. »',
        'La professeure invite les élèves à s’exprimer et à écouter chacun jusqu’au bout.',
      ],
      qs: [
        {
          ...OPINIONS,
          q: 'Quel droit de Camille la professeure fait-elle respecter ?',
          a: 'le respect de son opinion sur une question qui la concerne',
          wrong: [
            { label: 'le droit de décider seule', why: 'Donner son avis ne signifie pas décider seule.' },
            { label: 'le droit à une nationalité', why: 'Ce droit n’est pas en jeu ici.' },
            { label: 'le droit de jouer', why: 'Le texte parle de donner son avis.' },
          ],
          ...guide(
            'Relis ce que demande Camille : sur quel sujet veut-elle parler ?',
            'Compare : la cantine la concerne, donc son opinion doit être respectée.',
          ),
          explain: 'Les horaires de la cantine concernent Camille : son opinion doit être respectée.',
        },
        {
          ...DEVOIRS,
          q: 'Quel devoir accompagne ce droit dans le débat ?',
          a: 'écouter les autres jusqu’au bout',
          wrong: [
            { label: 'couper la parole', why: 'Cela empêche les autres d’exercer le même droit.' },
            { label: 'garder le silence', why: 'Le droit de s’exprimer reste entier.' },
            { label: 'choisir seul les horaires', why: 'Ce n’est pas un devoir, et la décision est collective.' },
          ],
          ...guide(
            'Imagine que Camille parle : que font les autres élèves ?',
            'Retiens : le même droit existe pour chacun, donc on s’écoute.',
          ),
          explain: 'Chacun a le même droit : on doit donc écouter les autres.',
        },
      ],
    },
    {
      title: 'Une exposition au CDI',
      lines: [
        'Au CDI, une affiche présente la Convention internationale des droits de l’enfant.',
        'Une première image montre un enfant à l’école ; une autre, un enfant qui joue.',
        'Une légende explique : « Un État qui a ratifié ce texte doit le respecter. »',
        'Sami demande si ces droits concernent aussi une élève de 16 ans.',
      ],
      qs: [
        {
          ...DEFINITION_ENFANT,
          q: 'Quelle réponse donner à Sami ?',
          a: 'oui, car elle a moins de 18 ans',
          wrong: [
            { label: 'non, car elle est au lycée', why: 'L’établissement ne change pas l’âge.' },
            { label: 'non, à partir de 12 ans on n’est plus un enfant', why: 'La CIDE protège jusqu’à 18 ans.' },
            { label: 'oui, mais seulement le 20 novembre', why: 'Les droits valent toute l’année.' },
          ],
          ...guide(
            'Compare l’âge de l’élève avec la limite fixée par la Convention.',
            'Retiens : à 16 ans, on a moins de 18 ans, donc on reste un enfant.',
          ),
          explain: 'À 16 ans, on reste un enfant au sens de la CIDE.',
        },
        {
          ...RESPONSABILITE_ETATS,
          q: 'Qui est responsable du respect de ces droits quand le texte est ratifié ?',
          a: 'les États qui l’ont ratifié',
          wrong: [
            { label: 'les enfants eux seuls', why: 'Les États sont directement responsables.' },
            { label: 'les auteurs de l’affiche', why: 'Ils informent, mais ne sont pas responsables du texte.' },
            { label: 'personne', why: 'La légende dit que l’État doit respecter le texte.' },
          ],
          ...guide(
            'Relis la légende de l’affiche : qui doit respecter le texte ?',
            'Retiens : les États qui ont ratifié la CIDE sont responsables de son respect.',
          ),
          explain: 'Les États qui ont ratifié la CIDE sont directement responsables.',
        },
      ],
    },
  ],
};

export const SOCIETE_DEMOCRATIQUE_SKILLS: readonly Skill[] = [citoyennete, laicite, institutions, droitsEnfant].map(
  notion,
);
