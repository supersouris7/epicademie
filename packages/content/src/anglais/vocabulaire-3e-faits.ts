/**
 * Anglais 3e, « Vocabulaire thématique » (lot an-3e-08) : données citées. Chaque fait porte l'identifiant de sa
 * source (registre `sources.ts`) et une citation exacte : programme d'anglais du collège (annexe 3 de l'arrêté du
 * 5 mai 2025, partie « Classe de troisième », « Lexique en lien avec les axes culturels » et repères culturels).
 * Les espaces et retours à la ligne sont réduits à une espace.
 *
 * Programme (3e, A2 / B1) : le lexique du programme se range par thèmes ; quatre d'entre eux relèvent des axes de 3e :
 * l'engagement, les langages et médias, le monde du travail, les voyages et migrations. Le programme n'a pas de liste
 * « sciences » ni « arts » en 3e : ces deux notions du référentiel sont remplacées par le travail et les voyages.
 * Les phrases, devinettes et documents des exercices sont inventés.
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

// ——— L'engagement ———
export const COMMIT: readonly Word5[] = [
  word('agir', 'none', 'to support', 'soutenir', 'to suport', 'We support our local library.', ['support']),
  word(
    'agir',
    'none',
    'to defend a cause',
    'défendre une cause',
    'to defend a cose',
    'Tom wants to defend a cause he cares about.',
    ['defend a cause'],
  ),
  word('agir', 'none', 'to fight for', 'se battre pour', 'to fite for', 'People fight for the right to vote.', [
    'fight for',
  ]),
  word(
    'agir',
    'none',
    'to commit to',
    's’engager à',
    'to comit to',
    'Carla wants to commit to helping her neighbours.',
    ['commit to'],
  ),
  word(
    'agir',
    'none',
    'to advocate',
    'défendre publiquement une idée',
    'to advokate',
    'Our club will advocate for a greener school.',
    ['advocate'],
  ),
  word('agir', 'none', 'to believe in', 'croire en', 'to belive in', 'I believe in a fairer world.', ['believe in']),
  word(
    'agir',
    'none',
    'in favour of',
    'pour, en faveur de',
    'in favour off',
    'Most students are in favour of recycling.',
    ['in favor of'],
  ),
  word(
    'agir',
    'none',
    'the pros and cons',
    'les avantages et les inconvénients',
    'the pros and con',
    'Let’s list the pros and cons of this project.',
    ['pros and cons'],
  ),
  word(
    'mobiliser',
    'none',
    'to protest',
    'protester, manifester',
    'to protes',
    'Students gather to protest against the new rule.',
    ['protest'],
  ),
  word('mobiliser', 'one', 'strike', 'la grève', 'strik', 'The bus drivers are on strike today.'),
  word(
    'mobiliser',
    'one',
    'demonstration',
    'la manifestation',
    'demonstraton',
    'A large demonstration walks through the city.',
    ['demo', 'protest march', 'march', 'rally'],
  ),
  word(
    'mobiliser',
    'none',
    'to raise awareness',
    'sensibiliser',
    'to rais awareness',
    'We make posters to raise awareness about plastic waste.',
    ['raise awareness'],
  ),
  word(
    'mobiliser',
    'none',
    'to make people aware of',
    'faire prendre conscience de',
    'to make people awere of',
    'Her video aims to make people aware of the danger.',
    ['make people aware of'],
  ),
  word(
    'causes',
    'none',
    'the homeless',
    'les personnes sans abri',
    'the homeles',
    'The homeless need warm clothes in winter.',
    ['homeless people'],
  ),
  word('causes', 'none', 'the poor', 'les personnes pauvres', 'the por', 'Some charities give food to the poor.', [
    'poor people',
  ]),
  word('causes', 'none', 'war', 'la guerre', 'wor', 'The film shows how war changes a town.', ['a war', 'the war']),
  word('causes', 'none', 'peace', 'la paix', 'piece', 'Everybody hopes for peace.'),
  word(
    'causes',
    'none',
    'the environment',
    'l’environnement',
    'the enviroment',
    'We must protect the environment.',
    [],
  ),
  word(
    'causes',
    'none',
    'sustainability',
    'la durabilité',
    'sustainabilty',
    'Sustainability is an important topic at school.',
  ),
  word('causes', 'one', 'threat', 'la menace', 'thret', 'Plastic is a threat to the oceans.'),
];

// ——— Les langages et les médias ———
export const MEDIA: readonly Word5[] = [
  word('langues', 'one', 'mother tongue', 'la langue maternelle', 'mother tong', 'My mother tongue is Portuguese.', [
    'native language',
    'first language',
  ]),
  word(
    'langues',
    'one',
    'official language',
    'la langue officielle',
    'oficial language',
    'English is the official language of many countries.',
  ),
  word(
    'langues',
    'one',
    'dialect',
    'le dialecte (la langue d’une région)',
    'dialact',
    'People in this village speak a local dialect.',
  ),
  word('langues', 'none', 'slang', 'l’argot', 'slangue', 'Teenagers often use slang with their friends.'),
  word(
    'langues',
    'none',
    'to give a speech',
    'prononcer un discours',
    'to give a speach',
    'The president will give a speech tonight.',
    ['give a speech', 'to make a speech', 'make a speech', 'to deliver a speech', 'deliver a speech'],
  ),
  word(
    'informer',
    'one',
    'newspaper',
    'le journal',
    'newspapper',
    'My grandfather reads the newspaper every morning.',
    ['paper'],
  ),
  word(
    'informer',
    'many',
    'social networks',
    'les réseaux sociaux',
    'social netwerks',
    'Many teenagers post photos on social networks.',
    ['social media'],
  ),
  word(
    'informer',
    'none',
    'fake news',
    'les fausses informations',
    'fake new',
    'Check the source before you share fake news.',
  ),
  word(
    'informer',
    'many',
    'hard facts',
    'les faits vérifiés',
    'hard fats',
    'A good article gives hard facts, not opinions.',
    [],
  ),
  word('informer', 'none', 'gossip', 'les ragots', 'gosip', 'Reading gossip about stars is not real news.', [
    'rumours',
    'rumors',
  ]),
  word('informer', 'none', 'to publish', 'publier', 'to publich', 'The magazine will publish her photos next week.', [
    'publish',
  ]),
  word(
    'informer',
    'none',
    'to air',
    'diffuser (à la radio ou à la télé)',
    'to ayr',
    'The channel will air the interview tonight.',
    ['air', 'to broadcast', 'broadcast'],
  ),
  word('convaincre', 'one', 'ad', 'la publicité (l’annonce)', 'add', 'Companies pay for every ad on this website.', [
    'advert',
    'advertisement',
    'commercial',
  ]),
  word(
    'convaincre',
    'none',
    'to advertise',
    'faire de la publicité pour',
    'to advertize',
    'Companies advertise their products on TV.',
    ['advertise'],
  ),
  word(
    'convaincre',
    'none',
    'to promote',
    'promouvoir',
    'to promot',
    'The singer will promote her new album on the radio.',
    ['promote'],
  ),
  word(
    'convaincre',
    'none',
    'to influence',
    'influencer',
    'to influance',
    'Famous people can influence what young people buy.',
    ['influence'],
  ),
  word(
    'convaincre',
    'none',
    'to convince',
    'convaincre',
    'to convinse',
    'She wants to convince her parents to buy a dog.',
    ['convince'],
  ),
  word(
    'convaincre',
    'none',
    'to manipulate',
    'manipuler',
    'to manipulat',
    'Some websites manipulate pictures to trick us.',
    ['manipulate'],
  ),
  word(
    'convaincre',
    'none',
    'mass consumption',
    'la consommation de masse',
    'mass consumtion',
    'Fast food is a product of mass consumption.',
  ),
];

// ——— Le monde du travail ———
export const WORK: readonly Word5[] = [
  word(
    'recherche',
    'none',
    'to apply for',
    'postuler à un emploi',
    'to aply for',
    'Maya wants to apply for a summer job.',
    ['apply for', 'to apply'],
  ),
  word(
    'recherche',
    'one',
    'job offer',
    'l’offre d’emploi',
    'job ofer',
    'She reads a job offer on the school website.',
    ['job advert', 'job advertisement', 'vacancy'],
  ),
  word('recherche', 'one', 'CV', 'le CV (curriculum vitae)', 'CVC', 'Add your hobbies to your CV.', [
    'résumé',
    'resume',
    'curriculum vitae',
  ]),
  word(
    'recherche',
    'one',
    'cover letter',
    'la lettre de motivation',
    'cover leter',
    'Write a short cover letter for the job.',
    ['covering letter', 'motivation letter'],
  ),
  word(
    'recherche',
    'one',
    'job interview',
    'l’entretien d’embauche',
    'job interwiew',
    'Anna wears a nice shirt for her job interview.',
    ['interview'],
  ),
  word(
    'recherche',
    'one',
    'work experience',
    'le stage en entreprise',
    'work experiance',
    'Next week, I start my work experience in a library.',
    ['internship', 'work placement', 'placement'],
  ),
  word('situation', 'none', 'to work', 'travailler', 'to wrok', 'My aunt wants to work in a hospital.', ['work']),
  word(
    'situation',
    'none',
    'to earn money',
    'gagner de l’argent',
    'to earn mony',
    'Teenagers can earn money by babysitting.',
    ['earn money', 'to make money', 'make money'],
  ),
  word('situation', 'none', 'employed', 'qui a un emploi', 'employd', 'Her father is employed in a bank.'),
  word(
    'situation',
    'none',
    'unemployed',
    'au chômage, sans emploi',
    'unemploied',
    'He is unemployed and looks for a job.',
    ['jobless', 'out of work'],
  ),
  word('situation', 'one', 'odd job', 'le petit boulot', 'od job', 'Max walks dogs after school: it is his odd job.', [
    'part-time job',
    'casual job',
  ]),
  word(
    'situation',
    'none',
    'teamwork',
    'le travail d’équipe',
    'teamwrok',
    'Teamwork helps us finish the project faster.',
    ['team work'],
  ),
  word(
    'enjeux',
    'none',
    'child labour',
    'le travail des enfants',
    'child labur',
    'The report talks about child labour in factories.',
    ['child labor'],
  ),
  word(
    'enjeux',
    'many',
    'gender stereotypes',
    'les stéréotypes de genre',
    'gender stereotipes',
    'We discuss gender stereotypes about jobs in class.',
    [],
  ),
  word(
    'enjeux',
    'none',
    'assembly-line work',
    'le travail à la chaîne',
    'assembly-line wark',
    'Assembly-line work repeats the same movement all day.',
    ['assembly line work'],
  ),
  word(
    'enjeux',
    'many',
    'sweatshops',
    'les ateliers de misère',
    'sweatshopp',
    'Many sweatshops pay very low wages.',
    [],
  ),
  word(
    'enjeux',
    'none',
    'remote work',
    'le télétravail',
    'remote wark',
    'Remote work saves time because there is no travel.',
    ['teleworking', 'telework', 'working from home'],
  ),
  word(
    'enjeux',
    'none',
    'to set boundaries',
    'fixer ses limites',
    'to set boundries',
    'It is important to set boundaries between work and rest.',
    ['set boundaries', 'to set limits', 'set limits'],
  ),
];

// ——— Les voyages et les migrations ———
export const TRAVEL_3E: readonly Word5[] = [
  word('séjour', 'one', 'holiday', 'les vacances', 'holyday', 'We spend our holiday by the sea.', [
    'holidays',
    'vacation',
  ]),
  word('séjour', 'one', 'trip', 'le petit voyage', 'trep', 'Our class goes on a trip to a museum next week.', [
    'journey',
  ]),
  word('séjour', 'one', 'tour', 'le circuit touristique', 'toor', 'The guide takes us on a tour of the old town.'),
  word(
    'séjour',
    'none',
    'accommodation',
    'le logement (l’hébergement)',
    'acommodation',
    'The price includes breakfast and accommodation.',
  ),
  word('séjour', 'none', 'to book', 'réserver', 'to buk', 'We must book the hotel before July.', [
    'book',
    'to reserve',
    'reserve',
  ]),
  word('séjour', 'one', 'tourist', 'le touriste', 'turist', 'A tourist asks me the way to the station.'),
  word('séjour', 'none', 'tourism', 'le tourisme', 'turism', 'Tourism brings money to small islands.'),
  word('séjour', 'one', 'resort', 'la station touristique', 'resourt', 'We stay in a seaside resort.', [
    'holiday resort',
  ]),
  word(
    'séjour',
    'one',
    'tourist trap',
    'le piège à touristes',
    'tourist trep',
    'This café is a tourist trap: it is expensive and crowded.',
  ),
  word('déplacements', 'none', 'to travel', 'voyager', 'to travle', 'I like to travel by train.', ['travel']),
  word('déplacements', 'none', 'to hike', 'faire de la randonnée', 'to hyke', 'We love to hike in the mountains.', [
    'hike',
    'to go hiking',
    'go hiking',
  ]),
  word(
    'déplacements',
    'none',
    'to hitchhike',
    'faire du stop',
    'to hichhike',
    'In the film, the hero wants to hitchhike to the coast.',
    ['hitchhike'],
  ),
  word(
    'déplacements',
    'none',
    'to wander',
    'se promener sans but précis',
    'to wonder',
    'I like to wander in old streets without a map.',
    ['wander', 'to roam', 'roam'],
  ),
  word(
    'déplacements',
    'none',
    'to set foot in',
    'mettre le pied dans',
    'to set fut in',
    'I hope to set foot in Canada one day.',
    ['set foot in'],
  ),
  word('déplacements', 'none', 'abroad', 'à l’étranger', 'abroade', 'My cousin works abroad.'),
  word(
    'déplacements',
    'none',
    'well-travelled',
    'qui a beaucoup voyagé',
    'well-travelld',
    'My aunt is well-travelled: she knows ten countries.',
    ['well travelled', 'well-traveled', 'well traveled'],
  ),
  word('migrations', 'one', 'border', 'la frontière', 'bordar', 'The train crosses the border at night.', ['frontier']),
  word('migrations', 'none', 'foreign', 'étranger (d’un autre pays)', 'foreing', 'She learns two foreign languages.'),
  word(
    'migrations',
    'none',
    'immigration',
    'l’immigration (l’arrivée dans un pays)',
    'imigration',
    'The museum has an exhibition on immigration.',
  ),
  word(
    'migrations',
    'none',
    'emigration',
    'l’émigration (le départ de son pays)',
    'emigraton',
    'The museum shows photos about emigration.',
  ),
  word(
    'migrations',
    'none',
    'to settle in',
    's’installer',
    'to settel in',
    'After a year, they settle in a new town.',
    ['settle in'],
  ),
  word(
    'migrations',
    'none',
    'to seek asylum',
    'demander l’asile',
    'to seek asilum',
    'Many families seek asylum in safe countries.',
    ['seek asylum', 'to ask for asylum', 'ask for asylum', 'to claim asylum', 'claim asylum'],
  ),
  word(
    'migrations',
    'none',
    'assimilation',
    'l’assimilation',
    'asimilation',
    'Assimilation means adopting the habits of a new country.',
  ),
];

/** Citations qui établissent les mots des quatre thèmes. */
export const WORD_FACTS: readonly Fait[] = [
  fait(
    'engagement-a2',
    PROG,
    'to support, to defend a cause, to be in favour of, to protest, to believe in, to fight for/against, the pros and cons, the homeless, the poor, war, peace, the environment, etc.',
    'Le programme de 3e liste ces mots de l’engagement (niveau A2).',
  ),
  fait(
    'engagement-b1',
    PROG,
    'to raise awareness, to make people aware of, to put in the spotlight, to advocate, to commit to, strike, demonstration, sustainability, threat, etc.',
    'Autres mots de l’engagement (niveau B1).',
  ),
  fait(
    'medias-a2',
    PROG,
    'native/official language, mother tongue, dialect, fake news, newspaper, social networks, ad, commercial, to advertise, to influence, to convince, to give a speech, etc.',
    'Le programme de 3e liste ces mots des langages et médias (niveau A2).',
  ),
  fait(
    'medias-b1',
    PROG,
    'slang, to promote, to manipulate, hard facts, gossip, to air, to publish, mass consumption, etc.',
    'Autres mots des langages et médias (niveau B1).',
  ),
  fait(
    'travail-a2',
    PROG,
    'to work (in, for), to apply (for), to earn money, job offer, résumé, cover letter, job interview, employed/unemployed, odd job, work experience, etc.',
    'Le programme de 3e liste ces mots du monde du travail (niveau A2).',
  ),
  fait(
    'travail-b1',
    PROG,
    'child labour, gender stereotypes, assembly-line work, sweatshops, remote work, to set boundaries, teamwork, etc.',
    'Autres mots du monde du travail (niveau B1).',
  ),
  fait(
    'voyages-a2',
    PROG,
    'holiday, trip, tourist, (over)tourism, tour, accommodation, to travel (by), to hike, to book, to move in/out, abroad, foreign, border, immigration/emigration, to increase, to decrease, etc.',
    'Le programme de 3e liste ces mots des voyages et migrations (niveau A2).',
  ),
  fait(
    'voyages-b1',
    PROG,
    'resort, tourist trap, well-travelled, to wander, to hitchhike, to set foot in, to settle in, to seek asylum, assimilation, etc.',
    'Autres mots des voyages et migrations (niveau B1).',
  ),
];

