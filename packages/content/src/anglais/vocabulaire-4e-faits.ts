/**
 * Anglais 4e, « Vocabulaire thématique » (lot an-4e-08) : données citées. Chaque fait porte l'identifiant de sa
 * source (registre `sources.ts`) et une citation exacte : programme d'anglais du collège (annexe 3 de l'arrêté du
 * 5 mai 2025, partie « Classe de quatrième ») et fiches LearnEnglish (Teens et Kids) du British Council consultées le
 * 29/11/2026 (copies d'archive web.archive.org). Les espaces et retours à la ligne sont réduits à une espace.
 *
 * Programme (4e) : lexique en lien avec les axes culturels (espaces urbains, science et innovation, paysages…) ; six
 * axes, dont cinq traités et obligatoirement l'Irlande. Les métiers n'ont pas de liste propre en 4e : la notion
 * remobilise des noms de métiers (créateurs, inventeurs, arbitre, entraîneur cités par le programme, métiers
 * courants). La recherche d'emploi relève de l'axe « Travailler » de 3e : elle n'est pas traitée ici. Les phrases,
 * devinettes et documents des exercices sont inventés.
 */
import type { Fait } from './presentation-faits.ts';
import type { Word5 } from './vocabulaire-5e-faits.ts';
import type { Noun } from './vocabulaire-6e-faits.ts';

const fait = (id: string, sourceId: string, quote: string, claim: string): Fait => ({ id, sourceId, quote, claim });
const PROG = 'anglais-college-2025';

const word = (
  group: string,
  noun: Noun,
  ...[en, fr, typo, ex, alt = []]: [en: string, fr: string, typo: string, ex: string, alt?: readonly string[]]
): Word5 => ({ group, noun, en, fr, typo, ex, alt });

// ——— La ville ———
export const CITY: readonly Word5[] = [
  word('rue', 'one', 'road', 'la route', 'rode', 'This road goes to the sea.'),
  word('rue', 'one', 'pavement', 'le trottoir', 'pavment', 'Walk on the pavement, please.', ['sidewalk', 'footpath']),
  word('rue', 'one', 'roundabout', 'le rond-point', 'roundabut', 'The car goes round the roundabout.', [
    'traffic circle',
    'rotary',
  ]),
  word('rue', 'one', 'crossroads', 'le carrefour', 'crosroads', 'Turn left at the crossroads.', [
    'crossroad',
    'junction',
    'intersection',
  ]),
  word('rue', 'one', 'crossing', 'le passage piéton', 'crosing', 'Cross the street at the crossing.', [
    'pedestrian crossing',
    'zebra crossing',
    'crosswalk',
  ]),
  word('rue', 'one', 'corner', 'le coin de la rue', 'korner', 'The baker is on the corner.', ['street corner']),
  word('rue', 'one', 'square', 'la place (en ville)', 'squar', 'The market is in the main square.'),
  word('rue', 'one', 'signpost', 'le poteau indicateur', 'signpst', 'Read the names on the signpost.', [
    'sign post',
    'guidepost',
    'sign',
    'road sign',
  ]),
  word('rue', 'many', 'traffic lights', 'les feux de circulation', 'trafic lights', 'Stop at the traffic lights.', [
    'traffic light',
  ]),
  word('rue', 'many', 'street lights', 'les lampadaires', 'street lighs', 'At night, the street lights are on.', [
    'streetlights',
    'street lamps',
    'streetlamps',
    'lampposts',
    'lamp posts',
  ]),
  word('lieux', 'one', 'library', 'la bibliothèque', 'libary', 'I borrow books from the library.'),
  word('lieux', 'one', 'factory', 'l’usine', 'factury', 'My neighbour works in a car factory.', ['plant']),
  word('lieux', 'one', 'bank', 'la banque', 'banque', 'She takes money from the bank.'),
  word('lieux', 'one', 'post office', 'le bureau de poste', 'post ofice', 'Send your parcel from the post office.'),
  word('lieux', 'one', 'castle', 'le château fort', 'castlle', 'The old castle has thick walls.'),
  word('lieux', 'one', 'cinema', 'le cinéma', 'cinima', 'We watch films at the cinema.', [
    'movie theater',
    'movie theatre',
  ]),
  word('lieux', 'one', 'museum', 'le musée', 'musem', 'The museum shows old objects.'),
  word('lieux', 'one', 'sports centre', 'le centre sportif', 'sport centr', 'I play badminton at the sports centre.', [
    'sports center',
    'sport centre',
    'sport center',
    'leisure centre',
    'leisure center',
  ]),
  word('espaces', 'one', 'city centre', 'le centre-ville', 'city centr', 'The shops are in the city centre.', [
    'city center',
    'town centre',
    'town center',
    'downtown',
  ]),
  word('espaces', 'many', 'suburbs', 'la banlieue', 'suburds', 'My family lives in the suburbs.', [
    'suburb',
    'outskirts',
  ]),
  word('espaces', 'one', 'neighbourhood', 'le quartier', 'neighbourhod', 'Our neighbourhood is very quiet.', [
    'neighborhood',
    'district',
  ]),
  word('espaces', 'mass', 'countryside', 'la campagne', 'contryside', 'Cows live in the countryside.', ['country']),
  word('espaces', 'one', 'alley', 'la ruelle', 'aley', 'The cat runs down a narrow alley.', ['alleyway', 'lane']),
  word('espaces', 'one', 'cityscape', 'le paysage urbain', 'cityscap', 'The photo shows the cityscape at night.', [
    'townscape',
    'urban landscape',
  ]),
  word('espaces', 'one', 'village', 'le village', 'vilage', 'Only fifty people live in this village.'),
];

