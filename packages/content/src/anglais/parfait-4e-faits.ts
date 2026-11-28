/**
 * Anglais 4e, « Le present perfect » (lot an-4e-01) : données citées. Chaque fait porte l’identifiant de sa source
 * (registre `sources.ts`) et une citation exacte du texte consulté le 28/11/2026 (copies d’archive web.archive.org des
 * pages du British Council ; programme d’anglais du collège). Les espaces et retours à la ligne sont réduits à une
 * espace. Les personnages, listes et carnets des exercices sont inventés.
 */
import type { Fait } from './presentation-faits.ts';

const fait = (id: string, sourceId: string, quote: string, claim: string): Fait => ({ id, sourceId, quote, claim });
const PROG = 'anglais-college-2025';
const REF = 'bc-present-perfect-ref';
const PP = 'bc-present-perfect';
const LONG = 'bc-how-long';
const YET = 'bc-already-yet';
const IRR = 'british-council-irregular-verbs';

export const FAITS: readonly Fait[] = [
  fait(
    'programme-perfect',
    PROG,
    '(A2+) L’expression du passé en lien avec le présent : le present perfect',
    'Le present perfect est au programme de 4e (niveau A2+).',
  ),
  fait(
    'programme-for-since',
    PROG,
    '(A2+) Situer avec précision dans le temps, en mobilisant une gamme variée de marqueurs temporels (two days ago, for three years, since 2018, when I was ten, in the coming month, the following year, over the next few hours, etc.)',
    'for et since sont au programme de 4e.',
  ),
  fait(
    'formation',
    REF,
    'The present perfect is formed from the present tense of the verb have and the past participle of a verb.',
    'have au présent puis le participe passé.',
  ),
  fait(
    'ever',
    REF,
    'We often use the adverb ever to talk about experience up to the present:',
    'ever : une expérience jusqu’à maintenant.',
  ),
  fait('never', REF, 'and we use never for the negative form:', 'never pour la forme négative.'),
  fait(
    'moment-fini',
    REF,
    'We do not use the present perfect with adverbials which refer to a finished past time:',
    'Pas de present perfect avec un moment terminé.',
  ),
  fait(
    'moment-ouvert',
    REF,
    'but we can use the present perfect with adverbials which refer to a time which is not yet finished:',
    'Present perfect possible avec un moment non terminé.',
  ),
  fait(
    'lien-present',
    PP,
    'We use the present perfect simple (have or has + past participle) to talk about past actions or states which are still connected to the present.',
    'Le present perfect relie le passé au présent.',
  ),
  fait(
    'etat-for-since',
    PP,
    'We also use the present perfect to talk about unfinished states, especially with for, since and how long.',
    'for et since accompagnent un état non terminé.',
  ),
  fait(
    'date-preterit',
    PP,
    'If we say when something happened, or we feel that that part of our life is finished, we use the past simple.',
    'Moment précisé : prétérit simple.',
  ),
  fait(
    'vie',
    PP,
    'We also use it to talk about life experiences, as our life is also an unfinished time period.',
    'La vie est une période non terminée.',
  ),
  fait('never-ever', PP, 'We often use never in negative sentences and ever in questions.', 'never et ever.'),
  fait('for', LONG, 'We use for to say how long:', 'for dit combien de temps.'),
  fait(
    'since',
    LONG,
    'We use since with the present perfect or the past perfect to say when something started:',
    'since dit quand cela a commencé.',
  ),
  fait(
    'already',
    YET,
    'We use already to show that something has happened sooner than it was expected to happen. It goes in front of the main verb:',
    'already : plus tôt que prévu, devant le verbe principal.',
  ),
  fait(
    'already-fin',
    YET,
    'Sometimes already comes at the end of the sentence for emphasis:',
    'already peut finir la phrase, pour insister.',
  ),
  fait(
    'yet',
    YET,
    'We use yet in a negative or interrogative clause, usually with perfective aspect (especially in British English), to show that something has not happened by a particular time. yet comes at the end of a sentence:',
    'yet : négation et question, en fin de phrase.',
  ),
  fait('participes', IRR, 'Irregular verbs', 'Tableau des participes passés irréguliers (verbs.ts).'),
];
