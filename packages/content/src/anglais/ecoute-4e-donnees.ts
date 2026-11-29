/**
 * Anglais 4e, « Écouter et comprendre » (lot an-4e-07) : documents audio simplifiés et récits inventés pour les
 * exercices, et repères culturels qui reprennent les faits cités dans `ecoute-4e-faits.ts`. Aucun prénom d'élève réel.
 */
export type Intent = 'informer' | 'vendre' | 'guider' | 'raconter' | 'inviter' | 'expliquer' | 'interroger';

export const INTENTS: Readonly<Record<Intent, string>> = {
  informer: 'annoncer des informations au public',
  vendre: 'faire acheter un produit',
  guider: 'guider un visiteur',
  raconter: 'faire vivre une action en direct',
  inviter: 'inviter quelqu’un',
  expliquer: 'expliquer comment faire',
  interroger: 'faire parler une personne de ses activités',
};

export type GenreId =
  | 'meteo'
  | 'publicite'
  | 'audioguide'
  | 'gare'
  | 'sport'
  | 'repondeur'
  | 'interview'
  | 'journal'
  | 'podcast'
  | 'recette';

export interface AudioDoc {
  readonly id: GenreId;
  /** Qui écoute : distingue les énoncés sans donner la réponse. */
  readonly listener: string;
  /** Nature du document (réponse). */
  readonly genre: string;
  /** Genres proches : jamais proposés ensemble dans une question très guidée. */
  readonly family: 'info' | 'vente' | 'visite' | 'direct' | 'message' | 'cuisine';
  /** Genres qui pourraient aussi convenir : jamais proposés comme erreurs. */
  readonly notGenres?: readonly GenreId[];
  readonly lines: readonly string[];
  /** Phrases ajoutées dans la version longue (niveau 5). */
  readonly more: readonly string[];
  /** Début caractéristique, à associer à sa nature (niveau 4). */
  readonly extract: string;
  /** Mots qui révèlent la nature, sans ponctuation. */
  readonly clue: string;
  readonly clueFr: string;
  readonly theme: string;
  /** Détails entendus qu'on peut prendre à tort pour le sujet. */
  readonly lures: readonly (readonly [string, string])[];
  /** Seul mot de sens plein dit au moins trois fois. */
  readonly keyword: string;
  readonly keywordForms: readonly string[];
  /** Mot entendu une seule fois, qu'on peut écrire à tort. */
  readonly once: string;
  readonly intent: Intent;
  readonly notIntents: readonly Intent[];
}