// ——— Les technologies ———
export const TECH: readonly Word5[] = [
  word('appareils', 'one', 'computer', 'l’ordinateur', 'computor', 'I switch off the computer at night.'),
  word('appareils', 'one', 'laptop', 'l’ordinateur portable', 'labtop', 'She takes her laptop in her bag.', [
    'laptop computer',
    'notebook',
    'portable computer',
  ]),
  word('appareils', 'one', 'tablet', 'la tablette', 'tablett', 'He reads a comic on his tablet.'),
  word('appareils', 'one', 'mobile phone', 'le téléphone portable', 'mobil phone', 'Switch off your mobile phone.', [
    'mobile',
    'cell phone',
    'cellphone',
    'smartphone',
    'phone',
    'mobile telephone',
  ]),
  word('appareils', 'one', 'camera', 'l’appareil photo', 'camra', 'Smile and look at the camera.'),
  word('appareils', 'one', 'torch', 'la lampe de poche', 'torsh', 'It is dark, so take a torch.', ['flashlight']),
  word('accessoires', 'one', 'keyboard', 'le clavier', 'keybord', 'Type your name on the keyboard.'),
  word(
    'accessoires',
    'one',
    'mouse',
    'la souris (de l’ordinateur)',
    'mouce',
    'Click with the left button of the mouse.',
    ['computer mouse'],
  ),
  word('accessoires', 'one', 'screen', 'l’écran', 'screan', 'The text appears on the screen.', ['monitor']),
  word('accessoires', 'one', 'touchscreen', 'l’écran tactile', 'touchscrean', 'My phone has a large touchscreen.', [
    'touch screen',
  ]),
  word('accessoires', 'many', 'batteries', 'les piles', 'baterries', 'This toy needs new batteries.'),
  word('accessoires', 'one', 'plug', 'la fiche électrique (prise mâle)', 'plugg', 'Put the plug into the wall.'),
  word('accessoires', 'one', 'light switch', 'l’interrupteur', 'light swich', 'The light switch is next to the door.', [
    'switch',
  ]),
  word('internet', 'one', 'website', 'le site web', 'webside', 'This website has free games.', ['web site', 'site']),
  word('internet', 'one', 'email', 'le courrier électronique', 'emial', 'I send an email to my teacher.', ['e-mail']),
  word('internet', 'one', 'text message', 'le SMS', 'text mesage', 'She sends me a short text message.', [
    'text',
    'sms',
  ]),
  word('internet', 'one', 'password', 'le mot de passe', 'pasword', 'Never share your password.', ['passcode']),
  word('internet', 'none', 'to log in', 'se connecter à son compte', 'to loge in', 'Type your name to log in.', [
    'log in',
    'to log on',
    'log on',
    'to sign in',
    'sign in',
  ]),
  word('inventer', 'none', 'to invent', 'inventer', 'to invant', 'She wants to invent a new machine.', ['invent']),
  word('inventer', 'none', 'to create', 'créer', 'to creat', 'We use code to create a game.', ['create']),
  word('inventer', 'none', 'to discover', 'découvrir', 'to discovre', 'Scientists hope to discover new planets.', [
    'discover',
  ]),
  word('inventer', 'none', 'to improve', 'améliorer', 'to improv', 'Engineers want to improve this robot.', [
    'improve',
    'to enhance',
    'enhance',
  ]),
  word(
    'inventer',
    'none',
    'to experiment',
    'faire des expériences',
    'to experimant',
    'In the lab, we like to experiment.',
    ['experiment', 'to do experiments', 'do experiments'],
  ),
  word('inventer', 'one', 'idea', 'l’idée', 'idee', 'Tom has a great idea.'),
  word('inventer', 'mass', 'progress', 'le progrès', 'progres', 'Science makes a lot of progress.'),
];