/** Devinette du niveau 5 : le mot, et une définition anglaise écrite pour l'exercice. */
export type Riddle = readonly [en: string, clue: string];

export const COMMIT_RIDDLES: readonly Riddle[] = [
  ['strike', 'Workers stop working for some days to ask for better pay.'],
  ['the homeless', 'These people have no home, so they sleep outside.'],
  ['the poor', 'These people have very little money.'],
  ['war', 'Two or more countries fight each other with armies for a long time.'],
  ['peace', 'People live together calmly, without fighting.'],
  ['threat', 'It is something that can bring danger or harm in the future.'],
  ['sustainability', 'It means using resources in a way that keeps them for the future.'],
  ['the pros and cons', 'These are the good points and the bad points of an idea.'],
];

export const MEDIA_RIDDLES: readonly Riddle[] = [
  ['newspaper', 'It is printed every day and tells you what happens in the world.'],
  ['dialect', 'It is a way of speaking that belongs to one region.'],
  ['slang', 'These are very informal words that young people use with friends.'],
  ['gossip', 'It is talk about other people’s private lives, often not true.'],
  ['social networks', 'Apps like these let you share photos and messages with friends online.'],
  ['ad', 'It is a short message that tries to make you buy something.'],
  ['mass consumption', 'It is when very many people buy and use the same products.'],
  ['official language', 'It is the main language used by a country’s government and schools.'],
];

