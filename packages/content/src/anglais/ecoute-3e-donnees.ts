/**
 * Anglais 3e, « Écouter et comprendre » (lot an-3e-07) : bulletins et débats inventés pour les exercices, et repères
 * culturels qui reprennent les faits cités dans `ecoute-3e-faits.ts`. Aucun prénom d'élève réel.
 */
import type { Landmark, Plan } from './ecoute-outils.ts';

/** Phrase entendue en anglais et son sens en français. */
export interface Said {
  readonly en: string;
  readonly fr: string;
}

export interface Day {
  readonly en: string;
  readonly fr: string;
}
export const DAYS: readonly Day[] = [
  { en: 'Monday', fr: 'lundi' },
  { en: 'Tuesday', fr: 'mardi' },
  { en: 'Wednesday', fr: 'mercredi' },
  { en: 'Thursday', fr: 'jeudi' },
  { en: 'Friday', fr: 'vendredi' },
  { en: 'Saturday', fr: 'samedi' },
];

export interface Bulletin {
  readonly id: string;
  /** Qui écoute : distingue les énoncés sans donner la réponse. */
  readonly listener: string;
  readonly topic: string;
  readonly topicLures: readonly (readonly [string, string])[];
  readonly main: Said;
  /** Détail qui complète l'information principale. */
  readonly detail: Said;
  /** Remarque personnelle, sans rapport avec la nouvelle. */
  readonly aside: Said;
  /** Information principale déformée. */
  readonly distorted: readonly [string, string];
  /** Phrases proches jamais dites (niveau 4), avec leur explication. */
  readonly unsaid: {
    readonly main: readonly [string, string];
    readonly detail: readonly [string, string];
  };
  readonly count: {
    /** Phrase avec l'ancien nombre. */
    readonly before: string;
    /** Phrase avec le nombre valable maintenant. */
    readonly now: string;
    readonly old: number;
    readonly current: number;
    /** Ce qu'on compte, au pluriel : en anglais puis en français. */
    readonly unit: readonly [string, string];
    readonly ask: string;
  };
  /** Ce qu'il faut faire pour aider. */
  readonly action: Said;
  readonly oldDay: number;
  readonly day: number;
}