// ——— L'environnement ———
export const GREEN: readonly Word5[] = [
  word('problèmes', 'mass', 'pollution', 'la pollution', 'polution', 'Cars cause air pollution.'),
  word(
    'problèmes',
    'mass',
    'global warming',
    'le réchauffement climatique',
    'global warning',
    'The ice is melting because of global warming.',
    ['climate warming'],
  ),
  word('problèmes', 'mass', 'deforestation', 'la déforestation', 'deforestacion', 'Deforestation destroys many homes.'),
  word(
    'problèmes',
    'mass',
    'littering',
    'le fait de jeter des déchets par terre',
    'litering',
    'No littering in the park!',
    ['dropping litter'],
  ),
  word(
    'problèmes',
    'mass',
    'chemical waste',
    'les déchets chimiques',
    'chemical wast',
    'The factory hides its chemical waste.',
  ),
  word(
    'problèmes',
    'many',
    'melting ice caps',
    'la fonte des calottes glaciaires',
    'melting ice capes',
    'Sea levels rise because of melting ice caps.',
    ['melting icecaps'],
  ),
  word('problèmes', 'mass', 'rubbish', 'les ordures', 'rubish', 'Put your rubbish in the bin.', [
    'garbage',
    'trash',
    'litter',
    'waste',
  ]),
  word('gestes', 'none', 'to recycle', 'recycler', 'to recicle', 'It is easy to recycle glass.', ['recycle']),
  word('gestes', 'one', 'recycling bin', 'la poubelle de tri', 'recicling bin', 'Put the bottle in the recycling bin.'),
  word(
    'gestes',
    'mass',
    'alternative energy',
    'les énergies de remplacement',
    'alternativ energy',
    'Wind turbines give us alternative energy.',
    ['alternative energies', 'renewable energy', 'renewable energies'],
  ),
  word(
    'gestes',
    'none',
    'environmentally friendly',
    'respectueux de l’environnement',
    'environmentaly friendly',
    'Cycling is environmentally friendly.',
    [
      'environmentally-friendly',
      'environment-friendly',
      'environment friendly',
      'eco-friendly',
      'eco friendly',
      'ecological',
      'ecofriendly',
      'green',
    ],
  ),
  word('gestes', 'one', 'tap', 'le robinet', 'tapp', 'Close the tap to save water.', ['faucet']),
  word(
    'milieux',
    'one',
    'rainforest',
    'la forêt tropicale humide',
    'rainforrest',
    'Many birds live in the rainforest.',
    ['rain forest', 'tropical rainforest'],
  ),
  word('milieux', 'many', 'wetlands', 'les zones humides', 'wetland’s', 'Frogs love the wetlands.', [
    'wetland',
    'marshland',
    'marshlands',
  ]),
  word('milieux', 'one', 'ocean', 'l’océan', 'ocan', 'Whales swim in the ocean.'),
  word('milieux', 'one', 'pond', 'l’étang ou la mare', 'ponde', 'Ducks swim on the small pond.', ['pool']),
  word('milieux', 'one', 'stream', 'le ruisseau', 'streem', 'We jump over the little stream.', ['brook', 'creek']),
  word(
    'paysage',
    'mass',
    'rainfall',
    'les précipitations (la quantité de pluie)',
    'rainfal',
    'This region gets little rainfall.',
    ['precipitation'],
  ),
  word('paysage', 'one', 'harvest', 'la récolte', 'harvist', 'Farmers are happy with the harvest.', ['crop']),
  word('paysage', 'many', 'weeds', 'les mauvaises herbes', 'weads', 'The gardener pulls out the weeds.', ['weed']),
  word('paysage', 'none', 'inland', 'à l’intérieur des terres', 'inlande', 'Their farm is far inland.'),
];

