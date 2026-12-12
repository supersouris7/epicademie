import type { Skill } from '../types.ts';
import { notionGuidee, type NotionGuidee } from './vie-guide.ts';
import { P } from './vie-sources.ts';

/**
 * CM1, thème 2 « Se loger, travailler, se cultiver, avoir des loisirs en France » (lot ge-cm1-02, repassé par
 * rp-ge-cm1-02). Chaque fait cite sa source et la citation exacte (`vie-sources.ts`) ; les textes à lire du niveau 5
 * sont écrits pour l’exercice.
 */

type Piege = readonly [string, string];

/** Pièges d'une réponse écrite : [réponse tapée, explication]. */
const pieges = (...liste: readonly Piege[]) => liste.map(([text, why]) => ({ text, why }));

/** Écritures acceptées d'un nom, avec ou sans article. */
const avec = (articles: readonly string[], ...mots: string[]) => [
  ...mots,
  ...articles.flatMap((a) => mots.map((m) => a + m)),
];
const MASCULIN = ['un ', 'le '];
const FEMININ = ['une ', 'la '];
const VOYELLE = ['un ', 'l’'];

const IMMEUBLE = [
  ...avec(VOYELLE, 'immeuble'),
  'immeuble d’habitation',
  'un immeuble d’habitation',
  ...avec(FEMININ, 'résidence', 'residence'),
];
const GARE = [...avec(FEMININ, 'gare'), 'gare ferroviaire', 'la gare ferroviaire', 'gare SNCF', 'la gare SNCF'];
const STADE = [
  ...avec(MASCULIN, 'stade', 'stade d’athlétisme', 'stade d’athletisme'),
  ...avec(['au ', 'dans un ', 'dans le '], 'stade', 'stade d’athlétisme', 'stade d’athletisme'),
  'stade de sport',
  'terrain de sport',
  'un terrain de sport',
];
const CINEMA = [
  ...avec(MASCULIN, 'cinéma', 'cinema', 'ciné', 'cine'),
  ...avec(FEMININ, 'salle de cinéma', 'salle de cinema'),
];
const FONCTION = [...avec(FEMININ, 'fonction'), 'fonctions', 'les fonctions', 'sa fonction'];
const DEPLACEMENT = [
  ...avec(MASCULIN, 'déplacement', 'deplacement', 'trajet', 'parcours'),
  'se déplacer',
  'se deplacer',
  'se déplace',
  'elle se déplace',
  ...avec(FEMININ, 'mobilité', 'mobilite'),
];
const TOURISTE = [
  ...avec(['un ', 'une ', 'le ', 'la '], 'touriste'),
  ...avec(MASCULIN, 'vacancier'),
  ...avec(FEMININ, 'vacancière', 'vacanciere'),
  'touristes',
  'des touristes',
  'les touristes',
  'vacanciers',
  'des vacanciers',
  'les vacanciers',
];
const CAMPEUSE = [...TOURISTE, ...avec(MASCULIN, 'campeur'), ...avec(FEMININ, 'campeuse')];
const TEMPORAIRE = [
  'temporaire',
  'provisoire',
  'passagère',
  'passagere',
  'passager',
  'momentanée',
  'momentané',
  'saisonnière',
  'saisonniere',
  'saisonnier',
  'éphémère',
  'ephemere',
  'transitoire',
  'bref',
  'brève',
];
/** « De quelle façon ? » admet aussi l’adverbe, mais pas les mots qui disent seulement « court ». */
const DE_FACON_TEMPORAIRE = [
  ...TEMPORAIRE.filter((m) => !/^(passag|bref|brève)/.test(m)),
  'temporairement',
  'de façon temporaire',
  'provisoirement',
  'momentanément',
];
const COHABITATION = [...avec(FEMININ, 'cohabitation', 'co-habitation')];
const CAMPING = [...avec(MASCULIN, 'camping'), 'faire du camping', 'du camping'];
const APPARTEMENT = [...avec(VOYELLE, 'appartement', 'appart'), 'un appart'];
const LOISIRS = [
  'loisirs',
  'loisir',
  'des loisirs',
  'les loisirs',
  'un loisir',
  'activités de loisirs',
  'distractions',
  'des distractions',
  'divertissements',
  'des divertissements',
  'jeux',
  'des jeux',
  'les jeux',
];
const HABITER = ['habiter', 'habite', 'elle habite', 'habiter un lieu', 'vivre', 'vit', 'elle vit'];
const PRATIQUER = ['pratique', 'il pratique', 'pratiquer'];
const RESIDER = ['résider', 'resider', 'loger', 'se loger', 'demeurer'];
const QUOTIDIEN = ['quotidien', 'quotidienne', 'quotidiens', 'journalier', 'journalière'];
const USINE = [...avec(['une ', 'l’'], 'usine'), ...avec(FEMININ, 'fabrique', 'manufacture')];
const HOPITAL = [...avec(VOYELLE, 'hôpital', 'hopital'), 'à l’hôpital', 'centre hospitalier', 'un centre hospitalier'];
const BOULANGER = [...avec(MASCULIN, 'boulanger'), ...avec(FEMININ, 'boulangère', 'boulangere'), 'il est boulanger'];
const OUVRIER = [
  ...avec(['un ', 'l’'], 'ouvrier'),
  ...avec(['une ', 'l’'], 'ouvrière', 'ouvriere'),
  ...avec(FEMININ, 'monteuse', 'assembleuse', 'salariée', 'salariee'),
  ...avec(['une ', 'l’'], 'employée', 'employee'),
];
const PRODUCTION = [...avec(FEMININ, 'production'), 'de production'];

// ——— Notion 1 : les espaces urbains ———