export const WORK_RIDDLES: readonly Riddle[] = [
  ['job interview', 'You answer a boss’s questions in this meeting to get a job.'],
  ['CV', 'It is a short document with your studies, your jobs and your skills.'],
  ['teamwork', 'When people work together to reach one goal, they do this.'],
  ['sweatshops', 'These are factories where workers earn very little and work in bad conditions.'],
  ['remote work', 'You do your job at home, not in an office.'],
  ['odd job', 'It is a short job, like washing cars or walking dogs.'],
  ['work experience', 'Students spend a few days in a company to learn about a job.'],
  ['assembly-line work', 'Each worker does one small task again and again while products move along a belt.'],
];

export const TRAVEL_RIDDLES: readonly Riddle[] = [
  ['border', 'It is the line between two countries. You show your passport here.'],
  ['resort', 'It is a town with hotels, pools and a beach, built for visitors.'],
  ['tourist trap', 'It is a place visitors love, but it is crowded and too expensive.'],
  ['accommodation', 'It is the room, flat or hotel where you sleep when you travel.'],
  ['holiday', 'It is a time without school or work, when you can relax.'],
  ['abroad', 'It describes where you are when you live or travel in another country.'],
  ['tourism', 'It is the activity of visiting places for pleasure, and the business around it.'],
  ['assimilation', 'It happens when newcomers adopt the habits of the country they join.'],
];