// ——— Les métiers ———
export const JOBS: readonly Word5[] = [
  word('santé', 'one', 'doctor', 'le médecin', 'docter', 'The doctor listens to my heart.'),
  word('santé', 'one', 'nurse', 'l’infirmier, l’infirmière', 'nurce', 'The nurse takes care of patients.'),
  word('santé', 'one', 'dentist', 'le ou la dentiste', 'dentiste', 'The dentist checks my teeth.'),
  word('santé', 'one', 'vet', 'le ou la vétérinaire', 'vett', 'We take our sick dog to the vet.', [
    'veterinarian',
    'veterinary',
    'veterinary surgeon',
  ]),
  word('services', 'one', 'teacher', 'le professeur, la professeure', 'teatcher', 'Our teacher explains the lesson.'),
  word(
    'services',
    'one',
    'police officer',
    'le policier, la policière',
    'police oficer',
    'Ask a police officer for help.',
    ['policeman', 'policewoman'],
  ),
  word('services', 'one', 'firefighter', 'le pompier, la pompière', 'firefiter', 'The firefighter climbs the ladder.', [
    'fire fighter',
    'fireman',
    'firewoman',
  ]),
  word('services', 'one', 'lawyer', 'l’avocat, l’avocate', 'lawer', 'Her lawyer speaks to the judge.', [
    'solicitor',
    'barrister',
    'attorney',
    'advocate',
  ]),
  word(
    'services',
    'one',
    'shop assistant',
    'le vendeur, la vendeuse',
    'shop assistent',
    'The shop assistant finds my size.',
    ['sales assistant', 'salesperson', 'salesman', 'saleswoman', 'shop worker', 'seller', 'sales clerk', 'shop clerk'],
  ),
  word(
    'services',
    'one',
    'receptionist',
    'le ou la réceptionniste',
    'receptionnist',
    'The hotel receptionist gives us a key.',
  ),
  word('services', 'one', 'hairdresser', 'le coiffeur, la coiffeuse', 'hairdreser', 'The hairdresser cuts my hair.', [
    'hair dresser',
    'hair stylist',
    'hairstylist',
    'barber',
  ]),
  word(
    'services',
    'one',
    'postal worker',
    'le facteur, la factrice',
    'postal woker',
    'The postal worker brings a parcel.',
    ['postman', 'postwoman', 'mailman', 'mail carrier', 'post worker'],
  ),
  word('technique', 'one', 'engineer', 'l’ingénieur, l’ingénieure', 'enginer', 'The engineer designs a new bridge.'),
  word('technique', 'one', 'mechanic', 'le mécanicien, la mécanicienne', 'mecanic', 'The mechanic repairs our car.'),
  word('technique', 'one', 'plumber', 'le plombier, la plombière', 'plumer', 'A plumber repairs the water pipe.'),
  word('technique', 'one', 'farmer', 'l’agriculteur, l’agricultrice', 'farmar', 'The farmer feeds the cows.'),
  word('technique', 'one', 'chef', 'le cuisinier, la cuisinière', 'cheff', 'The chef cooks in a big restaurant.', [
    'cook',
  ]),
  word('technique', 'one', 'pilot', 'le ou la pilote d’avion', 'pilote', 'The pilot lands the plane.'),
  word('création', 'one', 'inventor', 'l’inventeur, l’inventrice', 'inventour', 'The inventor shows her new machine.'),
  word('création', 'one', 'scientist', 'le ou la scientifique', 'sientist', 'A scientist works in this lab.'),
  word('création', 'one', 'writer', 'l’écrivain, l’écrivaine', 'writter', 'The writer finishes his new book.', [
    'author',
    'novelist',
  ]),
  word('création', 'one', 'painter', 'le ou la peintre', 'paintor', 'The painter mixes blue and yellow.'),
  word('création', 'one', 'photographer', 'le ou la photographe', 'photografer', 'The photographer takes our picture.'),
  word('création', 'one', 'journalist', 'le ou la journaliste', 'journaliste', 'A journalist asks many questions.', [
    'reporter',
  ]),
  word('création', 'one', 'referee', 'l’arbitre', 'referree', 'The referee stops the match.', ['umpire', 'ref']),
  word('création', 'one', 'coach', 'l’entraîneur, l’entraîneuse', 'coatch', 'Our coach prepares the team.', [
    'trainer',
  ]),
];