const espacesUrbains: NotionGuidee = {
  id: 'gcm1-espaces-urbains',
  title: 'Les espaces urbains',
  memo: [
    'Un **espace urbain**, c’est un espace de la ville.',
    'Chaque lieu a une **fonction** : se loger, travailler ou s’amuser.',
    'Pour aller d’un lieu à l’autre, on fait un **déplacement**.',
  ],
  sens: {
    type: 'metier',
    text: 'Les géographes étudient les lieux avec des cartes et des photographies.',
    source: P.outils.source,
    citation: P.outils.quote,
  },
  faits: [
    {
      ...P.urbain,
      q: 'Le mot « urbain » parle de quel genre de lieu ?',
      a: 'de la ville',
      wrong: [
        { label: 'de la campagne', why: 'La campagne se dit « rural ». C’est le contraire d’urbain.' },
        { label: 'de la mer', why: 'La mer a ses mots à elle, comme « marin ».' },
        { label: 'de la montagne', why: 'La montagne se dit « montagnard », pas urbain.' },
      ],
      gap: ['Un espace urbain est un espace de ', ' (mot qui commence par v).', ['ville', 'la ville']],
      indice: 'Pense au contraire de « rural ».',
      etapes: ['Cherche le contraire de « rural ».', 'Élimine la campagne, la mer et la montagne.'],
    },
    {
      ...P.immeuble,
      q: 'En ville, quel bâtiment à plusieurs étages peut abriter des appartements ?',
      a: 'un immeuble',
      wrong: [
        { label: 'une gare', why: 'La gare sert à prendre le train.' },
        { label: 'un stade', why: 'Le stade sert à faire du sport.' },
        { label: 'un cinéma', why: 'Le cinéma sert à voir des films.' },
      ],
      gap: ['Un grand bâtiment à étages, avec des appartements, est un ', ' (mot qui commence par i).', ['immeuble']],
      indice: 'Pense à l’endroit où l’on se loge.',
      etapes: ['Cherche le bâtiment où l’on se loge.', 'Élimine les lieux de train, de sport et de films.'],
    },
    {
      ...P.gare,
      q: 'Dans quel lieu les voyageurs montent-ils dans le train ?',
      a: 'à la gare',
      wrong: [
        { label: 'au stade', why: 'Au stade, on fait du sport.' },
        { label: 'au cinéma', why: 'Au cinéma, on regarde des films.' },
        { label: 'dans un immeuble', why: 'Dans un immeuble, on se loge ou on travaille.' },
      ],
      gap: ['Pour prendre le train, les voyageurs vont à la ', ' (mot qui commence par g).', ['gare']],
      indice: 'Pense aux quais et aux voyageurs.',
      etapes: ['Imagine des voyageurs avec leurs valises.', 'Cherche le lieu où les trains s’arrêtent pour eux.'],
    },
    {
      ...P.stade,
      q: 'Quel lieu de la ville est un terrain aménagé pour le sport ?',
      a: 'le stade',
      wrong: [
        { label: 'la gare', why: 'La gare sert à prendre le train.' },
        { label: 'le cinéma', why: 'Au cinéma, on est assis devant un film.' },
        { label: 'l’immeuble', why: 'L’immeuble abrite des logements ou des bureaux.' },
      ],
      gap: ['Sur un grand terrain, pour courir et jouer au ballon, on va au ', ' (mot qui commence par s).', ['stade']],
      indice: 'Pense à un match de ballon.',
      etapes: ['Imagine un match avec des joueurs.', 'Cherche le lieu avec un grand terrain.'],
    },
    {
      ...P.cinema,
      q: 'Dans quelle salle de la ville projette-t-on des films ?',
      a: 'au cinéma',
      wrong: [
        { label: 'à la gare', why: 'La gare sert à prendre le train.' },
        { label: 'au stade', why: 'Le stade est un terrain de sport.' },
        { label: 'dans une usine', why: 'Dans une usine, on fabrique des objets.' },
      ],
      gap: [
        'La salle où l’on projette des films est un ',
        ' (mot qui commence par c).',
        ['cinéma', 'cinema', 'ciné', 'cine'],
      ],
      indice: 'Pense à un grand écran.',
      etapes: ['Imagine une salle sombre avec un grand écran.', 'Élimine les lieux de train, de sport et de travail.'],
    },
    {
      ...P.actes,
      q: 'Tu es à l’école. Tu veux aller au stade de ta ville, qui est loin. Que dois-tu faire ?',
      a: 'me déplacer',
      wrong: [
        { label: 'changer de logement', why: 'Aller au stade ne demande pas de déménager.' },
        { label: 'rester à l’école', why: 'Sans bouger, tu n’arrives pas au stade.' },
        { label: 'changer de ville', why: 'Le stade est ici dans ta ville : il suffit d’y aller.' },
      ],
      gap: [
        'Aller d’un lieu à un autre, c’est faire un ',
        ' (mot qui commence par dépl).',
        ['déplacement', 'deplacement'],
      ],
      indice: 'Pense à ce que font tes jambes ou le bus.',
      etapes: ['Compare les deux lieux : ils sont éloignés.', 'Cherche l’action qui permet d’aller de l’un à l’autre.'],
    },
    {
      ...P.fonctions,
      q: 'Le géographe note à quoi sert chaque lieu. Que note-t-il ?',
      a: 'la fonction du lieu',
      wrong: [
        { label: 'la couleur du lieu', why: 'La couleur ne dit pas à quoi sert un lieu.' },
        { label: 'la taille du lieu', why: 'La taille dit s’il est grand, pas à quoi il sert.' },
        { label: 'l’adresse du lieu', why: 'L’adresse dit où il est, pas à quoi il sert.' },
      ],
      gap: ['Ce à quoi sert un lieu s’appelle sa ', ' (mot qui commence par f).', ['fonction']],
      indice: 'Pense au rôle de l’école ou du marché.',
      etapes: ['Demande-toi : à quoi sert ce lieu ?', 'Élimine la couleur, la taille et l’adresse.'],
    },
    {
      ...P.outils,
      q: 'Quel outil le géographe utilise-t-il pour étudier une ville ?',
      a: 'une carte',
      wrong: [
        { label: 'une montre', why: 'Une montre donne l’heure, pas la place des lieux.' },
        { label: 'un thermomètre', why: 'Un thermomètre mesure la température.' },
        { label: 'une balance', why: 'Une balance sert à peser.' },
      ],
      gap: [
        'Le géographe étudie un lieu avec des cartes et des ',
        ' (mot qui commence par ph).',
        ['photographies', 'photos'],
      ],
      indice: 'Pense à ce qui montre où sont les lieux.',
      etapes: ['Cherche ce qui permet de voir un lieu.', 'Élimine les objets qui mesurent le temps ou le poids.'],
    },
  ],
  paires3: [
    ['Gare', 'Prendre le train'],
    ['Stade', 'Faire du sport'],
    ['Immeuble', 'Se loger'],
  ],
  paires5: [
    ['Gare', 'Prendre le train'],
    ['Stade', 'Faire du sport'],
    ['Immeuble', 'Se loger'],
    ['Cinéma', 'Voir un film'],
    ['Carte', 'Montrer où sont les lieux'],
  ],
  libres: [
    {
      ...P.urbain,
      q: 'Écris l’adjectif qui veut dire « de la ville ».',
      accepted: ['urbain', 'urbaine', 'urbains', 'urbaines', 'citadin', 'citadine'],
      traps: pieges(
        ['rural', 'Rural veut dire « de la campagne ».'],
        ['ville', 'La ville est un nom. On te demande un adjectif.'],
      ),
      indice: 'Un adjectif accompagne le mot « espace ».',
      etapes: ['Pense à la phrase : « un espace … ».', 'Cherche l’adjectif qui parle de la ville.'],
    },
    {
      ...P.urbain,
      q: 'Écris le contraire de « urbain » : l’adjectif qui parle de la campagne.',
      accepted: ['rural', 'rurale', 'ruraux', 'rurales', 'campagnard', 'campagnarde', 'champêtre', 'champetre'],
      traps: pieges(
        ['campagne', 'La campagne est un nom. On te demande un adjectif.'],
        ['citadin', 'Citadin parle de la ville : c’est l’inverse.'],
      ),
      indice: 'Pense aux champs et aux fermes.',
      etapes: ['Pense à la phrase : « un espace … » au milieu des champs.', 'Cherche l’adjectif opposé à « urbain ».'],
    },
    {
      ...P.gare,
      q: 'Écris le nom du lieu où les voyageurs montent dans le train.',
      accepted: GARE,
      traps: pieges(
        ['quai', 'Le quai est une partie du lieu. Nomme le lieu entier.'],
        ['aéroport', 'À l’aéroport, on monte dans un avion.'],
      ),
      indice: 'Les trains s’y arrêtent.',
      etapes: ['Imagine des quais et des rails.', 'Cherche le nom du lieu entier.'],
    },
    {
      ...P.cinema,
      q: 'Écris le nom de la salle où l’on projette des films.',
      accepted: CINEMA,
      traps: pieges(
        ['théâtre', 'Au théâtre, des acteurs jouent devant toi, sans projection.'],
        ['stade', 'Le stade est un terrain de sport.'],
      ),
      indice: 'Il y a un grand écran.',
      etapes: ['Imagine une salle sombre et un grand écran.', 'Écris le nom de cette salle.'],
    },
  ],
  docs: [
    {
      title: 'La journée de Nina',
      lines: [
        'Nina dort au quatrième étage d’un grand bâtiment plein d’appartements.',
        'Le matin, elle prend le bus pour rejoindre son école.',
        'Le mercredi, elle court sur une piste entourée de gradins.',
      ],
      qs: [
        {
          ...P.immeuble,
          q: 'Comment appelle-t-on le grand bâtiment où Nina dort ? Écris un nom.',
          accepted: IMMEUBLE,
          traps: pieges(
            ['appartement', 'L’appartement est une partie du bâtiment. Nomme le bâtiment entier.'],
            ['maison', 'Une maison n’a pas plein d’appartements.'],
          ),
          indice: 'Le mot nomme le bâtiment entier, pas une pièce.',
          etapes: ['Lis la première ligne du texte.', 'Cherche le nom d’un bâtiment rempli d’appartements.'],
        },
        {
          ...P.stade,
          q: 'Dans quel lieu Nina court-elle le mercredi ? Écris un nom.',
          accepted: STADE,
          traps: pieges(
            ['gymnase', 'Un gymnase est une salle fermée, sans grande piste à gradins.'],
            ['école', 'Elle va à l’école le matin, pas pour cette course.'],
            ['piste', 'La piste est une partie du lieu. Nomme le grand lieu qui l’entoure.'],
            ['la piste', 'La piste est une partie du lieu. Nomme le grand lieu qui l’entoure.'],
            ['sur la piste', 'La piste est une partie du lieu. Nomme le grand lieu qui l’entoure.'],
          ),
          indice: 'Pense à un grand terrain pour le sport.',
          etapes: ['Lis la dernière ligne du texte.', 'Trouve le lieu de sport avec piste et gradins.'],
        },
        {
          ...P.actes,
          q: 'Nina va de chez elle à l’école. Comment appelle-t-on ce qu’elle fait ?',
          accepted: DEPLACEMENT,
          traps: pieges(
            ['déménagement', 'Déménager, c’est changer de logement.'],
            ['loisir', 'Aller à l’école n’est pas un loisir.'],
          ),
          indice: 'Pense au passage d’un lieu à un autre.',
          etapes: ['Lis la deuxième ligne du texte.', 'Nomme le fait d’aller d’un lieu à un autre.'],
        },
      ],
    },
    {
      title: 'Le plan de Sami',
      lines: [
        'Sami regarde le plan de sa ville, vu de dessus.',
        'Il repère le bâtiment où les voyageurs prennent le train.',
        'Plus loin, il trouve la salle où l’on projette des films.',
        'Il note à côté de chaque lieu à quoi il sert.',
      ],
      qs: [
        {
          ...P.gare,
          q: 'Quel est le nom du bâtiment des trains ? Écris-le.',
          accepted: GARE,
          traps: pieges(
            ['aéroport', 'À l’aéroport, on prend l’avion.'],
            ['mairie', 'La mairie sert à diriger la commune.'],
          ),
          indice: 'Les voyageurs y attendent sur des quais.',
          etapes: ['Lis la deuxième ligne du texte.', 'Cherche le lieu où l’on prend le train.'],
        },
        {
          ...P.cinema,
          q: 'Quel est le nom de la salle des films ? Écris-le.',
          accepted: CINEMA,
          traps: pieges(
            ['théâtre', 'Au théâtre, des acteurs jouent sur une scène.'],
            ['musée', 'Un musée montre des objets et des œuvres.'],
          ),
          indice: 'Pense à un grand écran.',
          etapes: ['Lis la troisième ligne du texte.', 'Cherche la salle qui a un grand écran.'],
        },
        {
          ...P.fonctions,
          q: 'Sami note à quoi sert chaque lieu. Quel mot de la leçon nomme cela ?',
          accepted: FONCTION,
          traps: pieges(
            ['adresse', 'L’adresse dit où est le lieu, pas à quoi il sert.'],
            ['plan', 'Le plan est le document. On te demande ce que Sami note.'],
          ),
          indice: 'Pense au mot de la leçon pour « à quoi ça sert ».',
          etapes: ['Lis la dernière ligne du texte.', 'Retrouve le mot de la leçon qui dit à quoi sert un lieu.'],
        },
      ],
    },
  ],
};