// ——— Repères des axes culturels ———

export const AXES = [
  'À la rencontre de l’autre',
  'Travailler hier, aujourd’hui, demain',
  'Voyages et migrations',
  'Langages et médias',
  'Formes de l’engagement',
  'Les États-Unis',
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
    name: 'James Cook',
    accepted: ['James Cook', 'Cook', 'Captain Cook', 'Captain James Cook'],
    about: 'l’explorateur, premier Européen à poser le pied en Nouvelle-Zélande en 1769',
    short: 'un explorateur en Nouvelle-Zélande',
    typo: 'James Coock',
    clue: 'I became a famous explorer. In 1769, I was the first European to set foot in New Zealand.',
    fact: 'cook',
  }),
  ref({
    name: 'teen jobs',
    accepted: ['teen jobs', 'teen job'],
    about: 'les petits boulots des adolescents américains',
    short: 'les petits boulots d’ados américains',
    typo: 'tean jobs',
    clue: 'We are small jobs done by young Americans, now and in the past.',
    fact: 'teen-jobs',
  }),
  ref({
    name: 'Australia Day',
    accepted: ['Australia Day', 'Australian Day'],
    about: 'la fête du 26 janvier, qui célèbre la première colonie européenne à Sydney',
    short: 'une fête du 26 janvier',
    typo: 'Australia Dey',
    clue: 'I am celebrated every year on 26th January, for the first European colony in Sydney.',
    fact: 'australia-day',
  }),
  ref({
    name: 'the Caribbean',
    accepted: ['the Caribbean', 'Caribbean', 'the Caribbean islands'],
    about: 'la région où le programme étudie le tourisme de masse',
    short: 'une région étudiée pour son tourisme de masse',
    typo: 'the Carribean',
    clue: 'I am a region of islands in the sea, and mass tourism is a topic about me.',
    fact: 'caraibes',
  }),
  ref({
    name: 'soft power',
    accepted: ['soft power'],
    about: 'la notion que le programme associe à la publicité et à la culture américaine',
    short: 'une notion liée à la publicité et à la culture',
    typo: 'soft pawer',
    clue: 'I am a two-word term that the programme links to advertising and to American culture.',
    fact: 'soft-power',
  }),
  ref({
    name: 'philanthropy',
    accepted: ['philanthropy'],
    about: 'l’engagement pour le bien public étudié avec les formes de l’engagement',
    short: 'un engagement pour le bien public',
    typo: 'filanthropy',
    clue: 'I am a commitment to help society and to work for the public good.',
    fact: 'philanthropie',
  }),
  ref({
    name: 'Lewis and Clark',
    accepted: ['Lewis and Clark', 'Lewis & Clark'],
    about: 'les explorateurs du territoire à l’ouest du Mississippi au début du XIXe siècle',
    short: 'des explorateurs de l’Ouest américain',
    typo: 'Louis and Clark',
    clue: 'We explored the land west of the Mississippi river in the early 19th century. We reached the Pacific Ocean.',
    fact: 'lewis-clark',
  }),
  ref({
    name: 'Chicago',
    accepted: ['Chicago'],
    about: 'la ville américaine décrite par la phrase « America’s pulse »',
    short: 'la ville du « pouls de l’Amérique »',
    typo: 'Chikago',
    clue: 'I am a big American city. One person called me “America’s pulse”.',
    fact: 'chicago',
  }),
  ref({
    name: 'Art Institute of Chicago',
    accepted: ['Art Institute of Chicago', 'the Art Institute of Chicago', 'Art Institute'],
    about: 'le deuxième plus grand musée d’art du pays, à Chicago',
    short: 'un grand musée d’art de Chicago',
    typo: 'Art Institut of Chicago',
    clue: 'I am the second biggest art museum of the country.',
    fact: 'art-institute',
  }),
  ref({
    name: 'Sun Belt',
    accepted: ['Sun Belt', 'the Sun Belt'],
    about: 'la région du sud des États-Unis, près de la frontière mexicaine et de l’Atlantique',
    short: 'des États du sud des États-Unis',
    typo: 'Sun Bel',
    clue: 'I include several southern states near the Mexican border and next to the Atlantic Ocean.',
    fact: 'sun-belt',
  }),
];

