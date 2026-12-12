import type { Skill } from '../types.ts';
import { notion, type Notion } from './kit.ts';

/**
 * Troisième, thème 2 « Pourquoi et comment aménager le territoire ? » (lot ge-3e-02) : aménager pour réduire les
 * inégalités, territoires ultra-marins, acteurs de l’aménagement. Chaque fait cite une source du registre avec sa
 * citation exacte : programme du cycle 4, glossaire de Géoconfluences (ENS de Lyon, DGESCO), fiches de vie-publique.fr
 * (relevées sur les copies d’archive) et INSEE. Les textes à lire du niveau 5 sont écrits pour l’exercice (lieux
 * fictifs).
 */

const AMENAGEMENT = 'geoconfluences-amenagement-du-territoire';
const DISPARITES = 'geoconfluences-disparites';
const ENCLAVEMENT = 'geoconfluences-enclavement';
const EQUITE = 'geoconfluences-equite-territoriale';
const QPV = 'geoconfluences-quartiers-prioritaires';
const FRR = 'geoconfluences-france-ruralites-revitalisation';
const LGV = 'geoconfluences-ligne-grande-vitesse';
const PROSPECTIVE = 'geoconfluences-prospective';
const OUTRE_MER = 'geoconfluences-outre-mer';
const DROM = 'geoconfluences-drom';
const COM = 'geoconfluences-com';
const RUP = 'geoconfluences-rup';
const TAAF = 'geoconfluences-taaf';
const ZEE = 'geoconfluences-zee';
const PRIX_DOM = 'insee-prix-dom-2022';
const VP_DROM = 'viepublique-drom';
const VP_COMMUNE = 'viepublique-commune';
const VP_DEPARTEMENT = 'viepublique-competences-departement';
const VP_REGION = 'viepublique-region';
const ACTEURS = 'geoconfluences-acteurs-spatiaux';
const CONFLIT = 'geoconfluences-conflit-acteurs';
const DUP = 'geoconfluences-utilite-publique';
const ANCT = 'geoconfluences-anct';
const FONDS = 'geoconfluences-fonds-structurels';
const DECENTRALISATION = 'geoconfluences-decentralisation';
const DECONCENTRATION = 'geoconfluences-deconcentration';
const INSULARITE = 'geoconfluences-insularite';

// Programme du cycle 4, géographie, classe de 3e, thème 2.
const P_COMPENSER =
  'l’aménagement du territoire considéré comme une tentative des pouvoirs publics de compenser les inégalités entre territoires';
const P_INEGALITES = 'qu’elles soient économiques, sociales, d’accès aux équipements publics';

// Aménagement et inégalités.
const G_AMENAGEMENT =
  'L’aménagement du territoire désigne l’ensemble des politiques mises en œuvre pour encadrer ou infléchir les évolutions d’un territoire';
const G_DATAR =
  'la DATAR, une institution placée sous la responsabilité du Premier ministre, a été le chef d’orchestre de l’aménagement du territoire';
const G_DISPARITES =
  'les disparités sont des différences de niveau de développement dans les domaines économiques, sociaux et culturels';
const G_ENCLAVEMENT = 'L’enclavement désigne la situation d’un territoire souffrant d’un déficit d’accessibilité';
const G_DESENCLAVEMENT =
  'Le désenclavement consiste à construire des infrastructures de transport afin d’insérer de tels territoires dans les réseaux existants';
const G_EQUITE = 'équité territoriale, qui suppose de faire plus pour les territoires qui ont moins';
const G_QPV = 'les zones de concentration urbaine de population à bas revenus';
const G_FRR =
  'France Ruralités Revitalisation (FRR) est un zonage qui vise à renforcer l’attractivité des espaces ruraux considérés comme fragiles sur le plan socio-économique';
const G_TUNNEL = 'un espace peut être traversé par l’axe de transport sans avoir accès à celui-ci';
const G_PROSPECTIVE = 'éventuellement d’élaborer des scénarios futurs pour guider la décision politique';
const G_PROSPECTIVE_METIER =
  'une démarche qui peut être utilisée en géographie, en aménagement, en urbanisme, et dans les sciences sociales';

// Outre-mer.
const G_INSULARITE = 'L’île peut être définie comme une terre entourée d’eau';
const G_CINQ = 'On compte donc cinq DROM depuis 2011 : Guadeloupe, Guyane, Martinique, Mayotte, La Réunion';
const G_LOIS =
  'les lois et règlements nationaux s’y appliquent, avec la possibilité d’aménagements pour tenir compte de leurs spécificités';
const G_AUTONOMIE = 'Leur degré d’autonomie est donc bien plus élevé que pour les DROM';
const G_RUP =
  'Les DROM sont intégrés à l’Union européenne au sein de laquelle ils constituent des régions ultrapériphériques (RUP)';
const G_CONTRAINTES =
  'éloignement, insularité ou enclavement, conditions climatiques et relief difficiles et étroitesse de leur territoire sont des contraintes';
const G_ATOUT_MER = 'l’étendue de leur territoire maritime';
const G_ZEE_FRANCE = '10,2 millions de km² dont 97% outre-mer';
const G_ZEE_DEF =
  'La zone économique exclusive (ZEE) est une bande de mer ou d’océan située entre les eaux territoriales et les eaux internationales';
const G_ZEE_DEUX = 'la France le contrôle d’une ZEE de 10 186 526 km², la deuxième du monde en superficie';
const G_TAAF = 'Les scientifiques y étudient la biodiversité : notamment des tortues géantes et des oiseaux de mer';
const G_1946 = 'Les DROM sont les territoires qui avaient été départementalisés en 1946, à la demande de leurs députés';
const G_2003 =
  'En 2003, la réforme constitutionnelle transforme les départements d’outre-mer (DOM) en DROM, départements et régions d’outre-mer';
const V_MAYOTTE = 'Mayotte est devenue le 101e département français le 31 mars 2011';
const I_PRIX =
  'En 2022, les prix à la consommation sont plus élevés dans les départements d’outre-mer (DOM) qu’en France métropolitaine';
const I_ALIMENTS = 'Les écarts de prix sont principalement dus aux produits alimentaires';

// Acteurs.
const G_ACTEURS =
  'l’ensemble des agents (individus, groupes de personnes, organisations) susceptibles d’avoir, directement ou indirectement, une action sur les territoires';
const V_PLU = 'urbanisme et maîtrise des sols (plan local d’urbanisme';
const V_PETIT = 'La commune est la collectivité qui agit sur le plus petit territoire';
const V_TROIS =
  'La commune constitue aujourd’hui l’une des trois grandes catégories de collectivités territoriales avec les départements et les régions';
const V_COLLEGES = 'la construction, l’entretien et l’équipement des collèges';
const V_REGION_ECO =
  'La loi fait clairement de la région l’échelon du développement de l’économie et lui confie la charge de l’aménagement durable du territoire';
const G_ANCT = 'aider les collectivités à mettre en œuvre leurs projets';
const G_FEDER = 'Le FEDER apparaît comme le principal instrument financier de la politique de cohésion';
const G_PRIVE =
  'la puissance publique identifie un besoin et lance un appel d’offre, et l’opération est réalisée par des acteurs privés';
const G_DECENTRALISATION =
  'La décentralisation est le fait de transférer des compétences étatiques aux collectivités territoriales de rang inférieur';
const G_DEFFERRE = 'la décentralisation administrative entreprise par les lois Defferre de 1982–83';
const G_DECONCENTRATION =
  'La déconcentration consiste à déléguer les pouvoirs et les moyens de décision gouvernementale (administration centrale) à des autorités administratives implantées localement';
const G_PREFETS = 'des autorités administratives implantées localement (préfets, recteurs';
const G_ENQUETE = 'phase d’un mois au cours de laquelle le projet est soumis aux observations du public';
const G_CONFLIT =
  'un groupe favorable, structuré autour d’arguments développementalistes (croissance et emplois), et un groupe opposé, fédéré par des arguments environnementalistes';

const CLASSE = '3e';

// ——— Notion 1 : aménager pour réduire les inégalités ———

