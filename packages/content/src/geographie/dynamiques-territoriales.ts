import type { Skill } from '../types.ts';
import { notion, type Notion } from './kit.ts';

/**
 * Troisième, thème 1 « Dynamiques territoriales de la France contemporaine » (lot ge-3e-01) : aires urbaines, espaces
 * productifs, espaces de faible densité, vocabulaire. Chaque fait cite une source du registre avec sa citation exacte :
 * programme du cycle 4, INSEE et glossaire de Géoconfluences (ENS de Lyon, DGESCO). Le programme dit « aires
 * urbaines » ; l’INSEE les a remplacées en 2020 par les « aires d’attraction des villes » : la notion l’explique. Les
 * textes à lire du niveau 5 sont écrits pour l’exercice (lieux fictifs).
 */

const AIRE_ATTRACTION = 'insee-aire-attraction';
const AIRE_URBAINE = 'insee-aire-urbaine';
const UNITE_URBAINE = 'insee-unite-urbaine';
const BANLIEUE = 'insee-banlieue';
const RURAL_INSEE = 'insee-territoires-ruraux';
const PERIURB = 'geoconfluences-periurbanisation';
const AGGLO = 'geoconfluences-agglomeration';
const ZONAGE = 'geoconfluences-aires-attraction';
const PENDULAIRE = 'geoconfluences-mobilite-pendulaire';
const METROPOLISATION = 'geoconfluences-metropolisation';
const METROPOLE = 'geoconfluences-metropole';
const PRODUCTIF = 'geoconfluences-espace-productif';
const SECTEURS = 'geoconfluences-secteurs-productifs';
const DESINDUS = 'geoconfluences-desindustrialisation';
const RECONVERSION = 'geoconfluences-reconversion';
const FRICHE = 'geoconfluences-friche';
const TECHNOPOLE = 'geoconfluences-technopole';
const COMPETITIVITE = 'geoconfluences-pole-de-competitivite';
const AGRO = 'geoconfluences-agroalimentaire';
const INDUS_TOURISME = 'geoconfluences-industrie-touristique';
const CBD = 'geoconfluences-cbd';
const DIAGONALE = 'geoconfluences-diagonale-faibles-densites';
const DEPRISE = 'geoconfluences-deprise';
const RENAISSANCE = 'geoconfluences-renaissance-rurale';
const NEORURAUX = 'geoconfluences-neoruraux';
const MONTAGNE = 'geoconfluences-montagne';
const MULTI = 'geoconfluences-multifonctionnalite';
const AGRITOURISME = 'geoconfluences-agritourisme';
const PRESENTIELLE = 'geoconfluences-economie-presentielle';
const AIRES_2020 = 'insee-aires-attraction-2020';

// Programme du cycle 4, géographie, classe de 3e, thème 1.
const P_DIVERSITE =
  'La géographie des aires urbaines permet de sensibiliser les élèves à la diversité des espaces (centraux, péricentraux, périurbains, suburbains) concernés par l’urbanisation et aux relations entre les aires d’influences urbaines';
const P_MONDIALISEE = 'Les aires urbaines, une nouvelle géographie d’une France mondialisée';
const P_MUTATIONS =
  'Les mutations des espaces productifs, à dominante industrielle, agricole, touristique ou d’affaires, sont abordées en lien avec l’urbanisation et la mondialisation qui en redessinent la géographie';
const P_FAIBLE =
  'Les espaces de faible densité (espaces ruraux, montagnes, secteurs touristiques peu urbanisés) sont abordés sous l’angle de la diversité de leurs dynamiques et de leurs atouts';
const P_ATOUTS =
  'Ce ne sont pas seulement des marges délaissées et des espaces sans ressources productives via notamment les activités agricoles, touristiques ou liées à l’accueil de nouveaux types d’habitants';

// INSEE.
const I_AIRE =
  'Une aire est un ensemble de communes, d’un seul tenant et sans enclave, constitué d’un pôle de population et d’emploi, et d’une couronne qui regroupe les communes dont au moins 15 % des actifs occupés travaillent dans le pôle';
const I_NEUF = 'En France, neuf personnes sur dix vivent dans l’aire d’attraction d’une ville';
const I_COMMUNE_CENTRE = 'La commune la plus peuplée du pôle est appelée commune-centre';
const I_REMPLACE =
  'Le zonage en aires d’attraction des villes (AAV) 2020 se substitue au zonage en aires urbaines (ZAU) de 2010';
const I_ANCIENNE = 'au moins 40 % de la population résidente ayant un emploi travaille dans le pôle';
const I_UNITE =
  'une commune ou un ensemble de communes présentant une zone de bâti continu (pas de coupure de plus de 200 mètres entre deux constructions) qui compte au moins 2 000 habitants';
const I_BANLIEUE = 'Les communes qui ne sont pas villes-centres constituent la banlieue de l’unité urbaine';
const I_TOURISME = 'Le tourisme est très présent dans le rural';
const I_ACTIVITES = 'Les secteurs d’activité agricole et industrielle sont des marqueurs forts du rural';
const I_ARTIFICIEL =
  'Faiblement artificialisés et relativement peu peuplés, les espaces ruraux ne sont pas pour autant des espaces naturels';

// Géoconfluences : aires urbaines.
const G_PERIURB =
  'La périurbanisation correspond à l’extension des surfaces artificialisées en périphéries des agglomérations urbaines';
const G_AUTO = 'avec la démocratisation de l’automobile, et l’attrait du logement individuel';
const G_PERI_ESPACE = 'un espace de transition entre l’agglomération et l’espace rural : c’est l’espace périurbain';
const G_PENDULAIRE =
  'La mobilité pendulaire, ou mobilité alternante, désigne les navettes quotidiennes domicile-travail';
const G_ETRANGER = 'faire apparaitre l’influence des grandes villes étrangères frontalières en France';
const G_METROPOLISATION =
  'La métropolisation désigne le processus de concentration de populations, d’activités, de valeur dans des villes de grande taille';
const G_METROPOLE =
  'qui exerce des fonctions de commandement, d’organisation et d’impulsion sur une région et qui permet son intégration avec le reste du monde';

// Géoconfluences : espaces productifs.
const G_PRODUCTIF =
  'L’espace productif est la dimension spatiale du système productif, c’est-à-dire d’un ensemble d’activités productives fonctionnant en système';
const G_SECTEURS = 'les géographes préfèrent parler aujourd’hui de systèmes productifs ou d’espaces productifs';
const G_DESINDUS =
  'La désindustrialisation peut désigner la destruction d’emploi industriel ou le recul de l’activité manufacturière';
const G_OUVERTURE = 'une conséquence de l’ouverture des échanges mondiaux';
const G_RECONVERSION =
  'La conversion ou la reconversion est la transformation des activités d’un territoire en vue de son adaptation à un nouvel environnement';
const G_FRICHE = 'Les friches sont des terrains qui ont perdu leur fonction, leur vocation';
const G_TECHNOPOLE =
  'réunit, sur un site le plus souvent périurbain ou suburbain, des activités qui ont en commun de recourir à des technologies innovantes';
const G_COMPETITIVITE =
  'un réseau d’entreprises, d’unités de recherche et de formation, et d’organismes publics, associés à une échelle plus ou moins vaste qui peut aller jusqu’à celle de la région voire de plusieurs régions, et labellisé par l’État';
const G_55 = 'il ne reste plus en 2020 que 55 pôles de compétitivité en France dont un à la Réunion';
const G_AMONT =
  'En amont, on trouve principalement des services (banque, assurance, mécanique, soins vétérinaires…) mais aussi des industries (engrais, produits phytosanitaires) et d’autres productions agricoles transformés (granulés pour le bétail, semences…)';
const G_AVAL =
  'Les activités d’aval comprennent la transformation et le conditionnement (conserveries…), la logistique et la commercialisation';
const G_TOURISTIQUE =
  'L’industrie touristique désigne l’ensemble de productions et de services destinés à répondre aux attentes du touriste';
const G_CBD = 'un espace où se concentrent des activités à très forte valeur ajoutée financière';

// Géoconfluences : espaces de faible densité.
const G_DIAGONALE = 'formant une bande traversant le pays du Nord-Est au Sud-Ouest';
const G_VIDE =
  'l’expression « diagonale du vide », qui a connu une grande fortune dans la géographie scolaire, est aujourd’hui abandonnée par les géographes';
const G_AILLEURS = 'on trouve aussi des territoires de faible densité ailleurs que dans ladite diagonale';
const G_DEPRISE = 'La déprise agricole signifie le recul des superficies cultivées';
const G_PAYSAGES = 'Les friches, agricoles ou urbaines, sont les paysages caractéristiques de la déprise';
const G_RENAISSANCE = 'le processus de repeuplement des espaces ruraux';
const G_NEORURAUX =
  'Les néoruraux désignent les nouveaux habitants des communes rurales, originaires de communes urbaines';
const G_MONTAGNE =
  'La contrainte s’exprime par le relief mais également par les particularités climatiques de la montagne';
const G_MULTI = 'La multifonctionnalité se dit d’un espace dans lequel différentes fonctions se côtoient';
const G_AGRITOURISME =
  'L’agritourisme (parfois agrotourisme) est l’exercice d’au moins une activité touristique ou de loisirs au sein d’une exploitation agricole';
const G_PRESENTIELLE =
  'la production de biens et de services pour les personnes présentes dans un territoire donné, qu’elles soient résidentes ou non';

const CLASSE = '3e';

// ——— Notion 1 : les aires urbaines ———