export const BULLETINS: readonly Bulletin[] = [
  {
    id: 'library',
    listener: 'Léa',
    topic: 'des lectures pour de jeunes enfants',
    topicLures: [
      ['la fermeture d’une librairie', 'Rien ne ferme : la bibliothèque cherche de l’aide.'],
      ['un concours d’écriture', 'On parle de lire à des enfants, pas d’écrire.'],
    ],
    main: {
      en: 'The town library needs volunteers to read to young children.',
      fr: 'La bibliothèque cherche des bénévoles pour lire à de jeunes enfants.',
    },
    detail: {
      en: 'The readings take place on Wednesday afternoons.',
      fr: 'Les lectures ont lieu le mercredi après-midi.',
    },
    aside: { en: 'I loved comics when I was little.', fr: 'La personne qui parle aimait les bandes dessinées.' },
    distorted: [
      'La bibliothèque cherche de jeunes enfants pour écrire des livres.',
      'Les enfants écoutent les lectures : ils n’écrivent pas de livres.',
    ],
    unsaid: {
      main: [
        'La bibliothèque cherche des bénévoles pour lire à des personnes âgées.',
        'On entend « young children » : il s’agit de jeunes enfants.',
      ],
      detail: [
        'Les lectures ont lieu le samedi matin.',
        'On entend « Wednesday afternoons » : le mercredi après-midi.',
      ],
    },
    count: {
      before: 'Last month, there were 4 volunteers.',
      now: 'Now the library needs 12 volunteers.',
      old: 4,
      current: 12,
      unit: ['volunteers', 'bénévoles'],
      ask: 'Écris en chiffres le nombre de bénévoles demandés maintenant.',
    },
    action: { en: 'send an email to the library', fr: 'envoyer un courriel à la bibliothèque' },
    oldDay: 0,
    day: 4,
  },
  {
    id: 'beach',
    listener: 'Hugo',
    topic: 'le nettoyage d’une plage',
    topicLures: [
      ['des cours de natation', 'La baignade n’est qu’un souvenir de la personne qui parle.'],
      ['la météo de la semaine', 'La tempête explique le problème, elle n’est pas le sujet.'],
    ],
    main: {
      en: 'Our beach needs help after the storm.',
      fr: 'La plage a besoin d’aide après la tempête.',
    },
    detail: { en: 'Gloves and bags are free.', fr: 'Les gants et les sacs sont gratuits.' },
    aside: { en: 'I went swimming there last summer.', fr: 'La personne qui parle s’y est baignée l’été dernier.' },
    distorted: ['La plage sera fermée à cause d’une tempête.', 'On ne ferme pas la plage : on demande de l’aide.'],
    unsaid: {
      main: ['La plage a besoin d’aide avant la fête.', 'On entend « after the storm » : après la tempête.'],
      detail: ['Les boissons et les repas sont gratuits.', 'On entend « Gloves and bags » : les gants et les sacs.'],
    },
    count: {
      before: 'Last year, 30 people came.',
      now: 'This year, we need 50 people.',
      old: 30,
      current: 50,
      unit: ['people', 'personnes'],
      ask: 'Écris en chiffres le nombre de personnes demandées cette année.',
    },
    action: { en: 'come to the lifeguard station', fr: 'venir au poste de secours' },
    oldDay: 1,
    day: 5,
  },
  {
    id: 'shelter',
    listener: 'Chloé',
    topic: 'des chiens à adopter',
    topicLures: [
      ['la vie d’un chat paresseux', 'Le chat n’est qu’une remarque personnelle.'],
      ['une exposition de photos', 'Aucune photo n’est citée : un refuge cherche des familles.'],
    ],
    main: {
      en: 'The animal shelter is looking for new homes for its dogs.',
      fr: 'Le refuge cherche de nouvelles familles pour ses chiens.',
    },
    detail: {
      en: 'Visitors can walk a dog before they decide.',
      fr: 'Les visiteurs peuvent promener un chien avant de décider.',
    },
    aside: { en: 'My own cat sleeps all day.', fr: 'Le chat de la personne qui parle dort toute la journée.' },
    distorted: [
      'Le refuge cherche des chiens perdus dans la ville.',
      'Les chiens ne sont pas perdus : le refuge leur cherche une famille.',
    ],
    unsaid: {
      main: [
        'Le refuge cherche des personnes pour garder ses chiens cet été.',
        'On entend « new homes » : de nouvelles familles.',
      ],
      detail: [
        'Les visiteurs peuvent photographier un chien avant de décider.',
        'On entend « walk a dog » : promener un chien.',
      ],
    },
    count: {
      before: 'In June, 9 dogs were waiting.',
      now: 'Today, 15 dogs are waiting.',
      old: 9,
      current: 15,
      unit: ['dogs', 'chiens'],
      ask: 'Écris en chiffres le nombre de chiens qui attendent aujourd’hui.',
    },
    action: { en: 'phone the shelter', fr: 'téléphoner au refuge' },
    oldDay: 2,
    day: 3,
  },
  {
    id: 'food',
    listener: 'Yanis',
    topic: 'une collecte de nourriture',
    topicLures: [
      ['une recette de soupe', 'La soupe n’est qu’une remarque personnelle.'],
      ['un nouveau supermarché', 'Aucun magasin n’ouvre : on collecte de la nourriture.'],
    ],
    main: {
      en: 'The food bank is collecting food for families.',
      fr: 'La banque alimentaire collecte de la nourriture pour des familles.',
    },
    detail: { en: 'Rice and pasta are the most useful.', fr: 'Le riz et les pâtes sont les plus utiles.' },
    aside: { en: 'I cooked a terrible soup yesterday.', fr: 'La personne qui parle a raté sa soupe hier.' },
    distorted: ['La banque alimentaire vend du riz à bas prix.', 'Rien n’est vendu : on collecte des dons.'],
    unsaid: {
      main: [
        'La banque alimentaire collecte de la nourriture pour des étudiants.',
        'On entend « for families » : pour des familles.',
      ],
      detail: [
        'Les fruits et les légumes sont les plus utiles.',
        'On entend « Rice and pasta » : le riz et les pâtes.',
      ],
    },
    count: {
      before: 'Last week, they collected 80 boxes.',
      now: 'This week, they want 120 boxes.',
      old: 80,
      current: 120,
      unit: ['boxes', 'cartons'],
      ask: 'Écris en chiffres le nombre de cartons voulus cette semaine.',
    },
    action: { en: 'bring food to the supermarket', fr: 'apporter de la nourriture au supermarché' },
    oldDay: 3,
    day: 0,
  },
  {
    id: 'garden',
    listener: 'Manon',
    topic: 'la création d’un potager à l’école',
    topicLures: [
      ['un magasin d’outils', 'Aucun magasin n’est cité : une école crée un jardin.'],
      ['la fatigue des élèves', 'La fatigue concerne seulement la personne qui parle.'],
    ],
    main: {
      en: 'A school is creating a garden for its pupils.',
      fr: 'Une école crée un jardin pour ses élèves.',
    },
    detail: { en: 'The pupils will grow vegetables.', fr: 'Les élèves feront pousser des légumes.' },
    aside: { en: 'Gardening always makes me tired.', fr: 'Le jardinage fatigue toujours la personne qui parle.' },
    distorted: ['Une école ferme son jardin aux élèves.', 'Le jardin est en cours de création, il ne ferme pas.'],
    unsaid: {
      main: [
        'Une école agrandit son jardin pour ses élèves.',
        'On entend « is creating » : le jardin est en création.',
      ],
      detail: ['Les élèves feront pousser des fleurs.', 'On entend « vegetables » : des légumes.'],
    },
    count: {
      before: 'At first, they planned 6 flower beds.',
      now: 'Now they want 10 flower beds.',
      old: 6,
      current: 10,
      unit: ['flower beds', 'parterres'],
      ask: 'Écris en chiffres le nombre de parterres voulus maintenant.',
    },
    action: { en: 'bring tools to the school', fr: 'apporter des outils à l’école' },
    oldDay: 4,
    day: 1,
  },
  {
    id: 'run',
    listener: 'Nathan',
    topic: 'une course solidaire',
    topicLures: [
      ['des horaires de bus', 'Le bus n’apparaît que dans une plaisanterie.'],
      ['une promenade en bateau', 'La rivière indique seulement le parcours.'],
    ],
    main: {
      en: 'A charity run will raise money for the hospital.',
      fr: 'Une course solidaire récoltera de l’argent pour l’hôpital.',
    },
    detail: { en: 'The route goes along the river.', fr: 'Le parcours longe la rivière.' },
    aside: { en: 'I never run, not even for the bus.', fr: 'La personne qui parle ne court jamais.' },
    distorted: [
      'L’hôpital organise une course réservée à ses patients.',
      'La course aide l’hôpital : on ne dit pas qu’elle est réservée aux patients.',
    ],
    unsaid: {
      main: [
        'Une course solidaire récoltera de l’argent pour une école.',
        'On entend « for the hospital » : pour l’hôpital.',
      ],
      detail: ['Le parcours traverse la forêt.', 'On entend « along the river » : le long de la rivière.'],
    },
    count: {
      before: 'Last year, 200 runners took part.',
      now: 'This year, they expect 350 runners.',
      old: 200,
      current: 350,
      unit: ['runners', 'coureurs'],
      ask: 'Écris en chiffres le nombre de coureurs attendus cette année.',
    },
    action: { en: 'sign up on the club website', fr: 's’inscrire sur le site du club' },
    oldDay: 5,
    day: 2,
  },
  {
    id: 'museum',
    listener: 'Sarah',
    topic: 'de jeunes guides pour un musée',
    topicLures: [
      ['une couleur à la mode', 'La couleur n’est qu’un goût personnel.'],
      ['des tableaux à vendre', 'Les tableaux seront présentés, pas vendus.'],
    ],
    main: {
      en: 'The museum is looking for young guides for a special night.',
      fr: 'Le musée cherche de jeunes guides pour une soirée spéciale.',
    },
    detail: { en: 'Each guide will present one painting.', fr: 'Chaque guide présentera un tableau.' },
    aside: { en: 'My favourite colour is blue.', fr: 'La couleur préférée de la personne qui parle est le bleu.' },
    distorted: ['Le musée cherche de jeunes peintres pour une soirée.', 'On cherche des guides, pas des peintres.'],
    unsaid: {
      main: [
        'Le musée cherche de jeunes guides pour les vacances d’été.',
        'On entend « a special night » : une soirée spéciale.',
      ],
      detail: ['Chaque guide présentera une statue.', 'On entend « one painting » : un tableau.'],
    },
    count: {
      before: 'Last year, 8 guides helped.',
      now: 'This year, the museum needs 14 guides.',
      old: 8,
      current: 14,
      unit: ['guides', 'guides'],
      ask: 'Écris en chiffres le nombre de guides demandés cette année.',
    },
    action: { en: 'talk to your art teacher', fr: 'en parler à son professeur d’arts plastiques' },
    oldDay: 2,
    day: 4,
  },
  {
    id: 'coats',
    listener: 'Mehdi',
    topic: 'une collecte de manteaux',
    topicLures: [
      ['un défilé de mode', 'Aucun défilé : on collecte des manteaux.'],
      ['des écharpes perdues', 'L’écharpe n’est qu’une remarque personnelle.'],
    ],
    main: {
      en: 'A youth club is collecting warm coats for the winter.',
      fr: 'Un club de jeunes collecte des manteaux chauds pour l’hiver.',
    },
    detail: { en: 'The coats must be clean.', fr: 'Les manteaux doivent être propres.' },
    aside: { en: 'I always lose my scarf.', fr: 'La personne qui parle perd toujours son écharpe.' },
    distorted: ['Un club de jeunes vend des manteaux neufs.', 'Le club collecte des manteaux, il n’en vend pas.'],
    unsaid: {
      main: [
        'Un club de jeunes répare des manteaux chauds pour l’hiver.',
        'On entend « is collecting » : le club collecte.',
      ],
      detail: ['Les manteaux doivent être neufs.', 'On entend « clean » : les manteaux doivent être propres.'],
    },
    count: {
      before: 'Last winter, they received 40 coats.',
      now: 'This winter, they need 70 coats.',
      old: 40,
      current: 70,
      unit: ['coats', 'manteaux'],
      ask: 'Écris en chiffres le nombre de manteaux demandés cet hiver.',
    },
    action: { en: 'drop a coat at the youth club', fr: 'déposer un manteau au club de jeunes' },
    oldDay: 1,
    day: 3,
  },
];