// ——— Notion 2 : les espaces touristiques ———

const espacesTouristiques: NotionGuidee = {
  id: 'gcm1-espaces-touristiques',
  title: 'Les espaces touristiques',
  memo: [
    'Un **touriste** dort au moins une nuit loin de chez lui, pour son plaisir.',
    'Il habite le lieu de façon **temporaire** : pas pour toujours.',
    'Plusieurs **acteurs** partagent ce lieu : c’est la **cohabitation**.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Un aller-retour dans la journée ne fait pas de toi un touriste pour les géographes !',
    source: P.excursion.source,
    citation: P.excursion.quote,
  },
  faits: [
    {
      ...P.touriste,
      q: 'Qui dort au moins une nuit loin de chez lui, pour son plaisir ?',
      a: 'un touriste',
      wrong: [
        { label: 'un habitant à l’année', why: 'L’habitant à l’année vit chez lui, sur place.' },
        { label: 'un visiteur d’un seul jour', why: 'Il rentre dormir le soir : il ne passe pas de nuit sur place.' },
        { label: 'un voisin', why: 'Un voisin vit à côté de chez toi.' },
      ],
      gap: ['Celui qui dort loin de chez lui pour son plaisir est un ', ' (mot qui commence par t).', ['touriste']],
      indice: 'Pense à quelqu’un en vacances.',
      etapes: ['Pense à une personne en vacances.', 'Vérifie qu’elle dort au moins une nuit sur place.'],
    },
    {
      ...P.temporaire,
      q: 'Une famille loue un appartement une semaine à la mer. Comment habite-t-elle ?',
      a: 'pour un temps seulement',
      wrong: [
        { label: 'toute l’année', why: 'Elle repart après une semaine.' },
        { label: 'pour toujours', why: 'La location dure une semaine, pas toujours.' },
        { label: 'sans jamais dormir là', why: 'Elle loue le logement pour y dormir.' },
      ],
      gap: ['En vacances, on habite un lieu de façon ', ' (mot qui commence par temp).', ['temporaire']],
      indice: 'Compare une semaine et toute une vie.',
      etapes: ['Compte la durée : une semaine seulement.', 'Élimine « toujours » et « toute l’année ».'],
    },
    {
      ...P.temporaire,
      q: 'Sur une plage, un pêcheur, des touristes et un marchand agissent. Qui sont-ils ?',
      a: 'des acteurs du lieu',
      wrong: [
        { label: 'des touristes seulement', why: 'Le pêcheur et le marchand travaillent là.' },
        { label: 'des habitants seulement', why: 'Les touristes ne vivent pas là toute l’année.' },
        { label: 'des visiteurs d’un jour', why: 'Le marchand et le pêcheur ne font pas une visite.' },
      ],
      gap: ['Les personnes qui agissent dans un lieu sont des ', ' (mot qui commence par act).', ['acteurs']],
      indice: 'Chacun fait quelque chose dans ce lieu.',
      etapes: ['Observe : chaque personne a un rôle différent.', 'Cherche le mot pour ceux qui agissent.'],
    },
    {
      ...P.temporaire,
      q: 'Des touristes et des habitants partagent le même lieu. Comment le dit-on ?',
      a: 'la cohabitation',
      wrong: [
        { label: 'la production', why: 'Produire, c’est fabriquer ou cultiver.' },
        { label: 'la location', why: 'Louer, c’est payer pour utiliser un logement.' },
        { label: 'la solitude', why: 'La solitude, c’est être seul.' },
      ],
      gap: ['Des acteurs différents partagent un lieu : c’est la ', ' (mot qui commence par coh).', ['cohabitation']],
      indice: 'Pense à « habiter ensemble ».',
      etapes: [
        'Remarque : plusieurs groupes sont au même endroit.',
        'Cherche un mot proche de « habiter », avec « ensemble ».',
      ],
    },
    {
      ...P.station,
      q: 'Quel lieu est créé par et pour les touristes ?',
      a: 'une station touristique',
      wrong: [
        { label: 'une usine', why: 'Une usine sert à fabriquer des objets.' },
        { label: 'un hôpital', why: 'Un hôpital reçoit les malades.' },
        {
          label: 'une gare de marchandises',
          why: 'Elle sert à charger des produits, pas à accueillir des vacanciers.',
        },
      ],
      gap: ['Une ', ' touristique est créée pour les touristes (mot qui commence par s).', ['station']],
      indice: 'On y skie ou on s’y baigne.',
      etapes: ['Imagine un lieu fait pour les vacances.', 'Élimine les lieux pour fabriquer ou soigner.'],
    },
    {
      ...P.camping,
      q: 'Comment appelle-t-on le fait de vivre en plein air, sous la tente ?',
      a: 'le camping',
      wrong: [
        { label: 'le jardinage', why: 'Jardiner, c’est s’occuper des plantes.' },
        { label: 'la randonnée', why: 'Randonner, c’est marcher longtemps.' },
        { label: 'la baignade', why: 'Se baigner, c’est entrer dans l’eau.' },
      ],
      gap: ['Vivre sous la tente, en plein air, c’est faire du ', ' (mot qui commence par camp).', ['camping']],
      indice: 'Pense à un terrain plein de tentes.',
      etapes: ['Imagine des tentes sur un terrain.', 'Cherche le nom de cette façon de dormir dehors.'],
    },
    {
      ...P.acces,
      q: 'Pour profiter d’une plage, que faut-il pouvoir faire ?',
      a: 'y accéder',
      wrong: [
        { label: 'l’acheter', why: 'On profite d’une plage sans la posséder.' },
        { label: 'y construire un immeuble', why: 'Construire n’est pas nécessaire pour en profiter.' },
        { label: 'y vivre toute l’année', why: 'On peut venir seulement quelques jours.' },
      ],
      gap: ['Pour profiter d’une plage, il faut pouvoir y ', ' (verbe qui commence par acc).', ['accéder', 'acceder']],
      indice: 'Commence par arriver sur place.',
      etapes: ['Demande-toi : que faire avant de se baigner ?', 'Pense au chemin qui mène à la plage.'],
    },
  ],
  paires3: [
    ['Touriste', 'Dort loin de chez lui'],
    ['Habitant', 'Vit là toute l’année'],
    ['Station', 'Lieu créé pour les vacanciers'],
  ],
  paires5: [
    ['Touriste', 'Dort loin de chez lui'],
    ['Habitant', 'Vit là toute l’année'],
    ['Station', 'Lieu créé pour les vacanciers'],
    ['Camping', 'Vivre sous la tente'],
    ['Cohabitation', 'Partage d’un même lieu'],
  ],
  libres: [
    {
      ...P.touriste,
      q: 'Écris le nom d’une personne qui dort loin de chez elle pour son plaisir.',
      accepted: TOURISTE,
      traps: pieges(
        ['habitant', 'L’habitant vit là toute l’année.'],
        ['visiteur', 'Un visiteur peut repartir le soir même. Cherche un mot plus précis.'],
      ),
      indice: 'Pense aux vacances.',
      etapes: ['Pense à quelqu’un qui part en vacances.', 'Écris le nom de cette personne.'],
    },
    {
      ...P.temporaire,
      q: 'Écris l’adjectif qui veut dire « qui ne dure pas toujours ».',
      accepted: TEMPORAIRE,
      traps: pieges(
        ['permanent', 'Permanent veut dire « qui dure toujours ».'],
        ['éternel', 'Éternel veut dire « sans fin ».'],
      ),
      indice: 'C’est le contraire de « pour toujours ».',
      etapes: ['Pense à une visite qui s’arrête un jour.', 'Cherche l’adjectif contraire de « permanent ».'],
    },
    {
      ...P.temporaire,
      q: 'Des acteurs différents partagent un même lieu. Écris le nom de ce partage, vu dans la leçon.',
      accepted: COHABITATION,
      traps: pieges(
        ['colocation', 'La colocation, c’est louer un logement à plusieurs.'],
        ['solitude', 'La solitude, c’est être seul.'],
      ),
      indice: 'Le mot ressemble à « habiter ».',
      etapes: ['Pense à plusieurs groupes au même endroit.', 'Trouve le nom qui ressemble à « habiter ».'],
    },
    {
      ...P.temporaire,
      q: 'Écris le mot de la leçon : une personne ou un groupe qui agit dans un lieu.',
      accepted: [
        ...avec(['un ', 'l’'], 'acteur'),
        ...avec(['une ', 'l’'], 'actrice'),
        'acteurs',
        'des acteurs',
        'les acteurs',
      ],
      traps: pieges(
        ['spectateur', 'Un spectateur regarde. Ici, la personne agit.'],
        ['paysage', 'Un paysage se regarde : il n’agit pas.'],
      ),
      indice: 'Le mot ressemble à « agir ».',
      etapes: ['Pense au pêcheur et au marchand de la plage.', 'Cherche le nom qui ressemble à « action ».'],
    },
  ],
  docs: [
    {
      title: 'Une semaine à la mer',
      lines: [
        'En août, la famille Roux dort sept nuits au bord de la mer, pour se détendre.',
        'Un restaurateur sert des repas. Un pêcheur vend son poisson.',
        'Des villageois se promènent sur la plage.',
      ],
      qs: [
        {
          ...P.touriste,
          q: 'Quel nom donne-t-on aux membres de la famille Roux ici ?',
          accepted: TOURISTE,
          traps: pieges(
            ['villageois', 'Les villageois vivent là. La famille vient seulement pour sept nuits.'],
            ['restaurateurs', 'La famille ne sert pas de repas.'],
          ),
          indice: 'Regarde la durée et le but du séjour.',
          etapes: ['Lis la première ligne du texte.', 'Cherche le nom de ceux qui viennent se détendre.'],
        },
        {
          ...P.temporaire,
          q: 'La famille repart après sept nuits. De quelle façon habite-t-elle ce lieu ?',
          accepted: DE_FACON_TEMPORAIRE,
          traps: pieges(
            ['permanente', 'La famille repart : elle ne reste pas toujours.'],
            ['définitive', 'Définitive veut dire « pour toujours ».'],
          ),
          indice: 'Écris un adjectif. Pense à la durée.',
          etapes: ['Lis la première ligne et la question.', 'Cherche l’adjectif contraire de « permanent ».'],
        },
        {
          ...P.temporaire,
          q: 'Tous partagent la plage et le village. Écris le nom de ce partage.',
          accepted: COHABITATION,
          traps: pieges(
            ['colocation', 'La colocation, c’est partager un logement loué.'],
            ['production', 'Produire, c’est fabriquer ou cultiver.'],
          ),
          indice: 'Le mot ressemble à « habiter ».',
          etapes: ['Lis les trois lignes et compte les groupes.', 'Cherche le mot de la leçon pour ce partage.'],
        },
      ],
    },
    {
      title: 'Les vacances d’Inès',
      lines: [
        'Inès pose sa tente près d’un lac pour cinq nuits.',
        'Elle est venue de loin pour son plaisir.',
        'Chaque matin, elle croise des habitants qui font leurs courses.',
      ],
      qs: [
        {
          ...P.camping,
          q: 'Quel nom donne-t-on à cette façon de dormir dehors ?',
          accepted: CAMPING,
          traps: pieges(['hôtel', 'À l’hôtel, on dort dans une chambre.'], ['randonnée', 'Randonner, c’est marcher.']),
          indice: 'Regarde l’objet qu’Inès installe.',
          etapes: ['Lis la première ligne du texte.', 'Cherche le nom de la vie sous la tente.'],
        },
        {
          ...P.touriste,
          q: 'Inès est ici cinq nuits. Quel nom peut-on lui donner ?',
          accepted: CAMPEUSE,
          traps: pieges(['habitante', 'Inès repart après cinq nuits.'], ['voisine', 'Inès est venue de loin.']),
          indice: 'Pense aux vacances et au voyage.',
          etapes: ['Lis les deux premières lignes.', 'Nomme une personne venue de loin pour son plaisir.'],
        },
      ],
    },
    {
      title: 'La sortie de Tom',
      lines: [
        'Tom vit à Lyon.',
        'Samedi, il prend le train pour voir un musée dans une autre ville.',
        'Le soir, il rentre dormir chez lui.',
      ],
      qs: [
        {
          ...P.excursion,
          q: 'Combien de nuits Tom passe-t-il sur place, dans l’autre ville ? Écris un nombre.',
          accepted: ['0', 'zéro', 'zero', 'aucune', 'aucune nuit', '0 nuit', 'zéro nuit'],
          traps: pieges(
            ['1', 'Le soir, Tom rentre chez lui : il ne dort pas là-bas.'],
            ['une', 'Le soir, Tom rentre chez lui : il ne dort pas là-bas.'],
          ),
          indice: 'Regarde où Tom dort le soir.',
          etapes: ['Lis la dernière ligne du texte.', 'Compte les nuits passées dans l’autre ville.'],
        },
      ],
    },
  ],
};