/** Citations qui établissent les mots des quatre thèmes. */
export const WORD_FACTS: readonly Fait[] = [
  fait(
    'espaces-urbains',
    PROG,
    'place, city, town, city centre, street, rural/urban, village, desert, river, lake, land, vast, road, landscape, rocky, museum, monument, cottage, etc.',
    'Le programme de 4e liste ces mots des espaces urbains.',
  ),
  fait(
    'espaces-urbains-a2',
    PROG,
    'location, alley, downtown, suburbs, neighbourhood, countryside, river bank, stream, pond, cityscape, etc.',
    'Autres mots des espaces urbains (niveau A2+).',
  ),
  fait(
    'lieux-ville',
    'bct-voc-places-town',
    'factory bank library school bus stop train station post office supermarket sports centre cinema castle café',
    'Lieux d’une ville.',
  ),
  fait(
    'autour-ville',
    'bct-voc-around-town',
    'traffic road traffic lights street lights corner bus stop signpost square roundabout crossing crossroads pavement',
    'Mots de la rue.',
  ),
  fait(
    'science',
    PROG,
    'inventor, scientist, invent, create, innovate, progress, evolution, idea, change, etc.',
    'Le programme de 4e liste ces mots des sciences et de l’innovation.',
  ),
  fait(
    'science-a2',
    PROG,
    'visionary, environmentally friendly, to come up with an idea, to discover, to experiment, to improve, etc.',
    'Autres mots des sciences et de l’innovation (niveau A2+).',
  ),
  fait(
    'connexion',
    PROG,
    'Log in to your account. / Be careful when you type in your password?',
    'Le programme de 4e emploie « log in » et « password ».',
  ),
  fait(
    'appareils',
    'bct-voc-technology',
    'computer laptop mouse mobile keyboard text message game screen touchscreen website email Wi-Fi',
    'Mots des technologies.',
  ),
  fait(
    'appareils-2',
    'bck-flashcards-technology',
    'computer keyboard mouse internet mobile phone tablet camera computer game torch batteries plug light switch',
    'Appareils et objets électriques.',
  ),
  fait(
    'environnement',
    'bck-flashcards-environment',
    'ocean rainforest wetlands the Arctic pollution chemical waste global warming littering deforestation melting ice caps rubbish in seas and oceans polluted rivers factory recycling bins alternative energy planet Earth',
    'Mots de l’environnement.',
  ),
  fait('recycler', 'bck-helping-environment', 'Recycle / Throw away / Burn', '« recycle » veut dire recycler.'),
  fait(
    'robinet',
    'bck-helping-environment',
    'off when you brush your teeth. lights / tap / music',
    'On ferme le « tap » (robinet) quand on se brosse les dents.',
  ),
  fait(
    'paysages',
    PROG,
    'blooming, rainfall, yearly, harshness, bright, dim, stifling, harvest, weeds, inland, etc.',
    'Le programme de 4e liste ces mots des paysages.',
  ),
  fait(
    'metiers',
    'bct-voc-jobs',
    'teacher receptionist shop assistant nurse police officer office worker doctor lawyer cleaner engineer hairdresser',
    'Noms de métiers.',
  ),
  fait(
    'metiers-1',
    'bck-flashcards-jobs-1',
    'teacher police officer fire fighter astronaut doctor nurse vet farmer engineer plumber actor singer',
    'Autres noms de métiers.',
  ),
  fait(
    'metiers-2',
    'bck-flashcards-jobs-2',
    'mechanic taxi driver artist dancer pilot postal worker chef dentist journalist photographer soldier sailor',
    'Autres noms de métiers.',
  ),
  fait('metiers-art', PROG, 'author, painter, writer, photographer, architecture', 'Métiers de l’art au programme.'),
  fait('metiers-sport', PROG, 'player, team, coach, referee, cheerleader', 'Arbitre et entraîneur au programme.'),
];

/** Devinette du niveau 5 : le mot, et une définition anglaise écrite pour l'exercice. */
export type Riddle = readonly [en: string, clue: string];

export const CITY_RIDDLES: readonly Riddle[] = [
  ['library', 'You can borrow books in this building.'],
  ['factory', 'Workers make cars or other products in this building.'],
  ['bank', 'People keep their money in this building.'],
  ['roundabout', 'Cars drive in a circle here, where several roads meet.'],
  ['museum', 'You visit this building to look at old or precious objects.'],
  ['castle', 'Kings and knights lived in this building with towers.'],
  ['suburbs', 'These are the areas on the edge of a big city.'],
  ['countryside', 'This land is far from towns, with fields and farms.'],
  ['village', 'It is a group of houses, much smaller than a town.'],
];