const inegalites: Notion = {
  classe: CLASSE,
  guide: true,
  id: 'g3-amenager-inegalites',
  title: 'Aménager pour réduire les inégalités entre territoires',
  hint: 'Demande-toi quel territoire manque de quelque chose, et ce que l’on fait pour l’aider.',
  memo: [
    'L’**aménagement du territoire** regroupe des politiques qui orientent l’évolution d’un territoire, notamment pour réduire les **inégalités**.',
    'Le **désenclavement** relie un lieu isolé ; d’autres aides visent les **quartiers prioritaires** ou les campagnes fragiles.',
    'Au brevet, raisonne à plusieurs échelles : un quartier, une région, la France, l’Europe.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Désenclaver, c’est construire des transports pour mieux relier un territoire isolé aux réseaux.',
      source: ENCLAVEMENT,
      citation: G_DESENCLAVEMENT,
    },
    {
      type: 'savais-tu',
      text: 'Une ligne à grande vitesse peut traverser un territoire sans que celui-ci y ait accès.',
      source: LGV,
      citation: G_TUNNEL,
    },
    {
      type: 'metier',
      text: 'La prospective peut être utilisée en géographie, en aménagement et en urbanisme.',
      source: PROSPECTIVE,
      citation: G_PROSPECTIVE_METIER,
    },
    {
      type: 'histoire',
      text: 'En France, la DATAR a été le chef d’orchestre de l’aménagement du territoire.',
      source: AMENAGEMENT,
      citation: G_DATAR,
    },
  ],
  faits: [
    {
      q: 'Que désigne l’aménagement du territoire ?',
      a: 'des politiques qui encadrent ou changent l’évolution d’un territoire',
      wrong: [
        {
          label: 'la décoration des maisons par leurs habitants',
          why: 'Il s’agit ici d’un territoire entier et de politiques, pas d’un logement.',
        },
        {
          label: 'la mesure de l’altitude des montagnes',
          why: 'Mesurer le relief décrit un lieu, sans le transformer.',
        },
        {
          label: 'une étude qui décrit un territoire sans jamais agir',
          why: 'Aménager, c’est agir : les politiques cherchent à orienter les évolutions.',
        },
      ],
      gap: [
        'L’aménagement du territoire regroupe des ',
        ' qui orientent les évolutions d’un territoire.',
        ['politiques'],
      ],
      choix: ['politiques', 'entreprises', 'infrastructures', 'disparités'],
      quote: G_AMENAGEMENT,
      src: AMENAGEMENT,
      explain: 'L’aménagement agit sur un territoire grâce à des politiques.',
      indice: 'Pense au verbe « agir » : qui agit, et sur quoi ?',
      bulles: [
        'Repère le mot « aménagement » : il parle d’une action sur un territoire.',
        'Cherche la réponse qui parle de politiques et d’évolution.',
      ],
    },
    {
      q: 'Selon le programme, que tentent de compenser les pouvoirs publics en aménageant ?',
      a: 'les inégalités entre territoires',
      wrong: [
        {
          label: 'les différences de météo entre saisons',
          why: 'Aménager ne change pas la météo : il s’agit d’inégalités.',
        },
        {
          label: 'les différences de langue entre pays',
          why: 'Le programme parle d’écarts entre les territoires français.',
        },
        {
          label: 'le nombre d’heures de cours des élèves',
          why: 'Cela concerne l’emploi du temps, pas l’organisation des territoires.',
        },
      ],
      gap: ['Les pouvoirs publics tentent de compenser les ', ' entre territoires.', ['inégalités']],
      choix: ['inégalités', 'saisons', 'couleurs', 'langues'],
      quote: P_COMPENSER,
      explain: 'Le programme présente l’aménagement comme une tentative de compensation.',
      indice: 'Compare deux territoires : l’un a moins que l’autre.',
      bulles: [
        'Pense au titre du chapitre : on aménage pour répondre à un problème.',
        'Trouve le problème qui oppose des territoires mieux ou moins bien dotés.',
      ],
    },
    {
      q: 'Quelles inégalités entre territoires le programme cite-t-il ?',
      a: 'économiques, sociales et d’accès aux équipements publics',
      wrong: [
        {
          label: 'uniquement de climat et d’altitude',
          why: 'Ce sont des différences naturelles ; le programme cite des écarts entre habitants.',
        },
        {
          label: 'uniquement de fuseaux horaires',
          why: 'L’heure n’est pas une inégalité d’aménagement.',
        },
        {
          label: 'uniquement de superficie des communes',
          why: 'La taille seule ne dit rien des revenus ou des services.',
        },
      ],
      gap: [
        'Le programme cite des inégalités économiques, sociales ou d’accès aux ',
        ' publics.',
        ['équipements', 'equipements'],
      ],
      choix: ['équipements', 'emplois', 'marchés', 'financements'],
      quote: P_INEGALITES,
      explain: 'Trois familles d’écarts sont citées : argent, conditions de vie, accès aux équipements.',
      indice: 'Pense à l’argent, à la vie en société et aux lieux utiles à tous.',
      bulles: [
        'Imagine ce qui peut manquer à un habitant : emploi, revenu, école ou hôpital.',
        'Choisis la réponse qui regroupe ces écarts entre habitants.',
      ],
    },
    {
      q: 'Comment appelle-t-on la situation d’un territoire mal relié, donc difficile à rejoindre ?',
      a: 'l’enclavement',
      wrong: [
        { label: 'la métropolisation', why: 'La métropolisation concentre au contraire activités et liaisons.' },
        { label: 'l’urbanisation', why: 'L’urbanisation est la croissance des villes.' },
        { label: 'la mondialisation', why: 'La mondialisation désigne des échanges à l’échelle de la planète.' },
      ],
      gap: ['Un territoire qui manque d’accessibilité souffre d’', '.', ['enclavement']],
      choix: ['enclavement', 'étalement urbain', 'surpopulation', 'urbanisation'],
      quote: G_ENCLAVEMENT,
      src: ENCLAVEMENT,
      explain: 'Le manque d’accès isole le territoire.',
      indice: 'Le mot vient d’une idée de lieu « enfermé ».',
      bulles: [
        'Repère l’idée clé : on rejoint difficilement ce territoire.',
        'Écarte les mots qui parlent de croissance des villes ou d’échanges.',
      ],
    },
    {
      q: 'En quoi consiste le désenclavement d’un territoire ?',
      a: 'construire des transports pour le relier aux réseaux',
      wrong: [
        { label: 'fermer ses routes aux voyageurs', why: 'Fermer des routes isolerait encore plus le territoire.' },
        {
          label: 'interdire d’y construire des logements',
          why: 'Une interdiction de bâtir ne relie pas un territoire aux réseaux.',
        },
        {
          label: 'déplacer tous ses habitants ailleurs',
          why: 'Désenclaver aide un territoire : on ne le vide pas.',
        },
      ],
      gap: ['Le désenclavement passe par des infrastructures de ', ' qui relient un lieu aux réseaux.', ['transport']],
      choix: ['transport', 'santé', 'production', 'tourisme'],
      quote: G_DESENCLAVEMENT,
      src: ENCLAVEMENT,
      explain: 'Routes, voies ferrées ou ports sortent le territoire de son isolement.',
      indice: 'Le préfixe « dés » signale qu’on met fin à un isolement.',
      bulles: [
        'Observe le début du mot : « dés » annonce que l’on met fin à l’isolement.',
        'Cherche l’action qui permet d’aller et de venir plus facilement.',
      ],
    },
    {
      q: 'Que suppose l’équité territoriale ?',
      a: 'faire plus pour les territoires qui ont moins',
      wrong: [
        {
          label: 'donner la priorité aux territoires les plus riches',
          why: 'L’équité vise d’abord ceux qui ont moins.',
        },
        {
          label: 'supprimer toutes les aides aux territoires pauvres',
          why: 'Supprimer les aides augmenterait les écarts.',
        },
        {
          label: 'ignorer les différences entre les territoires',
          why: 'Pour corriger une injustice, il faut d’abord la voir.',
        },
      ],
      gap: ['L’équité territoriale suppose de faire plus pour les territoires qui ont ', '.', ['moins']],
      choix: ['moins', 'plus', 'autant', 'des salaires élevés'],
      quote: G_EQUITE,
      src: EQUITE,
      explain: 'On compense : l’aide va davantage là où les moyens manquent.',
      indice: 'Qui a le plus besoin d’aide pour rattraper les autres ?',
      bulles: [
        'Distingue « traiter pareil » et « aider selon le besoin ».',
        'Choisis la réponse qui donne un coup de pouce aux territoires en difficulté.',
      ],
    },
    {
      q: 'Quels quartiers la politique de la ville repère-t-elle comme prioritaires ?',
      a: 'des quartiers urbains où se concentrent des habitants à bas revenus',
      wrong: [
        {
          label: 'les quartiers d’affaires les plus riches',
          why: 'La priorité vise les difficultés sociales et économiques.',
        },
        { label: 'les sommets de montagne inhabités', why: 'Il s’agit de quartiers en ville.' },
        {
          label: 'les ports de commerce',
          why: 'Un port est un équipement économique, pas un quartier d’habitants aidé.',
        },
      ],
      gap: ['Les quartiers prioritaires concentrent des habitants à bas ', '.', ['revenus']],
      choix: ['revenus', 'loyers', 'impôts', 'prix'],
      quote: G_QPV,
      src: QPV,
      explain: 'Les revenus des habitants servent à repérer ces quartiers.',
      indice: 'La politique de la ville cherche les habitants les moins aisés.',
      bulles: [
        'Rappelle-toi que cette politique agit en ville, dans les quartiers en difficulté.',
        'Choisis la réponse qui parle des ressources financières des habitants.',
      ],
    },
    {
      q: 'Quels espaces le zonage France Ruralités Revitalisation (FRR) veut-il rendre plus attractifs ?',
      a: 'des espaces ruraux fragiles',
      wrong: [
        { label: 'les centres des plus grandes métropoles', why: 'Le zonage concerne les campagnes.' },
        { label: 'les eaux internationales', why: 'Elles ne sont pas des communes rurales.' },
        {
          label: 'les quartiers d’affaires des grandes villes',
          why: 'Ces quartiers sont déjà très attractifs.',
        },
      ],
      gap: ['Le zonage FRR veut renforcer l’attractivité d’espaces ', ' fragiles.', ['ruraux']],
      choix: ['ruraux', 'urbains', 'périurbains', 'littoraux'],
      quote: G_FRR,
      src: FRR,
      explain: 'Ce zonage soutient des campagnes en difficulté économique et sociale.',
      indice: 'Le nom du zonage contient un indice sur le type d’espace.',
      bulles: [
        'Observe le nom du zonage : « ruralités » désigne la campagne.',
        'Choisis la réponse qui parle de campagnes en difficulté.',
      ],
    },
    {
      q: 'Qu’appelle-t-on l’effet tunnel d’une ligne à grande vitesse (LGV) ?',
      a: 'un espace traversé par la ligne sans y avoir accès',
      wrong: [
        {
          label: 'une ligne qui passe toujours sous terre',
          why: 'Le mot est une image : la ligne reste souvent à l’air libre.',
        },
        {
          label: 'une gare ouverte dans chaque village traversé',
          why: 'Les gares de LGV sont au contraire très espacées.',
        },
        {
          label: 'la disparition des grandes villes desservies',
          why: 'Les grandes villes desservies sont au contraire mieux reliées.',
        },
      ],
      gap: ['Avec l’effet tunnel, un espace est ', ' par la ligne sans y avoir accès.', ['traversé']],
      choix: ['traversé', 'desservi', 'relié', 'désenclavé'],
      quote: G_TUNNEL,
      src: LGV,
      explain: 'Sans gare proche, les habitants voient passer le train sans pouvoir le prendre.',
      indice: 'Imagine un train qui passe devant toi sans jamais s’arrêter.',
      bulles: [
        'Imagine une ligne très rapide, avec des gares très éloignées les unes des autres.',
        'Demande-toi ce que gagne un village traversé, mais sans gare.',
      ],
    },
  ],
  paires3: [
    ['enclavement', 'situation d’un territoire difficile à rejoindre'],
    ['désenclavement', 'construction de transports pour relier un territoire'],
    ['prospective', 'scénarios pour imaginer l’avenir et décider'],
  ],
  paires5: [
    ['équité territoriale', 'faire plus pour les territoires qui ont moins'],
    ['disparités', 'écarts de développement entre territoires'],
    ['quartier prioritaire', 'quartier urbain où les revenus sont bas'],
    ['effet tunnel', 'espace traversé sans accès à la ligne'],
    ['FRR', 'zonage pour des espaces ruraux fragiles'],
  ],
  libres: [
    {
      q: 'comment appelle-t-on l’action de relier un territoire isolé par des infrastructures de transport ?',
      accepted: [
        'désenclavement',
        'desenclavement',
        'le désenclavement',
        'le desenclavement',
        'désenclaver',
        'desenclaver',
      ],
      traps: [
        { text: 'enclavement', why: 'L’enclavement est le problème ; le nom cherché est la solution.' },
        {
          text: 'décentralisation',
          why: 'La décentralisation transfère des pouvoirs, elle ne construit pas de liaisons.',
        },
      ],
      quote: G_DESENCLAVEMENT,
      src: ENCLAVEMENT,
      explain: 'Désenclaver, c’est sortir un territoire de son isolement.',
      indice: 'Le nom cherché dit qu’on met fin à l’isolement d’un territoire.',
      bulles: [
        'Pense d’abord au mot qui désigne un territoire mal relié.',
        'Ajoute le préfixe « dés » pour dire qu’on met fin à ce problème.',
      ],
    },
    {
      q: 'quel nom donne-t-on au déficit d’accessibilité dont souffre un territoire ?',
      accepted: ['enclavement', 'l’enclavement', 'un enclavement'],
      traps: [
        { text: 'désenclavement', why: 'Le désenclavement est la solution, pas le problème.' },
        { text: 'étalement urbain', why: 'L’étalement urbain décrit la ville qui s’étend.' },
      ],
      quote: G_ENCLAVEMENT,
      src: ENCLAVEMENT,
      explain: 'Un territoire enclavé se rejoint difficilement.',
      indice: 'Le mot cherché évoque un lieu enfermé au milieu des autres.',
      bulles: [
        'Repère la difficulté : on a du mal à rejoindre ce territoire.',
        'Trouve le nom formé sur l’idée de lieu « enclavé ».',
      ],
    },
    {
      q: 'quel mot désigne les différences de niveau de développement entre territoires ?',
      accepted: [
        'disparités',
        'disparité',
        'disparites',
        'disparite',
        'les disparités',
        'des disparités',
        'inégalités',
        'inégalité',
        'inegalites',
        'les inégalités',
        'des inégalités',
        'inégalités territoriales',
        'disparités territoriales',
        'inégalités spatiales',
        'disparités spatiales',
      ],
      traps: [
        { text: 'frontières', why: 'Une frontière sépare des territoires ; elle ne mesure pas un écart.' },
        { text: 'équité', why: 'L’équité est le but recherché, pas l’écart constaté.' },
      ],
      quote: G_DISPARITES,
      src: DISPARITES,
      explain: 'On compare des territoires : revenus, emplois, soins, formation.',
      indice: 'Pense au mot qu’on emploie pour comparer revenus ou soins entre des lieux.',
      bulles: [
        'Compare deux territoires : l’un a plus de moyens que l’autre.',
        'Nomme cet écart avec un mot qui s’emploie souvent au pluriel.',
      ],
    },
    {
      q: 'quel nom porte la démarche qui imagine des scénarios futurs pour guider les décisions sur un territoire ?',
      accepted: [
        'prospective',
        'la prospective',
        'prospective territoriale',
        'la prospective territoriale',
        'géographie prospective',
        'la géographie prospective',
        'geographie prospective',
      ],
      traps: [
        {
          text: 'planification',
          why: 'La planification fixe des objectifs et des étapes ; ici, on explore des futurs.',
        },
        { text: 'histoire', why: 'L’histoire étudie le passé ; la démarche cherchée regarde vers l’avenir.' },
      ],
      quote: G_PROSPECTIVE,
      src: PROSPECTIVE,
      explain: 'On imagine plusieurs futurs possibles pour mieux choisir aujourd’hui.',
      indice: 'Cette démarche réfléchit à l’avenir d’un territoire.',
      bulles: [
        'Repère les mots « scénarios futurs » : on regarde vers l’avenir.',
        'Cherche la démarche étudiée pour préparer les choix d’un territoire.',
      ],
    },
  ],
  docs: [
    {
      title: 'Le village de Roche-Haute',
      lines: [
        'Roche-Haute est un village de montagne fictif.',
        'Une seule route étroite le relie à la ville, coupée par la neige en hiver.',
        'La région propose d’élargir la route et d’installer un internet très rapide.',
        'Des habitants espèrent attirer des familles et des entreprises.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'De quel problème d’accès Roche-Haute souffre-t-elle ? Écris un nom.',
          accepted: [
            'enclavement',
            'l’enclavement',
            'un enclavement',
            'isolement',
            'l’isolement',
            'un isolement',
            'manque d’accessibilité',
            'déficit d’accessibilité',
            'manque d’accessibilite',
            'deficit d’accessibilite',
          ],
          traps: [
            { text: 'désenclavement', why: 'Le désenclavement est la solution, pas le problème.' },
            { text: 'étalement urbain', why: 'L’étalement urbain décrit une ville qui s’étend.' },
          ],
          quote: G_ENCLAVEMENT,
          src: ENCLAVEMENT,
          explain: 'La seule route, parfois coupée, rend le village difficile à rejoindre.',
          indice: 'Pense à un lieu « enfermé », difficile à rejoindre.',
          bulles: [
            'Relis les lignes 1 et 2 : repère comment on rejoint le village.',
            'Nomme le problème d’un lieu mal relié.',
          ],
        },
        {
          q: 'La ligne 3 propose de mettre fin à un problème d’accès. Écris le nom de cette action.',
          accepted: [
            'désenclavement',
            'le désenclavement',
            'un désenclavement',
            'desenclavement',
            'le desenclavement',
            'un desenclavement',
            'désenclaver',
            'desenclaver',
            'désenclaver le village',
            'desenclaver le village',
          ],
          traps: [
            { text: 'enclavement', why: 'L’enclavement est le problème ; le nom cherché est la solution.' },
            {
              text: 'décentralisation',
              why: 'La décentralisation transfère des pouvoirs, elle ne relie pas un village.',
            },
          ],
          quote: G_DESENCLAVEMENT,
          src: ENCLAVEMENT,
          explain: 'De meilleures liaisons font sortir le village de son isolement.',
          indice: 'Un préfixe signale que l’on met fin à l’isolement.',
          bulles: [
            'Observe la ligne 3 : liste les équipements proposés.',
            'Nomme l’action qui met fin à l’isolement avec le préfixe « dés ».',
          ],
        },
        {
          q: 'Roche-Haute est classée comme espace rural fragile. Écris le sigle du zonage qui peut la soutenir.',
          accepted: [
            'FRR',
            'la FRR',
            'F.R.R.',
            'F.R.R',
            'France Ruralités Revitalisation',
            'France Ruralites Revitalisation',
            'le zonage FRR',
            'zonage FRR',
          ],
          traps: [
            { text: 'QPV', why: 'Ce sigle concerne des quartiers en ville, pas un village.' },
            { text: 'LGV', why: 'Ce sigle désigne une ligne à grande vitesse, pas un zonage.' },
          ],
          quote: G_FRR,
          src: FRR,
          explain: 'Le zonage FRR vise des espaces ruraux fragiles.',
          indice: 'Le sigle a trois lettres et commence par « France ».',
          bulles: [
            'Repère les mots « rural » et « fragile » dans la question.',
            'Écris le sigle du zonage qui aide les campagnes en difficulté.',
          ],
        },
      ],
    },
    {
      title: 'Le quartier des Tilleuls',
      lines: [
        'Les Tilleuls sont un quartier fictif d’une grande ville.',
        'Beaucoup de familles y ont de faibles revenus et peu de commerces restent ouverts.',
        'La ville, l’État et des associations signent un contrat pour rénover les logements.',
        'Une nouvelle ligne de bus doit relier le quartier au centre.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Comment la politique de la ville appelle-t-elle un quartier comme les Tilleuls ? Écris son nom.',
          accepted: [
            'quartier prioritaire',
            'un quartier prioritaire',
            'quartiers prioritaires',
            'les quartiers prioritaires',
            'prioritaire',
            'quartier prioritaire de la politique de la ville',
            'un quartier prioritaire de la politique de la ville',
            'QPV',
            'un QPV',
          ],
          traps: [
            {
              text: 'quartier d’affaires',
              why: 'Un quartier d’affaires regroupe des bureaux ; ici, les revenus sont faibles.',
            },
            { text: 'FRR', why: 'Ce zonage concerne des espaces ruraux, pas une grande ville.' },
          ],
          quote: G_QPV,
          src: QPV,
          explain: 'La politique de la ville cible les quartiers urbains aux bas revenus.',
          indice: 'Le nom dit que ce quartier passe avant les autres pour les aides.',
          bulles: [
            'Relis la ligne 2 : repère la situation des familles.',
            'Souviens-toi du nom donné aux quartiers que cette politique aide d’abord.',
          ],
        },
        {
          q: 'La ligne 2 montre un quartier moins développé. Quel mot désigne ces écarts entre territoires ?',
          accepted: [
            'disparités',
            'disparité',
            'disparites',
            'disparite',
            'les disparités',
            'des disparités',
            'inégalités',
            'inégalité',
            'inegalites',
            'les inégalités',
            'des inégalités',
            'inégalités territoriales',
            'disparités territoriales',
            'inégalités spatiales',
            'disparités spatiales',
          ],
          traps: [
            { text: 'équité', why: 'L’équité est le but recherché, pas l’écart constaté.' },
            { text: 'frontières', why: 'Une frontière sépare des territoires ; elle ne mesure pas un écart.' },
          ],
          quote: G_DISPARITES,
          src: DISPARITES,
          explain: 'Les revenus faibles et les commerces fermés révèlent un écart avec d’autres quartiers.',
          indice: 'Ce mot s’emploie souvent au pluriel.',
          bulles: [
            'Compare les Tilleuls avec un quartier plus aisé.',
            'Nomme les écarts de développement entre ces deux lieux.',
          ],
        },
        {
          q: 'La ville et l’État veulent donner plus à ce quartier qui a moins. Écris le nom de ce principe.',
          accepted: [
            'équité territoriale',
            'l’équité territoriale',
            'une équité territoriale',
            'equite territoriale',
            'l’equite territoriale',
            'une equite territoriale',
            'équité',
            'l’équité',
            'equite',
            'l’equite',
          ],
          traps: [
            { text: 'égalité', why: 'L’égalité donne la même chose à tous ; ici, on donne plus à certains.' },
            { text: 'enclavement', why: 'L’enclavement est un manque d’accès, pas un principe d’aide.' },
          ],
          quote: G_EQUITE,
          src: EQUITE,
          explain: 'Aider davantage ceux qui ont moins relève de l’équité territoriale.',
          indice: 'Ce principe ressemble à la justice, mais il n’est pas l’égalité.',
          bulles: [
            'Distingue « donner pareil » et « donner selon le besoin ».',
            'Écris le nom du principe qui aide davantage les territoires en difficulté.',
          ],
        },
      ],
    },
    {
      title: 'Un projet de train rapide',
      lines: [
        'Un projet fictif relierait les métropoles d’Aubenne et de Selvac par une LGV.',
        'La ligne traverserait la campagne de Merle, sans gare.',
        'À Merle, des élus s’inquiètent : leurs trains locaux sont peu nombreux.',
        'La région étudie plusieurs scénarios pour les vingt prochaines années.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Quel effet la campagne de Merle risque-t-elle de subir ? Écris son nom.',
          accepted: ['effet tunnel', 'l’effet tunnel', 'un effet tunnel', 'effet-tunnel', 'l’effet-tunnel', 'tunnel'],
          traps: [
            { text: 'métropolisation', why: 'La métropolisation est une concentration dans les grandes villes.' },
            { text: 'désenclavement', why: 'Sans gare, la ligne ne relie pas Merle.' },
          ],
          quote: G_TUNNEL,
          src: LGV,
          explain: 'La campagne subit le passage de la ligne sans pouvoir l’utiliser.',
          indice: 'Son nom évoque un passage où l’on ne s’arrête pas.',
          bulles: [
            'Relis la ligne 2 : repère ce qui manque à Merle.',
            'Pense à un train qui traverse un lieu sans s’y arrêter.',
          ],
        },
        {
          q: 'Quelle démarche la région suit-elle à la ligne 4 ? Écris son nom.',
          accepted: [
            'prospective',
            'la prospective',
            'prospective territoriale',
            'la prospective territoriale',
            'une démarche prospective',
            'démarche prospective',
            'géographie prospective',
            'la géographie prospective',
            'geographie prospective',
          ],
          traps: [
            { text: 'planification', why: 'La planification fixe des étapes ; ici, on explore des futurs.' },
            { text: 'métropolisation', why: 'C’est une concentration, pas une façon de préparer des choix.' },
          ],
          quote: G_PROSPECTIVE,
          src: PROSPECTIVE,
          explain: 'Étudier des scénarios futurs pour décider, c’est faire de la prospective.',
          indice: 'Cette démarche regarde vers l’avenir.',
          bulles: [
            'Observe les mots « scénarios » et « vingt prochaines années ».',
            'Nomme la démarche qui prépare une décision en imaginant l’avenir.',
          ],
        },
        {
          q: 'Les élus de Merle veulent être mieux reliés aux réseaux. Écris le nom de l’action qu’ils attendent.',
          accepted: [
            'désenclavement',
            'le désenclavement',
            'un désenclavement',
            'desenclavement',
            'le desenclavement',
            'un desenclavement',
            'désenclaver',
            'desenclaver',
            'désenclaver le village',
            'desenclaver le village',
          ],
          traps: [
            { text: 'enclavement', why: 'L’enclavement est le problème ; les élus attendent la solution.' },
            { text: 'effet tunnel', why: 'L’effet tunnel est le risque, pas l’action attendue.' },
          ],
          quote: G_DESENCLAVEMENT,
          src: ENCLAVEMENT,
          explain: 'Construire des transports pour relier un lieu, c’est le désenclaver.',
          indice: 'Un préfixe signale que l’on met fin à l’isolement.',
          bulles: [
            'Relis la ligne 3 : repère ce qui manque aux habitants.',
            'Nomme l’action qui relie un lieu isolé, avec le préfixe « dés ».',
          ],
        },
      ],
    },
  ],
};