// ——— Notion 3 : se loger ———

const logement: NotionGuidee = {
  id: 'gcm1-logement',
  title: 'Se loger',
  memo: [
    'Un **logement** est un local où l’on habite, comme un appartement.',
    '**Résider**, c’est avoir son **domicile** quelque part.',
    'Habiter, c’est aussi pratiquer les lieux autour : école, magasins, **loisirs**.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Pour les géographes, habiter, c’est bien plus qu’avoir son domicile quelque part !',
    source: P.habiter.source,
    citation: P.habiter.quote,
  },
  faits: [
    {
      ...P.logement,
      q: 'Comment appelle-t-on un local fait pour y habiter ?',
      a: 'un logement',
      wrong: [
        { label: 'un magasin', why: 'Dans un magasin, on achète.' },
        { label: 'un bureau', why: 'Dans un bureau, on travaille.' },
        { label: 'un stade', why: 'Au stade, on fait du sport.' },
      ],
      gap: ['Un local fait pour y habiter est un ', ' (mot qui commence par log).', ['logement', 'logis']],
      indice: 'Pense à l’endroit où tu dors chaque soir.',
      etapes: ['Pense à l’endroit où tu dors chaque soir.', 'Élimine les lieux pour acheter, travailler ou jouer.'],
    },
    {
      ...P.appartement,
      q: 'Quel logement est fait de plusieurs pièces, dans un immeuble ?',
      a: 'un appartement',
      wrong: [
        { label: 'une maison avec jardin', why: 'La maison est un bâtiment à part, pas une partie d’immeuble.' },
        { label: 'une tente', why: 'Une tente se pose dehors.' },
        { label: 'un bureau', why: 'Un bureau sert à travailler, pas à se loger.' },
      ],
      gap: ['Dans cet immeuble, la famille habite un ', ' (mot qui commence par app).', ['appartement', 'appart']],
      indice: 'Il y en a plusieurs à chaque immeuble.',
      etapes: ['Imagine les portes dans l’escalier d’un immeuble.', 'Cherche le logement qui se trouve derrière.'],
    },
    {
      ...P.habiter,
      q: 'Quel verbe veut dire « avoir son domicile quelque part » ?',
      a: 'résider',
      wrong: [
        { label: 'voyager', why: 'Voyager, c’est se déplacer.' },
        { label: 'visiter', why: 'Visiter, c’est passer un moment dans un lieu.' },
        { label: 'travailler', why: 'Travailler, c’est faire un métier.' },
      ],
      gap: [
        'Avoir son domicile quelque part, c’est ',
        ' à cet endroit (verbe qui commence par rés).',
        ['résider', 'resider'],
      ],
      indice: 'Le domicile, c’est l’endroit où l’on vit.',
      etapes: ['Pense au mot « domicile ».', 'Élimine les verbes de voyage et de travail.'],
    },
    {
      ...P.habiter,
      q: 'Dormir chez toi et te servir de ton quartier : quel verbe dit les deux ?',
      a: 'habiter',
      wrong: [
        { label: 'dormir', why: 'Dormir ne dit rien de la vie dans le quartier.' },
        { label: 'déménager', why: 'Déménager, c’est changer de logement.' },
        { label: 'voyager', why: 'Voyager, c’est partir ailleurs.' },
      ],
      gap: [
        'Dormir chez soi et se servir de son quartier, c’est ',
        ' ce lieu (verbe qui commence par h).',
        ['habiter'],
      ],
      indice: 'Ce verbe veut dire plus que « résider ».',
      etapes: ['Pense à un verbe plus large que « résider ».', 'Élimine les verbes de sommeil et de départ.'],
    },
    {
      ...P.pratiquer,
      q: 'Tu vas à l’école et au magasin. Que fais-tu de ces lieux ?',
      a: 'je les pratique',
      wrong: [
        { label: 'je les fabrique', why: 'Tu ne construis pas ces lieux.' },
        { label: 'je les déménage', why: 'Un lieu ne se déménage pas.' },
        { label: 'je les loue', why: 'Tu t’en sers sans les louer.' },
      ],
      gap: ['Se servir d’un lieu chaque jour, c’est le ', ' (verbe qui commence par prat).', ['pratiquer']],
      indice: 'Il s’agit de se servir du lieu.',
      etapes: ['Observe : tu utilises ces lieux.', 'Cherche le verbe de la leçon pour « s’en servir ».'],
    },
    {
      ...P.pratiquer,
      q: 'Aller au cinéma ou à la piscine pour s’amuser, comment ça s’appelle ?',
      a: 'des loisirs',
      wrong: [
        { label: 'des achats', why: 'Les achats, c’est acheter des choses.' },
        { label: 'des métiers', why: 'Un métier, c’est un travail.' },
        { label: 'des logements', why: 'Un logement est un endroit où l’on habite.' },
      ],
      gap: ['Jouer ou voir un film pour s’amuser : ce sont des ', ' (mot qui commence par l).', ['loisirs', 'loisir']],
      indice: 'Pense à ton temps libre.',
      etapes: ['Demande-toi pourquoi on y va : pour s’amuser.', 'Élimine l’argent, le travail et le logement.'],
    },
    {
      ...P.quotidien,
      q: 'Que veut dire le mot « quotidien » ?',
      a: 'qui se fait tous les jours',
      wrong: [
        { label: 'qui se fait une fois par an', why: 'Une fois par an, c’est « annuel ».' },
        { label: 'qui se fait seulement en vacances', why: 'Les vacances ne reviennent pas chaque jour.' },
        { label: 'qui se fait chaque mois', why: 'Chaque mois, c’est « mensuel ».' },
      ],
      gap: [
        'Une activité qui se fait chaque jour est une activité ',
        ' (mot qui commence par q).',
        ['quotidienne', 'quotidien'],
      ],
      indice: 'Pense au mot « jour ».',
      etapes: ['Pense à ce que tu fais chaque matin.', 'Élimine « une fois par an » et « chaque mois ».'],
    },
  ],
  paires3: [
    ['Résider', 'Avoir son domicile'],
    ['Appartement', 'Logement dans un immeuble'],
    ['Loisirs', 'Activités pour s’amuser'],
  ],
  paires5: [
    ['Résider', 'Avoir son domicile'],
    ['Appartement', 'Logement dans un immeuble'],
    ['Loisirs', 'Activités pour s’amuser'],
    ['Quotidien', 'Qui revient chaque jour'],
    ['Habiter', 'Vivre et pratiquer des lieux'],
  ],
  libres: [
    {
      ...P.habiter,
      q: 'Écris le verbe de la leçon qui dit seulement « avoir son domicile ».',
      accepted: RESIDER,
      traps: pieges(
        ['habiter', 'Habiter est plus large : c’est aussi pratiquer les lieux.'],
        ['voyager', 'Voyager, c’est se déplacer.'],
      ),
      indice: 'Pense à ton domicile, ton adresse.',
      etapes: ['Pense à l’adresse de ta maison.', 'Écris le verbe qui parle seulement du domicile.'],
    },
    {
      ...P.pratiquer,
      q: 'Écris le nom des activités qu’on fait pour s’amuser.',
      accepted: LOISIRS,
      traps: pieges(
        ['achats', 'Les achats, c’est acheter des choses.'],
        ['travail', 'Le travail est un métier, pas un amusement.'],
      ),
      indice: 'On les fait pendant son temps libre.',
      etapes: ['Pense au cinéma, à la piscine, aux jeux.', 'Trouve le nom qui les réunit.'],
    },
    {
      ...P.quotidien,
      q: 'Écris l’adjectif qui veut dire « qui revient chaque jour ».',
      accepted: QUOTIDIEN,
      traps: pieges(
        ['annuel', 'Annuel veut dire « chaque année ».'],
        ['mensuel', 'Mensuel veut dire « chaque mois ».'],
      ),
      indice: 'Pense à un mot qui parle de « tous les jours ».',
      etapes: ['Pense à ce qui se répète chaque matin.', 'Cherche l’adjectif qui parle de chaque jour.'],
    },
    {
      ...P.appartement,
      q: 'Écris le nom d’un logement de plusieurs pièces, situé dans un immeuble.',
      accepted: APPARTEMENT,
      traps: pieges(
        ['immeuble', 'L’immeuble est le bâtiment entier.'],
        ['maison', 'Une maison n’est pas une partie d’immeuble.'],
      ),
      indice: 'Ce n’est pas le bâtiment entier.',
      etapes: ['Pense à une porte dans un escalier.', 'Écris le nom du logement derrière cette porte.'],
    },
  ],
  docs: [
    {
      title: 'Le quartier de Lina',
      lines: [
        'Lina dort et mange avec sa famille dans quelques pièces au troisième étage d’un immeuble.',
        'Elle achète du pain à la boulangerie d’en face.',
        'Le mercredi, elle nage à la piscine pour s’amuser.',
      ],
      qs: [
        {
          ...P.appartement,
          q: 'Quel nom précis donne-t-on au logement de Lina ?',
          accepted: APPARTEMENT,
          traps: pieges(
            ['immeuble', 'L’immeuble est le bâtiment entier.'],
            ['maison', 'Lina vit dans des pièces au milieu d’un immeuble.'],
          ),
          indice: 'Ce logement est une partie d’un immeuble.',
          etapes: ['Lis la première ligne du texte.', 'Cherche le nom des pièces d’une famille dans un immeuble.'],
        },
        {
          ...P.pratiquer,
          q: 'La piscine sert à s’amuser. Quel nom donne-t-on à ce genre d’activités ?',
          accepted: LOISIRS,
          traps: pieges(
            ['achats', 'Lina n’achète rien à la piscine.'],
            ['travail', 'Nager pour s’amuser n’est pas un métier.'],
          ),
          indice: 'Pense au temps libre.',
          etapes: ['Lis la dernière ligne du texte.', 'Cherche le nom des activités pour s’amuser.'],
        },
        {
          ...P.habiter,
          q: 'Lina dort ici et se sert de son quartier. Quel verbe résume tout ?',
          accepted: HABITER,
          traps: pieges(
            ['résider', 'Résider parle seulement du domicile.'],
            ['dormir', 'Dormir ne dit rien de la boulangerie ni de la piscine.'],
          ),
          indice: 'C’est un verbe plus large que « résider ».',
          etapes: ['Lis les trois lignes du texte.', 'Cherche le verbe qui dit « dormir et vivre son quartier ».'],
        },
      ],
    },
    {
      title: 'La semaine de Karim',
      lines: [
        'Karim a son adresse dans un village.',
        'Chaque jour, il va dans la ville voisine.',
        'Il y travaille, y fait ses courses et y voit des films.',
      ],
      qs: [
        {
          ...P.pratiquer,
          q: 'Quel verbe de la leçon veut dire « se servir d’un lieu » ? Complète : Karim … les lieux de la ville.',
          accepted: PRATIQUER,
          traps: pieges(
            ['réside', 'Résider, c’est avoir son domicile : ici, c’est au village.'],
            ['fabrique', 'Karim ne construit pas ces lieux.'],
          ),
          indice: 'Pense au verbe de la leçon pour « se servir d’un lieu ».',
          etapes: ['Lis les deux dernières lignes.', 'Cherche le verbe qui veut dire « s’en servir ».'],
        },
        {
          ...P.quotidien,
          q: 'Karim va en ville chaque jour. Écris l’adjectif qui qualifie ce trajet.',
          accepted: QUOTIDIEN,
          traps: pieges(
            ['annuel', 'Annuel veut dire « une fois par an ».'],
            ['mensuel', 'Mensuel veut dire « chaque mois ».'],
          ),
          indice: 'Regarde les deux premiers mots de la ligne 2.',
          etapes: ['Lis la deuxième ligne du texte.', 'Cherche l’adjectif qui veut dire « de chaque jour ».'],
        },
      ],
    },
    {
      title: 'Le week-end de Zoé',
      lines: ['Samedi, Zoé joue au ballon au stade.', 'Dimanche, elle voit un film au cinéma avec son père.'],
      qs: [
        {
          ...P.pratiquer,
          q: 'Quel nom réunit ces deux sorties pour s’amuser ?',
          accepted: LOISIRS,
          traps: pieges(
            ['achats', 'Zoé n’achète rien dans ce texte.'],
            ['métiers', 'Jouer et voir un film ne sont pas un travail pour elle.'],
          ),
          indice: 'Pense au temps libre.',
          etapes: ['Lis les deux lignes du texte.', 'Cherche le nom commun à ces deux sorties.'],
        },
      ],
    },
  ],
};