const airesUrbaines: Notion = {
  classe: CLASSE,
  id: 'g3-aires-urbaines',
  title: 'Les aires urbaines, géographie d’une France mondialisée',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'savais-tu',
      text: 'En France, neuf personnes sur dix vivent dans l’aire d’attraction d’une ville (étude de 2020).',
      source: AIRES_2020,
      citation: I_NEUF,
    },
  ],
  hint: 'Pense à la ville qui attire, à ce qui l’entoure et aux déplacements entre les deux.',
  memo: [
    'Une **aire urbaine** réunit un **pôle**, riche en emplois, et sa **couronne** (depuis 2020 : **aire d’attraction**).',
    'La **périurbanisation** l’étend, les **mobilités pendulaires** la relient, la **métropolisation** concentre les richesses.',
    'Au brevet, distingue la ville-centre, la banlieue et la couronne.',
  ],
  faits: [
    {
      q: 'Selon le programme, quels espaces concernés par l’urbanisation la géographie des aires urbaines montre-t-elle ?',
      a: 'des espaces centraux, péricentraux, périurbains et suburbains',
      wrong: [
        { label: 'uniquement les centres des villes', why: 'L’urbanisation touche aussi les périphéries des villes.' },
        {
          label: 'uniquement des banlieues',
          why: 'La banlieue n’est qu’une partie : le centre et les communes plus lointaines comptent aussi.',
        },
        {
          label: 'uniquement des espaces agricoles éloignés de toute ville',
          why: 'Les aires urbaines partent des villes et de leur influence.',
        },
      ],
      gap: [
        'La géographie des aires urbaines montre la diversité des espaces centraux, péricentraux, ',
        ' et suburbains.',
        ['périurbains', 'periurbains'],
      ],
      choix: ['périurbains', 'polaires', 'maritimes'],
      bulles: [
        'Pense à une grande ville : son centre, puis tout ce qui l’entoure.',
        'N’oublie pas les espaces autour de la ville, au-delà du centre.',
      ],
      quote: P_DIVERSITE,
      explain: 'L’urbanisation ne concerne pas que le centre : elle gagne plusieurs types d’espaces.',
    },
    {
      q: 'Aujourd’hui, quel zonage de l’INSEE remplace les aires urbaines ?',
      a: 'les aires d’attraction des villes',
      wrong: [
        {
          label: 'les régions administratives',
          why: 'Les régions sont un découpage administratif, pas un zonage autour des villes.',
        },
        {
          label: 'les parcs naturels régionaux',
          why: 'Un parc naturel protège un territoire : il ne mesure pas l’influence d’une ville.',
        },
        {
          label: 'les unités urbaines',
          why: 'Les unités urbaines reposent sur la continuité du bâti et existaient déjà à côté des aires urbaines.',
        },
      ],
      gap: ['Depuis 2020, les aires urbaines sont remplacées par les aires d’', ' des villes.', ['attraction']],
      choix: ['attraction', 'habitation', 'administration'],
      bulles: [
        'Repère la date : l’INSEE, qui compte la population, a changé de découpage en 2020.',
        'Cherche un nom qui montre qu’une ville attire les gens des communes voisines.',
      ],
      quote: I_REMPLACE,
      explain: 'Le programme dit « aires urbaines » ; l’INSEE utilise depuis 2020 les aires d’attraction des villes.',
      src: AIRE_ATTRACTION,
    },
    {
      q: 'De quoi une aire d’attraction d’une ville est-elle composée ?',
      a: 'd’un pôle de population et d’emploi, et d’une couronne',
      wrong: [
        {
          label: 'd’un massif montagneux et de ses vallées',
          why: 'Ce découpage décrit un relief, pas l’influence d’une ville.',
        },
        {
          label: 'd’une région et de ses départements',
          why: 'C’est un découpage administratif, sans lien avec les trajets vers l’emploi.',
        },
        {
          label: 'uniquement de la commune la plus peuplée',
          why: 'La commune-centre n’est qu’une partie du pôle ; la couronne en fait aussi partie.',
        },
      ],
      gap: [
        'Une aire d’attraction associe un pôle et une ',
        ' dont des actifs viennent travailler dans le pôle.',
        ['couronne'],
      ],
      choix: ['couronne', 'frontière', 'montagne'],
      bulles: [
        'Imagine une ville où beaucoup de gens viennent travailler.',
        'Distingue deux parties : le cœur qui offre des emplois, et les communes tout autour.',
      ],
      quote: I_AIRE,
      explain: 'Le pôle offre des habitants et des emplois ; la couronne regroupe les communes qui dépendent de lui.',
      src: AIRE_ATTRACTION,
    },
    {
      q: 'Quelle part des actifs d’une commune doit travailler dans le pôle pour qu’elle soit dans la couronne (zonage de 2020) ?',
      a: 'au moins 15 %',
      wrong: [
        { label: 'au moins 40 %', why: '40 % était le seuil de l’ancien zonage en aires urbaines.' },
        { label: 'au moins 90 %', why: 'Le seuil est bien plus bas : une partie des actifs suffit.' },
        { label: 'au moins 1 %', why: 'Un seuil aussi bas rattacherait presque toutes les communes.' },
      ],
      gap: [
        'Depuis 2020, la couronne regroupe les communes dont au moins ',
        ' % des actifs travaillent dans le pôle.',
        ['15', 'quinze'],
      ],
      bulles: [
        'Repère l’année du découpage : 2020, et non l’ancien, de 2010.',
        'Compare les deux seuils : 40 % autrefois, un seuil bien plus bas aujourd’hui.',
      ],
      quote: I_AIRE,
      explain:
        'Le critère de 2020 est de 15 % des actifs occupés ; il était de 40 % avec les anciennes aires urbaines.',
      src: AIRE_ATTRACTION,
    },
    {
      q: 'Comment appelle-t-on la commune la plus peuplée du pôle ?',
      a: 'la commune-centre',
      wrong: [
        { label: 'la couronne', why: 'La couronne est l’ensemble des communes autour du pôle.' },
        { label: 'la banlieue', why: 'La banlieue désigne les communes du pôle qui entourent la ville-centre.' },
        { label: 'la commune périurbaine', why: 'L’espace périurbain est au-delà de l’agglomération.' },
      ],
      gap: ['La commune la plus peuplée du pôle est la commune-', '.', ['centre']],
      choix: ['centre', 'couronne', 'frontière'],
      bulles: [
        'Regarde les mots clés : « la plus peuplée » et « du pôle ».',
        'Cherche un nom qui dit que cette commune est au milieu.',
      ],
      quote: I_COMMUNE_CENTRE,
      explain: 'Le pôle est dirigé par sa commune la plus peuplée : la commune-centre.',
      src: AIRE_ATTRACTION,
    },
    {
      q: 'Comment appelle-t-on les navettes quotidiennes entre le domicile et le travail ?',
      a: 'les mobilités pendulaires',
      wrong: [
        {
          label: 'les migrations internationales',
          why: 'Une migration implique de changer de domicile, souvent de pays.',
        },
        { label: 'l’exode rural', why: 'L’exode rural est un départ durable des campagnes vers les villes.' },
        { label: 'le tourisme', why: 'Le tourisme est un séjour hors des lieux du quotidien.' },
      ],
      gap: ['Les trajets quotidiens domicile-travail sont des mobilités ', '.', ['pendulaires']],
      choix: ['pendulaires', 'touristiques', 'définitives'],
      bulles: [
        'Imagine un parent qui part le matin et rentre le soir.',
        'Pense au balancier d’une horloge, appelé pendule : il va et revient sans cesse.',
      ],
      quote: G_PENDULAIRE,
      explain: 'Comme un pendule, le navetteur fait l’aller-retour chaque jour : ces trajets relient couronne et pôle.',
      src: PENDULAIRE,
    },
    {
      q: 'Comment appelle-t-on l’extension des surfaces bâties et des routes autour des agglomérations ?',
      a: 'la périurbanisation',
      wrong: [
        {
          label: 'la métropolisation',
          why: 'Elle désigne la concentration dans les grandes villes, pas l’étalement en périphérie.',
        },
        { label: 'la désindustrialisation', why: 'Elle désigne le recul de l’industrie.' },
        {
          label: 'la déprise agricole',
          why: 'La déprise est un recul des surfaces cultivées, pas une extension de la ville.',
        },
      ],
      gap: ['La ', ' étend les surfaces artificialisées autour des agglomérations.', ['périurbanisation']],
      choix: ['périurbanisation', 'métropolisation', 'désindustrialisation'],
      bulles: [
        'Imagine des champs remplacés par des maisons et des routes au bord d’une ville.',
        'Retiens que « péri » veut dire autour. Cherche le mot qui commence ainsi.',
      ],
      quote: G_PERIURB,
      explain: 'Maisons, routes et parkings gagnent les périphéries : c’est la périurbanisation.',
      src: PERIURB,
    },
    {
      q: 'Qu’est-ce qui a favorisé la périurbanisation dans la seconde moitié du XXe siècle ?',
      a: 'la diffusion de la voiture et l’attrait de la maison individuelle',
      wrong: [
        {
          label: 'la disparition de l’automobile',
          why: 'C’est l’inverse : la voiture s’est diffusée et permet d’habiter plus loin.',
        },
        {
          label: 'le retour de tous les emplois dans les campagnes',
          why: 'Beaucoup de périurbains travaillent toujours en ville.',
        },
        {
          label: 'l’interdiction de construire hors des centres',
          why: 'Les périphéries se sont au contraire beaucoup construites.',
        },
      ],
      gap: [
        'La périurbanisation s’accélère avec la démocratisation de l’',
        ' et l’attrait de la maison individuelle.',
        ['automobile', 'auto'],
      ],
      choix: ['automobile', 'avion', 'agriculture'],
      bulles: [
        'Imagine une famille qui habite une maison avec jardin, loin de son travail.',
        'Demande-toi comment elle fait le trajet chaque jour, et pourquoi ce logement lui plaît.',
      ],
      quote: G_AUTO,
      explain: 'La voiture permet de parcourir chaque jour la distance entre un pavillon éloigné et l’emploi.',
      src: PERIURB,
    },
    {
      q: 'Comment appelle-t-on la concentration des populations, des activités et de la valeur dans les grandes villes ?',
      a: 'la métropolisation',
      wrong: [
        { label: 'la périurbanisation', why: 'La périurbanisation décrit l’étalement autour des agglomérations.' },
        { label: 'la renaissance rurale', why: 'C’est le repeuplement des campagnes.' },
        { label: 'la reconversion', why: 'La reconversion transforme les activités d’un territoire.' },
      ],
      gap: ['La ', ' concentre populations et richesses dans les plus grandes villes.', ['métropolisation']],
      choix: ['métropolisation', 'reconversion', 'déprise'],
      bulles: [
        'Repère l’idée de concentration : tout se regroupe dans les plus grandes villes.',
        'Cherche un mot construit sur « métropole », qui désigne une très grande ville influente.',
      ],
      quote: G_METROPOLISATION,
      explain: 'Dans une France mondialisée, les métropoles attirent habitants, emplois et richesses.',
      src: METROPOLISATION,
    },
  ],
  paires3: [
    ['pôle', 'lieu de population et d’emploi'],
    ['couronne', 'communes autour du pôle, d’où des actifs viennent y travailler'],
    ['mobilité pendulaire', 'aller-retour quotidien domicile-travail'],
  ],
  paires5: [
    ['commune-centre', 'commune la plus peuplée du pôle'],
    ['banlieue', 'communes de l’unité urbaine autour de la ville-centre'],
    ['espace périurbain', 'transition entre l’agglomération et l’espace rural'],
    ['périurbanisation', 'extension des surfaces artificialisées autour des agglomérations'],
    ['métropolisation', 'concentration des activités dans les grandes villes'],
  ],
  libres: [
    {
      q: 'quel nom l’INSEE donne-t-il à un ensemble de communes au bâti continu comptant au moins 2 000 habitants ?',
      accepted: [
        'unité urbaine',
        'unite urbaine',
        'une unité urbaine',
        'l’unité urbaine',
        'agglomération',
        'agglomeration',
        'une agglomération',
        'l’agglomération',
      ],
      traps: [
        { text: 'aire urbaine', why: 'L’aire urbaine ajoutait la couronne, définie par les trajets domicile-travail.' },
        { text: 'couronne', why: 'La couronne regroupe les communes autour du pôle.' },
      ],
      bulles: [
        'Repère les deux critères : des constructions proches et au moins 2 000 habitants.',
        'Distingue ce nom de l’aire urbaine, qui ajoutait des communes liées par le travail.',
      ],
      quote: I_UNITE,
      explain:
        'L’unité urbaine repose sur le bâti continu (pas plus de 200 mètres entre deux constructions) et sur 2 000 habitants.',
      src: UNITE_URBAINE,
    },
    {
      q: 'comment appelle-t-on l’espace de transition situé entre l’agglomération et l’espace rural ?',
      accepted: [
        'périurbain',
        'espace périurbain',
        'l’espace périurbain',
        'le périurbain',
        'periurbain',
        'espace periurbain',
        'couronne périurbaine',
        'la couronne périurbaine',
        'un espace périurbain',
      ],
      traps: [
        { text: 'banlieue', why: 'La banlieue fait partie de l’agglomération ; l’espace cherché est au-delà.' },
        { text: 'ville-centre', why: 'La ville-centre est au cœur de l’agglomération.' },
      ],
      bulles: [
        'Imagine un trajet depuis le centre d’une ville jusqu’à la campagne.',
        'Pense à la zone traversée après la banlieue. Retiens que « péri » veut dire autour.',
      ],
      quote: G_PERI_ESPACE,
      explain: 'L’étalement urbain et la périurbanisation créent cet espace entre la ville et la campagne.',
      src: AGGLO,
    },
    {
      q: 'comment appelle-t-on la commune la plus peuplée du pôle d’une aire d’attraction ?',
      accepted: [
        'commune-centre',
        'commune centre',
        'la commune-centre',
        'ville-centre',
        'ville centre',
        'la ville-centre',
      ],
      traps: [
        { text: 'banlieue', why: 'La banlieue entoure la commune principale : ce n’est pas elle.' },
        { text: 'couronne', why: 'La couronne regroupe les communes autour du pôle.' },
      ],
      bulles: [
        'Repère les mots clés : « la plus peuplée » et « pôle ».',
        'Cherche un nom en deux parties : la première désigne une ville, la seconde son milieu.',
      ],
      quote: I_COMMUNE_CENTRE,
      explain: 'La commune la plus peuplée du pôle est la commune-centre.',
      src: AIRE_ATTRACTION,
    },
  ],
  docs: [
    {
      title: 'La famille de Valmer',
      lines: [
        'Lina habite Sainte-Aube, un village à 25 km de Valmer.',
        'Valmer concentre les emplois, avec sa banlieue.',
        'Chaque matin, ses parents partent travailler à Valmer et rentrent le soir.',
        'Autour de Sainte-Aube, de nouvelles maisons remplacent des champs.',
      ],
      qs: [
        {
          q: 'Dans quelle partie de l’aire de Valmer le village de Sainte-Aube se situe-t-il le plus probablement ?',
          a: 'dans la couronne',
          wrong: [
            {
              label: 'dans la ville-centre',
              why: 'Sainte-Aube est à 25 km de Valmer : ce n’est pas la commune principale.',
            },
            {
              label: 'hors de toute influence de Valmer',
              why: 'Les parents travaillent à Valmer : le village est sous son influence.',
            },
          ],
          bulles: [
            'Relis les lignes 1 et 3 : où habite Lina, où travaillent ses parents ?',
            'Distingue le pôle, qui offre les emplois, des communes autour qui y envoient des travailleurs.',
          ],
          quote: I_AIRE,
          explain:
            'Un village dont des actifs travaillent dans le pôle, au-delà d’un certain seuil, appartient à sa couronne.',
          src: AIRE_ATTRACTION,
        },
        {
          q: 'Quel nom donne-t-on aux trajets des parents de Lina ?',
          a: 'des mobilités pendulaires',
          wrong: [
            { label: 'des migrations internationales', why: 'Ils ne changent ni de domicile ni de pays.' },
            {
              label: 'des séjours touristiques',
              why: 'Ils font un trajet de travail quotidien, pas un séjour de loisir.',
            },
          ],
          bulles: [
            'Relis la ligne 3 : les parents partent le matin et rentrent le soir.',
            'Pense à un aller-retour répété chaque jour, comme le balancier d’une pendule.',
          ],
          quote: G_PENDULAIRE,
          explain: 'Aller et retour chaque jour entre domicile et travail : c’est la définition.',
          src: PENDULAIRE,
        },
        {
          q: 'Quel processus montrent les nouvelles maisons construites sur des champs autour du village ?',
          a: 'la périurbanisation',
          wrong: [
            {
              label: 'la déprise agricole liée à l’exode',
              why: 'La population ne s’en va pas : des maisons et des habitants arrivent.',
            },
            { label: 'la désindustrialisation', why: 'Le texte ne parle pas d’usines qui ferment.' },
          ],
          bulles: [
            'Relis la ligne 4 : des maisons remplacent des champs.',
            'Demande-toi si la ville avance ou recule. Pense au mot qui commence par « péri ».',
          ],
          quote: G_PERIURB,
          explain: 'De nouvelles surfaces sont artificialisées en périphérie de l’agglomération.',
          src: PERIURB,
        },
      ],
      ecrire: [
        {
          q: 'Écris le nom de l’ensemble formé par Valmer et sa banlieue, qui concentre les emplois.',
          accepted: [
            'pôle',
            'le pôle',
            'un pôle',
            'pole',
            'pôle d’emploi',
            'le pôle d’emploi',
            'pôle urbain',
            'le pôle urbain',
            'agglomération',
            'l’agglomération',
            'unité urbaine',
            'l’unité urbaine',
          ],
          traps: [
            { text: 'couronne', why: 'La couronne regroupe les communes autour, comme les villages.' },
            { text: 'périurbain', why: 'Le périurbain est plus loin, au-delà de la ville et de sa banlieue.' },
          ],
          bulles: [
            'Relis la ligne 2 : où se trouvent les emplois ?',
            'Distingue ce cœur de l’aire des communes qui l’entourent.',
          ],
          quote: I_AIRE,
          explain: 'Le cœur de l’aire concentre habitants et emplois.',
          src: AIRE_ATTRACTION,
        },
      ],
    },
    {
      title: 'Une ville, deux époques',
      lines: [
        'En 1975, la ville fictive de Brancy forme une agglomération entourée de champs.',
        'Aujourd’hui, des lotissements s’égrènent loin du centre, le long des routes.',
        'Leurs habitants travaillent surtout à Brancy et utilisent leur voiture.',
        'Le centre de Brancy rassemble des sièges d’entreprises et une université.',
      ],
      qs: [
        {
          q: 'Entre les deux époques, quelle évolution le texte montre-t-il ?',
          a: 'l’étalement de la ville en périphérie',
          wrong: [
            {
              label: 'le recul de l’influence de Brancy',
              why: 'Les habitants des lotissements travaillent toujours à Brancy.',
            },
            {
              label: 'la disparition de l’agglomération',
              why: 'L’agglomération reste : la ville s’étend autour d’elle.',
            },
          ],
          bulles: [
            'Compare la ligne 1 et la ligne 2 : avant, des champs ; maintenant, des lotissements.',
            'Retiens qu’un lotissement est un groupe de maisons. Observe où la ville s’étend.',
          ],
          quote: G_PERIURB,
          explain: 'Des lotissements éloignés du centre montrent que les surfaces bâties s’étendent en périphérie.',
          src: PERIURB,
        },
        {
          q: 'Pourquoi les habitants des lotissements restent-ils liés à Brancy ?',
          a: 'ils y travaillent et s’y rendent chaque jour',
          wrong: [
            { label: 'ils dorment au centre de Brancy', why: 'Ils habitent les lotissements, loin du centre.' },
            {
              label: 'ils cultivent les champs autour de Brancy',
              why: 'Le texte dit qu’ils travaillent surtout à Brancy.',
            },
          ],
          bulles: [
            'Relis la ligne 3 : que font ces habitants à Brancy ?',
            'Cherche la réponse qui parle de leur emploi et de leurs trajets.',
          ],
          quote: I_AIRE,
          explain: 'Le travail dans le pôle est le critère qui relie une commune à une ville.',
          src: AIRE_ATTRACTION,
        },
        {
          q: 'Quel processus le centre de Brancy, avec ses sièges et son université, illustre-t-il ?',
          a: 'la concentration des activités dans la grande ville',
          wrong: [
            {
              label: 'la déprise du centre',
              why: 'Un centre qui rassemble entreprises et université n’est pas en recul.',
            },
            { label: 'le repeuplement des campagnes', why: 'Le centre de Brancy n’est pas une campagne.' },
          ],
          bulles: [
            'Relis la ligne 4 : des sièges d’entreprises et une université sont au centre.',
            'Demande-toi si les activités se dispersent ou se regroupent dans la grande ville.',
          ],
          quote: G_METROPOLISATION,
          explain: 'La métropolisation concentre les activités à forte valeur dans les grandes villes.',
          src: METROPOLISATION,
        },
      ],
      ecrire: [
        {
          q: 'Écris le nom du processus qui sème des lotissements loin du centre de Brancy.',
          accepted: [
            'périurbanisation',
            'la périurbanisation',
            'periurbanisation',
            'la periurbanisation',
            'péri-urbanisation',
            'étalement urbain',
            'l’étalement urbain',
          ],
          traps: [
            { text: 'métropolisation', why: 'Elle désigne la concentration dans les grandes villes.' },
            { text: 'désindustrialisation', why: 'Elle désigne le recul de l’industrie.' },
          ],
          bulles: [
            'Relis la ligne 2 : des maisons s’éloignent du centre le long des routes.',
            'Pense à un mot qui commence par « péri », qui veut dire autour.',
          ],
          quote: G_PERIURB,
          explain: 'La ville s’étend en périphérie.',
          src: PERIURB,
        },
      ],
    },
    {
      title: 'Une ville près de la frontière',
      lines: [
        'La ville fictive de Rochemont est située en France, près de la frontière.',
        'Des habitants de ses environs vont travailler dans une grande ville du pays voisin.',
        'Un aéroport et des trains rapides relient la métropole de Rochemont à d’autres métropoles.',
        'Elle accueille des services de haut niveau qui rayonnent sur sa région.',
      ],
      qs: [
        {
          q: 'Que montrent les trajets vers la ville du pays voisin ?',
          a: 'une ville étrangère peut exercer son influence sur des communes françaises',
          wrong: [
            {
              label: 'l’influence d’une ville s’arrête toujours à la frontière',
              why: 'Les actifs franchissent justement la frontière.',
            },
            {
              label: 'ces habitants ont tous changé de pays de résidence',
              why: 'Ils habitent les environs de Rochemont et vont seulement y travailler.',
            },
          ],
          bulles: [
            'Relis la ligne 2 : des habitants français travaillent dans le pays voisin.',
            'Demande-toi si l’influence d’une ville s’arrête forcément à la frontière.',
          ],
          quote: G_ETRANGER,
          explain: 'Dans une France mondialisée, les aires d’influence peuvent traverser les frontières.',
          src: ZONAGE,
        },
        {
          q: 'Quel rôle de métropole les services de haut niveau et les liaisons de Rochemont illustrent-ils ?',
          a: 'commander une région et la relier au reste du monde',
          wrong: [
            { label: 'isoler la région des échanges', why: 'L’aéroport et les trains relient au contraire la région.' },
            { label: 'se limiter à l’agriculture locale', why: 'Une métropole concentre des services de haut niveau.' },
          ],
          bulles: [
            'Relis les lignes 3 et 4 : transports rapides et services importants.',
            'Pense à deux rôles : diriger une région et la relier à d’autres lieux.',
          ],
          quote: G_METROPOLE,
          explain: 'Une métropole anime sa région et l’intègre au monde.',
          src: METROPOLE,
        },
        {
          q: 'Selon le programme, de quoi cette géographie des aires urbaines est-elle le signe ?',
          a: 'd’une France mondialisée',
          wrong: [
            {
              label: 'd’une France sans lien avec le monde',
              why: 'Les liaisons internationales de Rochemont montrent l’inverse.',
            },
            {
              label: 'd’une France surtout agricole',
              why: 'Le texte décrit des villes et leurs services, pas des champs.',
            },
          ],
          bulles: [
            'Rappelle-toi le titre du programme sur les aires urbaines.',
            'Observe les liens de Rochemont avec l’étranger, puis choisis le mot qui parle du monde.',
          ],
          quote: P_MONDIALISEE,
          explain: 'Le programme associe les aires urbaines à la mondialisation de la France.',
        },
      ],
      ecrire: [
        {
          q: 'Écris le nom du processus qui concentre habitants et activités dans des villes comme Rochemont.',
          accepted: ['métropolisation', 'la métropolisation', 'metropolisation', 'la metropolisation'],
          traps: [
            { text: 'périurbanisation', why: 'Elle étend la ville autour d’elle.' },
            { text: 'reconversion', why: 'Elle change les activités d’un territoire.' },
          ],
          bulles: [
            'Relis les lignes 3 et 4 : Rochemont est appelée une métropole.',
            'Construis le nom du processus à partir de ce mot.',
          ],
          quote: G_METROPOLISATION,
          explain: 'Les grandes villes concentrent les activités.',
          src: METROPOLISATION,
        },
      ],
    },
  ],
};