export const TECH_RIDDLES: readonly Riddle[] = [
  ['keyboard', 'You press its keys to write words.'],
  ['mouse', 'You move it with your hand and click.'],
  ['screen', 'It is the flat part of a computer that shows pictures.'],
  ['password', 'This secret word protects your account.'],
  ['torch', 'It is a small lamp that you hold in your hand.'],
  ['website', 'It is a group of pages on the internet, with an address.'],
  ['batteries', 'You put them inside a toy to give it power.'],
  ['camera', 'You use this object especially to take photos.'],
];

export const GREEN_RIDDLES: readonly Riddle[] = [
  ['littering', 'It means dropping paper or bottles on the ground.'],
  ['deforestation', 'It means cutting down large areas of forest.'],
  ['pond', 'Ducks like this small area of still water. It is smaller than a lake.'],
  ['stream', 'It is a very small river.'],
  ['tap', 'Water comes out of it in your kitchen.'],
  ['weeds', 'These wild plants grow where gardeners do not want them.'],
  ['harvest', 'It is the time when farmers collect their crops.'],
  ['rainforest', 'It is a very wet forest in a hot country.'],
];

export const JOB_RIDDLES: readonly Riddle[] = [
  ['nurse', 'I care for patients in a hospital and help the doctor.'],
  ['vet', 'I am the doctor for sick animals.'],
  ['plumber', 'I repair water pipes and taps.'],
  ['lawyer', 'I defend people in court.'],
  ['hairdresser', 'I cut and style people’s hair.'],
  ['referee', 'I make players respect the rules during a match.'],
  ['mechanic', 'I repair cars in a garage.'],
  ['engineer', 'I use science to design machines and bridges.'],
  ['dentist', 'I take care of your teeth.'],
];

// ——— Repères des axes culturels ———

export const AXES = [
  'Sport et société',
  'Voyages et explorations',
  'Villes, villages, quartiers',
  'Inventer, innover, créer',
  'Langages et messages artistiques',
  'L’Irlande',
] as const;

export interface Reference {
  readonly name: string;
  readonly accepted: readonly [string, ...string[]];
  /** Ce que le programme en dit, en français. */
  readonly about: string;
  /** La même chose en quelques mots (association). */
  readonly short: string;
  readonly typo: string;
  /** Présentation anglaise écrite pour l'exercice (niveau 5). */
  readonly clue: string;
  readonly fact: string;
}

const ref = (r: Reference) => r;

