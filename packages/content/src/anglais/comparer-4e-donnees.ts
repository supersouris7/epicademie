/**
 * Anglais 4e, « Comparer » (lot an-4e-05) : adjectifs et situations des exercices (objets et personnes inventés).
 * Formes : British Council (voir comparer-4e-faits.ts).
 */
export type Kind = 'er' | 'r' | 'double' | 'y' | 'more' | 'irregular';

export interface Adjective {
  readonly base: string;
  readonly kind: Kind;
  /** Comparatifs justes, le plus courant en tête. */
  readonly comparative: readonly string[];
  /** Superlatifs justes, sans « the ». */
  readonly superlative: readonly string[];
  /** Sujet et second élément d’une comparaison : « A is … than B ». */
  readonly pairs: readonly (readonly [string, string])[];
  /** Phrase au superlatif : début et fin autour du trou. */
  readonly tops: readonly (readonly [string, string])[];
}

const adjective = (
  base: string,
  kind: Kind,
  [comparative, superlative]: readonly [readonly string[], readonly string[]],
  pairs: Adjective['pairs'],
  tops: Adjective['tops'],
): Adjective => ({ base, kind, comparative, superlative, pairs, tops });

export const ADJECTIVES: readonly Adjective[] = [
  adjective(
    'old',
    'er',
    [['older'], ['oldest']],
    [
      ['This church', 'our school'],
      ['My grandfather', 'my father'],
    ],
    [
      ['This is', 'house in the village.'],
      ['Maya is', 'girl in the club.'],
    ],
  ),
  adjective(
    'tall',
    'er',
    [['taller'], ['tallest']],
    [
      ['Tom', 'Lisa'],
      ['This tree', 'our house'],
    ],
    [
      ['Emir is', 'player in the team.'],
      ['This is', 'building in town.'],
    ],
  ),
  adjective(
    'fast',
    'er',
    [['faster'], ['fastest']],
    [
      ['A train', 'a bike'],
      ['Maya', 'her brother'],
    ],
    [
      ['Lisa is', 'runner in the class.'],
      ['This is', 'bus on the line.'],
    ],
  ),
  adjective(
    'cold',
    'er',
    [['colder'], ['coldest']],
    [
      ['January', 'May'],
      ['This room', 'the kitchen'],
    ],
    [
      ['Monday was', 'day of the week.'],
      ['This is', 'room in the flat.'],
    ],
  ),
  adjective(
    'nice',
    'r',
    [['nicer'], ['nicest']],
    [
      ['This park', 'the car park'],
      ['Your new bag', 'my old bag'],
    ],
    [
      ['This is', 'beach on the island.'],
      ['Ana is', 'person in our street.'],
    ],
  ),
  adjective(
    'large',
    'r',
    [['larger'], ['largest']],
    [
      ['Our new garden', 'the old one'],
      ['This town', 'my village'],
    ],
    [
      ['This is', 'room in the museum.'],
      ['It is', 'park in the city.'],
    ],
  ),
  adjective(
    'safe',
    'r',
    [['safer'], ['safest']],
    [
      ['This path', 'the road'],
      ['The new playground', 'the old one'],
    ],
    [
      ['This is', 'way to school.'],
      ['It is', 'place to swim here.'],
    ],
  ),
  adjective(
    'big',
    'double',
    [['bigger'], ['biggest']],
    [
      ['London', 'my town'],
      ['This box', 'that bag'],
    ],
    [
      ['This is', 'shop in the street.'],
      ['It is', 'dog in the park.'],
    ],
  ),
  adjective(
    'hot',
    'double',
    [['hotter'], ['hottest']],
    [
      ['Today', 'yesterday'],
      ['This soup', 'the tea'],
    ],
    [
      ['Friday was', 'day of the month.'],
      ['August is', 'month of the year here.'],
    ],
  ),
  adjective(
    'sad',
    'double',
    [['sadder'], ['saddest']],
    [
      ['This song', 'the last one'],
      ['The end of the film', 'the start'],
    ],
    [
      ['This is', 'story in the book.'],
      ['It was', 'day of the trip.'],
    ],
  ),
  adjective(
    'thin',
    'double',
    [['thinner'], ['thinnest']],
    [
      ['This phone', 'my old phone'],
      ['My notebook', 'your dictionary'],
    ],
    [
      ['This is', 'laptop in the shop.'],
      ['It is', 'book on the shelf.'],
    ],
  ),
  adjective(
    'happy',
    'y',
    [['happier'], ['happiest']],
    [
      ['Tom', 'last week'],
      ['My sister', 'my brother'],
    ],
    [
      ['It was', 'day of my life.'],
      ['Leo is', 'boy in the class.'],
    ],
  ),
  adjective(
    'easy',
    'y',
    [['easier'], ['easiest']],
    [
      ['This test', 'the last one'],
      ['English', 'maths for me'],
    ],
    [
      ['This is', 'exercise on the page.'],
      ['It is', 'level in the game.'],
    ],
  ),
  adjective(
    'noisy',
    'y',
    [['noisier'], ['noisiest']],
    [
      ['The canteen', 'the library'],
      ['Our street', 'yours'],
    ],
    [
      ['This is', 'room in the school.'],
      ['It is', 'street in town.'],
    ],
  ),
  adjective(
    'funny',
    'y',
    [['funnier'], ['funniest']],
    [
      ['This cartoon', 'that film'],
      ['Emir’s joke', 'my joke'],
    ],
    [
      ['This is', 'video on the site.'],
      ['Sam is', 'pupil in our group.'],
    ],
  ),
  adjective(
    'interesting',
    'more',
    [['more interesting'], ['most interesting']],
    [
      ['This book', 'the film'],
      ['History', 'my homework'],
    ],
    [
      ['This is', 'museum in the city.'],
      ['It was', 'visit of the year.'],
    ],
  ),
  adjective(
    'expensive',
    'more',
    [['more expensive'], ['most expensive']],
    [
      ['This coat', 'that jumper'],
      ['A car', 'a scooter'],
    ],
    [
      ['This is', 'phone in the shop.'],
      ['It is', 'ticket on the list.'],
    ],
  ),
  adjective(
    'dangerous',
    'more',
    [['more dangerous'], ['most dangerous']],
    [
      ['This road', 'the cycle path'],
      ['A storm at sea', 'a rainy day'],
    ],
    [
      ['This is', 'corner in the village.'],
      ['It is', 'part of the mountain.'],
    ],
  ),
  adjective(
    'crowded',
    'more',
    [['more crowded'], ['most crowded']],
    [
      ['The bus', 'the train today'],
      ['The beach', 'the park in summer'],
    ],
    [
      ['This is', 'shop in the centre.'],
      ['Saturday is', 'day at the pool.'],
    ],
  ),
  adjective(
    'difficult',
    'more',
    [['more difficult'], ['most difficult']],
    [
      ['This puzzle', 'the first one'],
      ['Climbing', 'walking'],
    ],
    [
      ['This is', 'question in the quiz.'],
      ['It is', 'song to play.'],
    ],
  ),
  adjective(
    'good',
    'irregular',
    [['better'], ['best']],
    [
      ['This cake', 'the last one'],
      ['Maya’s idea', 'my idea'],
    ],
    [
      ['This is', 'film of the year.'],
      ['Nina is', 'singer in the choir.'],
    ],
  ),
  adjective(
    'bad',
    'irregular',
    [['worse'], ['worst']],
    [
      ['The weather today', 'the weather on Monday'],
      ['My second try', 'my first try'],
    ],
    [
      ['It was', 'match of the season.'],
      ['This is', 'seat in the hall.'],
    ],
  ),
  adjective(
    'far',
    'irregular',
    [
      ['farther', 'further'],
      ['farthest', 'furthest'],
    ],
    [
      ['From here, the station', 'the park'],
      ['From my house, the beach', 'the pool'],
    ],
    [
      ['This is', 'point of our walk.'],
      ['From here, it is', 'village on the map.'],
    ],
  ),
];