// ——— Notion 2 : les espaces productifs ———

const espacesProductifs: Notion = {
  classe: CLASSE,
  id: 'g3-espaces-productifs',
  title: 'Les espaces productifs et leurs évolutions',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'savais-tu',
      text: 'En 2020, la France comptait 55 pôles de compétitivité, dont un à La Réunion.',
      source: COMPETITIVITE,
      citation: G_55,
    },
  ],
  hint: 'Demande-toi ce qu’on y produit (usines, champs, tourisme, bureaux) et ce qui change.',
  memo: [
    'Un **espace productif** est organisé pour produire : industrie, agriculture, tourisme ou affaires.',
    'La **désindustrialisation** fait reculer l’industrie ; la **reconversion** lance d’autres activités, parfois sur une **friche**.',
    'La ville et la **mondialisation** changent leur carte ; les **technopôles** attirent la recherche.',
  ],
  faits: [
    {
      q: 'Qu’est-ce qu’un espace productif ?',
      a: 'un lieu organisé par des activités productives liées entre elles',
      wrong: [
        {
          label: 'un espace réservé aux seuls logements',
          why: 'Un espace résidentiel loge : il ne se définit pas par la production.',
        },
        {
          label: 'un espace sans aucune activité humaine',
          why: 'Un espace productif est au contraire organisé par des activités.',
        },
        {
          label: 'une frontière entre deux États',
          why: 'Une frontière sépare ; elle ne désigne pas un ensemble d’activités.',
        },
      ],
      gap: ['Un espace productif est lié à un ensemble d’activités ', ' fonctionnant en système.', ['productives']],
      choix: ['productives', 'résidentielles', 'scolaires'],
      bulles: [
        'Regarde le mot « productif » : il vient du verbe produire.',
        'Pense à des usines, des champs ou des bureaux qui travaillent les uns avec les autres.',
      ],
      quote: G_PRODUCTIF,
      explain: 'On regarde un territoire à travers ce qu’il produit et les liens entre ces activités.',
      src: PRODUCTIF,
    },
    {
      q: 'Quels types d’espaces productifs le programme cite-t-il ?',
      a: 'industriels, agricoles, touristiques et d’affaires',
      wrong: [
        { label: 'uniquement des espaces agricoles', why: 'L’agriculture n’est qu’un des quatre types cités.' },
        { label: 'uniquement des espaces industriels', why: 'L’industrie n’est qu’un des quatre types cités.' },
        {
          label: 'résidentiels, scolaires et sportifs',
          why: 'Ces lieux ne se définissent pas par la production étudiée ici.',
        },
      ],
      gap: [
        'Les espaces productifs peuvent être à dominante industrielle, agricole, touristique ou d’',
        '.',
        ['affaires'],
      ],
      choix: ['affaires', 'habitation', 'enseignement'],
      bulles: [
        'Pense à quatre façons de produire ou de rendre service sur un territoire.',
        'Compte : l’usine, la ferme, les vacances, puis les bureaux des entreprises.',
      ],
      quote: P_MUTATIONS,
      explain: 'Le thème étudie les mutations de ces quatre grandes dominantes.',
    },
    {
      q: 'Avec quels deux processus les mutations des espaces productifs sont-elles liées, selon le programme ?',
      a: 'l’urbanisation et la mondialisation',
      wrong: [
        {
          label: 'la déprise agricole et l’exode rural',
          why: 'Ces mots parlent du recul des campagnes, pas des deux processus cités ici.',
        },
        {
          label: 'la colonisation et l’exode rural du XIXe siècle',
          why: 'Le sujet porte sur la France contemporaine.',
        },
        {
          label: 'la fin des échanges et le retour à l’autarcie',
          why: 'C’est l’inverse : les échanges se sont intensifiés.',
        },
      ],
      gap: ['Les espaces productifs sont redessinés par l’urbanisation et la ', '.', ['mondialisation']],
      choix: ['mondialisation', 'déprise', 'reconversion'],
      bulles: [
        'Pense à deux grands changements : les villes grandissent et les pays échangent davantage.',
        'Cherche les deux mots qui les nomment, l’un tiré de « urbain », l’autre de « monde ».',
      ],
      quote: P_MUTATIONS,
      explain: 'Villes et échanges mondiaux déplacent les activités et transforment les lieux de production.',
    },
    {
      q: 'Que désigne la désindustrialisation ?',
      a: 'la destruction d’emplois industriels ou le recul de l’industrie',
      wrong: [
        { label: 'la création massive d’usines nouvelles', why: 'Le préfixe « dés » indique un recul.' },
        { label: 'le repeuplement des campagnes', why: 'C’est la renaissance rurale.' },
        { label: 'l’étalement des villes', why: 'C’est la périurbanisation.' },
      ],
      gap: ['La désindustrialisation désigne le ', ' de l’activité industrielle ou de l’emploi industriel.', ['recul']],
      choix: ['recul', 'développement', 'transport'],
      bulles: [
        'Observe le mot : « dés », puis « industrie ».',
        'Rappelle-toi que « dés » indique un recul, comme dans « désordre » ou « désarmer ».',
      ],
      quote: G_DESINDUS,
      explain: 'L’industrie perd des emplois ou de la place dans l’économie.',
      src: DESINDUS,
    },
    {
      q: 'La désindustrialisation est notamment liée à quel phénomène ?',
      a: 'l’ouverture des échanges mondiaux',
      wrong: [
        {
          label: 'la disparition de la concurrence entre pays',
          why: 'La concurrence s’est au contraire accrue avec l’ouverture.',
        },
        {
          label: 'la fermeture des frontières au commerce',
          why: 'C’est l’inverse : les marchandises circulent davantage entre les pays.',
        },
        {
          label: 'la hausse des surfaces cultivées',
          why: 'Les champs n’expliquent pas la perte d’emplois dans les usines.',
        },
      ],
      gap: ['La désindustrialisation est une conséquence de l’ouverture des échanges ', '.', ['mondiaux']],
      choix: ['mondiaux', 'locaux', 'agricoles'],
      bulles: [
        'Imagine une usine française qui ferme, car le produit vient désormais d’un autre pays.',
        'Cherche la réponse qui parle d’échanges entre les pays.',
      ],
      quote: G_OUVERTURE,
      explain: 'La concurrence avec des pays aux salaires plus bas pèse sur certaines industries.',
      src: DESINDUS,
    },
    {
      q: 'Comment appelle-t-on la transformation des activités d’un territoire pour l’adapter à un nouvel environnement ?',
      a: 'la reconversion',
      wrong: [
        {
          label: 'la désindustrialisation',
          why: 'Elle désigne un recul ; la reconversion répond par d’autres activités.',
        },
        { label: 'la périurbanisation', why: 'Elle étend la ville en périphérie.' },
        { label: 'la métropolisation', why: 'Elle désigne la concentration dans les grandes villes.' },
      ],
      gap: [
        'La ',
        ' transforme les activités d’un territoire pour l’adapter à un nouveau contexte.',
        ['reconversion', 'conversion'],
      ],
      choix: ['reconversion', 'déprise', 'métropolisation'],
      bulles: [
        'Repère l’idée : un territoire change d’activités.',
        'Pense à une ancienne ville minière qui accueille des bureaux. Retiens que « re » veut dire à nouveau.',
      ],
      quote: G_RECONVERSION,
      explain: 'Un ancien bassin industriel peut se tourner vers de nouvelles activités.',
      src: RECONVERSION,
    },
    {
      q: 'Qu’est-ce qu’une friche ?',
      a: 'un terrain qui a perdu sa fonction',
      wrong: [
        { label: 'un terrain qui vient d’être bâti', why: 'Un terrain neuf a une fonction, il n’est pas à l’abandon.' },
        {
          label: 'une zone protégée par un parc national',
          why: 'Un parc protège un espace : ce n’est pas un abandon.',
        },
        { label: 'un centre commercial très fréquenté', why: 'Il remplit pleinement sa fonction.' },
      ],
      gap: ['Une friche est un terrain qui a perdu sa ', ' ou sa vocation.', ['fonction']],
      choix: ['fonction', 'frontière', 'altitude'],
      bulles: [
        'Imagine une usine fermée, aux vitres cassées, entourée d’herbes.',
        'Demande-toi à quoi sert encore ce terrain.',
      ],
      quote: G_FRICHE,
      explain: 'Une usine fermée peut laisser une friche, qu’on peut ensuite réaménager.',
      src: FRICHE,
    },
    {
      q: 'Qu’est-ce qu’un technopôle ?',
      a: 'un site qui réunit des activités à technologies innovantes',
      wrong: [
        {
          label: 'une région agricole spécialisée dans le blé',
          why: 'Le technopôle concerne la recherche et les technologies, non les cultures.',
        },
        {
          label: 'un port réservé aux pétroliers',
          why: 'Le technopôle concerne la recherche et l’innovation, pas le transport du pétrole.',
        },
        { label: 'un parc national de montagne', why: 'Un parc protège la nature.' },
      ],
      gap: ['Un technopôle réunit des activités qui recourent à des technologies ', '.', ['innovantes']],
      choix: ['innovantes', 'anciennes', 'agricoles'],
      bulles: [
        'Observe le mot : « techno » rappelle la technologie.',
        'Imagine des laboratoires et des entreprises nouvelles installés côte à côte.',
      ],
      quote: G_TECHNOPOLE,
      explain: 'Universités, centres de recherche et entreprises y sont rapprochés, souvent en périphérie de ville.',
      src: TECHNOPOLE,
    },
    {
      q: 'Quels acteurs un pôle de compétitivité, labellisé (reconnu officiellement) par l’État, réunit-il ?',
      a: 'des entreprises, des unités de recherche et de formation et des organismes publics',
      wrong: [
        { label: 'seulement des agriculteurs voisins', why: 'Le réseau réunit des acteurs plus divers.' },
        {
          label: 'seulement des touristes étrangers',
          why: 'Ce ne sont pas des acteurs de la recherche ni des entreprises.',
        },
        {
          label: 'des communes sans aucune activité',
          why: 'Un pôle de compétitivité vise justement l’activité et l’innovation.',
        },
      ],
      gap: [
        'Un pôle de compétitivité est un réseau d’entreprises, de recherche et d’organismes publics, labellisé par l’',
        '.',
        ['État'],
      ],
      choix: ['État', 'Europe', 'université'],
      bulles: [
        'Repère le mot « réseau » : plusieurs sortes d’acteurs travaillent ensemble.',
        'Pense à ceux qui fabriquent, à ceux qui cherchent, à ceux qui forment et aux services publics.',
      ],
      quote: G_COMPETITIVITE,
      explain: 'Ces acteurs se regroupent sur un domaine d’avenir.',
      src: COMPETITIVITE,
    },
    {
      q: 'Dans la filière agroalimentaire, qu’appelle-t-on les activités d’aval ?',
      a: 'la transformation et le conditionnement, la logistique et la vente',
      wrong: [
        {
          label: 'la fourniture d’engrais et de semences',
          why: 'Les fournisseurs se situent en amont, avant la production agricole.',
        },
        {
          label: 'le travail des champs seulement',
          why: 'La production agricole est au centre de la filière, pas en aval.',
        },
        { label: 'les services vétérinaires', why: 'Ils se situent en amont.' },
      ],
      gap: [
        'Après la production agricole, l’',
        ' de la filière transforme, transporte et vend les produits.',
        ['aval'],
      ],
      choix: ['aval', 'amont', 'pôle'],
      bulles: [
        'Imagine un fleuve : l’amont est avant, l’aval est après.',
        'Place les champs au milieu. Cherche ce qui arrive au blé après la récolte.',
      ],
      quote: G_AVAL,
      explain: 'La filière relie des fournisseurs, des agriculteurs, des transformateurs et des vendeurs.',
      src: AGRO,
    },
    {
      q: 'Que désigne l’industrie touristique ?',
      a: 'les productions et services destinés à répondre aux attentes du touriste',
      wrong: [
        { label: 'les usines qui fabriquent des machines agricoles', why: 'Elles ne s’adressent pas au touriste.' },
        {
          label: 'les seuls monuments anciens',
          why: 'Les monuments sont des ressources ; l’industrie touristique réunit les services autour.',
        },
        { label: 'les navettes quotidiennes vers le travail', why: 'Ce sont des mobilités pendulaires.' },
      ],
      gap: ['Voyagistes, hébergements et restaurants répondent aux attentes du ', '.', ['touriste']],
      choix: ['touriste', 'navetteur', 'agriculteur'],
      bulles: [
        'Imagine tout ce dont une famille a besoin en vacances.',
        'Pense au transport, au lit, au repas et aux visites.',
      ],
      quote: G_TOURISTIQUE,
      explain: 'Transport, hébergement et restauration forment un véritable système productif.',
      src: INDUS_TOURISME,
    },
  ],
  paires3: [
    ['désindustrialisation', 'recul de l’industrie'],
    ['reconversion', 'transformation des activités d’un territoire'],
    ['technopôle', 'site réunissant recherche et entreprises innovantes'],
  ],
  paires5: [
    ['friche', 'terrain qui a perdu sa fonction'],
    ['pôle de compétitivité', 'réseau d’entreprises et de recherche labellisé par l’État'],
    ['quartier d’affaires', 'espace d’activités à très forte valeur ajoutée financière'],
    ['filière agroalimentaire', 'chaîne qui relie fournisseurs, agriculteurs, transformateurs et vendeurs'],
    ['industrie touristique', 'productions et services pour les touristes'],
  ],
  ordre: [
    'fournir des semences et des engrais',
    'cultiver les champs',
    'transformer et conditionner les produits',
    'vendre les produits aux clients',
  ],
  consigne: {
    prompt: 'Remets dans l’ordre les étapes d’une filière agroalimentaire, de l’amont vers l’aval.',
    hint: 'Pense à ce qui doit exister avant de pouvoir récolter, puis après.',
    why: 'L’amont fournit l’agriculteur ; la production agricole est au centre ; l’aval transforme puis commercialise.',
    fin: 'Retiens que la première étape est',
    bulles: [
      'Cherche d’abord ce qu’il faut à l’agriculteur avant de semer.',
      'Range ensuite : semences et engrais, champs, transformation, puis vente.',
    ],
    quote: G_AMONT,
    src: AGRO,
  },
  libres: [
    {
      q: 'comment appelle-t-on un site, souvent périurbain, qui réunit universités, recherche et entreprises innovantes ?',
      accepted: [
        'technopôle',
        'technopole',
        'un technopôle',
        'le technopôle',
        'un technopole',
        'le technopole',
        'technopôles',
      ],
      traps: [
        { text: 'friche', why: 'Une friche est un terrain qui a perdu sa fonction.' },
        { text: 'banlieue', why: 'La banlieue désigne des communes autour d’une ville-centre.' },
      ],
      bulles: [
        'Repère les indices : recherche, université et entreprises nouvelles au même endroit.',
        'Pense à un mot qui commence comme « technologie ».',
      ],
      quote: G_TECHNOPOLE,
      explain: 'Recherche, université et entreprises innovantes y sont réunies.',
      src: TECHNOPOLE,
    },
    {
      q: 'comment appelle-t-on un terrain, par exemple une ancienne usine, qui a perdu sa fonction ?',
      accepted: ['friche', 'une friche', 'la friche', 'friche industrielle', 'une friche industrielle'],
      traps: [
        { text: 'technopôle', why: 'Un technopôle réunit recherche et entreprises : il est actif.' },
        { text: 'reconversion', why: 'La reconversion est la transformation qui peut suivre l’abandon.' },
      ],
      bulles: [
        'Imagine un terrain où plus personne ne travaille.',
        'Cherche le nom de ce terrain abandonné, et non celui de sa future transformation.',
      ],
      quote: G_FRICHE,
      explain: 'La friche attend souvent un nouvel usage.',
      src: FRICHE,
    },
    {
      q: 'quel mot désigne le recul de l’activité industrielle ou la destruction d’emplois industriels ?',
      accepted: ['désindustrialisation', 'desindustrialisation', 'la désindustrialisation', 'une désindustrialisation'],
      traps: [
        { text: 'reconversion', why: 'La reconversion développe de nouvelles activités après un recul.' },
        { text: 'industrialisation', why: 'L’industrialisation est le développement de l’industrie, l’inverse.' },
      ],
      bulles: [
        'Repère les mots « recul » et « industriel ».',
        'Construis un mot avec « dés », qui indique un recul, devant le nom de l’activité.',
      ],
      quote: G_DESINDUS,
      explain: 'Le préfixe « dés » signale que l’industrie recule.',
      src: DESINDUS,
    },
  ],
  docs: [
    {
      title: 'Le bassin de Ferrange',
      lines: [
        'À Ferrange, ville fictive, les hauts-fourneaux ont fermé il y a des dizaines d’années.',
        'De vastes bâtiments sont restés vides pendant des années.',
        'Aujourd’hui, une école d’ingénieurs et des entreprises du numérique y sont installées.',
      ],
      qs: [
        {
          q: 'Quel phénomène la fermeture des hauts-fourneaux illustre-t-elle ?',
          a: 'la désindustrialisation',
          wrong: [
            { label: 'la périurbanisation', why: 'Elle étend la ville ; le texte parle de la fermeture d’usines.' },
            { label: 'la renaissance rurale', why: 'Elle concerne le repeuplement des campagnes.' },
          ],
          bulles: [
            'Relis la ligne 1 : les hauts-fourneaux, de grands fours à métal, ont fermé.',
            'Demande-toi si l’industrie avance ou recule.',
          ],
          quote: G_DESINDUS,
          explain: 'Les emplois et l’activité industrielle reculent.',
          src: DESINDUS,
        },
        {
          q: 'Avant l’arrivée des nouvelles activités, comment qualifier les bâtiments vides ?',
          a: 'des friches industrielles',
          wrong: [
            { label: 'des technopôles', why: 'Vides et sans activité, ils ne réunissent ni recherche ni entreprises.' },
            { label: 'des quartiers d’affaires', why: 'Aucune activité financière ne s’y concentre.' },
          ],
          bulles: [
            'Relis la ligne 2 : les bâtiments sont vides depuis des années.',
            'Cherche le nom d’un terrain qui a perdu son usage.',
          ],
          quote: G_FRICHE,
          explain: 'Ils ont perdu leur fonction.',
          src: FRICHE,
        },
        {
          q: 'Comment nommer la transformation qui a installé école et entreprises sur le site ?',
          a: 'une reconversion',
          wrong: [
            { label: 'une désindustrialisation', why: 'La désindustrialisation est le recul qui a précédé.' },
            { label: 'une déprise agricole', why: 'Il ne s’agit pas de terres cultivées.' },
          ],
          bulles: [
            'Compare la ligne 1 et la ligne 3 : les activités ont changé.',
            'Cherche le mot qui dit qu’un territoire se tourne vers autre chose.',
          ],
          quote: G_RECONVERSION,
          explain: 'Le territoire change d’activités pour s’adapter.',
          src: RECONVERSION,
        },
      ],
      ecrire: [
        {
          q: 'Écris le nom du changement d’activités qu’a connu le site après la fermeture.',
          accepted: [
            'reconversion',
            'la reconversion',
            'une reconversion',
            'conversion',
            'la conversion',
            'une conversion',
            'reconversion industrielle',
            'une reconversion industrielle',
          ],
          traps: [
            { text: 'désindustrialisation', why: 'C’est le recul qui a précédé le changement.' },
            { text: 'friche', why: 'La friche est le terrain abandonné, avant le changement.' },
          ],
          bulles: [
            'Compare la ligne 2 et la ligne 3 : le site vide a repris vie.',
            'Construis un mot avec « re », qui veut dire à nouveau.',
          ],
          quote: G_RECONVERSION,
          explain: 'Le site se tourne vers d’autres activités.',
          src: RECONVERSION,
        },
      ],
    },
    {
      title: 'La plaine de Beaulieu',
      lines: [
        'Dans la plaine fictive de Beaulieu, des agriculteurs cultivent de grandes parcelles.',
        'Une coopérative leur vend semences et engrais.',
        'Leur récolte est transformée dans une usine voisine puis vendue dans le monde.',
      ],
      qs: [
        {
          q: 'Quelle activité de la filière se situe en aval des champs ?',
          a: 'la transformation de la récolte',
          wrong: [
            { label: 'la vente de semences', why: 'Elle intervient avant la culture : c’est l’amont.' },
            { label: 'la vente d’engrais', why: 'Les engrais sont fournis avant la production : amont.' },
          ],
          bulles: [
            'Repère les champs au milieu de la filière, puis lis la ligne 3.',
            'Cherche ce qui arrive après la récolte, et non avant.',
          ],
          quote: G_AVAL,
          explain: 'L’aval vient après la production agricole.',
          src: AGRO,
        },
        {
          q: 'Que montre la vente de la récolte dans le monde ?',
          a: 'l’espace productif est relié à la mondialisation',
          wrong: [
            { label: 'la plaine vit sans échanges', why: 'La récolte est vendue au loin.' },
            { label: 'l’agriculture a disparu', why: 'Les agriculteurs cultivent toujours de grandes parcelles.' },
          ],
          bulles: [
            'Relis la ligne 3 : où la récolte est-elle vendue ?',
            'Pense au mot qui parle d’échanges entre tous les pays.',
          ],
          quote: P_MUTATIONS,
          explain: 'La mondialisation redessine la géographie des espaces productifs.',
        },
        {
          q: 'De quel type d’espace productif cette plaine relève-t-elle d’abord ?',
          a: 'un espace productif à dominante agricole',
          wrong: [
            { label: 'un espace à dominante d’affaires', why: 'Le texte ne décrit ni bureaux ni finance.' },
            { label: 'un espace à dominante touristique', why: 'Aucun visiteur ni hébergement n’est cité.' },
          ],
          bulles: [
            'Relis les lignes 1 et 2 : que fait-on sur les grandes parcelles ?',
            'Choisis la dominante, c’est-à-dire l’activité principale du lieu.',
          ],
          quote: P_MUTATIONS,
          explain: 'La culture des champs organise ce territoire, avec des industries autour.',
        },
      ],
      ecrire: [
        {
          q: 'Écris le nom de la partie de la filière où se place la coopérative, avant les champs.',
          accepted: ['amont', 'l’amont', 'en amont', 'à l’amont'],
          traps: [
            { text: 'aval', why: 'L’aval vient après la récolte.' },
            { text: 'pôle', why: 'Le pôle est le cœur d’une aire autour d’une ville.' },
          ],
          bulles: [
            'Relis la ligne 2 : semences et engrais servent avant la récolte.',
            'Pense à un fleuve : trouve le mot pour la partie située avant.',
          ],
          quote: G_AMONT,
          explain: 'Les fournisseurs interviennent avant la production.',
          src: AGRO,
        },
      ],
    },
    {
      title: 'Deux quartiers de Sellac',
      lines: [
        'À Sellac, métropole fictive, des tours abritent les sièges de banques et d’entreprises.',
        'En périphérie, un parc réunit des laboratoires, une université et de jeunes entreprises de haute technologie.',
        'Au bord du lac voisin, hôtels et restaurants accueillent des visiteurs.',
      ],
      qs: [
        {
          q: 'Quel espace productif les tours de banques représentent-elles ?',
          a: 'un quartier d’affaires',
          wrong: [
            { label: 'une friche', why: 'Un espace plein d’activités n’est pas abandonné.' },
            { label: 'un espace agricole', why: 'Les tours n’accueillent pas de cultures.' },
          ],
          bulles: [
            'Relis la ligne 1 : des tours abritent des banques et des sièges d’entreprises.',
            'Pense au nom d’un quartier où l’on travaille dans la finance.',
          ],
          quote: G_CBD,
          explain: 'Les activités financières à forte valeur ajoutée s’y concentrent.',
          src: CBD,
        },
        {
          q: 'Comment appeler le parc de laboratoires et d’entreprises innovantes ?',
          a: 'un technopôle',
          wrong: [
            { label: 'un bassin céréalier', why: 'On n’y cultive pas de céréales.' },
            {
              label: 'une station balnéaire',
              why: 'Une station balnéaire accueille des vacanciers au bord de la mer, pas des laboratoires.',
            },
          ],
          bulles: [
            'Relis la ligne 2 : laboratoires, université et jeunes entreprises sont réunis.',
            'Cherche un mot qui rappelle la technologie.',
          ],
          quote: G_TECHNOPOLE,
          explain: 'Recherche, université et entreprises innovantes y sont réunies.',
          src: TECHNOPOLE,
        },
        {
          q: 'À quelle dominante rattacher les hôtels et restaurants du lac ?',
          a: 'la dominante touristique',
          wrong: [
            { label: 'la dominante industrielle', why: 'Aucune usine n’est citée au bord du lac.' },
            { label: 'la dominante agricole', why: 'Les hôtels n’assurent pas de production agricole.' },
          ],
          bulles: [
            'Relis la ligne 3 : hôtels et restaurants reçoivent des visiteurs.',
            'Demande-toi pour quel type de séjour ces visiteurs viennent.',
          ],
          quote: G_TOURISTIQUE,
          explain: 'Ces services répondent aux attentes des visiteurs.',
          src: INDUS_TOURISME,
        },
      ],
      ecrire: [
        {
          q: 'Écris le nom donné au parc de la ligne 2, avec ses laboratoires et ses jeunes entreprises.',
          accepted: [
            'technopôle',
            'un technopôle',
            'le technopôle',
            'technopole',
            'un technopole',
            'le technopole',
            'parc technologique',
            'un parc technologique',
          ],
          traps: [
            { text: 'friche', why: 'Ce parc est actif : il n’est pas abandonné.' },
            { text: 'quartier d’affaires', why: 'Le quartier d’affaires correspond aux tours des banques.' },
          ],
          bulles: [
            'Relis la ligne 2 : on y cherche et on y invente.',
            'Pense à un mot qui commence comme « technologie ».',
          ],
          quote: G_TECHNOPOLE,
          explain: 'Recherche et entreprises innovantes sont réunies.',
          src: TECHNOPOLE,
        },
      ],
    },
  ],
};