/** Expressions du programme qui annoncent un avis. */
export type Marker = 'I think' | 'I believe' | 'In my opinion';
/** Expressions du programme qui disent l'accord ou le désaccord. */
export type ReplyPhrase = 'I quite agree' | 'I disagree' | 'I beg to differ' | 'I don’t share your point of view';
export type Stance = 'pour' | 'contre';

export interface Debate {
  readonly id: string;
  readonly listener: string;
  /** Sujet, après « à propos » (« de l’uniforme »). */
  readonly about: string;
  readonly first: string;
  readonly second: string;
  readonly marker: Marker;
  readonly stance: Stance;
  /** Avis explicite de la première personne. */
  readonly claim: string;
  /** Même avis, sans « good idea » ni « bad idea » (niveau 5). */
  readonly implicit: string;
  readonly reason: Said;
  /** Argument contraire que la première personne reconnaît. */
  readonly concession: Said;
  /** Remarque qui n'est pas un argument. */
  readonly aside: Said;
  readonly reply: ReplyPhrase;
  /** Argument ajouté par la seconde personne. */
  readonly added: Said;
}

export const DEBATES: readonly Debate[] = [
  {
    id: 'uniform',
    listener: 'Léa',
    about: 'de l’uniforme à l’école',
    first: 'Amy',
    second: 'Ben',
    marker: 'I think',
    stance: 'pour',
    claim: 'school uniforms are a good idea',
    implicit: 'we should keep school uniforms',
    reason: { en: 'they save time in the morning', fr: 'l’uniforme fait gagner du temps le matin' },
    concession: { en: 'they are expensive', fr: 'l’uniforme coûte cher' },
    aside: { en: 'My tie is green.', fr: 'sa cravate est verte' },
    reply: 'I disagree',
    added: { en: 'pupils cannot choose their clothes', fr: 'les élèves ne peuvent pas choisir leurs habits' },
  },
  {
    id: 'phones',
    listener: 'Hugo',
    about: 'du téléphone en classe',
    first: 'Omar',
    second: 'Lucy',
    marker: 'In my opinion',
    stance: 'contre',
    claim: 'phones in class are a bad idea',
    implicit: 'schools should ban phones in class',
    reason: { en: 'pupils stop listening', fr: 'les élèves n’écoutent plus' },
    concession: { en: 'phones can help with research', fr: 'le téléphone peut aider à chercher des informations' },
    aside: { en: 'My phone has a red case.', fr: 'son téléphone a une coque rouge' },
    reply: 'I quite agree',
    added: { en: 'some messages start arguments', fr: 'certains messages provoquent des disputes' },
  },
  {
    id: 'homework',
    listener: 'Chloé',
    about: 'des devoirs du week-end',
    first: 'Kate',
    second: 'Sam',
    marker: 'I believe',
    stance: 'contre',
    claim: 'weekend homework is a bad idea',
    implicit: 'teachers should stop giving homework for the weekend',
    reason: { en: 'families need time together', fr: 'les familles ont besoin de temps ensemble' },
    concession: { en: 'practice helps pupils to learn', fr: 's’entraîner aide à apprendre' },
    aside: { en: 'My desk is next to the window.', fr: 'son bureau est près de la fenêtre' },
    reply: 'I beg to differ',
    added: { en: 'the weekend is a good time to work slowly', fr: 'le week-end permet de travailler au calme' },
  },
  {
    id: 'volunteer',
    listener: 'Yanis',
    about: 'du bénévolat au collège',
    first: 'Jack',
    second: 'Priya',
    marker: 'In my opinion',
    stance: 'pour',
    claim: 'volunteering at school is a good idea',
    implicit: 'every school should offer volunteering',
    reason: { en: 'pupils learn to help other people', fr: 'les élèves apprennent à aider les autres' },
    concession: { en: 'it takes a lot of time', fr: 'cela prend beaucoup de temps' },
    aside: { en: 'My uncle is a nurse.', fr: 'son oncle est infirmier' },
    reply: 'I quite agree',
    added: { en: 'it is a chance to make new friends', fr: 'c’est l’occasion de se faire de nouveaux amis' },
  },
  {
    id: 'jobs',
    listener: 'Manon',
    about: 'des petits boulots d’été',
    first: 'Ella',
    second: 'Max',
    marker: 'I think',
    stance: 'pour',
    claim: 'summer jobs for teenagers are a good idea',
    implicit: 'teenagers should try a summer job',
    reason: { en: 'they learn to manage money', fr: 'on apprend à gérer son argent' },
    concession: { en: 'they make the holidays shorter', fr: 'les vacances sont plus courtes' },
    aside: { en: 'My cousin sells ice cream.', fr: 'quelqu’un de sa famille vend des glaces' },
    reply: 'I don’t share your point of view',
    added: { en: 'young people need to rest', fr: 'les jeunes ont besoin de se reposer' },
  },
  {
    id: 'cruise',
    listener: 'Nathan',
    about: 'des grands bateaux de croisière dans les petits ports',
    first: 'Noah',
    second: 'Grace',
    marker: 'I believe',
    stance: 'contre',
    claim: 'big cruise ships in small towns are a bad idea',
    implicit: 'small towns should say no to big cruise ships',
    reason: { en: 'the streets become too crowded', fr: 'les rues deviennent trop encombrées' },
    concession: { en: 'visitors spend money in the shops', fr: 'les visiteurs dépensent dans les magasins' },
    aside: { en: 'I took a photo of a ship.', fr: 'sa photo montre un bateau' },
    reply: 'I disagree',
    added: { en: 'many families work in tourism', fr: 'beaucoup de familles travaillent dans le tourisme' },
  },
  {
    id: 'trips',
    listener: 'Sarah',
    about: 'des voyages scolaires à l’étranger',
    first: 'Ryan',
    second: 'Chloe',
    marker: 'In my opinion',
    stance: 'pour',
    claim: 'school trips abroad are a good idea',
    implicit: 'every pupil should go on a school trip abroad',
    reason: { en: 'pupils discover another culture', fr: 'les élèves découvrent une autre culture' },
    concession: { en: 'the tickets cost a lot', fr: 'les billets coûtent cher' },
    aside: { en: 'My suitcase is very old.', fr: 'sa valise est très vieille' },
    reply: 'I beg to differ',
    added: { en: 'some pupils feel homesick', fr: 'certains élèves ont le mal du pays' },
  },
  {
    id: 'bikes',
    listener: 'Mehdi',
    about: 'des rues sans voitures près des écoles',
    first: 'Zara',
    second: 'Luke',
    marker: 'I think',
    stance: 'pour',
    claim: 'car-free streets near schools are a good idea',
    implicit: 'cars should stay away from school streets',
    reason: { en: 'children can walk safely', fr: 'les enfants marchent en sécurité' },
    concession: { en: 'some parents must drive further', fr: 'certains parents doivent rouler plus loin' },
    aside: { en: 'I have a yellow bike.', fr: 'son vélo est jaune' },
    reply: 'I quite agree',
    added: { en: 'the air is cleaner', fr: 'l’air est plus propre' },
  },
  {
    id: 'games',
    listener: 'Inès',
    about: 'des jeux vidéo à la pause de midi',
    first: 'Oscar',
    second: 'Mia',
    marker: 'I believe',
    stance: 'contre',
    claim: 'video games at lunchtime are a bad idea',
    implicit: 'schools should keep video games out of lunchtime',
    reason: { en: 'pupils need to move', fr: 'les élèves ont besoin de bouger' },
    concession: { en: 'games can help friends to relax', fr: 'jouer aide à se détendre entre amis' },
    aside: { en: 'My brother likes racing games.', fr: 'son frère aime les jeux de course' },
    reply: 'I don’t share your point of view',
    added: { en: 'some games teach teamwork', fr: 'certains jeux apprennent à coopérer' },
  },
];