/** Activités inventées : chacune ne touche qu'un seul axe ; le mot clé résume l'activité. */
export const ACTIVITIES: readonly (readonly [axis: number, text: string, key: string])[] = [
  [0, 'We study a story about two friends from different countries.', 'two friends'],
  [0, 'We read how two cultures learn about each other.', 'two cultures'],
  [1, 'We compare two teen jobs and their pay.', 'teen jobs'],
  [1, 'We discuss how robots change work in factories.', 'robots at work'],
  [2, 'We plan a trip to a seaside resort.', 'seaside resort'],
  [2, 'We read a family story about a move to another country.', 'move abroad'],
  [3, 'We analyse an ad on a bus.', 'an ad'],
  [3, 'We study a famous speech by a leader.', 'a speech'],
  [4, 'We write a poster to raise awareness about waste.', 'a poster'],
  [4, 'We interview a volunteer who helps people in need.', 'a volunteer'],
  [5, 'We follow an expedition across the United States on a map.', 'expedition'],
  [5, 'We learn about the big cities of the United States.', 'big cities'],
];

export const AXIS_FACTS: readonly Fait[] = [
  fait('axe-rencontre', PROG, 'Axe 1. À la rencontre de l’autre', 'Premier axe de 3e.'),
  fait('axe-travail', PROG, 'Axe 2. Travailler hier, aujourd’hui, demain', 'Deuxième axe de 3e.'),
  fait('axe-voyages', PROG, 'Axe 3. Voyages et migrations', 'Troisième axe de 3e.'),
  fait('axe-medias', PROG, 'Axe 4. Langages et médias', 'Quatrième axe de 3e.'),
  fait('axe-engagement', PROG, 'Axe 5. Formes de l’engagement', 'Cinquième axe de 3e.'),
  fait('axe-etats-unis', PROG, 'Axe 6. Les États-Unis', 'Sixième axe de 3e.'),
  fait(
    'axes-obligatoires',
    PROG,
    'Cinq axes parmi les six proposés doivent être traités pendant l’année, dont obligatoirement l’axe 6.',
    'Cinq axes sur six, dont les États-Unis.',
  ),
  fait(
    'cook',
    PROG,
    'James Cook became a famous explorer since he was the first European to set foot in New Zealand on 8th October 1769.',
    'Cook a posé le pied en Nouvelle-Zélande en 1769.',
  ),
  fait(
    'teen-jobs',
    PROG,
    'Teen jobs : les « petits boulots » des adolescents américains hier et aujourd’hui',
    'Les « teen jobs » sont des petits boulots d’adolescents américains.',
  ),
  fait(
    'australia-day',
    PROG,
    'Every year, on 26th January, most people celebrate Australia Day. It celebrates the first European colony in Sydney.',
    'Australia Day a lieu le 26 janvier.',
  ),
  fait(
    'caraibes',
    PROG,
    'Le tourisme de masse dans les Caraïbes',
    'Le tourisme de masse dans les Caraïbes est un objet d’étude.',
  ),
  fait(
    'soft-power',
    PROG,
    'La publicité, entre communication et soft power',
    'Le « soft power » est cité avec la publicité.',
  ),
  fait(
    'soft-power-culture',
    PROG,
    'La culture, outil du soft power américain',
    'Le « soft power » est cité avec la culture américaine.',
  ),
  fait(
    'philanthropie',
    PROG,
    'La philanthropie, un engagement pour le bien public ?',
    'La philanthropie est un objet d’étude de l’engagement.',
  ),
  fait(
    'lewis-clark',
    PROG,
    'Lewis and Clark explored the territory west of the Mississippi river at the beginning of the 19th century. They reached the Pacific Ocean and then came back.',
    'Lewis et Clark ont exploré l’ouest du Mississippi.',
  ),
  fait(
    'chicago',
    PROG,
    '“Chicago, it is America’s pulse” (Sarah Bernhardt) : Chicago, ville représentative des États-Unis ?',
    'Chicago est appelée « America’s pulse » dans une citation.',
  ),
  fait(
    'art-institute',
    PROG,
    'the Art Institute of Chicago, the second biggest art museum of the country.',
    'L’Art Institute est le deuxième plus grand musée d’art du pays.',
  ),
  fait(
    'sun-belt',
    PROG,
    'The Sun Belt is situated in the USA. It includes several southern states near the Mexican border, around the Gulf of Mexico and next to the Atlantic Ocean.',
    'La Sun Belt regroupe des États du sud des États-Unis.',
  ),
];