// ——— Notion 3 : les espaces de faible densité ———

const faibleDensite: Notion = {
  classe: CLASSE,
  id: 'g3-faible-densite',
  title: 'Les espaces de faible densité et leurs atouts',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'histoire',
      text: 'L’expression « diagonale du vide » a eu du succès à l’école, mais les géographes l’ont abandonnée.',
      source: DIAGONALE,
      citation: G_VIDE,
    },
  ],
  hint: 'Pense aux espaces peu peuplés, à la variété de leurs évolutions et à ce qu’ils offrent.',
  memo: [
    'Les espaces de **faible densité** sont les **espaces ruraux**, les montagnes et les lieux touristiques peu urbanisés.',
    'Certains connaissent la **déprise**, d’autres la **renaissance rurale**, avec des **néoruraux**.',
    'Retiens leurs atouts : agriculture, tourisme et accueil de nouveaux habitants.',
  ],
  faits: [
    {
      q: 'Quels espaces le programme range-t-il parmi les espaces de faible densité ?',
      a: 'les espaces ruraux, les montagnes et les secteurs touristiques peu urbanisés',
      wrong: [
        { label: 'les centres des métropoles', why: 'Un centre de métropole est très densément peuplé.' },
        { label: 'les banlieues très peuplées', why: 'Les banlieues font partie des agglomérations, à forte densité.' },
        { label: 'les quartiers d’affaires', why: 'Ils concentrent beaucoup d’activités en ville.' },
      ],
      gap: [
        'Espaces ruraux, ',
        ' et secteurs touristiques peu urbanisés sont des espaces de faible densité.',
        ['montagnes'],
      ],
      choix: ['montagnes', 'centres-villes', 'ports'],
      bulles: [
        'Repère l’expression « faible densité » : peu d’habitants sur une grande surface.',
        'Écarte les centres et les banlieues. Pense à la campagne et aux sommets.',
      ],
      quote: P_FAIBLE,
      explain: 'Ces trois types d’espaces ont en commun un peuplement peu dense.',
    },
    {
      q: 'Sous quel angle le programme demande-t-il d’étudier les espaces de faible densité ?',
      a: 'la diversité de leurs dynamiques et de leurs atouts',
      wrong: [
        { label: 'leur seul déclin', why: 'Le programme refuse de les voir uniquement comme des marges délaissées.' },
        { label: 'leur transformation en métropoles', why: 'Ce n’est pas l’angle proposé.' },
        {
          label: 'la seule histoire de leurs frontières',
          why: 'Le sujet porte sur leurs dynamiques actuelles et leurs atouts.',
        },
      ],
      gap: ['On étudie la diversité de leurs dynamiques et de leurs ', '.', ['atouts']],
      choix: ['atouts', 'frontières', 'langues'],
      bulles: [
        'Rappelle-toi que ces espaces ne changent pas tous de la même façon.',
        'Cherche la réponse qui parle de plusieurs évolutions et de points forts, appelés atouts.',
      ],
      quote: P_FAIBLE,
      explain: 'Ces espaces ne suivent pas tous la même trajectoire.',
    },
    {
      q: 'Parmi ces affirmations, laquelle correspond à la vision du programme ?',
      a: 'ils disposent de ressources productives et d’atouts variés',
      wrong: [
        { label: 'ils sont tous des marges délaissées', why: 'Le programme écarte cette vision trop simple.' },
        {
          label: 'ils n’ont aucune ressource productive',
          why: 'Agriculture, tourisme et accueil d’habitants sont des ressources.',
        },
        {
          label: 'ils n’attirent jamais de nouveaux habitants',
          why: 'L’accueil de nouveaux habitants est cité par le programme.',
        },
      ],
      gap: [
        'Les atouts sont notamment les activités agricoles, touristiques et l’accueil de nouveaux types d’',
        '.',
        ['habitants'],
      ],
      choix: ['habitants', 'usines', 'frontières'],
      bulles: [
        'Pense à une campagne avec des fermes, des gîtes et de nouvelles familles.',
        'Retiens que ces espaces ont des points forts, pas seulement des difficultés.',
      ],
      quote: P_ATOUTS,
      explain: 'Le programme invite à voir leurs ressources et pas seulement leurs difficultés.',
    },
    {
      q: 'Comment l’INSEE décrit-il les espaces ruraux au regard des espaces naturels ?',
      a: 'peu peuplés et peu artificialisés, mais pas pour autant naturels',
      wrong: [
        { label: 'des espaces totalement sauvages', why: 'Les sociétés les ont profondément transformés.' },
        { label: 'des espaces entièrement bâtis', why: 'Ils sont au contraire faiblement artificialisés.' },
        { label: 'des espaces sans aucun habitant', why: 'Ils sont peu peuplés, mais habités.' },
      ],
      gap: ['Les espaces ruraux sont peu artificialisés mais ne sont pas pour autant des espaces ', '.', ['naturels']],
      choix: ['naturels', 'urbains', 'maritimes'],
      bulles: [
        'Imagine un paysage de champs et de forêts exploitées, avec quelques villages.',
        'Retiens qu’un sol artificialisé est transformé, par exemple bétonné. Cherche une réponse nuancée.',
      ],
      quote: I_ARTIFICIEL,
      explain: 'Champs, forêts exploitées et villages montrent la marque des sociétés.',
      src: RURAL_INSEE,
    },
    {
      q: 'Que désigne la déprise agricole ?',
      a: 'le recul des surfaces cultivées',
      wrong: [
        { label: 'la hausse rapide des surfaces cultivées', why: 'La déprise désigne un recul.' },
        { label: 'l’arrivée de nombreux touristes', why: 'Le tourisme n’est pas la définition de la déprise.' },
        { label: 'la construction de lotissements', why: 'C’est la périurbanisation.' },
      ],
      gap: ['La déprise agricole signifie le recul des surfaces ', '.', ['cultivées', 'cultivees']],
      choix: ['cultivées', 'bâties', 'touristiques'],
      bulles: [
        'Observe l’expression : la déprise concerne ici l’agriculture.',
        'Imagine des champs qu’on ne laboure plus.',
      ],
      quote: G_DEPRISE,
      explain: 'Des terres sont abandonnées ou moins exploitées.',
      src: DEPRISE,
    },
    {
      q: 'Quel paysage caractérise la déprise ?',
      a: 'la friche',
      wrong: [
        { label: 'le quartier d’affaires', why: 'Il est lié à la concentration d’activités en ville.' },
        { label: 'le lotissement neuf', why: 'Un lotissement neuf traduit des arrivées.' },
        { label: 'la station de ski très fréquentée', why: 'La fréquentation n’est pas un signe d’abandon.' },
      ],
      gap: ['Les ', ', agricoles ou urbaines, sont les paysages de la déprise.', ['friches', 'friche']],
      choix: ['friches', 'tours', 'plages'],
      bulles: [
        'Imagine un ancien champ que plus personne n’entretient.',
        'Cherche le nom de ce terrain envahi par les herbes et les buissons.',
      ],
      quote: G_PAYSAGES,
      explain: 'Les terres abandonnées se couvrent de végétation spontanée.',
      src: DEPRISE,
    },
    {
      q: 'Qu’est-ce que la renaissance rurale ?',
      a: 'le repeuplement d’espaces ruraux',
      wrong: [
        { label: 'l’abandon définitif des campagnes', why: 'C’est l’inverse : des habitants y reviennent.' },
        { label: 'la disparition de l’agriculture', why: 'La renaissance rurale concerne la population.' },
        { label: 'la concentration dans les métropoles', why: 'C’est la métropolisation.' },
      ],
      gap: ['La renaissance rurale désigne le ', ' des espaces ruraux.', ['repeuplement']],
      choix: ['repeuplement', 'dépeuplement', 'bétonnage'],
      bulles: [
        'Observe le mot « renaissance » : naître à nouveau.',
        'Imagine un village où des familles reviennent et où une école rouvre.',
      ],
      quote: G_RENAISSANCE,
      explain: 'Après des décennies de baisse, la population de certaines campagnes remonte.',
      src: RENAISSANCE,
    },
    {
      q: 'Qui sont les néoruraux ?',
      a: 'de nouveaux habitants des communes rurales venus de communes urbaines',
      wrong: [
        {
          label: 'des agriculteurs qui quittent la campagne pour la ville',
          why: 'Le préfixe « néo » indique de nouveaux arrivants dans le rural.',
        },
        { label: 'des touristes de passage une journée', why: 'Ils ne s’installent pas.' },
        { label: 'des habitants de toujours de la même ferme', why: 'Ils sont nouveaux et viennent de la ville.' },
      ],
      gap: ['Les néoruraux viennent de communes ', ' et s’installent dans des communes rurales.', ['urbaines']],
      choix: ['urbaines', 'insulaires', 'montagnardes'],
      bulles: [
        'Observe le mot : « néo » veut dire nouveau, « rural » veut dire de la campagne.',
        'Demande-toi d’où viennent ces nouveaux habitants.',
      ],
      quote: G_NEORURAUX,
      explain: 'Ces arrivées contribuent au repeuplement et peuvent transformer la vie locale.',
      src: NEORURAUX,
    },
    {
      q: 'Dans la montagne, par quoi s’expriment les contraintes ?',
      a: 'par le relief et par le climat',
      wrong: [
        { label: 'par la seule densité des villes', why: 'La contrainte de montagne tient au milieu.' },
        { label: 'par la seule frontière', why: 'Une frontière n’est pas la contrainte physique décrite.' },
        { label: 'par la présence de la mer', why: 'La mer ne caractérise pas la montagne.' },
      ],
      gap: ['En montagne, les contraintes viennent du relief et du ', '.', ['climat']],
      choix: ['climat', 'commerce', 'tourisme'],
      bulles: [
        'Imagine la vie dans un village de montagne en janvier.',
        'Pense à deux obstacles : la pente du terrain et le froid.',
      ],
      quote: G_MONTAGNE,
      explain: 'Pente et froid compliquent les activités ; les sociétés s’adaptent et en tirent aussi des atouts.',
      src: MONTAGNE,
    },
    {
      q: 'Selon l’INSEE, quelle activité est très présente dans le rural, en plus de l’agriculture et de l’industrie ?',
      a: 'le tourisme',
      wrong: [
        { label: 'la finance internationale', why: 'Elle se concentre dans les quartiers d’affaires.' },
        { label: 'les ports à conteneurs', why: 'Ils sont situés sur des littoraux très équipés.' },
        { label: 'les aéroports de correspondance', why: 'Ils sont associés aux métropoles.' },
      ],
      gap: ['Le ', ' est très présent dans le rural.', ['tourisme']],
      choix: ['tourisme', 'métro', 'port'],
      bulles: [
        'Imagine une campagne avec des gîtes, des sentiers et des visiteurs en été.',
        'Écarte les activités propres aux métropoles ou aux grands ports.',
      ],
      quote: I_TOURISME,
      explain: 'Le tourisme est un atout pour de nombreux espaces ruraux.',
      src: RURAL_INSEE,
    },
  ],
  paires3: [
    ['déprise agricole', 'recul des surfaces cultivées'],
    ['renaissance rurale', 'repeuplement de campagnes'],
    ['néoruraux', 'nouveaux habitants venus de la ville'],
  ],
  paires5: [
    ['agritourisme', 'activité touristique sur une exploitation agricole'],
    ['multifonctionnalité', 'plusieurs fonctions qui se côtoient'],
    ['friche agricole', 'terre cultivée laissée à l’abandon'],
    ['diagonale des faibles densités', 'bande peu peuplée du Nord-Est au Sud-Ouest'],
    ['économie présentielle', 'production pour les personnes présentes, habitants ou visiteurs'],
  ],
  libres: [
    {
      q: 'comment appelle-t-on les nouveaux habitants des communes rurales venus de la ville ?',
      accepted: [
        'néoruraux',
        'neoruraux',
        'néo-ruraux',
        'neo-ruraux',
        'les néoruraux',
        'les néo-ruraux',
        'des néoruraux',
        'des néo-ruraux',
        'néorural',
        'néo-rural',
      ],
      traps: [
        {
          text: 'navetteurs',
          why: 'Les navetteurs font des trajets quotidiens : le mot ne dit pas d’où ils viennent.',
        },
        { text: 'touristes', why: 'Les touristes séjournent sans s’installer.' },
      ],
      bulles: [
        'Repère les indices : de nouveaux habitants, venus de la ville, installés à la campagne.',
        'Construis un mot avec « néo », qui veut dire nouveau.',
      ],
      quote: G_NEORURAUX,
      explain: '« Néo » veut dire nouveau.',
      src: NEORURAUX,
    },
    {
      q: 'quel mot désigne le recul des surfaces cultivées dans un espace agricole ?',
      accepted: [
        'déprise',
        'deprise',
        'la déprise',
        'une déprise',
        'déprise agricole',
        'la déprise agricole',
        'une déprise agricole',
      ],
      traps: [
        { text: 'périurbanisation', why: 'Elle fait avancer la ville au contraire.' },
        { text: 'renaissance rurale', why: 'Elle désigne un repeuplement.' },
      ],
      bulles: [
        'Imagine des champs qu’on abandonne peu à peu.',
        'Cherche le nom du recul, et non celui du terrain abandonné.',
      ],
      quote: G_DEPRISE,
      explain: 'La déprise se lit dans les terres abandonnées.',
      src: DEPRISE,
    },
    {
      q: 'comment appelle-t-on une activité touristique ou de loisirs exercée au sein d’une exploitation agricole ?',
      accepted: ['agritourisme', 'agrotourisme', 'l’agritourisme', 'l’agrotourisme', 'agro-tourisme'],
      traps: [
        { text: 'tourisme balnéaire', why: 'Le balnéaire concerne les bords de mer.' },
        { text: 'agriculture vivrière', why: 'L’agriculture vivrière nourrit la famille ; ce n’est pas du tourisme.' },
      ],
      bulles: [
        'Imagine une ferme qui loue des chambres à des vacanciers.',
        'Mets deux idées dans un seul mot : l’agriculture et le tourisme.',
      ],
      quote: G_AGRITOURISME,
      explain: 'Gîte à la ferme ou vente directe apportent un revenu complémentaire.',
      src: AGRITOURISME,
    },
  ],
  docs: [
    {
      title: 'Le plateau de Montclar',
      lines: [
        'Au plateau fictif de Montclar, les terres les plus pentues ne sont plus cultivées.',
        'Les ronces gagnent les anciens champs.',
        'Depuis dix ans, des familles venues de la ville s’installent et ouvrent des ateliers.',
        'Une ferme propose des chambres et la vente de ses fromages aux visiteurs.',
      ],
      qs: [
        {
          q: 'Quel phénomène les terres laissées aux ronces montrent-elles ?',
          a: 'la déprise agricole',
          wrong: [
            { label: 'la périurbanisation', why: 'Le texte ne décrit pas la ville qui avance.' },
            { label: 'la désindustrialisation', why: 'Il s’agit de terres agricoles, pas d’usines.' },
          ],
          bulles: [
            'Relis les lignes 1 et 2 : les champs pentus sont abandonnés aux ronces.',
            'Cherche le mot qui désigne le recul des terres cultivées.',
          ],
          quote: G_DEPRISE,
          explain: 'La surface cultivée recule.',
          src: DEPRISE,
        },
        {
          q: 'Comment nommer les familles venues de la ville ?',
          a: 'des néoruraux',
          wrong: [
            { label: 'des touristes', why: 'Elles s’installent et travaillent sur place.' },
            { label: 'des navetteurs', why: 'Le texte ne mentionne aucun trajet vers une ville.' },
          ],
          bulles: [
            'Relis la ligne 3 : des familles quittent la ville pour s’installer ici.',
            'Cherche le nom des nouveaux habitants de la campagne.',
          ],
          quote: G_NEORURAUX,
          explain: 'De nouveaux habitants d’origine urbaine arrivent dans le rural.',
          src: NEORURAUX,
        },
        {
          q: 'Quelle activité associe la ferme, ses chambres et la vente aux visiteurs ?',
          a: 'l’agritourisme',
          wrong: [
            { label: 'la métropolisation', why: 'Elle concerne les grandes villes.' },
            {
              label: 'la désindustrialisation',
              why: 'La ferme développe une activité, elle n’est pas une industrie en recul.',
            },
          ],
          bulles: [
            'Relis la ligne 4 : la ferme loge et vend à des visiteurs.',
            'Pense à un mot qui réunit agriculture et tourisme.',
          ],
          quote: G_AGRITOURISME,
          explain: 'Une activité touristique s’ajoute à la production agricole.',
          src: AGRITOURISME,
        },
      ],
      ecrire: [
        {
          q: 'Écris le nom de l’activité de la ferme qui loge et sert des visiteurs.',
          accepted: [
            'agritourisme',
            'l’agritourisme',
            'de l’agritourisme',
            'agrotourisme',
            'l’agrotourisme',
            'agro-tourisme',
            'agri-tourisme',
          ],
          traps: [
            { text: 'déprise', why: 'La ferme développe une activité au lieu de reculer.' },
            { text: 'tourisme balnéaire', why: 'Le balnéaire concerne les bords de mer.' },
          ],
          bulles: [
            'Relis la ligne 4 : une ferme reçoit des visiteurs.',
            'Mets deux idées dans un seul mot : l’agriculture et le tourisme.',
          ],
          quote: G_AGRITOURISME,
          explain: 'La ferme ajoute le tourisme à sa production.',
          src: AGRITOURISME,
        },
      ],
    },
    {
      title: 'Une vallée de montagne',
      lines: [
        'Dans la vallée fictive de Haute-Roche, la pente et le froid limitent les cultures.',
        'En hiver, des visiteurs remplissent la station de ski.',
        'En été, des éleveurs vendent leurs produits aux randonneurs.',
        'Quelques entreprises et des artisans travaillent aussi sur place.',
      ],
      qs: [
        {
          q: 'D’après le texte, quelles contraintes la montagne impose-t-elle aux cultures ?',
          a: 'des contraintes de relief et de climat',
          wrong: [
            { label: 'des contraintes de frontière', why: 'Aucune frontière n’est citée.' },
            { label: 'une trop forte densité urbaine', why: 'La vallée est peu urbanisée.' },
          ],
          bulles: [
            'Relis la ligne 1 : repère la pente et le froid.',
            'Classe chacun : la pente concerne la forme du terrain, le froid concerne le temps.',
          ],
          quote: G_MONTAGNE,
          explain: 'La pente relève du relief, le froid du climat.',
          src: MONTAGNE,
        },
        {
          q: 'Quelle idée la diversité des activités de la vallée illustre-t-elle ?',
          a: 'la multifonctionnalité',
          wrong: [
            { label: 'la spécialisation dans une seule activité', why: 'Élevage, tourisme et artisanat coexistent.' },
            { label: 'la déprise totale', why: 'La vallée reste active toute l’année.' },
          ],
          bulles: [
            'Compte les activités des lignes 2, 3 et 4.',
            'Cherche le mot qui commence par « multi », qui veut dire plusieurs.',
          ],
          quote: G_MULTI,
          explain: 'Plusieurs fonctions se côtoient dans le même espace.',
          src: MULTI,
        },
        {
          q: 'Comment appeler l’économie qui produit des biens et des services pour les personnes présentes dans la vallée, visiteurs compris ?',
          a: 'une économie présentielle',
          wrong: [
            {
              label: 'une économie sans clients sur place',
              why: 'Les visiteurs et les habitants présents sont justement les clients.',
            },
            { label: 'une économie de quartier d’affaires', why: 'La vallée n’accueille pas de sièges financiers.' },
          ],
          bulles: [
            'Regarde qui achète : les habitants et les visiteurs présents dans la vallée.',
            'Cherche un mot de la même famille que « présent ».',
          ],
          quote: G_PRESENTIELLE,
          explain: 'On produit pour les personnes présentes, habitants comme visiteurs.',
          src: PRESENTIELLE,
        },
      ],
      ecrire: [
        {
          q: 'La vallée sert à l’élevage, au ski et à l’artisanat. Écris le nom de ce caractère.',
          accepted: [
            'multifonctionnalité',
            'la multifonctionnalité',
            'une multifonctionnalité',
            'multifonctionnalite',
            'la multifonctionnalite',
            'multi-fonctionnalité',
            'la multi-fonctionnalité',
          ],
          traps: [
            { text: 'spécialisation', why: 'La spécialisation désigne une seule activité dominante.' },
            { text: 'déprise', why: 'La vallée reste active.' },
          ],
          bulles: [
            'Compte les activités citées dans le texte.',
            'Construis un mot avec « multi », qui veut dire plusieurs.',
          ],
          quote: G_MULTI,
          explain: 'Plusieurs fonctions se côtoient.',
          src: MULTI,
        },
      ],
    },
    {
      title: 'Sur la carte de France',
      lines: [
        'Un professeur montre une bande de territoires peu peuplés qui traverse le pays.',
        'Elle va du Nord-Est au Sud-Ouest.',
        'Il précise qu’on trouve aussi de faibles densités ailleurs.',
        'Il refuse d’appeler cette bande « diagonale du vide ».',
      ],
      qs: [
        {
          q: 'Quel nom les géographes préfèrent-ils pour cette bande ?',
          a: 'la diagonale des faibles densités',
          wrong: [
            { label: 'la mégalopole', why: 'Une mégalopole est un réseau très dense de grandes villes.' },
            { label: 'la diagonale du vide', why: 'Cette expression est aujourd’hui abandonnée par les géographes.' },
          ],
          bulles: [
            'Relis les lignes 1 et 4 : la bande est peu peuplée, mais pas vide.',
            'Écarte l’expression que le professeur refuse.',
          ],
          quote: G_VIDE,
          explain: 'Le mot « vide » est trompeur : ces espaces sont habités.',
          src: DIAGONALE,
        },
        {
          q: 'Dans quelle direction la bande traverse-t-elle la France ?',
          a: 'du Nord-Est au Sud-Ouest',
          wrong: [
            { label: 'du Nord-Ouest au Sud-Est', why: 'Le texte dit Nord-Est vers Sud-Ouest.' },
            { label: 'd’est en ouest le long de la Méditerranée', why: 'La bande part du Nord-Est.' },
          ],
          bulles: [
            'Relis la ligne 2 : elle donne le départ et l’arrivée.',
            'Imagine la carte de France : pars du départ, puis va vers l’arrivée.',
          ],
          quote: G_DIAGONALE,
          explain: 'Repère-la sur un croquis du Nord-Est vers le Sud-Ouest.',
          src: DIAGONALE,
        },
        {
          q: 'Que faut-il retenir des autres régions françaises ?',
          a: 'des faibles densités existent aussi hors de la bande',
          wrong: [
            { label: 'toutes les autres régions sont très denses', why: 'Le texte affirme le contraire.' },
            { label: 'la bande est le seul espace rural', why: 'D’autres territoires peu peuplés existent.' },
          ],
          bulles: [
            'Relis la ligne 3 : le professeur précise un point sur le reste du pays.',
            'Choisis la phrase qui dit la même chose avec d’autres mots.',
          ],
          quote: G_AILLEURS,
          explain: 'La diagonale est une représentation simplifiée.',
          src: DIAGONALE,
        },
      ],
      ecrire: [
        {
          q: 'Écris le nom que les géographes donnent à cette bande, à la place de « diagonale du vide ».',
          accepted: [
            'diagonale des faibles densités',
            'la diagonale des faibles densités',
            'diagonale de faibles densités',
            'la diagonale de faibles densités',
            'diagonale de faible densité',
            'la diagonale de faible densité',
            'diagonale des faibles densites',
            'diagonale des faibles densité',
          ],
          traps: [
            { text: 'mégalopole', why: 'Une mégalopole est un réseau très dense de grandes villes.' },
            { text: 'diagonale du vide', why: 'Cette expression est abandonnée par les géographes.' },
          ],
          bulles: [
            'Relis la ligne 1 : la bande est peu peuplée.',
            'Garde le mot « diagonale » et remplace « vide » par une idée de peuplement.',
          ],
          quote: G_VIDE,
          explain: 'Le mot « vide » est trompeur.',
          src: DIAGONALE,
        },
      ],
    },
  ],
};

