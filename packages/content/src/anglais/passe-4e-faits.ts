/**
 * Anglais 4e, « Raconter au passé » (lot an-4e-01) : données citées. Chaque fait porte l’identifiant de sa source
 * (registre `sources.ts`) et une citation exacte du texte consulté le 28/11/2026 (copies d’archive web.archive.org des
 * pages du British Council ; programme d’anglais du collège). Les espaces et retours à la ligne sont réduits à une
 * espace. Les personnages, carnets et récits des exercices sont inventés.
 */
import type { Fait } from './presentation-faits.ts';

const fait = (id: string, sourceId: string, quote: string, claim: string): Fait => ({ id, sourceId, quote, claim });
const PROG = 'anglais-college-2025';
const SIMPLE = 'bc-past-simple';
const ING = 'bc-past-continuous';
const BOTH = 'bc-past-continuous-simple';

export const FAITS: readonly Fait[] = [
  fait(
    'programme-passe-4e',
    PROG,
    '(A2+) L’expression du passé : le prétérit simple et le prétérit en be+-ing',
    'Les deux prétérits sont au programme de 4e (niveau A2+).',
  ),
  fait(
    'programme-marqueurs-4e',
    PROG,
    '(A2+) Situer avec précision dans le temps, en mobilisant une gamme variée de marqueurs temporels (two days ago, for three years, since 2018, when I was ten, in the coming month, the following year, over the next few hours, etc.)',
    'Les marqueurs de temps (ago, when) sont au programme de 4e.',
  ),
  fait('did-question', SIMPLE, 'We use did to make questions with the past simple:', 'Question avec did.'),
  fait(
    'did-negation',
    SIMPLE,
    "We use didn't (did not) to make negatives with the past simple:",
    'Négation avec didn’t.',
  ),
  fait('ago', SIMPLE, 'we often use expressions with ago with the past simple:', 'ago accompagne le prétérit simple.'),
  fait(
    'ing-formation',
    ING,
    'The past continuous is made from the past tense of the verb be and the –ing form of a verb:',
    'Prétérit be + ing : was ou were puis le verbe en -ing.',
  ),
  fait(
    'ing-recit',
    ING,
    'This use of the past continuous is very common at the beginning of a story:',
    'Ce temps ouvre souvent un récit.',
  ),
  fait(
    'ing-en-cours',
    BOTH,
    'The past continuous shows us that the action was already in progress at a certain time in the past.',
    'Be + ing : action déjà en cours à un moment du passé.',
  ),
  fait(
    'simple-passe',
    BOTH,
    'The past simple shows us that an action was in the past, not in the present.',
    'Le prétérit simple situe une action dans le passé.',
  ),
  fait(
    'ensemble',
    BOTH,
    'When we use these two tenses together, it shows us that the past simple action happened in the middle of the past continuous action, while it was in progress.',
    'L’action au prétérit simple arrive au milieu de l’action en be + ing.',
  ),
  fait(
    'interruption',
    BOTH,
    'We often use these tenses to show an action interrupting another action.',
    'Les deux temps montrent une action qui en interrompt une autre.',
  ),
  fait('liste', 'british-council-irregular-verbs', 'Irregular verbs', 'Tableau des verbes irréguliers (verbs.ts).'),
  fait('while', BOTH, 'While I was studying, I suddenly felt sleepy.', 'while introduit une action en cours.'),
  fait('when-ing', BOTH, 'I broke my leg when I was skiing.', 'when peut aussi précéder une action en cours.'),
];
