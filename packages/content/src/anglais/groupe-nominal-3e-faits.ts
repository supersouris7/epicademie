/**
 * Anglais 3e, « Groupe nominal » (lot an-3e-05) : données citées. Chaque fait porte l’identifiant de sa source
 * (registre `sources.ts`) et une citation exacte (programme d’anglais du collège ; copies d’archive web.archive.org
 * des pages du British Council et du CNRTL, relevé du 29/11/2026). Les espaces, retours à la ligne et cellules de
 * tableau sont réduits à une espace. Les formes de prétérit irrégulières viennent du tableau du British Council
 * (verbs.ts). Les personnages, phrases et documents des exercices sont inventés.
 *
 * Programme : la 3e (2025, B1) cite « Utiliser quelques phrasal verbs », les déterminants distributifs, les
 * adjectifs composés et « Utiliser des synonymes et antonymes ».
 */
import type { Fait } from './presentation-faits.ts';

const fait = (id: string, sourceId: string, quote: string, claim: string): Fait => ({ id, sourceId, quote, claim });
const PROG = 'anglais-college-2025';
const PHRASAL = 'bc-phrasal-verbs';
const MULTI = 'bc-multi-word-verbs';
const QUANT = 'bc-quantifiers';
const C1 = 'bc-c1-noun-modifiers';
const MODIF = 'bc-noun-modifiers';
const ADJ = 'bc-adjectives';
const INT = 'bc-intensifiers';
const AFF = 'bct-prefix-suffix';
const IRR = 'british-council-irregular-verbs';