export const DOCS: readonly AudioDoc[] = [
  {
    id: 'meteo',
    listener: 'Emma',
    genre: 'un bulletin météo',
    family: 'info',
    lines: [
      'Good morning, here is the weather.',
      'In the north, heavy rain will fall all morning.',
      'In the south, expect light rain after lunch.',
      'Tonight, the rain will stop.',
      'Take an umbrella!',
    ],
    more: ['Tomorrow will be sunny but cold.', 'Drivers, be careful on wet roads.'],
    extract: 'Here is the weather. In the north, heavy rain will fall.',
    clue: 'here is the weather',
    clueFr: 'voici le temps qu’il fait',
    theme: 'le temps qu’il va faire',
    lures: [
      ['un parapluie à vendre', 'Le parapluie n’est qu’un conseil final : rien n’est à vendre.'],
      ['un voyage dans le sud', '« south » désigne une région, pas un voyage.'],
      ['une soirée entre amis', '« Tonight » dit seulement quand la pluie s’arrête.'],
    ],
    keyword: 'rain',
    keywordForms: ['rain', 'the rain'],
    once: 'umbrella',
    intent: 'informer',
    notIntents: ['guider', 'expliquer'],
  },
  {
    id: 'publicite',
    listener: 'Noah',
    genre: 'une publicité',
    family: 'vente',
    lines: [
      'Do you love running?',
      'Try our new Rocket shoes!',
      'These shoes are light and strong.',
      'Buy two pairs of shoes and save five pounds.',
      'Rocket: run like the wind!',
    ],
    more: ['Choose black, blue or green.', 'Find them in your sports shop this weekend.'],
    extract: 'Try our new Rocket shoes! Buy two pairs and save money.',
    clue: 'Try our new Rocket shoes',
    clueFr: 'essayez nos nouvelles chaussures Rocket',
    theme: 'des chaussures pour courir',
    lures: [
      ['une course à pied à la télévision', '« running » sert à interpeller : aucune course n’est racontée.'],
      ['le vent qui souffle fort', '« wind » n’est qu’une image dans le slogan.'],
      ['une somme d’argent à gagner', '« save five pounds » est une réduction, pas le sujet.'],
    ],
    keyword: 'shoes',
    keywordForms: ['shoes', 'shoe', 'the shoes', 'a shoe'],
    once: 'wind',
    intent: 'vendre',
    notIntents: ['informer', 'inviter'],
  },
  {
    id: 'audioguide',
    listener: 'Jade',
    genre: 'un audioguide de musée',
    family: 'visite',
    lines: [
      'You are now in the second room of the museum.',
      'Look at the old painting on your left.',
      'The painting shows a small harbour.',
      'An unknown artist finished this painting in 1890.',
      'Now press number five.',
    ],
    more: ['Please do not touch the frame.', 'The next room is about old maps.'],
    extract: 'Look at the picture on your left, then press number five.',
    clue: 'press number five',
    clueFr: 'appuyez sur le numéro cinq',
    theme: 'un tableau exposé',
    lures: [
      ['un port à visiter en bateau', '« harbour » est ce que montre le tableau.'],
      ['la vie d’un artiste célèbre', 'L’artiste est inconnu (« unknown ») : on ne raconte pas sa vie.'],
      ['un numéro de téléphone', '« number five » désigne un bouton de l’appareil.'],
    ],
    keyword: 'painting',
    keywordForms: ['painting', 'the painting', 'a painting', 'paintings'],
    once: 'harbour',
    intent: 'guider',
    notIntents: ['informer', 'expliquer'],
  },
  {
    id: 'gare',
    listener: 'Louis',
    genre: 'une annonce de gare',
    family: 'info',
    lines: [
      'Attention, please.',
      'The train to York is late.',
      'The train will now leave from platform six.',
      'Please do not board the red train.',
      'We are sorry for the delay.',
    ],
    more: ['The café near the entrance is open.', 'Keep your bags with you, thank you.'],
    extract: 'Attention, please. The train to York will leave from platform six.',
    clue: 'leave from platform six',
    clueFr: 'départ du quai six',
    theme: 'un train en retard',
    lures: [
      ['la ville d’York à visiter', '« York » est la destination, pas un lieu à visiter.'],
      ['un train de couleur rouge', 'Le train rouge est seulement à éviter.'],
      ['une lettre d’excuses', '« sorry » accompagne seulement l’annonce du retard.'],
    ],
    keyword: 'train',
    keywordForms: ['train', 'the train', 'a train', 'trains'],
    once: 'platform',
    intent: 'informer',
    notIntents: ['guider', 'expliquer'],
  },
  {
    id: 'sport',
    listener: 'Inès',
    genre: 'un commentaire sportif',
    family: 'direct',
    lines: [
      'And we are off again!',
      'Kelly has the ball.',
      'She passes the ball to Brown.',
      'Brown shoots... and the ball is in the net!',
      'What a goal!',
    ],
    more: ['The crowd is on its feet.', 'There are two minutes left.'],
    extract: 'Kelly passes to Brown. Brown shoots... What a goal!',
    clue: 'What a goal',
    clueFr: 'quel but',
    theme: 'un match en train de se jouer',
    lures: [
      ['un filet de pêche', '« net » désigne ici le filet du but.'],
      ['la biographie de Kelly', 'Kelly est seulement une joueuse en action.'],
      ['un achat de ballon', '« ball » est le ballon du match : rien n’est acheté.'],
    ],
    keyword: 'ball',
    keywordForms: ['ball', 'the ball', 'balls'],
    once: 'net',
    intent: 'raconter',
    notIntents: ['informer'],
  },
  {
    id: 'repondeur',
    listener: 'Adam',
    genre: 'un message sur un répondeur',
    family: 'message',
    lines: [
      'Hi, it’s Ryan.',
      'I’m having a party on Saturday.',
      'The party starts at seven.',
      'Can you come to my party?',
      'Call me back before Friday.',
    ],
    more: ['My parents will cook pizza.', 'Bring some music if you like.'],
    extract: 'Hi, it’s Ryan. Can you come? Call me back before Friday.',
    clue: 'Call me back',
    clueFr: 'rappelle-moi',
    theme: 'une fête chez Ryan',
    lures: [
      ['un match prévu samedi', '« Saturday » donne seulement une date.'],
      ['un téléphone en panne', '« Call me back » demande seulement de rappeler.'],
      ['un travail à rendre vendredi', '« Friday » est la date limite pour répondre.'],
    ],
    keyword: 'party',
    keywordForms: ['party', 'a party', 'the party', 'parties'],
    once: 'seven',
    intent: 'inviter',
    notIntents: ['informer'],
  },
  {
    id: 'interview',
    listener: 'Chloé',
    genre: 'une interview',
    family: 'info',
    notGenres: ['podcast'],
    lines: [
      'Today, my guest is a young chef.',
      'What do you cook at home?',
      'I cook Italian food.',
      'When did you start to cook?',
      'I was eight years old.',
    ],
    more: ['Who taught you?', 'My grandfather did.'],
    extract: 'My guest is a young chef. When did you start? I was eight.',
    clue: 'my guest is a young chef',
    clueFr: 'mon invité est un jeune cuisinier',
    theme: 'le parcours d’un jeune cuisinier',
    lures: [
      ['un voyage en Italie', '« Italian » qualifie sa cuisine, pas un voyage.'],
      ['un anniversaire de huit ans', '« eight » est l’âge de ses débuts.'],
      ['la visite d’une maison', '« at home » dit seulement où se passe une activité.'],
    ],
    keyword: 'cook',
    keywordForms: ['cook', 'to cook'],
    once: 'food',
    intent: 'interroger',
    notIntents: ['informer'],
  },
  {
    id: 'journal',
    listener: 'Yanis',
    genre: 'un flash d’information',
    family: 'info',
    lines: [
      'This is the six o’clock news.',
      'A new bridge opened in the city today.',
      'The bridge is two hundred metres long.',
      'The mayor was the first to cross the bridge.',
      'Now, the sport.',
    ],
    more: ['Hundreds of people came to watch.', 'Cars will use it from next month.'],
    extract: 'This is the six o’clock news. The mayor opened it today.',
    clue: 'This is the six o’clock news',
    clueFr: 'voici le journal de six heures',
    theme: 'un nouveau pont dans la ville',
    lures: [
      ['la vie du maire', '« mayor » est la personne qui passe en premier.'],
      ['les résultats sportifs', '« Now, the sport » annonce seulement la suite.'],
      ['une course de deux cents mètres', '« two hundred metres » donne une longueur, pas une course.'],
    ],
    keyword: 'bridge',
    keywordForms: ['bridge', 'the bridge', 'a bridge', 'bridges'],
    once: 'mayor',
    intent: 'informer',
    notIntents: ['guider'],
  },
  {
    id: 'podcast',
    listener: 'Lina',
    genre: 'une émission en podcast',
    family: 'info',
    notGenres: ['interview'],
    lines: [
      'Welcome to Green Talk, our weekly podcast.',
      'This week, we talk about trees.',
      'Trees clean the air in cities.',
      'Trees also give shade in summer.',
      'Download the next episode on Monday.',
    ],
    more: ['Our guest next time is a gardener.', 'Send us your questions by email.'],
    extract: 'Welcome to our weekly podcast. Download the next episode on Monday.',
    clue: 'our weekly podcast',
    clueFr: 'notre podcast de la semaine',
    theme: 'l’utilité des arbres en ville',
    lures: [
      ['les vacances d’été', '« summer » dit quand l’ombre est utile.'],
      ['le ménage en ville', '« clean » dit que quelque chose purifie l’air.'],
      ['le programme du lundi à la télévision', '« Monday » est le jour du prochain épisode.'],
    ],
    keyword: 'trees',
    keywordForms: ['trees', 'tree', 'the trees', 'a tree'],
    once: 'shade',
    intent: 'informer',
    notIntents: ['guider', 'expliquer', 'inviter'],
  },
  {
    id: 'recette',
    listener: 'Tom',
    genre: 'une recette expliquée à voix haute',
    family: 'cuisine',
    lines: [
      'Today we make pancakes.',
      'First, put flour in a bowl.',
      'Add two eggs and some milk.',
      'Cook the pancakes in a hot pan.',
      'Eat your pancakes with lemon.',
    ],
    more: ['Ask an adult to help with the stove.', 'Serve them warm to your family.'],
    extract: 'First, put flour in a bowl. Add two eggs and some milk.',
    clue: 'put flour in a bowl',
    clueFr: 'mets de la farine dans un bol',
    theme: 'la préparation de crêpes',
    lures: [
      ['un marché de fruits', 'Le citron (lemon) accompagne seulement le plat.'],
      ['l’élevage de poules', '« eggs » est un ingrédient.'],
      ['le rangement de la cuisine', '« bowl » et « pan » servent à préparer le plat.'],
    ],
    keyword: 'pancakes',
    keywordForms: ['pancakes', 'pancake', 'the pancakes', 'a pancake'],
    once: 'flour',
    intent: 'expliquer',
    notIntents: ['informer', 'guider'],
  },
];