// ——— Notion 2 : les territoires ultra-marins ———

const ultramarins: Notion = {
  classe: CLASSE,
  guide: true,
  id: 'g3-territoires-ultramarins',
  title: 'Les territoires ultra-marins français : une problématique spécifique',
  hint: 'Pense à la distance avec l’Hexagone, aux îles, à la mer et au statut de chaque territoire.',
  memo: [
    'Les territoires **ultramarins** ont surtout deux statuts : les **DROM** et les **COM**, plus autonomes.',
    'Les DROM sont des **régions ultrapériphériques** de l’Union européenne : **éloignement** et **insularité** peuvent les pénaliser.',
    'Leur vaste **zone économique exclusive** est un atout.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Dans la zone économique exclusive d’un pays, lui seul exploite les ressources de la mer.',
      source: ZEE,
      citation:
        'sur laquelle un État riverain (parfois plusieurs États dans le cas d’accords de gestion partagée) dispose de l’exclusivité d’exploitation des ressources',
    },
    {
      type: 'savais-tu',
      text: 'La zone économique exclusive de la France est la deuxième du monde en superficie.',
      source: TAAF,
      citation: G_ZEE_DEUX,
    },
    {
      type: 'metier',
      text: 'Dans les terres australes françaises, des scientifiques étudient tortues géantes et oiseaux de mer.',
      source: TAAF,
      citation: G_TAAF,
    },
    {
      type: 'histoire',
      text: 'En 1946, à la demande de leurs députés, des territoires d’outre-mer sont devenus des départements.',
      source: OUTRE_MER,
      citation: G_1946,
    },
  ],
  faits: [
    {
      q: 'Quels sont les cinq départements et régions d’outre-mer (DROM) ?',
      a: 'Guadeloupe, Guyane, Martinique, Mayotte, La Réunion',
      wrong: [
        {
          label: 'Corse, Guyane, Martinique, Mayotte, La Réunion',
          why: 'La Corse est une île de Méditerranée, hors de l’outre-mer.',
        },
        {
          label: 'Guadeloupe, Polynésie, Martinique, Mayotte, La Réunion',
          why: 'La Polynésie française est une collectivité d’outre-mer, pas un DROM.',
        },
        {
          label: 'Guadeloupe, Guyane, Martinique, Nouvelle-Calédonie, La Réunion',
          why: 'La Nouvelle-Calédonie a un statut particulier : ce n’est pas un DROM.',
        },
      ],
      gap: ['La Guadeloupe, la Guyane, la Martinique, La Réunion et ', ' sont les cinq DROM.', ['Mayotte']],
      choix: ['Mayotte', 'la Corse', 'la Polynésie', 'la Nouvelle-Calédonie'],
      quote: G_CINQ,
      src: DROM,
      explain: 'Ils sont cinq depuis 2011.',
      indice: 'Écarte les territoires de Méditerranée et ceux qui ont un autre statut.',
      bulles: [
        'Rappelle-toi les cinq DROM, puis vérifie le statut de chaque territoire.',
        'Écarte la Corse, la Polynésie et la Nouvelle-Calédonie : ce ne sont pas des DROM.',
      ],
    },
    {
      q: 'Comment les lois françaises s’appliquent-elles dans un DROM ?',
      a: 'comme dans l’Hexagone, avec des adaptations possibles',
      wrong: [
        {
          label: 'elles ne s’y appliquent jamais',
          why: 'Les lois nationales s’appliquent dans les DROM.',
        },
        {
          label: 'chaque DROM les vote entièrement à la place de la France',
          why: 'Une large autonomie caractérise les COM, pas les DROM.',
        },
        {
          label: 'elles sont décidées par un État voisin',
          why: 'Les DROM sont français : aucun État voisin ne fait leurs lois.',
        },
      ],
      gap: ['Dans un DROM, les lois ', ' s’appliquent, avec des adaptations possibles.', ['nationales']],
      choix: ['nationales', 'locales', 'régionales', 'étrangères'],
      quote: G_LOIS,
      src: DROM,
      explain: 'La règle est la même, mais elle peut tenir compte des particularités locales.',
      indice: 'Un DROM est un département et une région comme les autres, avec des particularités.',
      bulles: [
        'Rappelle-toi qu’un DROM est un département et une région français.',
        'Cherche la réponse qui garde les lois nationales, avec un peu de souplesse.',
      ],
    },
    {
      q: 'Quel statut d’outre-mer laisse en général le plus d’autonomie ?',
      a: 'la collectivité d’outre-mer (COM)',
      wrong: [
        {
          label: 'le département et région d’outre-mer (DROM)',
          why: 'Les DROM sont plus proches des lois nationales.',
        },
        { label: 'la commune de l’Hexagone', why: 'Une commune n’est pas un statut d’outre-mer.' },
        {
          label: 'la région ultrapériphérique',
          why: 'C’est un statut dans l’Union européenne, pas un degré d’autonomie.',
        },
      ],
      gap: ['Le statut d’outre-mer qui laisse en général le plus d’autonomie est celui de ', '.', ['COM']],
      choix: ['COM', 'DROM', 'RUP', 'ZEE'],
      quote: G_AUTONOMIE,
      src: COM,
      explain: 'L’autonomie d’une COM est bien plus élevée que celle d’un DROM.',
      indice: 'Compare les deux grands statuts : l’un suit de près les lois nationales.',
      bulles: [
        'Compare les deux grands statuts français : DROM et COM.',
        'Choisis celui qui peut faire plus de règles propres.',
      ],
    },
    {
      q: 'Dans l’Union européenne, quel statut les DROM ont-ils ?',
      a: 'région ultrapériphérique (RUP)',
      wrong: [
        { label: 'pays candidat à l’adhésion', why: 'Les DROM font déjà partie de l’Union par la France.' },
        { label: 'État membre indépendant', why: 'Les DROM sont français : ce ne sont pas des États.' },
        {
          label: 'pays et territoire d’outre-mer (PTOM)',
          why: 'Les PTOM regroupent d’autres territoires, comme la Polynésie française.',
        },
      ],
      gap: ['Les DROM sont des régions ', ' de l’Union européenne.', ['ultrapériphériques']],
      choix: ['ultrapériphériques', 'transfrontalières', 'métropolitaines', 'périurbaines'],
      quote: G_RUP,
      src: DROM,
      explain: 'Éloignés de l’Europe, ils en font pourtant partie.',
      indice: 'Le statut insiste sur la grande distance avec le centre de l’Europe.',
      bulles: [
        'Rappelle-toi que les DROM appartiennent à l’Union européenne.',
        'Choisis le statut qui dit qu’ils sont très loin de son cœur.',
      ],
    },
    {
      q: 'Quelles contraintes pèsent sur le développement de ces régions éloignées ?',
      a: 'l’éloignement, l’insularité ou l’enclavement',
      wrong: [
        { label: 'le trop grand nombre de lignes de métro', why: 'Les transports manquants sont plutôt un problème.' },
        {
          label: 'la proximité immédiate de Paris',
          why: 'Ces territoires sont au contraire très loin de Paris.',
        },
        { label: 'l’absence totale de côtes', why: 'La plupart sont des îles ou possèdent un littoral.' },
      ],
      gap: [
        'Le développement de ces régions peut être freiné par l’',
        ', c’est-à-dire la grande distance.',
        ['éloignement', 'eloignement'],
      ],
      choix: ['éloignement', 'insularité', 'enclavement', 'étalement'],
      quote: G_CONTRAINTES,
      src: RUP,
      explain: 'Distance, caractère d’île ou isolement compliquent les échanges.',
      indice: 'Regarde la place de ces territoires sur un planisphère.',
      bulles: [
        'Repère ces territoires : beaucoup sont des îles loin de l’Europe.',
        'Choisis les difficultés liées à la distance et à l’isolement.',
      ],
    },
    {
      q: 'Quel atout ces territoires apportent-ils à la France et à l’Europe ?',
      a: 'un vaste territoire maritime',
      wrong: [
        { label: 'les plus hautes montagnes d’Europe', why: 'L’atout lié à ces territoires éloignés n’est pas là.' },
        { label: 'les plus grandes plaines à blé', why: 'Les îles ne sont pas connues pour de vastes plaines.' },
        {
          label: 'la proximité immédiate de Paris',
          why: 'Les territoires ultramarins sont très éloignés de Paris.',
        },
      ],
      gap: ['Les territoires ultramarins offrent un vaste territoire ', '.', ['maritime']],
      choix: ['maritime', 'agricole', 'industriel', 'urbain'],
      quote: G_ATOUT_MER,
      src: RUP,
      explain: 'Autour des îles, la France contrôle de grandes étendues de mer.',
      indice: 'Pense à ce qui entoure une île.',
      bulles: ['Pense à ce qui entoure les îles de l’outre-mer.', 'Choisis l’atout qui concerne cette étendue.'],
    },
    {
      q: 'Quelle part de la zone économique exclusive française se trouve outre-mer ?',
      a: 'environ 97 %',
      wrong: [
        { label: 'environ 3 %', why: '3 % correspond au reste : la plus grande part est outre-mer.' },
        { label: 'environ 25 %', why: 'La part outre-mer est bien plus grande qu’un quart.' },
        { label: 'environ 50 %', why: 'La part dépasse largement la moitié.' },
      ],
      gap: ['Environ ', ' % de la zone économique exclusive française se trouve outre-mer.', ['97']],
      quote: G_ZEE_FRANCE,
      src: ZEE,
      explain: 'Presque toute la zone maritime française est liée à l’outre-mer.',
      indice: 'Presque la totalité : choisis un nombre proche de cent.',
      bulles: [
        'Pense à la grande dispersion des îles françaises dans les océans.',
        'Choisis une part qui représente presque la totalité.',
      ],
    },
    {
      q: 'En 2022, comment sont les prix à la consommation dans les DOM par rapport à la métropole ?',
      a: 'plus élevés',
      wrong: [
        { label: 'plus bas', why: 'C’est l’inverse : on paie davantage dans les DOM.' },
        { label: 'exactement identiques', why: 'L’INSEE mesure des écarts entre les territoires.' },
        { label: 'fixés à zéro', why: 'Les biens y ont un prix, souvent supérieur.' },
      ],
      gap: [
        'En 2022, les prix à la consommation sont plus ',
        ' dans les DOM qu’en France métropolitaine.',
        ['élevés', 'eleves', 'chers', 'hauts'],
      ],
      quote: I_PRIX,
      src: PRIX_DOM,
      explain: 'La vie chère est une difficulté importante de ces territoires.',
      indice: 'Pense au surcoût des produits venus de loin.',
      bulles: [
        'Pense aux marchandises qui doivent traverser les océans.',
        'Compare le prix payé là-bas avec celui de la métropole.',
      ],
    },
    {
      q: 'Selon l’INSEE (2022), quels produits expliquent surtout l’écart de prix entre les DOM et la métropole ?',
      a: 'les produits alimentaires',
      wrong: [
        { label: 'les billets de cinéma', why: 'Ils ne sont pas la cause principale selon l’INSEE.' },
        {
          label: 'les services de communication seuls',
          why: 'Ils sont plus chers, mais l’alimentation pèse davantage.',
        },
        { label: 'les livres scolaires', why: 'L’INSEE met en avant une autre famille de produits.' },
      ],
      gap: ['L’écart de prix avec la métropole vient surtout des produits ', '.', ['alimentaires']],
      choix: ['alimentaires', 'pétroliers', 'industriels', 'électroniques'],
      quote: I_ALIMENTS,
      src: PRIX_DOM,
      explain: 'Les courses de nourriture pèsent lourd dans le budget des familles.',
      indice: 'Pense aux courses faites chaque semaine.',
      bulles: [
        'Imagine les achats les plus fréquents d’une famille.',
        'Choisis la famille de produits que l’on mange.',
      ],
    },
  ],
  paires3: [
    ['DROM', 'département et région avec les lois nationales'],
    ['COM', 'collectivité d’outre-mer plus autonome'],
    ['ZEE', 'zone de mer aux ressources réservées à un État'],
  ],
  paires5: [
    ['DROM', 'département et région avec les lois nationales'],
    ['COM', 'collectivité d’outre-mer plus autonome'],
    ['région ultrapériphérique', 'statut des DROM dans l’Union européenne'],
    ['TAAF', 'territoires français inhabités'],
    ['ZEE', 'zone de mer aux ressources réservées à un État'],
  ],
  ordre: [
    'des territoires d’outre-mer deviennent des départements',
    'les DOM deviennent des DROM',
    'Mayotte devient un département',
    'Mayotte devient région ultrapériphérique',
  ],
  consigne: {
    prompt: 'Range ces étapes de l’outre-mer français de la plus ancienne à la plus récente.',
    hint: 'Commence par la période qui suit la Seconde Guerre mondiale.',
    why: 'Les dates sont 1946, 2003, 2011 et 2014.',
    fin: 'Retiens la plus ancienne étape :',
    quote: G_2003,
    src: DROM,
    bulles: [
      'Place d’abord les dates : 1946, puis 2003, puis 2011, puis 2014.',
      'Associe 1946 aux premiers départements, puis suis Mayotte à la fin.',
    ],
  },
  sources: [VP_DROM, OUTRE_MER, RUP],
  libres: [
    {
      q: 'quel sigle désigne la bande de mer où un État est seul à exploiter les ressources ?',
      accepted: [
        'ZEE',
        'la ZEE',
        'z.e.e.',
        'z.e.e',
        'zone économique exclusive',
        'la zone économique exclusive',
        'zone economique exclusive',
        'une zone économique exclusive',
      ],
      traps: [
        { text: 'DROM', why: 'Un DROM est un statut de territoire, pas une zone de mer.' },
        { text: 'RUP', why: 'Une RUP est un statut dans l’Union européenne.' },
      ],
      quote: G_ZEE_DEF,
      src: ZEE,
      explain: 'La ZEE s’étend au large des côtes d’un État.',
      indice: 'Le sigle a trois lettres, avec « Z » pour « zone ».',
      bulles: [
        'Repère les mots « mer » et « ressources » dans la question.',
        'Écris le sigle de la zone d’exploitation réservée à un État.',
      ],
    },
    {
      q: 'quel territoire est devenu le 101e département français en 2011 ?',
      accepted: ['Mayotte', 'à Mayotte', 'l’île de Mayotte', 'le département de Mayotte'],
      traps: [
        { text: 'La Réunion', why: 'La Réunion est devenue département bien avant 2011.' },
        { text: 'Guyane', why: 'La Guyane est un département depuis bien avant 2011.' },
        { text: 'Martinique', why: 'La Martinique est un département depuis bien avant 2011.' },
      ],
      quote: V_MAYOTTE,
      src: VP_DROM,
      explain: 'C’est le 101e département français.',
      indice: 'Avant 2011, ce territoire était une collectivité d’outre-mer.',
      bulles: ['Rappelle-toi la liste des cinq DROM.', 'Cherche celui qui a changé de statut en 2011.'],
    },
    {
      q: 'quel nom donne-t-on, dans l’Union européenne, au statut des DROM, territoires éloignés de l’Europe ?',
      accepted: [
        'région ultrapériphérique',
        'régions ultrapériphériques',
        'region ultraperipherique',
        'regions ultraperipheriques',
        'région ultra-périphérique',
        'régions ultra-périphériques',
        'la région ultrapériphérique',
        'une région ultrapériphérique',
        'les régions ultrapériphériques',
        'RUP',
        'ultrapériphérique',
      ],
      traps: [
        { text: 'PTOM', why: 'Les PTOM sont une autre catégorie de territoires d’outre-mer.' },
        { text: 'COM', why: 'COM est un statut français, pas le statut européen des DROM.' },
      ],
      quote: G_RUP,
      src: DROM,
      explain: 'Ce statut tient compte de leur éloignement.',
      indice: 'Le mot combine « région » et une idée de très grande périphérie.',
      bulles: [
        'Pense au statut accordé par l’Union européenne aux territoires lointains.',
        'Associe le mot « région » à l’idée de grande distance avec le centre.',
      ],
    },
    {
      q: 'quel nom donne-t-on à la situation d’un territoire entouré d’eau, parce qu’il est une île ?',
      accepted: ['insularité', 'l’insularité', 'insularite', 'une insularité'],
      traps: [
        { text: 'littoral', why: 'Le littoral est le contact entre terre et mer, pas le fait d’être une île.' },
        { text: 'enclavement', why: 'L’enclavement désigne un manque d’accès, même sans île.' },
      ],
      quote: G_INSULARITE,
      src: INSULARITE,
      explain: 'Le caractère d’île génère des contraintes de distance et d’isolement.',
      indice: 'C’est l’une des contraintes de nombreux territoires ultramarins.',
      bulles: [
        'Repère le mot « île » : cherche le nom qui désigne cette situation.',
        'Pense à l’adjectif « insulaire » pour former ce nom.',
      ],
    },
  ],
  docs: [
    {
      title: 'La vie à Kaléa',
      lines: [
        'Kaléa est une île fictive française, située loin de l’Hexagone.',
        'La plupart des produits arrivent par bateau, depuis l’étranger ou l’Hexagone.',
        'Les familles paient les courses plus cher qu’en métropole.',
        'Un projet agrandit le port pour recevoir de plus gros navires.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Quel nom désigne la contrainte liée au fait que Kaléa est une île ?',
          accepted: ['insularité', 'l’insularité', 'insularite', 'l’insularite', 'une insularité'],
          traps: [
            { text: 'littoral', why: 'Le littoral est le contact entre terre et mer, pas le fait d’être une île.' },
            { text: 'enclavement', why: 'L’enclavement désigne un manque d’accès, même sans île.' },
          ],
          quote: G_INSULARITE,
          src: INSULARITE,
          explain: 'Kaléa est entourée d’eau : c’est le caractère d’île.',
          indice: 'Ce nom ressemble à l’adjectif « insulaire ».',
          bulles: ['Repère dans la ligne 1 ce qu’est Kaléa.', 'Transforme l’idée d’île en un nom.'],
        },
        {
          q: 'Quel nom désigne la contrainte montrée par les mots « loin de l’Hexagone » ?',
          accepted: [
            'éloignement',
            'l’éloignement',
            'eloignement',
            'l’eloignement',
            'un éloignement',
            'distance',
            'la distance',
          ],
          traps: [
            { text: 'insularité', why: 'L’insularité vient du fait d’être une île, pas de la distance.' },
            { text: 'étalement', why: 'L’étalement décrit une ville qui s’étend.' },
          ],
          quote: G_CONTRAINTES,
          src: RUP,
          explain: 'La grande distance complique les échanges avec l’Hexagone.',
          indice: 'Ce nom est de la famille du mot « loin ».',
          bulles: ['Relis la ligne 1 : repère la position de Kaléa.', 'Nomme le fait de se trouver à grande distance.'],
        },
        {
          q: 'Le port de la ligne 4 réduit l’isolement. Écris le nom de cette action de transport.',
          accepted: [
            'désenclavement',
            'le désenclavement',
            'un désenclavement',
            'desenclavement',
            'désenclaver',
            'desenclaver',
          ],
          traps: [
            { text: 'enclavement', why: 'L’enclavement est le problème ; le port est une solution.' },
            {
              text: 'décentralisation',
              why: 'La décentralisation transfère des pouvoirs, elle ne construit pas de port.',
            },
          ],
          quote: G_DESENCLAVEMENT,
          src: ENCLAVEMENT,
          explain: 'Un port plus grand relie mieux l’île au reste du monde.',
          indice: 'Un préfixe signale que l’on met fin à l’isolement.',
          bulles: [
            'Observe la ligne 4 : repère l’équipement agrandi.',
            'Nomme l’action qui relie un lieu isolé, avec le préfixe « dés ».',
          ],
        },
      ],
    },
    {
      title: 'La mer autour d’un archipel',
      lines: [
        'Un archipel fictif français compte des îles très dispersées dans l’océan.',
        'La France dispose autour d’elles de droits sur les ressources de la mer.',
        'Des pêcheurs et des scientifiques y travaillent.',
        'Des habitants veulent protéger les récifs tout en développant le tourisme.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'De quelle zone la ligne 2 parle-t-elle ? Écris son nom ou son sigle.',
          accepted: [
            'ZEE',
            'la ZEE',
            'z.e.e.',
            'z.e.e',
            'zone économique exclusive',
            'la zone économique exclusive',
            'zone economique exclusive',
            'la zone economique exclusive',
            'une zone économique exclusive',
          ],
          traps: [
            {
              text: 'eaux territoriales',
              why: 'Les eaux territoriales sont plus proches de la côte : la zone cherchée est au-delà.',
            },
            { text: 'eaux internationales', why: 'Dans les eaux internationales, un seul État n’a pas ces droits.' },
          ],
          quote: G_ZEE_DEF,
          src: ZEE,
          explain: 'Les droits sur les ressources de la mer définissent la ZEE.',
          indice: 'Son sigle a trois lettres et commence par « Z ».',
          bulles: [
            'Relis la ligne 2 : repère les mots « droits » et « ressources ».',
            'Nomme la zone de mer où ces droits s’exercent.',
          ],
        },
        {
          q: 'Grâce à ces îles dispersées, la France gagne un vaste territoire. Écris l’adjectif qui le qualifie.',
          accepted: [
            'maritime',
            'marin',
            'territoire maritime',
            'un territoire maritime',
            'un vaste territoire maritime',
          ],
          traps: [
            { text: 'agricole', why: 'Le texte parle de la mer autour des îles, pas de cultures.' },
            { text: 'urbain', why: 'Un territoire urbain est celui des villes.' },
          ],
          quote: G_ATOUT_MER,
          src: RUP,
          explain: 'Des îles très dispersées étendent la zone de mer contrôlée.',
          indice: 'Pense à ce qui entoure les îles.',
          bulles: [
            'Observe les lignes 1 et 2 : repère ce qui entoure les îles.',
            'Écris l’adjectif formé sur le mot « mer ».',
          ],
        },
        {
          q: 'Quel pourcentage de la zone économique exclusive française se trouve outre-mer ? Écris le nombre.',
          accepted: ['97', '97 %', '97%', 'environ 97', 'environ 97 %', 'environ 97%'],
          traps: [
            { text: '3', why: '3 % correspond au reste : la plus grande part est outre-mer.' },
            { text: '50', why: 'La part dépasse largement la moitié.' },
          ],
          quote: G_ZEE_FRANCE,
          src: ZEE,
          explain: 'Les îles dispersées apportent presque toute la zone maritime française.',
          indice: 'La part est presque la totalité.',
          bulles: [
            'Pense à la dispersion des îles françaises dans les océans.',
            'Pense à une part presque totale, puis rappelle-toi le chiffre exact.',
          ],
        },
      ],
    },
    {
      title: 'Deux statuts voisins',
      lines: [
        'Une élève compare deux territoires ultramarins fictifs.',
        'Le premier, Lunaire, est un département et une région français.',
        'Le second, Mirova, est une collectivité d’outre-mer très autonome.',
        'Lunaire appartient à l’Union européenne comme région éloignée.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Écris le sigle du statut de Lunaire, à la fois département et région.',
          accepted: [
            'DROM',
            'un DROM',
            'le DROM',
            'D.R.O.M.',
            'D.R.O.M',
            'département et région d’outre-mer',
            'departement et region d’outre-mer',
            'un département et région d’outre-mer',
          ],
          traps: [
            { text: 'COM', why: 'La COM est le statut de Mirova.' },
            { text: 'DOM', why: 'DOM désigne le département seul : ajoute la région dans le sigle.' },
          ],
          quote: G_2003,
          src: DROM,
          explain: 'Département et région d’outre-mer : c’est un DROM.',
          indice: 'Le sigle a quatre lettres.',
          bulles: [
            'Relis la ligne 2 : repère les mots « département » et « région ».',
            'Associe leurs initiales à celles de l’outre-mer.',
          ],
        },
        {
          q: 'Écris le sigle du statut de Mirova, le territoire le plus autonome des deux.',
          accepted: [
            'COM',
            'une COM',
            'la COM',
            'C.O.M.',
            'C.O.M',
            'collectivité d’outre-mer',
            'collectivite d’outre-mer',
            'une collectivité d’outre-mer',
            'la collectivité d’outre-mer',
          ],
          traps: [
            { text: 'DROM', why: 'Le DROM est le statut de Lunaire, moins autonome.' },
            { text: 'RUP', why: 'RUP est un statut dans l’Union européenne.' },
          ],
          quote: G_AUTONOMIE,
          src: COM,
          explain: 'La COM est plus autonome que le DROM.',
          indice: 'Le sigle a trois lettres.',
          bulles: ['Relis la ligne 3 : repère le statut écrit en toutes lettres.', 'Écris les initiales de ce statut.'],
        },
        {
          q: 'Quel nom l’Union européenne donne-t-elle au statut de Lunaire, décrit à la ligne 4 ?',
          accepted: [
            'région ultrapériphérique',
            'une région ultrapériphérique',
            'la région ultrapériphérique',
            'régions ultrapériphériques',
            'region ultraperipherique',
            'une region ultraperipherique',
            'région ultra-périphérique',
            'une région ultra-périphérique',
            'ultrapériphérique',
            'RUP',
            'une RUP',
          ],
          traps: [
            { text: 'PTOM', why: 'Les PTOM sont une autre catégorie de territoires d’outre-mer.' },
            { text: 'DROM', why: 'DROM est le statut français, pas le nom européen.' },
          ],
          quote: G_RUP,
          src: DROM,
          explain: 'Les DROM sont des régions ultrapériphériques de l’Union.',
          indice: 'Le nom combine « région » et une idée de grande périphérie.',
          bulles: [
            'Relis la ligne 4 : repère « région éloignée ».',
            'Retrouve le nom européen de ces régions lointaines.',
          ],
        },
      ],
    },
  ],
};