export const REFERENCES: readonly Reference[] = [
  ref({
    name: 'Soweto',
    accepted: ['Soweto'],
    about: 'le quartier situé au sud-ouest de Johannesburg',
    short: 'un quartier de Johannesburg',
    typo: 'Sowetto',
    clue: 'I am a township in southwestern Johannesburg.',
    fact: 'soweto',
  }),
  ref({
    name: 'Poundbury',
    accepted: ['Poundbury'],
    about: 'la ville nouvelle située dans le Dorset',
    short: 'une ville nouvelle du Dorset',
    typo: 'Pondbury',
    clue: 'I am a new town in Dorset.',
    fact: 'poundbury',
  }),
  ref({
    name: 'Melbourne',
    accepted: ['Melbourne'],
    about: 'la capitale de l’État de Victoria, appelée « the Garden City »',
    short: 'la « Garden City » d’Australie',
    typo: 'Melborne',
    clue: 'I am the capital of the state of Victoria, in Australia.',
    fact: 'melbourne',
  }),
  ref({
    name: 'Ernest Shackleton',
    accepted: ['Ernest Shackleton', 'Shackleton', 'Sir Ernest Shackleton'],
    about: 'l’explorateur anglo-irlandais parti vers le pôle Sud dans les années 1910',
    short: 'un explorateur parti vers le pôle Sud',
    typo: 'Ernest Shakleton',
    clue: 'I was an Anglo-Irish explorer. I led an expedition to the South Pole in the 1910s.',
    fact: 'shackleton',
  }),
  ref({
    name: 'Endurance',
    accepted: ['Endurance', 'the Endurance'],
    about: 'le navire de Shackleton, bloqué dans les glaces pendant dix mois',
    short: 'un navire pris dans les glaces',
    typo: 'Endurence',
    clue: 'I am a ship: I was trapped in ice for ten months.',
    fact: 'endurance',
  }),
  ref({
    name: 'Captain Cook',
    accepted: ['Captain Cook', 'Cook', 'James Cook', 'Captain James Cook'],
    about: 'le capitaine des grands voyages de découverte',
    short: 'les grands voyages de découverte',
    typo: 'Captain Coock',
    clue: 'I am a captain famous for great voyages of discovery.',
    fact: 'cook',
  }),
  ref({
    name: 'Dr Livingstone',
    accepted: ['Dr Livingstone', 'Dr. Livingstone', 'Livingstone', 'David Livingstone', 'Doctor Livingstone'],
    about: 'le médecin missionnaire écossais qui a exploré l’Afrique',
    short: 'un médecin explorateur écossais',
    typo: 'Dr Livingston',
    clue: 'I was a Scottish medical missionary and explorer.',
    fact: 'livingstone',
  }),
  ref({
    name: 'Stanley',
    accepted: ['Stanley', 'Henry Stanley', 'Henry Morton Stanley'],
    about: 'l’homme qui a retrouvé le docteur Livingstone en 1871',
    short: 'celui qui a retrouvé Livingstone',
    typo: 'Stanly',
    clue: 'In 1871, I found a Scottish explorer who was in Africa.',
    fact: 'stanley',
  }),
  ref({
    name: 'NCAA',
    accepted: ['NCAA', 'the NCAA', 'N.C.A.A', 'the N.C.A.A'],
    about: 'le sigle associé au sport universitaire aux États-Unis',
    short: 'le sport universitaire américain',
    typo: 'NCCA',
    clue: 'My four letters are linked to university sport in the United States.',
    fact: 'ncaa',
  }),
  ref({
    name: 'ice hockey',
    accepted: ['ice hockey', 'hockey', 'ice-hockey', 'hockey on ice'],
    about: 'le sport qui est une véritable institution au Canada',
    short: 'une institution au Canada',
    typo: 'ice hocky',
    clue: 'I am a sport on ice, and a true institution in Canada.',
    fact: 'hockey',
  }),
  ref({
    name: 'cricket',
    accepted: ['cricket'],
    about: 'le sport associé aux pays du Commonwealth',
    short: 'un sport du Commonwealth',
    typo: 'criket',
    clue: 'I am a Commonwealth sport. In 1952, India’s team won against England for the first time.',
    fact: 'cricket-inde',
  }),
  ref({
    name: 'Aussie Rules football',
    accepted: [
      'Aussie Rules football',
      'Aussie Rules',
      'Australian Rules football',
      'Australian Rules',
      'Australian football',
    ],
    about: 'le sport qui incarne les valeurs de la société australienne',
    short: 'le sport aux valeurs australiennes',
    typo: 'Aussie Rule footbal',
    clue: 'In this Australian sport, players kick an oval ball between goal posts.',
    fact: 'aussie',
  }),
  ref({
    name: 'Céad míle fáilte',
    accepted: ['Céad míle fáilte', 'Cead mile failte'],
    about: 'la formule d’Irlande traduite par « bienvenue cent mille fois »',
    short: 'une formule de bienvenue',
    typo: 'Céad mile failt',
    clue: 'I am an Irish phrase: I welcome you a hundred thousand times.',
    fact: 'cead',
  }),
  ref({
    name: 'Wild Atlantic Way',
    accepted: ['Wild Atlantic Way', 'the Wild Atlantic Way'],
    about: 'la route d’Irlande qui est une source d’inspiration',
    short: 'une route qui inspire',
    typo: 'Wild Atlantik Way',
    clue: 'I am an Irish route, and my name speaks about an ocean.',
    fact: 'wild-atlantic',
  }),
];

/** Activités inventées : chacune ne touche qu'un seul axe ; le mot clé résume l'activité. */
export const ACTIVITIES: readonly (readonly [axis: number, text: string, key: string])[] = [
  [0, 'We compare two hockey teams and their fans.', 'hockey teams'],
  [0, 'We interview a referee about a match.', 'a match'],
  [1, 'We follow an expedition to the South Pole on a map.', 'expedition'],
  [1, 'We read the diary of a captain at sea.', 'captain at sea'],
  [2, 'We talk about daily life with our neighbours.', 'neighbours'],
  [2, 'We compare houses in two villages.', 'villages'],
  [3, 'We present an inventor and her new machine.', 'inventor'],
  [3, 'We discuss how digital tools change society.', 'digital tools'],
  [4, 'We analyse the message of a protest song.', 'protest song'],
  [4, 'We study how a film gag makes people laugh.', 'gag'],
  [5, 'We learn the geography of Ireland.', 'geography of Ireland'],
  [5, 'We find out when Ireland became independent.', 'Ireland’s independence'],
];