// ——— 2. Informations essentielles ———

export interface Day {
  readonly en: string;
  readonly fr: string;
}
const day = (en: string, fr: string): Day => ({ en, fr });
const MONDAY = day('Monday', 'lundi');
const TUESDAY = day('Tuesday', 'mardi');
const WEDNESDAY = day('Wednesday', 'mercredi');
const THURSDAY = day('Thursday', 'jeudi');
const FRIDAY = day('Friday', 'vendredi');
const SATURDAY = day('Saturday', 'samedi');
const SUNDAY = day('Sunday', 'dimanche');
export const DAYS: readonly Day[] = [MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY];

export interface Spot {
  readonly en: string;
  /** Traductions acceptées ; la première est la réponse montrée. */
  readonly fr: readonly [string, ...string[]];
}
const spot = (en: string, ...fr: [string, ...string[]]): Spot => ({ en, fr });
const GYM = spot(
  'to the gym',
  'au gymnase',
  'dans le gymnase',
  'le gymnase',
  'gymnase',
  'à la salle de sport',
  'dans la salle de sport',
  'la salle de sport',
  'salle de sport',
  'à la salle de gym',
  'dans la salle de gym',
  'la salle de gym',
  'salle de gym',
);
const LIBRARY = spot(
  'to the library',
  'à la bibliothèque',
  'dans la bibliothèque',
  'la bibliothèque',
  'bibliothèque',
  'au CDI',
  'dans le CDI',
  'le CDI',
  'CDI',
);
const PARK = spot('to the park', 'au parc', 'dans le parc', 'le parc', 'parc');
const HALL = spot(
  'to the town hall',
  'à la mairie',
  'dans la mairie',
  'la mairie',
  'mairie',
  'à l’hôtel de ville',
  'dans l’hôtel de ville',
  'l’hôtel de ville',
  'hôtel de ville',
);
const MUSEUM = spot('to the museum', 'au musée', 'dans le musée', 'le musée', 'musée');
const POOL = spot('to the swimming pool', 'à la piscine', 'dans la piscine', 'la piscine', 'piscine');
const THEATRE = spot('to the theatre', 'au théâtre', 'dans le théâtre', 'le théâtre', 'théâtre');
const STADIUM = spot('to the stadium', 'au stade', 'dans le stade', 'le stade', 'stade');

export interface Detail {
  readonly en: string;
  readonly fr: string;
}
const detail = (en: string, fr: string): Detail => ({ en, fr });

export interface EventNews {
  readonly listener: string;
  /** Sujet dit en anglais : « the science fair ». */
  readonly name: string;
  readonly fr: string;
  readonly day: Day;
  readonly oldDay: Day;
  readonly spot: Spot;
  readonly oldSpot: Spot;
  readonly tickets: number;
  /** Jour de l'an dernier, cité dans une digression. */
  readonly lastDay: Day;
  readonly memory: Detail;
  readonly aside: Detail;
}