// ——— Notion 4 : travailler ———

const travail: NotionGuidee = {
  id: 'gcm1-travail',
  title: 'Travailler',
  memo: [
    'On travaille dans des lieux précis : usine, hôpital ou fournil.',
    'Certains sont des **espaces de production** : on y produit des choses.',
    'Pour aller au travail, on fait souvent un **déplacement**.',
  ],
  sens: {
    type: 'usage',
    text: 'Tu comprends pourquoi les actes de tous les jours obligent souvent à se déplacer.',
    source: P.actes.source,
    citation: P.actes.quote,
  },
  faits: [
    {
      ...P.travail,
      q: 'Quelle activité demande un effort pour produire de nouvelles choses ?',
      a: 'le travail',
      wrong: [
        { label: 'les vacances', why: 'En vacances, on se repose.' },
        { label: 'le sommeil', why: 'Dormir ne produit rien.' },
        { label: 'les loisirs', why: 'Les loisirs servent à s’amuser.' },
      ],
      gap: ['Faire un effort pour produire des choses, c’est le ', ' (mot qui commence par t).', ['travail']],
      indice: 'Pense à ce que font les adultes dans leur métier.',
      etapes: ['Pense à quelqu’un qui fabrique un objet.', 'Élimine le repos, le sommeil et les jeux.'],
    },
    {
      ...P.usine,
      q: 'Où fabrique-t-on beaucoup d’objets pareils avec des machines ?',
      a: 'dans une usine',
      wrong: [
        { label: 'dans un stade', why: 'Au stade, on fait du sport.' },
        { label: 'dans un cinéma', why: 'Au cinéma, on regarde des films.' },
        { label: 'dans une gare', why: 'À la gare, on prend le train.' },
      ],
      gap: ['On fabrique des objets en grand nombre dans une ', ' (mot qui commence par u).', ['usine']],
      indice: 'Pense à de grandes machines.',
      etapes: ['Imagine un grand bâtiment plein de machines.', 'Élimine les lieux de sport, de films et de trains.'],
    },
    {
      ...P.fournil,
      q: 'Dans quel local se trouve le four du boulanger ?',
      a: 'dans le fournil',
      wrong: [
        { label: 'dans le bureau', why: 'Au bureau, on écrit et on gère des papiers.' },
        { label: 'à la gare', why: 'La gare sert à prendre le train.' },
        { label: 'à l’hôpital', why: 'L’hôpital reçoit les malades.' },
      ],
      gap: ['Le local où se trouve le four du boulanger est le ', ' (mot qui commence par fourn).', ['fournil']],
      indice: 'Ce mot ressemble à « four ».',
      etapes: ['Pense à l’endroit où l’on cuit le pain.', 'Cherche un mot qui contient « four ».'],
    },
    {
      ...P.boulanger,
      q: 'Qui fait le pain et peut aussi le vendre ?',
      a: 'le boulanger',
      wrong: [
        { label: 'le médecin', why: 'Le médecin soigne les malades.' },
        { label: 'le conducteur de train', why: 'Il conduit le train.' },
        { label: 'le facteur', why: 'Le facteur apporte le courrier.' },
      ],
      gap: ['La personne qui fait le pain est le ', ' (mot qui commence par b).', ['boulanger']],
      indice: 'Pense aux baguettes.',
      etapes: ['Pense aux baguettes du matin.', 'Cherche le métier qui les fabrique.'],
    },
    {
      ...P.hopital,
      q: 'Quel établissement reçoit les malades et les blessés ?',
      a: 'l’hôpital',
      wrong: [
        { label: 'l’usine', why: 'À l’usine, on fabrique des objets.' },
        { label: 'le fournil', why: 'Au fournil, on cuit le pain.' },
        { label: 'le stade', why: 'Au stade, on fait du sport.' },
      ],
      gap: ['Les malades et les blessés sont reçus à l’', ' (mot qui commence par hôp).', ['hôpital', 'hopital']],
      indice: 'Des médecins et des infirmiers y travaillent.',
      etapes: ['Imagine des médecins et des infirmiers.', 'Cherche le lieu où ils soignent.'],
    },
    {
      ...P.production,
      q: 'Une usine fabrique des vélos. Quel genre d’espace est-ce ?',
      a: 'un espace de production',
      wrong: [
        { label: 'un espace de loisirs', why: 'Les loisirs servent à s’amuser.' },
        { label: 'un espace de logement', why: 'On ne parle pas ici d’un endroit où dormir.' },
        { label: 'un espace de vacances', why: 'Les vacances ne fabriquent rien.' },
      ],
      gap: ['Un lieu où l’on fabrique des choses est un espace de ', ' (mot qui commence par prod).', ['production']],
      indice: 'Pense au verbe « produire ».',
      etapes: ['Regarde ce que fait l’usine : elle fabrique.', 'Cherche le nom qui vient de « produire ».'],
    },
    {
      ...P.actes,
      q: 'Marc travaille loin de chez lui. Que fait-il chaque matin ?',
      a: 'un déplacement',
      wrong: [
        { label: 'un déménagement', why: 'Déménager, c’est changer de logement.' },
        { label: 'une location', why: 'Louer, c’est payer pour utiliser un bien.' },
        { label: 'un repos', why: 'Se reposer ne mène pas au travail.' },
      ],
      gap: ['Aller de chez soi au travail, c’est un ', ' (mot qui commence par dépl).', ['déplacement', 'deplacement']],
      indice: 'Il doit aller d’un lieu à un autre.',
      etapes: ['Repère les deux lieux : la maison et le travail.', 'Cherche le nom du passage de l’un à l’autre.'],
    },
    {
      ...P.ouvrier,
      q: 'Qui travaille de ses mains à l’usine et reçoit un salaire pour cela ?',
      a: 'un ouvrier',
      wrong: [
        { label: 'un client', why: 'Le client achète, il ne travaille pas là.' },
        { label: 'un touriste', why: 'Le touriste visite pour son plaisir.' },
        { label: 'un élève', why: 'L’élève apprend à l’école : il n’est pas payé.' },
      ],
      gap: [
        'La personne payée pour travailler de ses mains à l’usine est un ',
        ' (mot qui commence par ouv).',
        ['ouvrier'],
      ],
      indice: 'Il travaille avec ses mains.',
      etapes: ['Pense à une personne qui assemble des objets.', 'Élimine celui qui achète, visite ou apprend.'],
    },
  ],
  paires3: [
    ['Usine', 'Fabrique des objets'],
    ['Fournil', 'Abrite le four à pain'],
    ['Hôpital', 'Reçoit les malades'],
  ],
  paires5: [
    ['Usine', 'Fabrique des objets'],
    ['Fournil', 'Abrite le four à pain'],
    ['Hôpital', 'Reçoit les malades'],
    ['Boulanger', 'Fait le pain'],
    ['Déplacement', 'Aller de chez soi au travail'],
  ],
  libres: [
    {
      ...P.usine,
      q: 'Écris le nom du lieu où des machines fabriquent beaucoup d’objets.',
      accepted: USINE,
      traps: pieges(['fournil', 'Au fournil, on cuit le pain.'], ['magasin', 'Dans un magasin, on vend.']),
      indice: 'C’est un grand bâtiment plein de machines.',
      etapes: ['Imagine des machines alignées.', 'Écris le nom de ce lieu.'],
    },
    {
      ...P.boulanger,
      q: 'Écris le nom du métier de la personne qui fait le pain.',
      accepted: BOULANGER,
      traps: pieges(
        ['pâtissier', 'Le pâtissier fait surtout des gâteaux.'],
        ['boulangerie', 'La boulangerie est le lieu. On te demande le métier.'],
      ),
      indice: 'On lui achète des baguettes.',
      etapes: ['Pense aux baguettes du matin.', 'Écris le métier qui les fabrique.'],
    },
    {
      ...P.hopital,
      q: 'Écris le nom de l’établissement public qui reçoit les malades et les blessés.',
      accepted: HOPITAL,
      traps: pieges(['pharmacie', 'La pharmacie vend des médicaments.'], ['école', 'L’école sert à apprendre.']),
      indice: 'Des médecins y soignent jour et nuit.',
      etapes: ['Imagine une ambulance qui arrive.', 'Écris le nom du lieu où elle va.'],
    },
    {
      ...P.actes,
      q: 'Écris le nom du fait d’aller de chez soi à son travail.',
      accepted: DEPLACEMENT,
      traps: pieges(
        ['déménagement', 'Déménager, c’est changer de logement.'],
        ['repos', 'Le repos, c’est ne pas bouger.'],
      ),
      indice: 'On passe d’un lieu à un autre.',
      etapes: ['Pense au bus ou au vélo du matin.', 'Nomme le passage d’un lieu à un autre.'],
    },
  ],
  docs: [
    {
      title: 'La journée d’Amir',
      lines: [
        'Amir se lève à quatre heures. Il prépare la pâte à pain près de son four.',
        'Il cuit des baguettes pour les vendre à ses clients.',
      ],
      qs: [
        {
          ...P.boulanger,
          q: 'Quel est le métier d’Amir ? Écris-le.',
          accepted: BOULANGER,
          traps: pieges(
            ['pâtissier', 'Amir cuit des baguettes, pas des gâteaux.'],
            ['client', 'Les clients achètent. Amir fabrique et vend.'],
          ),
          indice: 'Regarde ce qu’il cuit.',
          etapes: ['Lis les deux lignes du texte.', 'Trouve le métier de celui qui fait le pain.'],
        },
        {
          ...P.production,
          q: 'Amir fabrique du pain ici. Avec un nom proche de « produire », complète : un espace de …',
          accepted: PRODUCTION,
          traps: pieges(
            ['loisirs', 'Amir travaille : il ne joue pas.'],
            ['logement', 'On ne parle pas ici de se loger.'],
          ),
          indice: 'Pense au verbe « produire ».',
          etapes: ['Lis la première ligne du texte.', 'Cherche le nom qui parle de fabriquer.'],
        },
      ],
    },
    {
      title: 'Le matin de Léa',
      lines: [
        'Léa habite à la campagne.',
        'En ville, elle soigne des malades et des blessés dans un grand établissement public.',
        'Chaque jour, elle roule trente minutes pour y arriver.',
      ],
      qs: [
        {
          ...P.hopital,
          q: 'Quel est le nom du lieu où Léa travaille ? Écris-le.',
          accepted: HOPITAL,
          traps: pieges(
            ['pharmacie', 'À la pharmacie, on achète des médicaments.'],
            ['mairie', 'La mairie sert à diriger la commune.'],
          ),
          indice: 'On y reçoit les blessés.',
          etapes: ['Lis la deuxième ligne du texte.', 'Cherche le grand lieu de soins.'],
        },
        {
          ...P.actes,
          q: 'Léa roule de chez elle à son travail. Quel nom donne-t-on à cela ?',
          accepted: DEPLACEMENT,
          traps: pieges(['déménagement', 'Léa garde le même logement.'], ['loisir', 'Ce n’est pas pour s’amuser.']),
          indice: 'Elle passe d’un lieu à un autre.',
          etapes: ['Lis la dernière ligne du texte.', 'Nomme ce passage de la maison au travail.'],
        },
      ],
    },
    {
      title: 'Des vélos en série',
      lines: [
        'Dans un grand établissement, des machines fabriquent des vélos en série.',
        'Julie y travaille de ses mains : elle assemble les roues. Elle est payée pour cela.',
      ],
      qs: [
        {
          ...P.usine,
          q: 'Quel nom donne-t-on à ce lieu de fabrication ? Écris-le.',
          accepted: USINE,
          traps: pieges(['magasin', 'Dans un magasin, on vend.'], ['fournil', 'Au fournil, on cuit le pain.']),
          indice: 'Des machines y travaillent en grand nombre.',
          etapes: ['Lis la première ligne du texte.', 'Cherche le nom d’un lieu où l’on fabrique en série.'],
        },
        {
          ...P.ouvrier,
          q: 'Quel nom désigne Julie, payée pour travailler de ses mains ?',
          accepted: OUVRIER,
          traps: pieges(
            ['cliente', 'Julie ne vient pas acheter.'],
            ['patronne', 'Le texte dit qu’elle est payée pour assembler : elle ne dirige pas.'],
          ),
          indice: 'Elle assemble des roues avec ses mains.',
          etapes: ['Lis la deuxième ligne du texte.', 'Cherche le nom de celui qui travaille de ses mains.'],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly NotionGuidee[] = [espacesUrbains, espacesTouristiques, logement, travail];
export const SKILLS: readonly Skill[] = NOTIONS.map((n) => notionGuidee(n));
