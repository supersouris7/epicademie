/**
 * Anglais 4e, « Comparer » (lot an-4e-05) : données citées. Chaque fait porte l’identifiant de sa source (registre
 * `sources.ts`) et une citation exacte du texte consulté le 28/11/2026 (copies d’archive web.archive.org des pages du
 * British Council ; programme d’anglais du collège). Les espaces et retours à la ligne sont réduits à une espace. Les
 * personnages, objets et mesures des exercices sont inventés.
 */
import type { Fait } from './presentation-faits.ts';

const fait = (id: string, sourceId: string, quote: string, claim: string): Fait => ({ id, sourceId, quote, claim });
const PROG = 'anglais-college-2025';
const REF = 'bc-comparative-superlative';
const KIDS = 'bck-comparatives-superlatives';
const A1 = 'bc-comparative-adjectives';
const MOD = 'bc-modifying-comparatives';
const INT = 'bc-intensifiers';
const MIT = 'bc-mitigators';
const ENOUGH = 'bc-using-enough';
const SO = 'bc-so-such';
const QUANT = 'bc-quantifiers';
const PRON = 'bc-personal-pronouns';

export const FAITS: readonly Fait[] = [
  fait(
    'programme-comparer',
    PROG,
    '(A2+) Utiliser une gamme variée de comparatifs (more colourful than, taller than, etc.), de superlatifs (the most beautiful, the greatest one of all, the highest ever, etc.) Et d’adverbes de degré (extremely popular, quite fashionable, etc.)',
    'Comparatifs, superlatifs et adverbes de degré sont au programme de 4e.',
  ),
  fait(
    'programme-degres',
    PROG,
    '(A2+) Les adverbes exprimant des degrés d’intensité (almost, quite, so much better, good enough, etc.)',
    'almost, quite, so much et enough sont au programme de 4e.',
  ),
  fait(
    'programme-partitifs',
    PROG,
    '(A2+) Les structures partitives : some of them, most of us, etc.',
    'Les structures partitives sont au programme de 4e.',
  ),

  // Comparatif.
  fait(
    'comparer',
    REF,
    'We use comparative adjectives to show change or make comparisons:',
    'Le comparatif compare ou montre un changement.',
  ),
  fait('than', REF, 'We use than when we want to compare one thing with another:', 'than introduit le second élément.'),
  fait(
    'er-est',
    REF,
    'We usually add –er and –est to one-syllable words to make comparatives and superlatives:',
    'Une syllabe : -er et -est.',
  ),
  fait('e-final', REF, 'If an adjective ends in –e, we add –r or –st:', 'Fin en -e : -r et -st.'),
  fait(
    'doublement',
    REF,
    'If an adjective ends in a vowel and a consonant, we double the consonant:',
    'Voyelle et consonne : la consonne double.',
  ),
  fait(
    'y-final',
    REF,
    'If an adjective ends in a consonant and –y, we change –y to –i and add –er or –est:',
    'Consonne et -y : -ier, -iest.',
  ),
  fait(
    'more-most',
    REF,
    'We use more and most to make comparatives and superlatives for most two syllable adjectives and for all adjectives with three or more syllables:',
    'Adjectifs longs : more et most.',
  ),
  fait(
    'irreguliers',
    REF,
    'The adjectives good, bad and far have irregular comparatives and superlatives:',
    'good, bad et far sont irréguliers.',
  ),
  fait(
    'formes-comparatif',
    A1,
    'The adjectives good, bad and far have irregular comparative forms: good → better bad → worse far → further/farther',
    'better, worse, further ou farther.',
  ),

  // Superlatif.
  fait(
    'superlatif-sens',
    KIDS,
    'We can use comparatives to compare things and superlatives to say which thing is top in a group.',
    'Le superlatif désigne ce qui est en tête d’un groupe.',
  ),
  fait(
    'superlatif-the',
    KIDS,
    "Don't forget the for the superlative.",
    'Le superlatif d’un adjectif attribut s’emploie avec the.',
  ),
  fait('superlatif-irreguliers', KIDS, 'good - better - the best', 'the best.'),
  fait('superlatif-bad', KIDS, 'bad - worse - the worst', 'the worst.'),
  fait('superlatif-far', REF, 'farther/further farthest/furthest', 'farthest ou furthest.'),

  // as … as.
  fait(
    'egalite',
    MOD,
    'We can use as … as with an adjective to say that two things are the same, or not as … as to say that one thing is less than another.',
    'as … as : égalité ; not as … as : moins.',
  ),
  fait(
    'presque',
    MOD,
    'We can use almost, nearly, not quite, roughly, more or less or about with as … as and the same as.',
    'almost et nearly avec as … as.',
  ),
  fait(
    'sans-difference',
    MOD,
    'We can use exactly the same as or just as … as to emphasise that there is no difference.',
    'just as … as insiste sur l’égalité.',
  ),
  fait('not-as-exemple', MOD, "It's not as sunny as yesterday.", 'Exemple de not as … as.'),

  // Adverbes de degré.
  fait(
    'plus-fort',
    INT,
    'We use words like very, really and extremely to make adjectives stronger',
    'extremely rend un adjectif plus fort.',
  ),
  fait(
    'moins-fort',
    MIT,
    'When we want to make an adjective less strong we use these words: fairly, rather, quite',
    'fairly, rather et quite atténuent un adjectif.',
  ),
  fait('peu', MIT, "She's a bit younger than I am.", 'a bit atténue un comparatif.'),
  fait(
    'peu-formes',
    MOD,
    'We can use slightly, a little, a bit, a little bit or not much with comparative adjectives.',
    'slightly, a little et a bit disent une petite différence.',
  ),
  fait('enough-place', ENOUGH, 'enough comes after adjectives and adverbs.', 'enough se place après l’adjectif.'),
  fait('enough-sens', ENOUGH, "enough means 'as much as necessary'.", 'enough : autant qu’il le faut.'),
  fait('so', SO, 'We can use so with an adjective or adverb to make it stronger.', 'so renforce un adjectif.'),
  fait(
    'so-much',
    SO,
    'If we are using the comparative form of the adjective or adverb, we use so much to make it stronger.',
    'so much renforce un comparatif.',
  ),

  // Structures partitives.
  fait(
    'quantite',
    QUANT,
    'We use quantifiers when we want to give someone information about the number of something: how much or how many.',
    'Les quantifieurs renseignent sur la quantité.',
  ),
  fait(
    'general',
    QUANT,
    'We put a noun directly after a quantifier when we are talking about members of a group in general:',
    'En général : quantifieur puis nom.',
  ),
  fait(
    'precis',
    QUANT,
    'but if we are talking about members of a specific group, we use of the as well:',
    'Groupe précis : avec of.',
  ),
  fait(
    'all-sans-of',
    QUANT,
    'Note: with all and both, we don’t need to use of.',
    'all the … : of est facultatif avec all.',
  ),
  fait('pronom-objet', PRON, 'We use object pronouns as the object of a verb:', 'Pronoms compléments.'),
  fait('apres-preposition', PRON, 'and after prepositions:', 'Après une préposition, comme of : pronom complément.'),
];