export const EVENTS: readonly EventNews[] = [
  {
    listener: 'Emma',
    name: 'the science fair',
    fr: 'La fête de la science',
    day: SATURDAY,
    oldDay: FRIDAY,
    spot: GYM,
    oldSpot: LIBRARY,
    tickets: 40,
    lastDay: TUESDAY,
    memory: detail('it rained all day', 'L’an dernier, il a plu toute la journée.'),
    aside: detail('My cousin loves robots.', 'Le cousin de la personne adore les robots.'),
  },
  {
    listener: 'Noah',
    name: 'the book sale',
    fr: 'La vente de livres',
    day: WEDNESDAY,
    oldDay: MONDAY,
    spot: LIBRARY,
    oldSpot: PARK,
    tickets: 25,
    lastDay: THURSDAY,
    memory: detail('we sold many comics', 'L’an dernier, beaucoup de bandes dessinées ont été vendues.'),
    aside: detail('I prefer detective stories.', 'La personne préfère les romans policiers.'),
  },
  {
    listener: 'Jade',
    name: 'the charity run',
    fr: 'La course solidaire',
    day: SUNDAY,
    oldDay: SATURDAY,
    spot: PARK,
    oldSpot: STADIUM,
    tickets: 90,
    lastDay: MONDAY,
    memory: detail('it was very windy', 'L’an dernier, il y avait beaucoup de vent.'),
    aside: detail('My shoes are brand new.', 'La personne a des chaussures neuves.'),
  },
  {
    listener: 'Louis',
    name: 'the art show',
    fr: 'L’exposition d’art',
    day: THURSDAY,
    oldDay: TUESDAY,
    spot: HALL,
    oldSpot: MUSEUM,
    tickets: 60,
    lastDay: FRIDAY,
    memory: detail('the paintings were huge', 'L’an dernier, les tableaux étaient très grands.'),
    aside: detail('My sister paints every evening.', 'La sœur de la personne peint chaque soir.'),
  },
  {
    listener: 'Inès',
    name: 'the swimming contest',
    fr: 'Le concours de natation',
    day: FRIDAY,
    oldDay: THURSDAY,
    spot: POOL,
    oldSpot: GYM,
    tickets: 35,
    lastDay: SUNDAY,
    memory: detail('the water was cold', 'L’an dernier, l’eau était froide.'),
    aside: detail('I never forget my towel.', 'La personne n’oublie jamais sa serviette.'),
  },
  {
    listener: 'Adam',
    name: 'the school play',
    fr: 'La pièce de l’école',
    day: TUESDAY,
    oldDay: WEDNESDAY,
    spot: THEATRE,
    oldSpot: HALL,
    tickets: 75,
    lastDay: SATURDAY,
    memory: detail('one actor lost his hat', 'L’an dernier, un acteur a perdu son chapeau.'),
    aside: detail('My friends are very nervous.', 'Les amis de la personne ont le trac.'),
  },
  {
    listener: 'Chloé',
    name: 'the history talk',
    fr: 'La conférence d’histoire',
    day: MONDAY,
    oldDay: SUNDAY,
    spot: MUSEUM,
    oldSpot: THEATRE,
    tickets: 30,
    lastDay: WEDNESDAY,
    memory: detail('the speaker told funny stories', 'L’an dernier, le conférencier a raconté des histoires drôles.'),
    aside: detail('I like old castles.', 'La personne aime les vieux châteaux.'),
  },
  {
    listener: 'Yanis',
    name: 'the football final',
    fr: 'La finale de football',
    day: SATURDAY,
    oldDay: WEDNESDAY,
    spot: STADIUM,
    oldSpot: PARK,
    tickets: 120,
    lastDay: FRIDAY,
    memory: detail('our team lost', 'L’an dernier, l’équipe a perdu.'),
    aside: detail('My dad sells hot soup.', 'Le père de la personne vend de la soupe chaude.'),
  },
];

export interface Story {
  readonly listener: string;
  /** Qui raconte. */
  readonly teller: string;
  readonly lines: readonly string[];
  /** Les quatre actions dans l'ordre où elles se sont passées. */
  readonly actions: readonly [string, string, string, string];
  /** Phrase qui aide à trouver l'ordre. */
  readonly how: string;
}

export const STORIES: readonly Story[] = [
  {
    listener: 'Emma',
    teller: 'Maya',
    lines: [
      'Yesterday was busy.',
      'First, I took the bus to town.',
      'Then I bought a book, but before that, I met my aunt.',
      'Finally, I walked home.',
    ],
    actions: ['prendre le bus', 'retrouver sa tante', 'acheter un livre', 'rentrer à pied'],
    how: 'Repère « but before that » : la rencontre passe avant l’achat.',
  },
  {
    listener: 'Noah',
    teller: 'Liam',
    lines: [
      'Last Sunday, I had a great day.',
      'I cleaned my bike before I rode to the lake.',
      'At the lake, I swam.',
      'In the evening, I cooked dinner.',
    ],
    actions: ['nettoyer son vélo', 'aller au lac à vélo', 'nager', 'préparer le dîner'],
    how: 'Repère « before » : le vélo est nettoyé avant le départ.',
  },
  {
    listener: 'Jade',
    teller: 'Sara',
    lines: [
      'Our school trip was fun.',
      'We visited the castle after we had lunch.',
      'Before lunch, we saw the old bridge.',
      'We took the coach home at five.',
    ],
    actions: ['voir le vieux pont', 'déjeuner', 'visiter le château', 'reprendre le car'],
    how: 'Remarque « after » : la visite du château vient après le déjeuner.',
  },
  {
    listener: 'Louis',
    teller: 'Ben',
    lines: [
      'I had a strange morning.',
      'When I woke up, it was already late.',
      'I ran to school, but first I looked for my keys.',
      'At school, I wrote a test.',
    ],
    actions: ['se réveiller tard', 'chercher ses clés', 'courir au collège', 'faire un contrôle'],
    how: 'Repère « but first » : la recherche des clés vient avant la course.',
  },
  {
    listener: 'Inès',
    teller: 'Ella',
    lines: [
      'On Saturday, we prepared a party.',
      'Before we decorated the room, we bought balloons.',
      'Then we baked a cake.',
      'Later, our friends arrived.',
    ],
    actions: ['acheter des ballons', 'décorer la pièce', 'faire un gâteau', 'accueillir les amis'],
    how: 'Remarque « Before » en début de phrase : les ballons sont achetés d’abord.',
  },
  {
    listener: 'Adam',
    teller: 'Owen',
    lines: [
      'I visited my uncle last week.',
      'We fed the horses after we cleaned the stable.',
      'Before the cleaning, we drank tea.',
      'At night, we watched a film.',
    ],
    actions: ['boire un thé', 'nettoyer l’écurie', 'nourrir les chevaux', 'regarder un film'],
    how: 'Remarque « after » : les chevaux sont nourris une fois l’écurie propre.',
  },
  {
    listener: 'Chloé',
    teller: 'Nora',
    lines: [
      'My match day was exciting.',
      'First, I packed my bag.',
      'I played the match, but before that, the coach spoke to us.',
      'Afterwards, we celebrated.',
    ],
    actions: ['préparer son sac', 'écouter l’entraîneur', 'jouer le match', 'fêter le résultat'],
    how: 'Repère « but before that » : l’entraîneur parle avant le match.',
  },
  {
    listener: 'Yanis',
    teller: 'Max',
    lines: [
      'We went camping.',
      'We put up the tent after we found a quiet spot.',
      'Then we lit a small fire.',
      'Before bed, we told stories.',
    ],
    actions: ['trouver un endroit calme', 'monter la tente', 'allumer un feu', 'raconter des histoires'],
    how: 'Remarque « after » : l’endroit est trouvé avant de monter la tente.',
  },
];