export const ofKind = (...kinds: readonly Kind[]) => ADJECTIVES.filter((a) => kinds.includes(a.kind));

/** Mesure d’un document : la plus grande valeur porte l’adjectif `high`, la plus petite `low` (s’il existe). */
export interface Measure {
  readonly label: string;
  readonly unit: string;
  readonly values: readonly number[];
  readonly high?: string;
  readonly low?: string;
}
export interface Dataset {
  readonly title: string;
  readonly items: readonly string[];
  readonly measures: readonly Measure[];
}
const measure = (
  label: string,
  unit: string,
  values: readonly number[],
  poles: Pick<Measure, 'high' | 'low'>,
): Measure => ({ label, unit, values, ...poles });

export const DATASETS: readonly Dataset[] = [
  {
    title: 'Bike shop',
    items: ['the red bike', 'the blue bike', 'the green bike'],
    measures: [
      measure('Price', 'pounds', [80, 95, 120, 140, 165, 210], { high: 'expensive', low: 'cheap' }),
      measure('Weight', 'kg', [9, 11, 12, 14, 16, 18], { high: 'heavy', low: 'light' }),
      measure('Age', 'years', [2, 3, 4, 5, 7, 9], { high: 'old', low: 'new' }),
    ],
  },
  {
    title: 'Holiday hotels',
    items: ['Sun Hotel', 'Sea Hotel', 'Park Hotel'],
    measures: [
      measure('One night', 'pounds', [45, 60, 75, 90, 110, 130], { high: 'expensive', low: 'cheap' }),
      measure('Distance to the beach', 'metres', [50, 200, 400, 700, 900, 1500], { low: 'near' }),
      measure('Votes from visitors', 'votes', [12, 25, 38, 54, 71, 90], { high: 'popular' }),
    ],
  },
  {
    title: 'Weekend walks',
    items: ['the lake walk', 'the forest walk', 'the hill walk'],
    measures: [
      measure('Length', 'km', [3, 5, 6, 8, 11, 14], { high: 'long' }),
      measure('Distance from school', 'km', [1, 2, 4, 7, 9, 12], { low: 'near' }),
      measure('Votes from pupils', 'votes', [8, 15, 22, 31, 44, 57], { high: 'popular' }),
    ],
  },
];

/** Adjectifs des documents qui ne sont pas dans la liste des exercices. */
export const EXTRA_FORMS: Readonly<Record<string, { readonly comparative: string; readonly superlative: string }>> = {
  cheap: { comparative: 'cheaper', superlative: 'cheapest' },
  heavy: { comparative: 'heavier', superlative: 'heaviest' },
  light: { comparative: 'lighter', superlative: 'lightest' },
  new: { comparative: 'newer', superlative: 'newest' },
  near: { comparative: 'nearer', superlative: 'nearest' },
  popular: { comparative: 'more popular', superlative: 'most popular' },
  long: { comparative: 'longer', superlative: 'longest' },
  strong: { comparative: 'stronger', superlative: 'strongest' },
};