export const FAITS: readonly Fait[] = [
  // Verbes à particule.
  fait(
    'programme-phrasal',
    PROG,
    '(B1) Utiliser quelques phrasal verbs (give up, look forward to, get down, etc.)',
    'Les verbes à particule sont au programme de 3e.',
  ),
  fait(
    'phrasal-frequents',
    PHRASAL,
    'Phrasal verbs are very common in English, especially in more informal contexts.',
    'Les verbes à particule sont très courants, surtout à l’oral familier.',
  ),
  fait(
    'phrasal-formation',
    PHRASAL,
    'They are made up of a verb and a particle or, sometimes, two particles. The particle often changes the meaning of the verb.',
    'Un verbe et une ou deux particules ; la particule change souvent le sens.',
  ),
  fait(
    'phrasal-separable',
    PHRASAL,
    'However, separable phrasal verbs must be separated when you use a personal pronoun.',
    'Verbe séparable : le pronom se place entre le verbe et la particule.',
  ),
  fait(
    'phrasal-inseparable',
    PHRASAL,
    'Even when there is a personal pronoun, the verb and particle remain together.',
    'Verbe inséparable : le pronom vient après la particule.',
  ),
  fait(
    'phrasal-deux-particules',
    PHRASAL,
    'Phrasal verbs with two particles are also inseparable. Even if you use a personal pronoun, you put it after the particles.',
    'Avec deux particules, le pronom vient après elles.',
  ),
  fait('call-off', PHRASAL, '(call off = to cancel)', 'call off : annuler.'),
  fait('bring-up', PHRASAL, '(bring up = start talking about a particular subject)', 'bring up : aborder un sujet.'),
  fait('fill-in', PHRASAL, '(fill in = write information in a form or document)', 'fill in : remplir.'),
  fait(
    'pick-up',
    PHRASAL,
    '(pick up = collect someone in a car or other vehicle to take them somewhere)',
    'pick up : aller chercher en voiture.',
  ),
  fait('turn-down', PHRASAL, '(turn down = to not accept an offer)', 'turn down : refuser une offre.'),
  fait('come-across', PHRASAL, '(come across = to find something by chance)', 'come across : trouver par hasard.'),
  fait('turn-into', PHRASAL, '(turn into = become)', 'turn into : devenir.'),
  fait('get-over', PHRASAL, '(get over = recover from something)', 'get over : se remettre de.'),
  fait('look-into', PHRASAL, '(look into = investigate)', 'look into : enquêter sur.'),
  fait('come-up-with', PHRASAL, '(come up with = think of an idea or plan)', 'come up with : trouver une idée.'),
  fait(
    'get-rid-of',
    PHRASAL,
    "(get rid of = remove or become free of something that you don't want)",
    'get rid of : se débarrasser de.',
  ),
  fait(
    'get-on-with',
    PHRASAL,
    '(get on with = like and be friendly towards someone)',
    'get on with : bien s’entendre avec.',
  ),
  fait('put-up-with', PHRASAL, '(put up with = tolerate something difficult or annoying)', 'put up with : supporter.'),
  fait(
    'look-forward-to',
    PHRASAL,
    '(look forward to = be happy and excited about something that is going to happen)',
    'look forward to : attendre avec impatience.',
  ),
  fait(
    'take-after',
    MULTI,
    'She takes after her mother. (= She looks like her mother or she behaves like her mother.)',
    'take after : ressembler à quelqu’un de sa famille.',
  ),
  fait(
    'count-on',
    MULTI,
    'I know I can count on you. (= I know I can trust you or I know I can believe you.)',
    'count on : compter sur.',
  ),
  fait('give-back', MULTI, 'She gave it back. (NOT She gave back it.)', 'give back est séparable.'),
  fait('preterits', IRR, 'Irregular verbs', 'Tableau des prétérits irréguliers (verbs.ts).'),

  // Déterminants distributifs.
  fait(
    'programme-distributifs',
    PROG,
    '(B1) Les déterminants distributifs (both, either, every, each)',
    'both, either, every et each sont au programme de 3e.',
  ),
  fait(
    'deux',
    QUANT,
    'If we are talking about two people or things, we use the quantifiers both, either and neither:',
    'both, either et neither parlent de deux éléments.',
  ),
  fait(
    'accord-both-either',
    QUANT,
    'Note that nouns with both have a plural verb but nouns with either and neither have a singular verb.',
    'both : verbe au pluriel ; either : verbe au singulier.',
  ),
  fait(
    'every-each',
    QUANT,
    'We use the quantifiers every and each with singular nouns to mean all:',
    'every et each : nom singulier, sens « tous ».',
  ),
  fait(
    'every-temps',
    QUANT,
    'We often use every to talk about times like days, weeks and years:',
    'every sert avec les jours, les semaines et les années.',
  ),
  fait(
    'sans-determinant',
    QUANT,
    'We do not use a determiner with every and each:',
    'Aucun autre déterminant devant every ou each.',
  ),
  fait('both-of', QUANT, 'Both (of) the chairs in my office are broken.', 'both the et both of the sont justes.'),

  // Adjectifs composés.
  fait(
    'programme-composes',
    PROG,
    '(B1) Les adjectifs composés (a black-haired man, a ten-minute break, etc.)',
    'Les adjectifs composés sont au programme de 3e.',
  ),
  fait(
    'programme-hard-working',
    PROG,
    'patient, serious, hard-working, kind, nice',
    'hard-working figure dans le lexique du programme.',
  ),
  fait('programme-good-looking', PROG, 'clumsy, good-looking, fashionable', 'good-looking figure dans le lexique.'),
  fait('programme-open-minded', PROG, 'open-minded, eager, reasonable', 'open-minded figure dans le lexique.'),
  fait('programme-bad-mannered', PROG, 'bad-mannered', 'bad-mannered figure dans le lexique.'),
  fait('programme-well-travelled', PROG, 'well-travelled', 'well-travelled figure dans le lexique.'),
  fait(
    'mesures-ages',
    C1,
    'Measurements, ages and values can also be used as noun modifiers.',
    'Mesures, âges et valeurs se placent devant le nom.',
  ),
  fait(
    'exemples-mesures',
    C1,
    'a ten-minute break a four-hundred-year-old tree a ten-pound note a fifty-kilometre journey',
    'Exemples avec tirets.',
  ),
  fait(
    'unite-singulier',
    C1,
    'Note that the words expressing units here are singular, not plural.',
    'L’unité reste au singulier.',
  ),
  fait(
    'exemples-valeurs',
    MODIF,
    'a thirty-kilogram suitcase a two-minute rest',
    'Autres exemples avec un nombre et une unité.',
  ),
  fait(
    'parties-du-corps',
    ADJ,
    'blue-eyed girls red-haired boys long-limbed athletes bald-headed teachers',
    'Une partie du corps prend -ed après un adjectif.',
  ),
  fait(
    'forme-ed',
    ADJ,
    "You need to use 'eyed', which is the adjectival form.",
    'On écrit blue-eyed, et non blue-eye.',
  ),
  fait('strong-willed', ADJ, 'Strong-willed is spelled with a hyphen.', 'strong-willed s’écrit avec un tiret.'),
  fait('age-tiret', ADJ, 'A needs hyphenation (20-year-old student)', '20-year-old prend des tirets.'),
  fait(
    'tirets-variables',
    ADJ,
    'Compound adjectives are sometimes hyphenated and sometimes not.',
    'Certains adjectifs composés s’écrivent aussi sans tiret.',
  ),

  // Synonymes et antonymes.
  fait('programme-synonymes', PROG, '(B1) Utiliser des synonymes et antonymes', 'Notion au programme de 3e.'),
  fait(
    'compenser',
    PROG,
    'Compenser par des périphrases, des synonymes ou antonymes les mots manquants relatifs aux sujets courants.',
    'Synonymes et antonymes remplacent un mot qui manque.',
  ),
  fait(
    'programme-paires',
    PROG,
    'Utiliser des antonymes (separation/union, freedom/constraint, quiet/noisy, real/virtual, urban/rural, lonely/popular, etc.)',
    'Paires d’antonymes citées par le programme.',
  ),
  fait(
    'definition-synonyme',
    'cnrtl-synonyme',
    "De forme différente et de même sens (ou de sens voisin) qu'un autre mot.",
    'Définition de synonyme.',
  ),
  fait('definition-antonyme', 'cnrtl-antonyme', 'Terme de sens contraire à un autre terme', 'Définition d’antonyme.'),
  fait('tres-grand', INT, 'very big enormous, huge', 'enormous et huge : very big.'),
  fait('tres-petit', INT, 'very small tiny', 'tiny : very small.'),
  fait('tres-intelligent', INT, 'very clever brilliant', 'brilliant : very clever.'),
  fait('tres-mauvais', INT, 'very bad awful, terrible, disgusting, dreadful', 'Mots forts pour very bad.'),
  fait('tres-sur', INT, 'very sure certain', 'certain : very sure.'),
  fait('tres-bon', INT, 'very good excellent, perfect, ideal, wonderful, splendid', 'Mots forts pour very good.'),
  fait('tres-savoureux', INT, 'very tasty delicious', 'delicious : very tasty.'),
  fait('synonyme-cancel', PHRASAL, '(call off = to cancel)', 'cancel est synonyme de call off.'),
  fait('synonyme-investigate', PHRASAL, '(look into = investigate)', 'investigate : synonyme de look into.'),
  fait('synonyme-become', PHRASAL, '(turn into = become)', 'become : synonyme de turn into.'),
  fait(
    'synonyme-tolerate',
    PHRASAL,
    '(put up with = tolerate something difficult or annoying)',
    'tolerate : synonyme de put up with.',
  ),
  fait(
    'prefixe-contraire',
    AFF,
    'Some prefixes give adjectives the opposite meaning',
    'Un préfixe forme un contraire.',
  ),
  fait('prefixe-un', AFF, 'un- happy - unhappy', 'happy → unhappy.'),
  fait('prefixe-im', AFF, 'im- possible - impossible', 'possible → impossible.'),
  fait('prefixe-dis', AFF, 'dis- satisfied - dissatisfied', 'satisfied → dissatisfied.'),
  fait('prefixe-ir', AFF, 'ir- regular - irregular', 'regular → irregular.'),
  fait('prefixe-il', AFF, 'il- legal - illegal', 'legal → illegal.'),
  fait('prefixe-anti', AFF, 'anti- social - antisocial', 'social → antisocial.'),
  fait('prefixe-recognise', PROG, 'recognise/recognisable/unrecognisable', 'recognisable → unrecognisable.'),
];