// ——— Notion 4 : le vocabulaire ———

const vocabulaire: Notion = {
  classe: CLASSE,
  id: 'g3-vocabulaire-territoires',
  title: 'Le vocabulaire des dynamiques territoriales',
  version: 2,
  guide: true,
  sens: [
    {
      type: 'metier',
      text: 'Les géographes préfèrent aujourd’hui parler de systèmes productifs ou d’espaces productifs.',
      source: SECTEURS,
      citation: G_SECTEURS,
    },
  ],
  hint: 'Regarde le début du mot. Demande-toi s’il s’agit d’un lieu, d’un trajet ou d’un changement.',
  memo: [
    'Repère les débuts de mots : « péri » veut dire autour, « dé » indique un recul, « multi » plusieurs.',
    'Au brevet, écris les mots exacts : **aire d’attraction**, **mobilité pendulaire**, **reconversion**.',
    'Ajoute **déprise** et **multifonctionnalité** à ta liste.',
  ],
  faits: [
    {
      q: 'Quel mot désigne un ensemble de communes au bâti continu, d’au moins 2 000 habitants ?',
      a: 'l’unité urbaine',
      wrong: [
        { label: 'la couronne', why: 'La couronne est définie par les trajets vers le pôle.' },
        { label: 'la friche', why: 'La friche est un terrain qui a perdu sa fonction.' },
        { label: 'la métropolisation', why: 'C’est un processus de concentration, pas un ensemble de communes.' },
      ],
      gap: ['Des communes au bâti continu, d’au moins 2 000 habitants, forment une unité ', '.', ['urbaine']],
      choix: ['urbaine', 'agricole', 'touristique'],
      bulles: [
        'Repère les critères : des constructions proches et au moins 2 000 habitants.',
        'Cherche un nom qui désigne une seule zone de ville, sans les communes éloignées.',
      ],
      quote: I_UNITE,
      explain: 'La continuité du bâti, avec le seuil de 200 mètres, définit l’unité urbaine.',
      src: UNITE_URBAINE,
    },
    {
      q: 'Comment appelle-t-on les communes d’une unité urbaine qui ne sont pas villes-centres ?',
      a: 'la banlieue',
      wrong: [
        { label: 'la couronne', why: 'La couronne est située autour du pôle, hors du bâti continu.' },
        { label: 'le technopôle', why: 'C’est un site d’innovation.' },
        { label: 'la friche', why: 'La friche n’est pas un ensemble de communes.' },
      ],
      gap: ['Les communes d’une unité urbaine qui ne sont pas villes-centres forment la ', '.', ['banlieue']],
      choix: ['banlieue', 'couronne', 'friche'],
      bulles: [
        'Imagine une grande ville et les communes collées contre elle.',
        'Cherche le nom de ces communes voisines, bâties sans coupure avec la ville-centre.',
      ],
      quote: I_BANLIEUE,
      explain: 'La banlieue complète la ville-centre dans le bâti continu.',
      src: BANLIEUE,
    },
    {
      q: 'Quel mot désigne les navettes quotidiennes entre domicile et travail ?',
      a: 'les mobilités pendulaires',
      wrong: [
        { label: 'les néoruraux', why: 'Ce sont des habitants, pas des trajets.' },
        { label: 'les migrations internationales', why: 'Une migration implique un changement de domicile.' },
        { label: 'la reconversion', why: 'C’est la transformation des activités d’un territoire.' },
      ],
      gap: ['La mobilité ', ', ou alternante, désigne les navettes domicile-travail.', ['pendulaire']],
      choix: ['pendulaire', 'agricole', 'résidentielle'],
      bulles: [
        'Imagine un trajet du matin et son retour le soir.',
        'Pense au balancier d’une horloge, appelé pendule.',
      ],
      quote: G_PENDULAIRE,
      explain: 'On parle aussi de mobilité alternante.',
      src: PENDULAIRE,
    },
    {
      q: 'Qu’est-ce que la multifonctionnalité d’un espace ?',
      a: 'plusieurs fonctions s’y côtoient',
      wrong: [
        { label: 'une seule activité y domine tout', why: 'C’est la spécialisation, le contraire.' },
        { label: 'aucune activité n’y existe', why: 'La multifonctionnalité suppose plusieurs activités.' },
        { label: 'l’espace est entièrement urbanisé', why: 'Elle ne dépend pas du taux d’urbanisation.' },
      ],
      gap: ['La multifonctionnalité désigne un espace où différentes ', ' se côtoient.', ['fonctions']],
      choix: ['fonctions', 'frontières', 'régions'],
      bulles: [
        'Observe le mot : « multi » veut dire plusieurs.',
        'Imagine un village qui produit, loge et accueille des visiteurs.',
      ],
      quote: G_MULTI,
      explain: 'Un village peut à la fois produire, loger et accueillir des visiteurs.',
      src: MULTI,
    },
    {
      q: 'Dans quel cas parle-t-on d’agritourisme ?',
      a: 'quand une activité touristique ou de loisirs a lieu sur une exploitation agricole',
      wrong: [
        { label: 'quand on visite un quartier d’affaires', why: 'Il n’y a pas d’exploitation agricole.' },
        { label: 'quand une usine ferme', why: 'Cela relève de la désindustrialisation.' },
        { label: 'quand des habitants font la navette vers la ville', why: 'Ce sont des mobilités pendulaires.' },
      ],
      gap: ['L’agritourisme est une activité de loisirs au sein d’une exploitation ', '.', ['agricole']],
      choix: ['agricole', 'minière', 'portuaire'],
      bulles: [
        'Observe le mot : « agri » rappelle l’agriculture.',
        'Imagine des vacanciers qui dorment dans une ferme.',
      ],
      quote: G_AGRITOURISME,
      explain: '« Agri » renvoie à l’agriculture.',
      src: AGRITOURISME,
    },
    {
      q: 'Quelle expression les géographes préfèrent-ils aux anciens « secteurs » pour étudier ce que produit un territoire ?',
      a: 'systèmes productifs ou espaces productifs',
      wrong: [
        { label: 'frontières naturelles', why: 'Les frontières ne décrivent pas la production.' },
        { label: 'zones sans activité', why: 'L’étude porte justement sur la production.' },
        { label: 'couronnes périurbaines', why: 'La couronne concerne les trajets autour d’un pôle.' },
      ],
      gap: ['Les géographes parlent aujourd’hui de systèmes productifs ou d’espaces ', '.', ['productifs']],
      choix: ['productifs', 'périurbains', 'protégés'],
      bulles: [
        'Rappelle-toi qu’on séparait les activités en trois secteurs.',
        'Cherche l’expression qui parle de ce que produit un territoire.',
      ],
      quote: G_SECTEURS,
      explain: 'Les activités se mêlent trop pour les séparer en trois secteurs seulement.',
      src: SECTEURS,
    },
    {
      q: 'Que signifie le terme « reconversion » pour un territoire ?',
      a: 'transformer ses activités pour s’adapter à un nouveau contexte',
      wrong: [
        {
          label: 'arrêter définitivement toute activité',
          why: 'La reconversion remplace les activités, elle ne les supprime pas toutes.',
        },
        { label: 'étendre la ville dans les champs', why: 'C’est la périurbanisation.' },
        { label: 'fixer une nouvelle frontière', why: 'La reconversion est économique.' },
      ],
      gap: ['La reconversion est la transformation des ', ' d’un territoire.', ['activités']],
      choix: ['activités', 'frontières', 'montagnes'],
      bulles: [
        'Observe le mot : « re » veut dire à nouveau.',
        'Imagine une région de mines qui accueille ensuite d’autres métiers.',
      ],
      quote: G_RECONVERSION,
      explain: '« Re » indique qu’on se tourne vers autre chose.',
      src: RECONVERSION,
    },
    {
      q: 'Dans l’ancien zonage en aires urbaines, quelle part des actifs d’une commune devait travailler dans le pôle ou ses communes attirées ?',
      a: 'au moins 40 %',
      wrong: [
        { label: 'au moins 15 %', why: '15 % est le seuil du zonage de 2020.' },
        { label: 'au moins 2 %', why: 'Le seuil était bien plus élevé.' },
        { label: '100 %', why: 'Une partie des actifs suffisait.' },
      ],
      gap: [
        'Avec l’ancien zonage, la couronne exigeait au moins ',
        ' % des actifs travaillant dans le pôle.',
        ['40', 'quarante'],
      ],
      bulles: [
        'Repère le mot « ancien » : le seuil de 2020 n’est pas le bon.',
        'Compare : l’ancien seuil était bien plus exigeant que 15 %.',
      ],
      quote: I_ANCIENNE,
      explain: 'L’ancien seuil (40 %) est plus exigeant que celui de 2020 (15 %).',
      src: AIRE_URBAINE,
    },
    {
      q: 'Quel secteur d’activité marque fortement le rural, avec l’agriculture, selon l’INSEE ?',
      a: 'l’industrie',
      wrong: [
        { label: 'la finance mondiale', why: 'Elle marque surtout les quartiers d’affaires.' },
        { label: 'le transport aérien international', why: 'Il n’est pas un marqueur du rural.' },
        { label: 'le commerce de luxe', why: 'Il marque surtout les grandes villes, pas la campagne.' },
      ],
      gap: ['L’agriculture et l’', ' sont des marqueurs forts du rural.', ['industrie']],
      choix: ['industrie', 'aviation', 'finance'],
      bulles: ['Pense qu’on trouve aussi des usines à la campagne.', 'Écarte les activités typiques des métropoles.'],
      quote: I_ACTIVITES,
      explain: 'Le rural n’est pas seulement agricole : l’industrie y compte.',
      src: RURAL_INSEE,
    },
  ],
  paires3: [
    ['périurbanisation', 'extension autour de la ville'],
    ['désindustrialisation', 'recul de l’industrie'],
    ['renaissance rurale', 'retour de population dans les campagnes'],
  ],
  paires5: [
    ['unité urbaine', 'communes au bâti continu d’au moins 2 000 habitants'],
    ['technopôle', 'site d’activités à technologies innovantes'],
    ['reconversion', 'nouvelles activités pour un territoire'],
    ['multifonctionnalité', 'plusieurs fonctions au même endroit'],
    ['déprise agricole', 'recul des surfaces cultivées'],
  ],
  libres: [
    {
      q: 'quel mot désigne la transformation des activités d’un territoire pour l’adapter à un nouveau contexte ?',
      accepted: [
        'reconversion',
        'conversion',
        'la reconversion',
        'la conversion',
        'une reconversion',
        'une conversion',
      ],
      traps: [
        { text: 'désindustrialisation', why: 'Elle désigne un recul ; le mot cherché désigne la transformation.' },
        { text: 'périurbanisation', why: 'Elle concerne l’extension des villes.' },
      ],
      bulles: [
        'Repère l’idée : un territoire change d’activités.',
        'Construis un mot avec « re », qui veut dire à nouveau.',
      ],
      quote: G_RECONVERSION,
      explain: 'La reconversion donne de nouvelles activités à un territoire.',
      src: RECONVERSION,
    },
    {
      q: 'comment nomme-t-on le caractère d’un espace qui sert à la fois à produire, loger et accueillir ?',
      accepted: [
        'multifonctionnalité',
        'multifonctionnalite',
        'la multifonctionnalité',
        'une multifonctionnalité',
        'multi-fonctionnalité',
      ],
      traps: [
        { text: 'spécialisation', why: 'La spécialisation est le contraire : une activité domine.' },
        { text: 'métropolisation', why: 'C’est la concentration dans les grandes villes.' },
      ],
      bulles: [
        'Imagine un lieu qui sert en même temps à plusieurs usages.',
        'Construis un mot avec « multi », qui veut dire plusieurs.',
      ],
      quote: G_MULTI,
      explain: '« Multi » veut dire plusieurs.',
      src: MULTI,
    },
    {
      q: 'comment appelle-t-on le repeuplement des campagnes après une période de recul ?',
      accepted: ['renaissance rurale', 'la renaissance rurale', 'une renaissance rurale'],
      traps: [
        { text: 'exode rural', why: 'L’exode rural est le départ des campagnes.' },
        { text: 'déprise', why: 'La déprise est un recul.' },
      ],
      bulles: [
        'Imagine des villages vidés où des familles reviennent.',
        'Cherche une expression en deux mots : naître à nouveau, à la campagne.',
      ],
      quote: G_RENAISSANCE,
      explain: 'Le mot « renaissance » image le retour d’habitants.',
      src: RENAISSANCE,
    },
  ],
  docs: [
    {
      title: 'Copie de brevet : le mot juste (1)',
      lines: [
        'Un élève écrit : « Les gens de la couronne vont chaque jour à la ville puis rentrent chez eux. »',
        'Le correcteur demande de remplacer cette longue phrase par le terme exact.',
      ],
      qs: [
        {
          q: 'Quel terme remplace la phrase de l’élève ?',
          a: 'les mobilités pendulaires',
          wrong: [
            { label: 'l’exode rural', why: 'L’exode est un départ durable, pas un aller-retour quotidien.' },
            { label: 'la reconversion', why: 'Elle concerne les activités d’un territoire.' },
          ],
          bulles: [
            'Relis la ligne 1 : les gens partent chaque jour, puis rentrent.',
            'Pense au mot qui rappelle le balancier d’une pendule.',
          ],
          quote: G_PENDULAIRE,
          explain: 'Le va-et-vient quotidien domicile-travail a un nom précis.',
          src: PENDULAIRE,
        },
      ],
      ecrire: [
        {
          q: 'L’élève parle de la couronne. Écris le nom de l’ensemble ville et banlieue qu’elle entoure.',
          accepted: [
            'pôle',
            'le pôle',
            'un pôle',
            'pole',
            'pôle d’emploi',
            'le pôle d’emploi',
            'pôle urbain',
            'le pôle urbain',
            'agglomération',
            'l’agglomération',
            'unité urbaine',
            'l’unité urbaine',
          ],
          traps: [
            { text: 'banlieue', why: 'La banlieue n’est qu’une partie de ce cœur.' },
            { text: 'périurbain', why: 'Le périurbain est autour de la ville, pas en son cœur.' },
          ],
          bulles: [
            'Rappelle-toi les deux parties d’une aire d’attraction.',
            'Cherche le nom de la partie que la couronne entoure.',
          ],
          quote: I_AIRE,
          explain: 'La couronne entoure le pôle.',
          src: AIRE_ATTRACTION,
        },
      ],
    },
    {
      title: 'Copie de brevet : le mot juste (2)',
      lines: [
        'Un élève écrit : « Des terres ne sont plus cultivées et le paysage se couvre de ronces. »',
        'Le correcteur attend le nom du phénomène.',
      ],
      qs: [
        {
          q: 'Quel terme nomme ce que décrit l’élève ?',
          a: 'la déprise agricole',
          wrong: [
            { label: 'la métropolisation', why: 'Elle concerne les grandes villes.' },
            { label: 'la multifonctionnalité', why: 'La phrase décrit un abandon, pas plusieurs fonctions.' },
          ],
          bulles: [
            'Relis la ligne 1 : des terres ne sont plus cultivées.',
            'Cherche le nom du recul, et non celui d’un processus de ville.',
          ],
          quote: G_DEPRISE,
          explain: 'La surface cultivée recule.',
          src: DEPRISE,
        },
      ],
      ecrire: [
        {
          q: 'Écris le nom des terrains abandonnés que les ronces recouvrent.',
          accepted: [
            'friche',
            'friches',
            'une friche',
            'des friches',
            'les friches',
            'friche agricole',
            'friches agricoles',
            'une friche agricole',
            'des friches agricoles',
            'les friches agricoles',
          ],
          traps: [
            { text: 'déprise', why: 'La déprise est le recul ; on demande ici le nom du terrain.' },
            { text: 'technopôle', why: 'Un technopôle est un site actif de recherche.' },
          ],
          bulles: [
            'Imagine un champ que plus personne n’entretient.',
            'Cherche le nom du terrain, et non celui du recul.',
          ],
          quote: G_PAYSAGES,
          explain: 'La friche est le paysage de la déprise.',
          src: DEPRISE,
        },
      ],
    },
    {
      title: 'Copie de brevet : le mot juste (3)',
      lines: [
        'Un élève écrit : « Autour d’un village, des maisons sont à la fois des logements, des gîtes et des ateliers. »',
        'Le correcteur attend le nom de ce caractère.',
      ],
      qs: [
        {
          q: 'Quel terme nomme le mélange de fonctions décrit ?',
          a: 'la multifonctionnalité',
          wrong: [
            { label: 'la désindustrialisation', why: 'Elle désigne un recul de l’industrie.' },
            { label: 'la mobilité pendulaire', why: 'La phrase ne décrit aucun déplacement quotidien.' },
          ],
          bulles: [
            'Relis la ligne 1 : compte les usages des maisons.',
            'Cherche un mot qui commence par « multi », qui veut dire plusieurs.',
          ],
          quote: G_MULTI,
          explain: 'Loger, accueillir et produire sont plusieurs fonctions réunies.',
          src: MULTI,
        },
      ],
      ecrire: [
        {
          q: 'Si des citadins s’installent dans ce village et ouvrent ces ateliers, comment les appelle-t-on ?',
          accepted: [
            'néoruraux',
            'des néoruraux',
            'les néoruraux',
            'neoruraux',
            'néo-ruraux',
            'des néo-ruraux',
            'les néo-ruraux',
            'neo-ruraux',
            'néorural',
            'néo-rural',
          ],
          traps: [
            { text: 'navetteurs', why: 'Les navetteurs font des trajets quotidiens vers leur travail.' },
            { text: 'touristes', why: 'Les touristes repartent après leur séjour.' },
          ],
          bulles: [
            'Repère l’indice : ils viennent de la ville pour habiter à la campagne.',
            'Construis un mot avec « néo », qui veut dire nouveau.',
          ],
          quote: G_NEORURAUX,
          explain: 'Ils viennent de la ville et s’installent à la campagne.',
          src: NEORURAUX,
        },
      ],
    },
  ],
};

export const NOTIONS: readonly Notion[] = [airesUrbaines, espacesProductifs, faibleDensite, vocabulaire];

export const SKILLS: readonly Skill[] = NOTIONS.map(notion);