/** Avis très court (niveau 1) : une personne, une position. */
export interface ShortView {
  readonly listener: string;
  readonly speaker: string;
  readonly line: string;
  /** Mots qui montrent la position. */
  readonly clue: string;
  /** Sens français de ces mots. */
  readonly meaning: string;
  readonly stance: Stance | 'hésite';
}
export const VIEWS: readonly ShortView[] = [
  {
    listener: 'Léa',
    speaker: 'Amy',
    line: 'Honestly, school clubs are a great idea.',
    clue: 'a great idea',
    meaning: 'une très bonne idée',
    stance: 'pour',
  },
  {
    listener: 'Hugo',
    speaker: 'Omar',
    line: 'I am against phones at the dinner table.',
    clue: 'I am against',
    meaning: 'je suis contre',
    stance: 'contre',
  },
  {
    listener: 'Chloé',
    speaker: 'Kate',
    line: 'I am not sure about online lessons. I can see good points and bad points.',
    clue: 'I am not sure',
    meaning: 'j’hésite, je n’ai pas de certitude',
    stance: 'hésite',
  },
  {
    listener: 'Yanis',
    speaker: 'Jack',
    line: 'I am in favour of more bike lanes.',
    clue: 'I am in favour of',
    meaning: 'je suis favorable à',
    stance: 'pour',
  },
  {
    listener: 'Manon',
    speaker: 'Ella',
    line: 'Plastic bottles at school? That is a bad idea.',
    clue: 'a bad idea',
    meaning: 'une mauvaise idée',
    stance: 'contre',
  },
  {
    listener: 'Nathan',
    speaker: 'Noah',
    line: 'Maybe longer lunch breaks help, maybe not. I cannot decide.',
    clue: 'I cannot decide',
    meaning: 'je n’arrive pas à me décider',
    stance: 'hésite',
  },
  {
    listener: 'Sarah',
    speaker: 'Ryan',
    line: 'Reading every day is really useful, so I support it.',
    clue: 'I support it',
    meaning: 'je soutiens cette idée',
    stance: 'pour',
  },
  {
    listener: 'Mehdi',
    speaker: 'Zara',
    line: 'I do not want more advertising near schools.',
    clue: 'I do not want',
    meaning: 'je ne veux pas',
    stance: 'contre',
  },
  {
    listener: 'Inès',
    speaker: 'Mia',
    line: 'Part of me likes this new timetable, but part of me does not.',
    clue: 'Part of me likes this new timetable, but part of me does not',
    meaning: 'une partie de moi aime cela, l’autre non',
    stance: 'hésite',
  },
];