export const AXIS_FACTS: readonly Fait[] = [
  fait('axe-sport', PROG, 'Axe 1. Sport et société', 'Premier axe de 4e.'),
  fait('axe-voyages', PROG, 'Axe 2. Voyages et explorations', 'Deuxième axe de 4e.'),
  fait('axe-villes', PROG, 'Axe 3. Villes, villages, quartiers', 'Troisième axe de 4e.'),
  fait('axe-inventer', PROG, 'Axe 4. Inventer, innover, créer', 'Quatrième axe de 4e.'),
  fait('axe-arts', PROG, 'Axe 5. Langages et messages artistiques', 'Cinquième axe de 4e.'),
  fait('axe-irlande', PROG, 'Axe 6. L’Irlande', 'Sixième axe de 4e.'),
  fait(
    'axes-obligatoires',
    PROG,
    'Cinq axes parmi les six proposés doivent être traités pendant l’année, dont obligatoirement l’axe 6.',
    'Cinq axes sur six, dont l’Irlande.',
  ),
  fait(
    'soweto',
    PROG,
    'Soweto, which is a township in southwestern Johannesburg.',
    'Soweto est au sud-ouest de Johannesburg.',
  ),
  fait('poundbury', PROG, 'Poundbury, Dorset : ville nouvelle', 'Poundbury est une ville nouvelle du Dorset.'),
  fait(
    'melbourne',
    PROG,
    'Melbourne is the capital of the state of Victoria, in Australia.',
    'Melbourne est la capitale du Victoria.',
  ),
  fait('melbourne-jardin', PROG, 'Melbourne, the Garden City', 'Melbourne, « the Garden City ».'),
  fait(
    'shackleton',
    PROG,
    'Today, I’m going to introduce Ernest Shackleton, the great Anglo-Irish explorer who led an expedition to the South Pole in the 1910s.',
    'Shackleton a mené une expédition vers le pôle Sud.',
  ),
  fait(
    'endurance',
    PROG,
    'Their expedition ship Endurance was trapped in ice with its crew for 10 months.',
    'L’Endurance est resté dix mois dans les glaces.',
  ),
  fait('cook', PROG, 'Les grands voyages de découverte : Captain Cook', 'Cook et les grands voyages.'),
  fait(
    'livingstone',
    PROG,
    'Dr. Livingstone was a Scottish medical missionary and explorer.',
    'Livingstone était un médecin missionnaire écossais.',
  ),
  fait('livingstone-afrique', PROG, 'He explored central and northern Africa.', 'Il a exploré l’Afrique.'),
  fait('stanley', PROG, 'On 10th November 1871, Stanley found Dr. Livingstone.', 'Stanley a retrouvé Livingstone.'),
  fait('ncaa', PROG, 'NCAA, le sport universitaire aux États-Unis', 'NCAA et sport universitaire.'),
  fait('hockey', PROG, 'Le hockey sur glace : une institution au Canada', 'Le hockey au Canada.'),
  fait('cricket', PROG, 'Le cricket dans les pays du Commonwealth', 'Le cricket dans le Commonwealth.'),
  fait(
    'cricket-inde',
    PROG,
    'The Indian national cricket team recorded their first ever victory against England in Madras in 1952.',
    'Première victoire de l’Inde contre l’Angleterre au cricket.',
  ),
  fait(
    'aussie',
    PROG,
    'Aussie Rules football : incarner les valeurs de la société australienne par le sport',
    'Le football australien et les valeurs de la société.',
  ),
  fait(
    'aussie-regle',
    PROG,
    'You have to kick the oval ball between the central goal posts to score points.',
    'On tape un ballon ovale entre les poteaux.',
  ),
  fait(
    'cead',
    PROG,
    'Céad míle fáilte, bienvenue cent mille fois : l’Irlande, terre d’accueil',
    'La formule veut dire bienvenue cent mille fois.',
  ),
  fait(
    'wild-atlantic',
    PROG,
    'The Wild Atlantic Way: une route source d’inspiration',
    'La Wild Atlantic Way est une route d’Irlande.',
  ),
  fait(
    'irlande-reperes',
    PROG,
    'Indépendante depuis 1922, membre de l’Union européenne depuis 1973',
    'Deux dates de l’Irlande.',
  ),
];