// ——— Notion 3 : les acteurs de l’aménagement ———

const acteurs: Notion = {
  classe: CLASSE,
  guide: true,
  id: 'g3-acteurs-amenagement',
  title: 'Les acteurs de l’aménagement du territoire',
  hint: 'Demande-toi qui agit, à quelle échelle, et avec quels moyens.',
  memo: [
    'Les **acteurs** de l’aménagement agissent à plusieurs échelles : **commune**, département, région, État et Union européenne.',
    'La **décentralisation** donne des compétences aux **collectivités territoriales** ; entreprises, associations et habitants agissent aussi.',
    'Leurs intérêts s’opposent parfois : c’est un **conflit d’usages** ou d’acteurs.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'Pendant une enquête d’utilité publique, le public peut faire des observations sur un projet.',
      source: DUP,
      citation: G_ENQUETE,
    },
    {
      type: 'metier',
      text: 'Les préfets et les recteurs sont des autorités administratives implantées localement.',
      source: DECONCENTRATION,
      citation: G_PREFETS,
    },
    {
      type: 'savais-tu',
      text: 'La commune est la collectivité qui agit sur le plus petit territoire.',
      source: VP_COMMUNE,
      citation: V_PETIT,
    },
    {
      type: 'histoire',
      text: 'Les lois Defferre de 1982-1983 ont lancé la décentralisation administrative en France.',
      source: DECENTRALISATION,
      citation: G_DEFFERRE,
    },
  ],
  faits: [
    {
      q: 'En géographie, qu’est-ce qu’un acteur ?',
      a: 'une personne, un groupe ou une organisation qui agit sur un territoire',
      wrong: [
        {
          label: 'seulement l’État et ses services',
          why: 'Des individus, des entreprises ou des associations agissent aussi.',
        },
        {
          label: 'un espace transformé par un aménagement',
          why: 'L’espace est transformé : il ne décide pas d’une action.',
        },
        {
          label: 'seulement les élus d’une commune',
          why: 'Les élus sont des acteurs, mais ils ne sont pas les seuls.',
        },
      ],
      gap: ['Un acteur peut être une personne, un groupe ou une ', ' qui agit sur un territoire.', ['organisation']],
      choix: ['organisation', 'infrastructure', 'ressource', 'frontière'],
      quote: G_ACTEURS,
      src: ACTEURS,
      explain: 'Individus, groupes et organisations peuvent tous être des acteurs.',
      indice: 'Pense à tous ceux qui peuvent changer un lieu.',
      bulles: [
        'Pense à ceux qui décident, construisent ou protestent dans un lieu.',
        'Choisis la réponse qui parle d’une action sur un territoire.',
      ],
    },
    {
      q: 'Quel document d’urbanisme relève de la commune (ou d’un groupement de communes) ?',
      a: 'le plan local d’urbanisme (PLU)',
      wrong: [
        { label: 'le traité de l’Union européenne', why: 'Ce texte est signé entre États.' },
        { label: 'la Constitution', why: 'Elle organise tout l’État, pas l’usage des sols d’une commune.' },
        { label: 'le programme scolaire', why: 'Il fixe ce qu’on apprend, pas l’usage des sols.' },
      ],
      gap: ['La commune organise l’usage des sols avec un ', ' local d’urbanisme.', ['plan']],
      choix: ['plan', 'schéma', 'contrat', 'programme'],
      quote: V_PLU,
      src: VP_COMMUNE,
      explain: 'Le PLU dit comment les sols d’une commune peuvent être utilisés.',
      indice: 'Ce document organise les constructions d’un lieu proche de chez toi.',
      bulles: [
        'Pense au document qui dit où l’on peut construire.',
        'Choisis celui qui est « local » et parle d’urbanisme.',
      ],
    },
    {
      q: 'Quelle compétence scolaire appartient au département ?',
      a: 'les collèges',
      wrong: [
        { label: 'les universités', why: 'La compétence citée pour le département concerne les collèges.' },
        { label: 'les lycées', why: 'Les lycées relèvent de la région.' },
        {
          label: 'les programmes scolaires',
          why: 'Le département équipe les collèges ; il ne décide pas de ce qu’on y apprend.',
        },
      ],
      gap: ['Le département construit, entretient et équipe les ', '.', ['collèges', 'colleges']],
      choix: ['collèges', 'lycées', 'écoles', 'universités'],
      quote: V_COLLEGES,
      src: VP_DEPARTEMENT,
      explain: 'C’est une compétence du département.',
      indice: 'Communes, départements et régions se partagent les établissements scolaires.',
      bulles: [
        'Rappelle-toi les trois niveaux d’établissements : école, collège, lycée.',
        'Associe le département à l’établissement des élèves de troisième.',
      ],
    },
    {
      q: 'Quelle collectivité la loi charge-t-elle du développement de l’économie et de l’aménagement durable ?',
      a: 'la région',
      wrong: [
        { label: 'la commune', why: 'La commune agit sur le plus petit territoire.' },
        { label: 'la préfecture', why: 'La préfecture est un service de l’État, pas une collectivité.' },
        { label: 'le département', why: 'Le département agit surtout pour les solidarités et les collèges.' },
      ],
      gap: ['La loi confie l’aménagement durable du territoire à la ', '.', ['région', 'region']],
      choix: ['région', 'commune', 'département', 'préfecture'],
      quote: V_REGION_ECO,
      src: VP_REGION,
      explain: 'La région est l’échelon du développement économique et de l’aménagement.',
      indice: 'Pense à la collectivité qui prépare l’avenir d’un vaste territoire.',
      bulles: [
        'Compare la taille des collectivités : commune, département, région.',
        'Choisis celle qui prépare le développement d’un grand territoire.',
      ],
    },
    {
      q: 'Quelle agence publique aide les collectivités à mettre en œuvre leurs projets ?',
      a: 'l’Agence nationale de la cohésion des territoires (ANCT)',
      wrong: [
        { label: 'l’Organisation mondiale de la santé', why: 'Elle s’occupe de santé dans le monde.' },
        {
          label: 'l’Académie française',
          why: 'Elle s’occupe de la langue française, pas des territoires.',
        },
        { label: 'le Centre national d’études spatiales', why: 'Il s’occupe de l’espace et des satellites.' },
      ],
      gap: [
        'L’Agence nationale de la cohésion des ',
        ' aide les collectivités à mener leurs projets.',
        ['territoires'],
      ],
      choix: ['territoires', 'régions', 'communes', 'collectivités'],
      quote: G_ANCT,
      src: ANCT,
      explain: 'L’ANCT est un établissement public de l’État.',
      indice: 'Son nom contient les mots « cohésion » et « territoires ».',
      bulles: [
        'Repère le rôle décrit : aider des collectivités à agir.',
        'Choisis l’agence dont le nom parle de territoires.',
      ],
    },
    {
      q: 'Quel fonds est le principal instrument financier de la politique de cohésion européenne ?',
      a: 'le FEDER (Fonds européen de développement régional)',
      wrong: [
        { label: 'le plan local d’urbanisme', why: 'C’est un document communal, pas un fonds européen.' },
        { label: 'la Banque de France', why: 'C’est la banque centrale française, pas un fonds européen.' },
        { label: 'la dotation d’une seule commune', why: 'La cohésion européenne agit à l’échelle de l’Union.' },
      ],
      gap: [
        'Le principal fonds de la politique de cohésion de l’Union est le ',
        '.',
        [
          'FEDER',
          'F.E.D.E.R.',
          'F.E.D.E.R',
          'fonds européen de développement régional',
          'fonds europeen de developpement regional',
        ],
      ],
      quote: G_FEDER,
      src: FONDS,
      explain: 'Il aide notamment les régions les moins riches à se développer.',
      indice: 'Pense au développement des régions de l’Union.',
      bulles: [
        'Pense à l’argent que l’Union investit pour aider les régions.',
        'Choisis le sigle d’un fonds européen de développement régional.',
      ],
    },
    {
      q: 'Après un appel d’offres des pouvoirs publics, qui réalise l’opération d’aménagement ?',
      a: 'des acteurs privés, comme de grandes entreprises',
      wrong: [
        {
          label: 'les habitants, pendant l’enquête publique',
          why: 'Ils donnent un avis : ils ne réalisent pas les travaux.',
        },
        { label: 'seulement le maire, avec ses outils', why: 'Les grands chantiers demandent des entreprises.' },
        {
          label: 'les seuls services du préfet',
          why: 'La puissance publique confie ici le chantier à des acteurs privés.',
        },
      ],
      gap: [
        'La puissance publique lance un appel d’offres ; des acteurs ',
        ' réalisent l’opération.',
        ['privés', 'prives'],
      ],
      choix: ['privés', 'publics', 'associatifs', 'européens'],
      quote: G_PRIVE,
      src: AMENAGEMENT,
      explain: 'Les pouvoirs publics définissent le besoin ; des entreprises réalisent.',
      indice: 'Pense à ceux qui répondent à la demande des pouvoirs publics.',
      bulles: [
        'Distingue deux types d’acteurs : les acteurs publics et les acteurs privés.',
        'Retiens que le public demande et que l’autre type réalise.',
      ],
    },
    {
      q: 'Que désigne la décentralisation ?',
      a: 'le transfert de compétences de l’État vers les collectivités territoriales',
      wrong: [
        { label: 'le regroupement de tous les pouvoirs à Paris', why: 'C’est le contraire d’une décentralisation.' },
        { label: 'la disparition des communes', why: 'Les communes gardent des compétences.' },
        { label: 'le départ des habitants des villes', why: 'Elle concerne des pouvoirs, pas des habitants.' },
      ],
      gap: ['La décentralisation transfère des compétences de l’État aux ', ' territoriales.', ['collectivités']],
      choix: ['collectivités', 'préfectures', 'entreprises', 'associations'],
      quote: G_DECENTRALISATION,
      src: DECENTRALISATION,
      explain: 'Des décisions se prennent plus près des habitants.',
      indice: 'Le préfixe « dé » indique que des pouvoirs quittent le centre.',
      bulles: [
        'Observe le mot : on éloigne des pouvoirs du « centre ».',
        'Choisis qui reçoit ces pouvoirs : des échelons plus proches des habitants.',
      ],
    },
    {
      q: 'Pendant une enquête d’utilité publique, que peut faire le public ?',
      a: 'donner ses observations sur le projet',
      wrong: [
        {
          label: 'décider seul à la place des pouvoirs publics',
          why: 'La décision finale revient aux pouvoirs publics.',
        },
        { label: 'réaliser lui-même les travaux', why: 'L’enquête sert à recueillir des avis, pas à construire.' },
        { label: 'supprimer la loi', why: 'Une enquête ne modifie pas les lois.' },
      ],
      gap: ['Lors de l’enquête publique, le projet est soumis aux ', ' du public.', ['observations']],
      choix: ['observations', 'votes', 'décisions', 'signatures'],
      quote: G_ENQUETE,
      src: DUP,
      explain: 'Les avis recueillis informent la décision finale.',
      indice: 'On écoute les remarques des personnes concernées.',
      bulles: [
        'Pense au mot « enquête » : on recueille des informations.',
        'Choisis ce qu’un habitant peut faire pendant cette phase.',
      ],
    },
    {
      q: 'Autour d’un projet d’aménagement, quelle opposition entre groupes est très courante ?',
      a: 'ceux qui défendent croissance et emplois contre ceux qui défendent l’environnement',
      wrong: [
        { label: 'deux groupes qui veulent exactement la même chose', why: 'Sans désaccord, il n’y a pas de conflit.' },
        {
          label: 'les élus contre les électeurs, sur la date d’un vote',
          why: 'Le conflit porte ici sur un projet et son territoire.',
        },
        {
          label: 'deux entreprises qui comparent leurs publicités',
          why: 'Ce désaccord ne porte pas sur un projet d’aménagement.',
        },
      ],
      gap: ['Un conflit oppose souvent des partisans de l’emploi à des défenseurs de l’', '.', ['environnement']],
      choix: ['environnement', 'industrie', 'urbanisation', 'économie'],
      quote: G_CONFLIT,
      src: CONFLIT,
      explain: 'Les intérêts s’opposent : développer ou protéger.',
      indice: 'D’un côté on veut développer, de l’autre on veut protéger.',
      bulles: [
        'Imagine un projet de route qui traverse une forêt.',
        'Repère les deux intérêts qui peuvent s’opposer : développer ou protéger.',
      ],
    },
  ],
  paires3: [
    ['commune', 'prépare le plan local d’urbanisme'],
    ['département', 'construit et entretient les collèges'],
    ['région', 'développe l’économie et aménage un grand territoire'],
  ],
  paires5: [
    ['commune', 'prépare le plan local d’urbanisme'],
    ['département', 'construit et entretient les collèges'],
    ['région', 'développe l’économie et aménage un grand territoire'],
    ['ANCT', 'agence publique qui aide les collectivités'],
    ['Union européenne', 'finance des projets avec des fonds comme le FEDER'],
  ],
  ordre: ['la commune', 'le département', 'la région', 'l’État', 'l’Union européenne'],
  consigne: {
    prompt: 'Range ces acteurs, de celui qui agit sur le plus petit territoire à celui qui agit sur le plus grand.',
    hint: 'Pars du lieu le plus proche de chez toi, puis élargis.',
    why: 'La commune est le plus petit territoire, l’Union européenne le plus vaste.',
    fin: 'Retiens le premier de la liste :',
    quote: V_PETIT,
    src: VP_COMMUNE,
    bulles: [
      'Pars de ta ville ou de ton village : c’est le plus petit territoire.',
      'Place ensuite : département, région, pays, puis Europe.',
    ],
  },
  sources: [VP_DEPARTEMENT, VP_REGION, ANCT, FONDS],
  libres: [
    {
      q: 'quelle collectivité agit sur le plus petit territoire ?',
      accepted: ['commune', 'la commune', 'une commune', 'les communes', 'municipalité', 'la municipalité'],
      traps: [
        { text: 'département', why: 'Un département regroupe de nombreuses communes.' },
        { text: 'région', why: 'La région est bien plus grande qu’une commune.' },
        { text: 'quartier', why: 'Un quartier n’est pas une collectivité territoriale.' },
      ],
      quote: V_PETIT,
      src: VP_COMMUNE,
      explain: 'La commune est la collectivité de base.',
      indice: 'Pense à la collectivité la plus proche de ta vie quotidienne.',
      bulles: [
        'Pense au territoire dont le maire s’occupe.',
        'Nomme la collectivité de base, celle de ta ville ou de ton village.',
      ],
    },
    {
      q: 'comment appelle-t-on le transfert de compétences de l’État vers les collectivités territoriales ?',
      accepted: ['décentralisation', 'decentralisation', 'la décentralisation', 'la decentralisation'],
      traps: [
        { text: 'déconcentration', why: 'La déconcentration garde le pouvoir à l’État, sur le terrain.' },
        { text: 'centralisation', why: 'La centralisation rassemble les pouvoirs au centre.' },
      ],
      quote: G_DECENTRALISATION,
      src: DECENTRALISATION,
      explain: 'Les collectivités reçoivent de nouvelles compétences.',
      indice: 'Des pouvoirs quittent l’État pour des élus plus proches des habitants.',
      bulles: [
        'Repère qui reçoit les pouvoirs : les collectivités, pas des services de l’État.',
        'Trouve un mot qui évoque l’éloignement des pouvoirs du centre.',
      ],
    },
    {
      q: 'comment appelle-t-on la délégation de pouvoirs de l’État à ses représentants installés sur le terrain, comme les préfets ?',
      accepted: ['déconcentration', 'deconcentration', 'la déconcentration', 'la deconcentration'],
      traps: [
        { text: 'décentralisation', why: 'La décentralisation transfère des pouvoirs aux collectivités.' },
        { text: 'concentration', why: 'La concentration rassemble au lieu de répartir.' },
      ],
      quote: G_DECONCENTRATION,
      src: DECONCENTRATION,
      explain: 'L’État reste responsable, mais agit au plus près des territoires.',
      indice: 'Les pouvoirs restent à l’État, mais ils s’exercent plus près du terrain.',
      bulles: [
        'Repère que les préfets représentent l’État, pas une collectivité.',
        'Trouve le mot qui dit que l’État répartit ses services sur le terrain.',
      ],
    },
    {
      q: 'quel est le sigle du principal fonds de la politique de cohésion européenne ?',
      accepted: [
        'FEDER',
        'le FEDER',
        'F.E.D.E.R.',
        'F.E.D.E.R',
        'fonds européen de développement régional',
        'le fonds européen de développement régional',
        'fonds europeen de developpement regional',
      ],
      traps: [
        { text: 'ANCT', why: 'L’ANCT est une agence française, pas un fonds européen.' },
        { text: 'PLU', why: 'Le PLU est un document d’urbanisme communal.' },
      ],
      quote: G_FEDER,
      src: FONDS,
      explain: 'Il finance des projets de développement dans les régions.',
      indice: 'C’est un sigle de cinq lettres lié au développement des régions.',
      bulles: [
        'Pense au fonds européen qui soutient les régions.',
        'Écris son sigle à partir de « Fonds européen de développement régional ».',
      ],
    },
  ],
  docs: [
    {
      title: 'La route de Valmont',
      lines: [
        'La ville fictive de Valmont veut construire une route pour détourner les camions.',
        'La région finance une partie du projet avec un fonds européen.',
        'Une entreprise de travaux publics doit réaliser le chantier.',
        'Une association craint pour un marais et demande un autre tracé.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Quelle organisation est à l’origine du fonds cité à la ligne 2 ? Écris son nom.',
          accepted: [
            'Union européenne',
            'l’Union européenne',
            'Union europeenne',
            'l’Union europeenne',
            'UE',
            'l’UE',
            'U.E.',
            'Europe',
            'l’Europe',
          ],
          traps: [
            { text: 'région', why: 'La région finance une partie du projet avec ce fonds, qui est européen.' },
            { text: 'État', why: 'Le fonds cité est européen, pas national.' },
          ],
          quote: 'Les Fonds structurels sont les instruments financiers de la politique de cohésion européenne',
          src: FONDS,
          explain: 'Les fonds européens financent des projets dans les régions de l’Union.',
          indice: 'Observe l’adjectif qui accompagne le mot « fonds ».',
          bulles: [
            'Relis la ligne 2 : repère l’adjectif attaché au fonds.',
            'Nomme l’organisation qui correspond à cet adjectif.',
          ],
        },
        {
          q: 'La région est un acteur public. Quel adjectif qualifie l’acteur de la ligne 3 ?',
          accepted: [
            'privé',
            'prive',
            'privée',
            'privee',
            'acteur privé',
            'un acteur privé',
            'acteur prive',
            'un acteur prive',
          ],
          traps: [
            { text: 'public', why: 'Les acteurs publics sont ici la ville et la région.' },
            { text: 'associatif', why: 'L’association est citée à la ligne 4, pas à la ligne 3.' },
          ],
          quote: G_PRIVE,
          src: AMENAGEMENT,
          explain: 'Une entreprise qui réalise un chantier est un acteur privé.',
          indice: 'C’est le type d’acteur des entreprises.',
          bulles: ['Distingue les collectivités et les entreprises.', 'Écris l’adjectif qui s’oppose à « public ».'],
        },
        {
          q: 'Comment appelle-t-on, en géographie, le désaccord qui apparaît à la ligne 4 ?',
          accepted: [
            'conflit d’usages',
            'conflit d’usage',
            'conflit d’acteurs',
            'un conflit d’usages',
            'un conflit d’usage',
            'un conflit d’acteurs',
            'le conflit d’usages',
            'le conflit d’acteurs',
            'conflit',
            'un conflit',
            'conflit environnemental',
            'un conflit environnemental',
          ],
          traps: [
            { text: 'concertation', why: 'La concertation cherche un dialogue ; la question porte sur le désaccord.' },
            { text: 'accord', why: 'L’association s’oppose au tracé prévu : il n’y a pas d’accord.' },
          ],
          quote: G_CONFLIT,
          src: CONFLIT,
          explain: 'Des intérêts opposés autour d’un même espace créent un conflit.',
          indice: 'Les deux camps ne veulent pas la même chose.',
          bulles: [
            'Compare le but de la ville et la crainte de l’association.',
            'Nomme ce type de désaccord entre acteurs.',
          ],
        },
      ],
    },
    {
      title: 'L’enquête à Brisolles',
      lines: [
        'À Brisolles (ville fictive), un projet de nouvelle ligne de tramway est présenté.',
        'Pendant un mois, les habitants écrivent leurs remarques dans un cahier.',
        'Des commerçants approuvent le projet, des habitants voisins le contestent.',
        'La décision finale revient aux pouvoirs publics.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Quelle procédure les lignes 2 et 4 décrivent-elles ? Écris son nom.',
          accepted: [
            'enquête d’utilité publique',
            'une enquête d’utilité publique',
            'l’enquête d’utilité publique',
            'enquete d’utilite publique',
            'une enquete d’utilite publique',
            'l’enquete d’utilite publique',
            'enquête publique',
            'une enquête publique',
            'l’enquête publique',
            'enquete publique',
            'une enquete publique',
            'l’enquete publique',
          ],
          traps: [
            { text: 'élection', why: 'Les habitants écrivent des remarques : ils n’élisent personne.' },
            { text: 'référendum', why: 'Un référendum est un vote ; ici, on recueille des remarques.' },
          ],
          quote: G_ENQUETE,
          src: DUP,
          explain: 'Pendant un mois, le public présente ses observations sur le projet.',
          indice: 'Son nom commence par « enquête ».',
          bulles: [
            'Observe la ligne 2 : sa durée et les remarques écrites.',
            'Nomme la procédure qui recueille l’avis du public avant la décision.',
          ],
        },
        {
          q: 'Comment appelle-t-on, en géographie, la situation décrite à la ligne 3 ?',
          accepted: [
            'conflit d’usages',
            'conflit d’usage',
            'conflit d’acteurs',
            'un conflit d’usages',
            'un conflit d’usage',
            'un conflit d’acteurs',
            'le conflit d’usages',
            'le conflit d’acteurs',
            'conflit',
            'un conflit',
            'conflit environnemental',
            'un conflit environnemental',
          ],
          traps: [
            {
              text: 'concertation',
              why: 'La concertation est un dialogue ; la ligne 3 montre des positions opposées.',
            },
            { text: 'accord', why: 'Une partie conteste le projet : il n’y a pas d’accord.' },
          ],
          quote: G_CONFLIT,
          src: CONFLIT,
          explain: 'Un même projet oppose ceux qui l’approuvent et ceux qui le contestent.',
          indice: 'Les deux groupes ne sont pas d’accord.',
          bulles: ['Relis la ligne 3 : compare les deux positions.', 'Nomme ce type de désaccord entre acteurs.'],
        },
        {
          q: 'La commune de Brisolles organise aussi l’usage de ses sols. Écris le nom ou le sigle du document local qu’elle utilise.',
          accepted: [
            'PLU',
            'le PLU',
            'un PLU',
            'P.L.U.',
            'PLUi',
            'le PLUi',
            'plan local d’urbanisme',
            'le plan local d’urbanisme',
            'un plan local d’urbanisme',
            'plan local d’urbanisme intercommunal',
            'le plan local d’urbanisme intercommunal',
          ],
          traps: [
            { text: 'ANCT', why: 'L’ANCT est une agence, pas un document.' },
            { text: 'FEDER', why: 'Le FEDER est un fonds européen, pas un document d’urbanisme.' },
          ],
          quote: V_PLU,
          src: VP_COMMUNE,
          explain: 'Le PLU dit comment les sols peuvent être utilisés.',
          indice: 'Son sigle compte trois lettres.',
          bulles: [
            'Pense au document qui dit où l’on peut construire.',
            'Écris son nom, qui contient le mot « urbanisme ».',
          ],
        },
      ],
    },
    {
      title: 'La région et ses lycées',
      lines: [
        'La région fictive de Valdorance veut moderniser son réseau de lycées.',
        'Elle développe aussi des trains vers les petites villes.',
        'L’État est représenté sur place par le préfet.',
        'Des communes proposent des terrains pour les nouveaux bâtiments.',
      ],
      qs: [],
      ecrire: [
        {
          q: 'Quel processus a transféré des compétences de l’État à des collectivités comme la région ? Écris son nom.',
          accepted: [
            'décentralisation',
            'decentralisation',
            'la décentralisation',
            'la decentralisation',
            'une décentralisation',
            'une decentralisation',
          ],
          traps: [
            { text: 'déconcentration', why: 'La déconcentration garde le pouvoir à l’État, sur le terrain.' },
            { text: 'centralisation', why: 'La centralisation rassemble les pouvoirs au centre.' },
          ],
          quote: G_DECENTRALISATION,
          src: DECENTRALISATION,
          explain: 'La région agit grâce aux compétences transférées par l’État.',
          indice: 'Des pouvoirs s’éloignent du centre.',
          bulles: [
            'Repère les missions de la région aux lignes 1 et 2.',
            'Nomme le transfert de compétences de l’État vers les collectivités.',
          ],
        },
        {
          q: 'Quel processus explique la présence du préfet à la ligne 3 ? Écris son nom.',
          accepted: [
            'déconcentration',
            'deconcentration',
            'la déconcentration',
            'la deconcentration',
            'une déconcentration',
            'une deconcentration',
          ],
          traps: [
            {
              text: 'décentralisation',
              why: 'Elle donne des pouvoirs aux collectivités ; le préfet représente l’État.',
            },
            { text: 'métropolisation', why: 'Elle concentre activités et habitants dans les grandes villes.' },
          ],
          quote: G_PREFETS,
          src: DECONCENTRATION,
          explain: 'L’État délègue des pouvoirs à ses représentants locaux.',
          indice: 'L’État garde le pouvoir, mais agit sur place.',
          bulles: [
            'Observe la ligne 3 : le préfet représente l’État.',
            'Nomme la délégation de pouvoirs de l’État sur le terrain.',
          ],
        },
        {
          q: 'Quelle collectivité territoriale, absente du texte, se situe entre la commune et la région ?',
          accepted: [
            'département',
            'le département',
            'un département',
            'les départements',
            'departement',
            'le departement',
            'un departement',
            'les departements',
          ],
          traps: [
            { text: 'préfecture', why: 'La préfecture est un service de l’État, pas une collectivité.' },
            { text: 'État', why: 'L’État n’est pas une collectivité territoriale.' },
          ],
          quote: V_TROIS,
          src: VP_COMMUNE,
          explain: 'La commune, le département et la région sont les trois grandes catégories de collectivités.',
          indice: 'Cette collectivité s’occupe des collèges.',
          bulles: ['Range les collectivités de la plus petite à la plus grande.', 'Écris le nom de celle du milieu.'],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly Notion[] = [inegalites, ultramarins, acteurs];

export const SKILLS: readonly Skill[] = NOTIONS.map(notion);