export const LANDMARKS: readonly Landmark[] = [
  {
    id: 'cook',
    facts: ['cook'],
    listener: 'Léa',
    name: 'James Cook',
    say: 'James Cook',
    topic: 'un explorateur arrivé en Nouvelle-Zélande',
    group: 'pacifique',
    lines: ['The explorer James Cook was the first European to set foot in New Zealand.', 'It was in 1769.'],
    question: 'Choisis le pays où James Cook a posé le pied.',
    good: 'la Nouvelle-Zélande',
    wrong: [
      ['l’Afrique du Sud', 'L’Afrique du Sud n’est pas citée dans ce document.'],
      ['les États-Unis', 'Le document ne parle pas de l’Amérique : écoute le nom « New … ».'],
      ['l’Australie', 'L’Australie est voisine, mais un autre pays est nommé.'],
    ],
    typed: {
      ask: 'Écris en chiffres l’année de cette arrivée.',
      accepted: ['1769', 'en 1769', 'in 1769'],
      trap: ['1796', 'Les deux derniers chiffres sont inversés : réécoute la date.'],
    },
    key: 'It was in 1769',
    help: 'Traduis « explorer » par explorateur et « set foot » par poser le pied.',
    clue: 'le premier Européen débarqué en Nouvelle-Zélande',
  },
  {
    id: 'lewis-clark',
    facts: ['lewis-clark'],
    listener: 'Hugo',
    name: 'Lewis et Clark',
    say: 'Lewis and Clark',
    topic: 'une expédition vers l’ouest américain',
    group: 'amerique',
    lines: ['Lewis and Clark explored west of the Mississippi river.', 'They reached the Pacific Ocean.'],
    question: 'Choisis la région que les deux hommes ont explorée.',
    good: 'les terres à l’ouest du Mississippi',
    wrong: [
      ['les terres à l’est du Mississippi', '« west » veut dire ouest, pas est.'],
      ['les îles de Nouvelle-Zélande', 'Aucune île n’est citée : écoute le nom du fleuve.'],
      ['les villes du Royaume-Uni', 'Le fleuve cité est américain.'],
    ],
    typed: {
      ask: 'Écris en anglais le nom de l’océan atteint.',
      accepted: ['Pacific', 'the Pacific', 'Pacific Ocean', 'the Pacific Ocean'],
      trap: ['Atlantic', 'L’océan atteint à l’ouest n’est pas l’Atlantique.'],
    },
    key: 'They reached the Pacific Ocean',
    help: 'Traduis « west » par ouest et « reached » par ont atteint.',
    clue: 'une expédition à l’ouest du Mississippi',
  },
  {
    id: 'bridges',
    facts: ['bridges'],
    listener: 'Chloé',
    name: 'Ruby Bridges',
    say: 'Ruby Bridges',
    topic: 'un tableau montrant le trajet d’une élève',
    group: 'droits',
    lines: ['A painting shows Ruby Bridges going to an all-white school.', 'The scene happened in November 1960.'],
    question: 'Choisis ce que montre le tableau.',
    good: 'une élève qui va dans une école réservée aux Blancs',
    wrong: [
      ['une femme qui préside un comité', 'Le document parle d’une école, pas d’un comité.'],
      ['un explorateur au bord d’un océan', 'Aucun océan : écoute le mot « school ».'],
      ['une fête avec un défilé', 'Aucune fête n’est citée : il s’agit d’un trajet vers l’école.'],
    ],
    typed: {
      ask: 'Écris en chiffres l’année de la scène.',
      accepted: [
        '1960',
        'en 1960',
        'in 1960',
        'November 1960',
        'in November 1960',
        'novembre 1960',
        'en novembre 1960',
      ],
      trap: ['1916', '« sixty » veut dire soixante : ne le confonds pas avec « sixteen ».'],
    },
    key: 'November 1960',
    help: 'Traduis « painting » par tableau et « all-white » par réservé aux Blancs.',
    clue: 'une élève allant dans une école réservée aux Blancs',
  },
  {
    id: 'kennedy',
    facts: ['kennedy'],
    listener: 'Yanis',
    name: 'John Kennedy',
    say: 'John Kennedy',
    topic: 'la biographie d’un président américain',
    group: 'politique',
    lines: ['John Kennedy was the thirty-fifth American president.', 'He was born in 1917.'],
    question: 'Choisis la fonction de John Fitzgerald Kennedy.',
    good: 'président des États-Unis',
    wrong: [
      ['explorateur du Pacifique', 'Aucun voyage n’est cité : écoute le mot « president ».'],
      ['président de l’Afrique du Sud', '« American » indique un autre pays.'],
      ['peintre célèbre', 'Aucun tableau n’est cité dans ce document.'],
    ],
    typed: {
      ask: 'Écris en chiffres son année de naissance.',
      accepted: ['1917', 'en 1917', 'in 1917'],
      trap: ['35', '35 est son rang de président, pas une année.'],
    },
    key: 'born in 1917',
    help: 'Traduis « was born » par est né.',
    clue: 'le trente-cinquième président des États-Unis',
  },
  {
    id: 'sun-belt',
    facts: ['sun-belt'],
    listener: 'Manon',
    name: 'la Sun Belt',
    say: 'the Sun Belt',
    topic: 'une grande région des États-Unis',
    group: 'amerique',
    lines: ['The Sun Belt is in the USA.', 'It includes southern states near the Mexican border.'],
    question: 'Choisis la partie du pays où se trouve cette région.',
    good: 'dans le sud',
    wrong: [
      ['dans le nord', '« southern » veut dire du sud, pas du nord.'],
      ['près de la frontière canadienne', 'La frontière citée est celle du Mexique.'],
      ['sur une île du Pacifique', 'Aucune île n’est citée : on parle d’États voisins du Mexique.'],
    ],
    typed: {
      ask: 'Écris en anglais le nom du pays où se trouve cette région.',
      accepted: [
        'USA',
        'the USA',
        'US',
        'the US',
        'United States',
        'the United States',
        'America',
        'United States of America',
        'the United States of America',
        'U.S.A.',
        'U.S.',
      ],
      trap: ['Mexico', 'Le Mexique est le pays voisin, de l’autre côté de la frontière.'],
    },
    key: 'The Sun Belt is in the USA',
    help: 'Traduis « southern » par du sud et « border » par frontière.',
    clue: 'des États du sud, près du Mexique',
  },
  {
    id: 'australia-day',
    facts: ['australia-day', 'australia-protest'],
    listener: 'Nathan',
    name: 'Australia Day',
    say: 'Australia Day',
    topic: 'une fête australienne qui fait débat',
    group: 'pacifique',
    lines: [
      'On 26th January, Australia Day marks the first European colony in Sydney.',
      'Aboriginal Australians often protest.',
    ],
    question: 'Choisis ce que rappelle cette fête.',
    good: 'la première colonie européenne à Sydney',
    wrong: [
      ['la naissance d’un président', 'Aucun président n’est cité dans ce document.'],
      ['la première école de Sydney', '« colony » ne veut pas dire école.'],
      ['une expédition vers un fleuve', 'Aucun fleuve n’est cité : écoute le mot « colony ».'],
    ],
    typed: {
      ask: 'Écris en chiffres le jour de janvier de cette fête.',
      accepted: [
        '26',
        '26th',
        'le 26',
        '26 janvier',
        '26 January',
        '26th January',
        'January 26',
        'January 26th',
        '26th of January',
        '26 of January',
      ],
      trap: ['20', '« twenty » n’est que le début : le nombre complet est plus grand.'],
    },
    key: 'On 26th January',
    help: 'Traduis « marks » par marque et « protest » par protester.',
    clue: 'une fête contestée par des Aborigènes',
  },
  {
    id: 'english',
    facts: ['langue-anglaise'],
    listener: 'Sarah',
    name: 'la langue anglaise',
    say: 'the English language',
    topic: 'la place de l’anglais dans le monde',
    group: 'langue',
    lines: [
      'English is an official language in more than fifty countries.',
      'About four hundred million people are native speakers.',
    ],
    question: 'Choisis dans combien de pays l’anglais est une langue officielle.',
    good: 'dans plus de cinquante pays',
    wrong: [
      ['dans moins de quinze pays', '« fifty » veut dire cinquante, pas quinze.'],
      ['dans un seul pays', 'Le document cite de nombreux pays.'],
      ['dans exactement quatre cents pays', '« four hundred million » compte des personnes, pas des pays.'],
    ],
    typed: {
      ask: 'Écris en chiffres le nombre cité pour les pays.',
      accepted: ['50', 'fifty', 'plus de 50', 'more than 50', 'more than fifty'],
      trap: ['400', '400 millions compte des personnes, pas des pays.'],
    },
    key: 'more than fifty countries',
    help: 'Traduis « more than fifty » par plus de cinquante.',
    clue: 'une langue officielle dans plus de cinquante pays',
  },
  {
    id: 'roosevelt',
    facts: ['roosevelt', 'declaration-1948'],
    listener: 'Mehdi',
    name: 'Eleanor Roosevelt',
    say: 'Eleanor Roosevelt',
    topic: 'une femme engagée pour les droits humains',
    group: 'droits',
    lines: [
      'Eleanor Roosevelt chaired the committee for the Universal Declaration of Human Rights.',
      'It was adopted in Paris.',
    ],
    question: 'Choisis le texte préparé par son comité.',
    good: 'la Déclaration universelle des droits de l’homme',
    wrong: [
      ['la Déclaration d’indépendance américaine', 'Le texte cité est « Universal » et parle de « Human Rights ».'],
      ['un programme scolaire', 'Aucune école n’est citée dans ce document.'],
      ['un traité sur les océans', 'Aucun océan n’est cité : écoute « Human Rights ».'],
    ],
    typed: {
      ask: 'Écris le nom de la ville où le texte a été adopté.',
      accepted: ['Paris', 'à Paris', 'in Paris'],
      trap: ['New York', 'New York n’est pas citée dans ce document.'],
    },
    key: 'adopted in Paris',
    help: 'Traduis « chaired » par a présidé et « adopted » par adopté.',
    clue: 'à la tête du comité de la Déclaration des droits de l’homme',
  },
  {
    id: 'mandela',
    facts: ['mandela-naissance', 'mandela-prison', 'mandela-president'],
    listener: 'Inès',
    name: 'Nelson Mandela',
    say: 'Nelson Mandela',
    topic: 'un prisonnier devenu président',
    group: 'politique',
    lines: [
      'Nelson Mandela stayed in prison for twenty-seven years.',
      'In 1994, he became South Africa’s first black president.',
    ],
    question: 'Choisis la fonction qu’il a obtenue en 1994.',
    good: 'président de l’Afrique du Sud',
    wrong: [
      ['président des États-Unis', '« South African » désigne un autre pays.'],
      ['directeur d’une prison', 'Il a été prisonnier, pas directeur.'],
      ['explorateur en Nouvelle-Zélande', 'Aucun voyage n’est cité dans ce document.'],
    ],
    typed: {
      ask: 'Écris en chiffres le nombre d’années passées en prison.',
      accepted: ['27', '27 ans', '27 années', '27 years'],
      trap: ['20', '« twenty » n’est que le début : le nombre complet est plus grand.'],
    },
    key: 'for twenty-seven years',
    help: 'Traduis « stayed » par est resté et « years » par ans.',
    clue: 'un président resté 27 ans en prison',
  },
];

/** Programmes de cours (niveau 5). */
export const PLANS: readonly Plan[] = [
  { pupil: 'Zoé', stops: ['cook', 'kennedy', 'english', 'mandela'] },
  { pupil: 'Louis', stops: ['bridges', 'sun-belt', 'roosevelt', 'australia-day'] },
  { pupil: 'Jade', stops: ['lewis-clark', 'mandela', 'cook', 'english'] },
  { pupil: 'Adam', stops: ['sun-belt', 'australia-day', 'kennedy', 'bridges'] },
  { pupil: 'Rose', stops: ['roosevelt', 'lewis-clark', 'mandela', 'kennedy'] },
  { pupil: 'Noé', stops: ['english', 'bridges', 'lewis-clark', 'cook'] },
  { pupil: 'Lina', stops: ['australia-day', 'roosevelt', 'sun-belt', 'lewis-clark'] },
  { pupil: 'Gabin', stops: ['mandela', 'english', 'bridges', 'roosevelt'] },
];