// ——— 3. Repères culturels ———

export interface Landmark {
  readonly id: string;
  /** Fait cité (`ecoute-4e-faits.ts`) qui appuie le repère. */
  readonly facts: readonly string[];
  readonly listener: string;
  /** Nom court, pour l'association. */
  readonly name: string;
  /** Nom dit dans un programme de cours (niveau 5) ; absent : jamais dans un programme. */
  readonly say?: string;
  readonly topic: string;
  /** Repères proches : jamais proposés ensemble. */
  readonly group: 'irlande' | 'sport' | 'voyage' | 'ville';
  readonly lines: readonly string[];
  /** Phrase en irlandais : lue à l'écran, jamais par la voix anglaise. */
  readonly readOnly?: boolean;
  readonly question: string;
  readonly good: string;
  readonly wrong: readonly (readonly [string, string])[];
  readonly typed: {
    readonly ask: string;
    readonly accepted: readonly [string, ...string[]];
    readonly trap: readonly [string, string];
  };
  /** Ligne qui contient la réponse. */
  readonly key: string;
  /** Mots traduits pour l'explication. */
  readonly help: string;
  /** Description unique pour l'association, sans le nom. */
  readonly clue: string;
}

export const LANDMARKS: readonly Landmark[] = [
  {
    id: 'dublin',
    facts: ['irlande-capitale'],
    listener: 'Emma',
    name: 'Dublin',
    say: 'Dublin',
    topic: 'la capitale de la république d’Irlande',
    group: 'irlande',
    lines: ['The Republic of Ireland is independent.', 'Its capital is Dublin.'],
    question: 'Choisis la capitale de la république d’Irlande.',
    good: 'Dublin',
    wrong: [
      ['Belfast', '« Belfast » est la capitale de l’Irlande du Nord.'],
      ['Londres', 'Londres n’est pas citée : ce n’est pas la capitale de cette république.'],
      ['Melbourne', '« Melbourne » ne se trouve pas dans ce message sur l’Irlande.'],
    ],
    typed: {
      ask: 'Écris en anglais le nom de la capitale citée.',
      accepted: ['Dublin'],
      trap: ['Ireland', '« Ireland » est le nom du pays, pas de la ville.'],
    },
    key: 'Its capital is Dublin',
    help: 'Traduis « capital » par « capitale » et « its » par « sa ».',
    clue: 'la capitale de la république d’Irlande',
  },
  {
    id: 'independence',
    facts: ['irlande-1922', 'irlande-1973', 'irlande-zone-euro'],
    listener: 'Noah',
    name: '1922',
    topic: 'l’indépendance de l’Irlande',
    group: 'irlande',
    lines: ['Let’s talk about Ireland.', 'Ireland has been independent since 1922.'],
    question: 'Choisis l’année depuis laquelle l’Irlande est indépendante.',
    good: '1922',
    wrong: [
      ['1973', 'En 1973, l’Irlande entre dans l’Union européenne.'],
      ['1890', 'Cette année n’est pas citée dans le message.'],
      ['1999', '1999 est l’année d’entrée dans la zone euro.'],
    ],
    typed: {
      ask: 'Écris en chiffres l’année citée.',
      accepted: ['1922'],
      trap: ['1973', '1973 est une autre date : l’entrée dans l’Union européenne.'],
    },
    key: 'Ireland has been independent since 1922',
    help: 'Traduis « since » par « depuis ».',
    clue: 'l’année depuis laquelle l’Irlande est indépendante',
  },
  {
    id: 'union',
    facts: ['irlande-1973', 'irlande-1922', 'irlande-zone-euro'],
    listener: 'Jade',
    name: '1973',
    topic: 'l’entrée de l’Irlande dans l’Union européenne',
    group: 'irlande',
    lines: ['Ireland is in the European Union.', 'It joined the European Union in 1973.'],
    question: 'Choisis l’année où l’Irlande a rejoint l’Union européenne.',
    good: '1973',
    wrong: [
      ['1922', '1922 est l’année de l’indépendance.'],
      ['1999', '1999 est l’année d’entrée dans la zone euro.'],
      ['2016', 'Cette année n’est pas citée dans le message.'],
    ],
    typed: {
      ask: 'Écris en chiffres l’année citée.',
      accepted: ['1973'],
      trap: ['1922', '1922 est l’année de l’indépendance, pas de l’entrée dans l’Union.'],
    },
    key: 'It joined the European Union in 1973',
    help: 'Traduis « joined » par « a rejoint ».',
    clue: 'l’année d’entrée de l’Irlande dans l’Union européenne',
  },
  {
    id: 'euro',
    facts: ['irlande-euro'],
    listener: 'Louis',
    name: 'the euro',
    say: 'the euro',
    topic: 'la monnaie de la république d’Irlande',
    group: 'irlande',
    lines: ['In the Republic of Ireland, you do not pay in pounds.', 'The currency is the euro.'],
    question: 'Choisis la monnaie utilisée.',
    good: 'l’euro',
    wrong: [
      ['la livre sterling', 'La phrase dit « you do not pay in pounds ».'],
      ['le dollar', 'Le dollar n’est pas cité.'],
      ['le franc', 'Le franc n’est pas cité.'],
    ],
    typed: {
      ask: 'Écris en anglais le nom de la monnaie utilisée.',
      accepted: ['euro', 'the euro', 'euros'],
      trap: ['pounds', '« pounds » est la monnaie refusée par la phrase.'],
    },
    key: 'The currency is the euro',
    help: 'Traduis « currency » par « monnaie » et « pay » par « payer ».',
    clue: 'la monnaie de la république d’Irlande',
  },
  {
    id: 'languages',
    facts: ['irlande-langues'],
    listener: 'Inès',
    name: 'Irish and English',
    say: 'Irish and English',
    topic: 'les langues officielles de l’Irlande',
    group: 'irlande',
    lines: ['Ireland has two official languages.', 'They are Irish and English.'],
    question: 'Choisis les deux langues officielles.',
    good: 'l’irlandais et l’anglais',
    wrong: [
      ['l’anglais et le français', 'Le français n’est pas cité.'],
      ['l’irlandais et le gallois', 'Le gallois n’est pas cité.'],
      ['l’anglais et l’écossais', 'L’écossais n’est pas cité.'],
    ],
    typed: {
      ask: 'Écris en anglais la langue officielle citée en premier.',
      accepted: ['Irish'],
      trap: ['English', '« English » est cité en second.'],
    },
    key: 'They are Irish and English',
    help: 'Traduis « languages » par « langues » et « Irish » par « irlandais ».',
    clue: 'les deux langues officielles du pays',
  },
  {
    id: 'patrick',
    facts: ['patrick-patron', 'patrick-date'],
    listener: 'Adam',
    name: 'Saint Patrick',
    say: 'Saint Patrick',
    topic: 'la fête du saint patron irlandais',
    group: 'irlande',
    lines: ['Saint Patrick is the patron saint of Ireland.', 'His day is celebrated on the seventeenth of March.'],
    question: 'Choisis la date de la fête.',
    good: 'le 17 mars',
    wrong: [
      ['le 7 mars', '« seventeenth » veut dire « dix-septième », pas « septième ».'],
      ['le 17 mai', '« March » veut dire mars, pas mai.'],
      ['le 23 avril', 'Cette date n’est pas citée.'],
    ],
    typed: {
      ask: 'Écris en chiffres le jour du mois cité.',
      accepted: [
        '17',
        '17th',
        'le 17',
        '17 mars',
        'le 17 mars',
        'March 17',
        'March 17th',
        '17 March',
        '17th March',
        '17th of March',
      ],
      trap: ['7', '« seventeenth » vaut 17, pas 7.'],
    },
    key: 'His day is celebrated on the seventeenth of March',
    help: 'Traduis « seventeenth » par « dix-septième » et « March » par « mars ».',
    clue: 'le saint patron fêté le 17 mars',
  },
  {
    id: 'sports',
    facts: ['irlande-sports'],
    listener: 'Chloé',
    name: 'hurling',
    say: 'hurling',
    topic: 'des sports propres à l’Irlande',
    group: 'sport',
    lines: ['The Irish have their own sports.', 'Hurling and Gaelic football are two of them.'],
    question: 'Choisis un sport cité comme propre aux Irlandais.',
    good: 'le hurling',
    wrong: [
      ['le cricket', 'Le cricket n’est pas cité dans ce message.'],
      ['le hockey sur glace', 'Le hockey sur glace n’est pas cité ici.'],
      ['le basket-ball', 'Le basket-ball n’est pas cité.'],
    ],
    typed: {
      ask: 'Écris en anglais le premier sport cité.',
      accepted: ['hurling'],
      trap: ['Gaelic football', 'Ce sport est cité en second.'],
    },
    key: 'Hurling and Gaelic football are two of them',
    help: 'Traduis « their own sports » par « leurs propres sports ».',
    clue: 'un sport propre aux Irlandais',
  },
  {
    id: 'shamrock',
    facts: ['irlande-symboles'],
    listener: 'Yanis',
    name: 'the shamrock',
    say: 'the shamrock',
    topic: 'des symboles populaires de l’Irlande',
    group: 'irlande',
    lines: ['Let’s talk about Irish symbols.', 'Two popular ones are the harp and the shamrock.'],
    question: 'Choisis les deux symboles cités.',
    good: 'la harpe et le trèfle',
    wrong: [
      ['la harpe et la rose', 'La rose n’est pas citée : « shamrock » désigne le trèfle.'],
      ['le trèfle et le dragon', 'Le dragon n’est pas cité.'],
      ['la couronne et le lion', 'Aucun de ces symboles n’est cité.'],
    ],
    typed: {
      ask: 'Écris en anglais le premier symbole cité.',
      accepted: ['harp', 'the harp', 'a harp'],
      trap: ['shamrock', '« shamrock » est cité en second.'],
    },
    key: 'Two popular ones are the harp and the shamrock',
    help: 'Traduis « harp » par « harpe » et « shamrock » par « trèfle ».',
    clue: 'le trèfle, un symbole populaire en Irlande',
  },
  {
    id: 'flag',
    facts: ['irlande-drapeau'],
    listener: 'Lina',
    name: 'the Irish flag',
    say: 'the Irish flag',
    topic: 'le drapeau irlandais',
    group: 'irlande',
    lines: ['Look at the Irish flag.', 'It has three vertical stripes: green, white and orange.'],
    question: 'Choisis les trois couleurs du drapeau.',
    good: 'vert, blanc et orange',
    wrong: [
      ['bleu, blanc et rouge', 'Ces couleurs ne sont pas citées.'],
      ['vert, blanc et rouge', '« orange » est cité, pas le rouge.'],
      ['vert, jaune et orange', '« white » veut dire blanc.'],
    ],
    typed: {
      ask: 'Écris en chiffres le nombre de bandes.',
      accepted: ['3', 'three', '3 bandes'],
      trap: ['2', 'Compte les couleurs citées : il y en a une de plus.'],
    },
    key: 'It has three vertical stripes',
    help: 'Traduis « stripes » par « bandes ».',
    clue: 'le drapeau à trois bandes',
  },
  {
    id: 'belfast',
    facts: ['irlande-nord'],
    listener: 'Tom',
    name: 'Belfast',
    say: 'Belfast',
    topic: 'la capitale de l’Irlande du Nord',
    group: 'irlande',
    lines: ['Northern Ireland is part of the United Kingdom.', 'Its capital is Belfast.'],
    question: 'Choisis le pays dont fait partie l’Irlande du Nord.',
    good: 'le Royaume-Uni',
    wrong: [
      ['la république d’Irlande', 'La phrase dit « part of the United Kingdom ».'],
      ['les États-Unis', '« United Kingdom » n’est pas « United States ».'],
      ['le Canada', 'Le Canada n’est pas cité.'],
    ],
    typed: {
      ask: 'Écris en anglais le nom de la capitale citée.',
      accepted: ['Belfast'],
      trap: ['Dublin', 'Dublin est la capitale de la république : ce message parle du Nord.'],
    },
    key: 'Its capital is Belfast',
    help: 'Traduis « United Kingdom » par « Royaume-Uni ».',
    clue: 'la capitale de l’Irlande du Nord',
  },
  {
    id: 'welcome',
    facts: ['accueil'],
    listener: 'Mia',
    name: 'Céad míle fáilte',
    topic: 'une formule irlandaise de bienvenue',
    group: 'irlande',
    lines: ['Céad míle fáilte!', 'It means a hundred thousand welcomes.'],
    readOnly: true,
    question: 'Choisis le sens de la formule.',
    good: 'bienvenue cent mille fois',
    wrong: [
      ['au revoir et à bientôt', '« welcomes » parle d’accueil, pas de départ.'],
      ['joyeux anniversaire', 'La phrase ne parle pas d’anniversaire.'],
      ['bonne nuit à tous', 'La phrase ne parle pas de la nuit.'],
    ],
    typed: {
      ask: 'Écris le dernier mot anglais de la traduction.',
      accepted: ['welcomes', 'welcome'],
      trap: ['thousand', '« thousand » veut dire « mille » : regarde la fin.'],
    },
    key: 'It means a hundred thousand welcomes',
    help: 'Traduis « a hundred thousand » par « cent mille ».',
    clue: 'la formule irlandaise qui souhaite la bienvenue',
  },
  {
    id: 'wild',
    facts: ['route-atlantique'],
    listener: 'Leo',
    name: 'the Wild Atlantic Way',
    say: 'the Wild Atlantic Way',
    topic: 'une route en Irlande',
    group: 'voyage',
    lines: ['In Ireland, a route is a source of inspiration.', 'It is called the Wild Atlantic Way.'],
    question: 'Choisis ce qu’est le Wild Atlantic Way.',
    good: 'une route en Irlande',
    wrong: [
      ['un navire d’exploration', '« route » désigne un chemin.'],
      ['un sport d’équipe', 'Aucun sport n’est cité.'],
      ['un musée de Dublin', 'Aucun musée n’est cité.'],
    ],
    typed: {
      ask: 'Écris en anglais le nom de l’océan cité dans le nom.',
      accepted: ['Atlantic', 'the Atlantic', 'Atlantic Ocean', 'the Atlantic Ocean'],
      trap: ['Pacific', 'Le Pacifique n’est pas dans le nom.'],
    },
    key: 'It is called the Wild Atlantic Way',
    help: 'Traduis « route » par « itinéraire » et « called » par « appelé ».',
    clue: 'la route irlandaise qui porte le nom d’un océan',
  },
  {
    id: 'ncaa',
    facts: ['ncaa'],
    listener: 'Nina',
    name: 'the NCAA',
    say: 'the NCAA',
    topic: 'le sport à l’université aux États-Unis',
    group: 'sport',
    lines: ['The NCAA is about university sport.', 'This sport is in the United States.'],
    question: 'Choisis le public concerné par la NCAA.',
    good: 'les sportifs des universités',
    wrong: [
      ['les élèves des écoles primaires', '« university » désigne l’université, pas l’école primaire.'],
      ['les équipes nationales du Canada', 'La seconde phrase parle des « United States ».'],
      ['les joueurs de clubs de quartier', 'Le document parle de sport à l’université.'],
    ],
    typed: {
      ask: 'Écris le sigle cité dans le document.',
      accepted: ['NCAA', 'the NCAA', 'N.C.A.A'],
      trap: ['USA', '« United States » désigne le pays.'],
    },
    key: 'The NCAA is about university sport',
    help: 'Traduis « university sport » par « sport à l’université ».',
    clue: 'le sport universitaire américain',
  },
  {
    id: 'hockey',
    facts: ['hockey'],
    listener: 'Sam',
    name: 'ice hockey',
    say: 'ice hockey',
    topic: 'un sport qui est une institution au Canada',
    group: 'sport',
    lines: ['In Canada, ice hockey is very important.', 'It is a true institution there.'],
    question: 'Choisis le pays où le hockey sur glace est une institution.',
    good: 'le Canada',
    wrong: [
      ['l’Australie', 'L’Australie n’est pas citée.'],
      ['l’Irlande', 'L’Irlande n’est pas citée.'],
      ['la France', 'La France n’est pas citée.'],
    ],
    typed: {
      ask: 'Écris en anglais le nom du pays cité.',
      accepted: ['Canada'],
      trap: ['ice', '« ice » veut dire « glace » : ce n’est pas un pays.'],
    },
    key: 'In Canada, ice hockey is very important',
    help: 'Traduis « ice » par « glace ».',
    clue: 'le sport sur glace qui est une institution au Canada',
  },
  {
    id: 'cricket',
    facts: ['cricket'],
    listener: 'Zoé',
    name: 'cricket',
    say: 'cricket',
    topic: 'un sport des pays du Commonwealth',
    group: 'sport',
    lines: ['Commonwealth countries share a sport.', 'It is cricket.'],
    question: 'Choisis le sport cité.',
    good: 'le cricket',
    wrong: [
      ['le hurling', '« hurling » n’est pas cité.'],
      ['le rugby', 'Le rugby n’est pas cité.'],
      ['le golf', 'Le golf n’est pas cité.'],
    ],
    typed: {
      ask: 'Écris en anglais le nom du sport cité.',
      accepted: ['cricket'],
      trap: ['Commonwealth', '« Commonwealth » désigne un groupe de pays.'],
    },
    key: 'It is cricket',
    help: 'Traduis « share » par « partagent ».',
    clue: 'le sport des pays du Commonwealth',
  },
  {
    id: 'aussie',
    facts: ['aussie'],
    listener: 'Hugo',
    name: 'Aussie Rules football',
    say: 'Aussie Rules football',
    topic: 'un sport lié aux valeurs d’une société',
    group: 'sport',
    lines: ['Australian society has a special sport.', 'Aussie Rules football shows its values.'],
    question: 'Choisis le pays dont ce sport montre les valeurs.',
    good: 'l’Australie',
    wrong: [
      ['le Canada', '« Australian » veut dire « australien ».'],
      ['l’Irlande', 'L’Irlande n’est pas citée.'],
      ['les États-Unis', 'Les États-Unis ne sont pas cités.'],
    ],
    typed: {
      ask: 'Écris en anglais le mot placé juste avant « society ».',
      accepted: ['Australian'],
      trap: ['Aussie', '« Aussie » est dans le nom du sport : cherche le mot devant « society ».'],
    },
    key: 'Australian society has a special sport',
    help: 'Traduis « values » par « valeurs » et « society » par « société ».',
    clue: 'le football qui incarne les valeurs australiennes',
  },
  {
    id: 'shackleton',
    facts: ['shackleton'],
    listener: 'Lisa',
    name: 'Shackleton',
    say: 'Ernest Shackleton',
    topic: 'une grande exploration et son explorateur',
    group: 'voyage',
    lines: ['Ernest Shackleton was an explorer.', 'His story is linked to the Endurance.'],
    question: 'Choisis le métier de cette personne.',
    good: 'explorateur',
    wrong: [
      ['cuisinier', '« explorer » veut dire explorateur.'],
      ['peintre', 'La peinture n’est pas citée.'],
      ['joueur de cricket', 'Aucun sport n’est cité.'],
    ],
    typed: {
      ask: 'Écris le nom de famille de l’explorateur.',
      accepted: ['Shackleton', 'Ernest Shackleton'],
      trap: ['Endurance', '« Endurance » n’est pas le nom de l’explorateur.'],
    },
    key: 'Ernest Shackleton was an explorer',
    help: 'Traduis « explorer » par « explorateur ».',
    clue: 'l’explorateur lié à l’Endurance',
  },
  {
    id: 'cook',
    facts: ['cook'],
    listener: 'Emir',
    name: 'Captain Cook',
    say: 'Captain Cook',
    topic: 'de grands voyages de découverte',
    group: 'voyage',
    lines: ['Captain Cook made great voyages.', 'They were voyages of discovery.'],
    question: 'Choisis le but de ses voyages.',
    good: 'découvrir',
    wrong: [
      ['faire du commerce', '« discovery » veut dire découverte, pas commerce.'],
      ['partir en vacances', 'La phrase parle de découverte, pas de repos.'],
      ['participer à une course', 'Aucune course n’est citée.'],
    ],
    typed: {
      ask: 'Écris le nom de famille de la personne citée.',
      accepted: ['Cook', 'Captain Cook'],
      trap: ['Captain', '« Captain » est son titre : écris son nom de famille.'],
    },
    key: 'Captain Cook made great voyages',
    help: 'Traduis « voyages of discovery » par « voyages de découverte ».',
    clue: 'le capitaine des grands voyages de découverte',
  },
  {
    id: 'melbourne',
    facts: ['melbourne'],
    listener: 'Mathis',
    name: 'Melbourne',
    say: 'Melbourne',
    topic: 'une ville surnommée la ville-jardin',
    group: 'ville',
    lines: ['Melbourne has a nickname.', 'People call it the Garden City.'],
    question: 'Choisis le surnom de la ville.',
    good: 'la ville-jardin',
    wrong: [
      ['la ville des ponts', '« garden » veut dire jardin.'],
      ['la ville sur glace', 'La glace n’est pas citée.'],
      ['la ville des musées', 'Les musées ne sont pas cités.'],
    ],
    typed: {
      ask: 'Écris en anglais le nom de la ville citée.',
      accepted: ['Melbourne'],
      trap: ['Garden City', '« Garden City » est le surnom, pas le nom.'],
    },
    key: 'Melbourne has a nickname',
    help: 'Traduis « nickname » par « surnom » et « garden » par « jardin ».',
    clue: 'la ville surnommée « Garden City »',
  },
  {
    id: 'poundbury',
    facts: ['poundbury'],
    listener: 'Rose',
    name: 'Poundbury',
    say: 'Poundbury',
    topic: 'une ville nouvelle anglaise',
    group: 'ville',
    lines: ['Poundbury is a new town.', 'It is in Dorset.'],
    question: 'Choisis ce qu’est Poundbury.',
    good: 'une ville nouvelle',
    wrong: [
      ['une vieille ville', '« new » veut dire nouveau, pas vieux.'],
      ['un nouveau château', '« town » désigne une ville, pas un château.'],
      ['une nouvelle île', 'Aucune île n’est citée.'],
    ],
    typed: {
      ask: 'Écris le nom du lieu cité à la fin.',
      accepted: ['Dorset'],
      trap: ['Poundbury', '« Poundbury » est la ville : cherche le dernier nom dit.'],
    },
    key: 'It is in Dorset',
    help: 'Traduis « new town » par « ville nouvelle ».',
    clue: 'la ville nouvelle située dans le Dorset',
  },
];

/** Programmes de cours (niveau 5) : quatre repères dans l'ordre prévu. */
export const PLANS: readonly { readonly pupil: string; readonly stops: readonly [string, string, string, string] }[] = [
  { pupil: 'Mia', stops: ['dublin', 'cricket', 'melbourne', 'cook'] },
  { pupil: 'Leo', stops: ['patrick', 'ncaa', 'poundbury', 'wild'] },
  { pupil: 'Nina', stops: ['euro', 'shackleton', 'hockey', 'belfast'] },
  { pupil: 'Sam', stops: ['shamrock', 'melbourne', 'aussie', 'flag'] },
  { pupil: 'Zoé', stops: ['sports', 'cook', 'languages', 'ncaa'] },
  { pupil: 'Hugo', stops: ['hockey', 'dublin', 'poundbury', 'shackleton'] },
  { pupil: 'Lisa', stops: ['flag', 'wild', 'cricket', 'patrick'] },
  { pupil: 'Emir', stops: ['belfast', 'aussie', 'euro', 'melbourne'] },
  { pupil: 'Rose', stops: ['languages', 'shamrock', 'cook', 'sports'] },
  { pupil: 'Tom', stops: ['ncaa', 'poundbury', 'dublin', 'hockey'] },
];
