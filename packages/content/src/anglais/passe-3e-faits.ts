/**
 * Anglais 3e, « Les temps du passé » (lot an-3e-01) : données citées. Chaque fait porte l’identifiant de sa source
 * (registre `sources.ts`) et une citation exacte du texte consulté le 29/11/2026 (copies d’archive web.archive.org des
 * pages du British Council ; programmes d’anglais et du cycle 4). Les espaces et retours à la ligne sont réduits à une
 * espace. Les personnages, fiches et récits des exercices sont inventés.
 */
import type { Fait } from './presentation-faits.ts';

const fait = (id: string, sourceId: string, quote: string, claim: string): Fait => ({ id, sourceId, quote, claim });
const PROG = 'anglais-college-2025';
const CYCLE4 = 'cycle4-2020';
const REF = 'bc-past-perfect-ref';
const PLUP = 'bc-past-perfect';
const TALK = 'bc-talking-about-past';
const ING = 'bc-past-continuous';
const BOTH = 'bc-past-continuous-simple';
const PP = 'bc-present-perfect';
const PPREF = 'bc-present-perfect-ref';
const PRES = 'bc-present-simple';
const NOW = 'bc-present-continuous';

export const FAITS: readonly Fait[] = [
  fait(
    'programme-temps',
    PROG,
    '(B1) Maitriser les conjugaisons et l’usage des temps du passé : les verbes réguliers et irréguliers les plus courants au prétérit, le prétérit en be+ing ainsi que le past perfect',
    'Prétérit, prétérit en be + ing et past perfect sont au programme de 3e (niveau B1).',
  ),
  fait(
    'programme-choix',
    PROG,
    '(B1) Opérer des choix entre les temps (présent simple et en be+ing, prétérit simple et en be+ing, present perfect, past perfect)',
    'Le choix entre les temps est au programme de 3e (niveau B1).',
  ),
  fait(
    'cycle4',
    CYCLE4,
    'Expression du présent, du passé, de l’avenir. Modaux. Passif. Construction des verbes.',
    'Le programme de cycle 4 de 2020 demande l’expression du présent et du passé.',
  ),
  fait(
    'pp-lien',
    PP,
    'We use the present perfect simple (have or has + past participle) to talk about past actions or states which are still connected to the present.',
    'Le present perfect relie le passé au présent.',
  ),
  fait(
    'pp-date',
    PP,
    'If we say when something happened, or we feel that that part of our life is finished, we use the past simple.',
    'Moment précisé ou période finie : prétérit simple.',
  ),
  fait(
    'pp-resultat',
    PP,
    'We can use the present perfect to talk about a past action that has a result in the present.',
    'Le present perfect peut dire un résultat présent.',
  ),
  fait(
    'moment-fini',
    PPREF,
    'We do not use the present perfect with adverbials which refer to a finished past time:',
    'Pas de present perfect avec un moment terminé.',
  ),
  fait(
    'moment-ouvert',
    PPREF,
    'but we can use the present perfect with adverbials which refer to a time which is not yet finished:',
    'Present perfect possible avec un moment non terminé.',
  ),
  fait(
    'since',
    PPREF,
    'After a clause with the present perfect we often use a clause with since to show when something started in the past:',
    'since introduit le point de départ après un present perfect.',
  ),
  fait(
    'plup-formation',
    REF,
    'The past perfect is made from the verb had and the past participle of a verb:',
    'Past perfect : had puis le participe passé.',
  ),
  fait(
    'plup-importance',
    REF,
    'for something that happened in the past and is important at a later time in the past:',
    'Past perfect : un fait passé qui compte à un moment passé plus tardif.',
  ),
  fait(
    'plup-ordre',
    PLUP,
    'We can use the past perfect to show the order of two past events. The past perfect shows the earlier action and the past simple shows the later action.',
    'Past perfect : action la plus ancienne ; prétérit simple : la suivante.',
  ),
  fait(
    'plup-place',
    PLUP,
    "It doesn't matter in which order we say the two events.",
    'L’ordre des propositions ne change pas le sens.',
  ),
  fait(
    'plup-seul',
    PLUP,
    "Note that if there's only a single event, we don't use the past perfect, even if it happened a long time ago.",
    'Un évènement isolé ne prend pas le past perfect.',
  ),
  fait(
    'plup-recul',
    TALK,
    'We use the past perfect when we are looking back from a point in the past to something earlier in the past:',
    'Le past perfect remonte depuis un moment passé.',
  ),
  fait(
    'ing-formation',
    ING,
    'The past continuous is made from the past tense of the verb be and the –ing form of a verb:',
    'Prétérit be + ing : was ou were puis le verbe en -ing.',
  ),
  fait(
    'ing-heure',
    ING,
    "It was eight o'clock. I was writing a letter. Compare: At eight o'clock I wrote (= started writing) some letters.",
    'À une heure donnée, be + ing dit l’action en cours, le prétérit simple son début.',
  ),
  fait(
    'ing-etat',
    ING,
    'We do not normally use the past continuous with stative verbs. We use the past simple instead:',
    'Un verbe d’état reste normalement au prétérit simple.',
  ),
  fait(
    'ing-duree',
    BOTH,
    'The past continuous can also show that an activity was in progress for some time, not just for a moment.',
    'Be + ing peut montrer une activité qui a duré.',
  ),
  fait(
    'ing-en-cours',
    BOTH,
    'The past continuous shows us that the action was already in progress at a certain time in the past.',
    'Be + ing : action déjà en cours à un moment du passé.',
  ),
  fait(
    'ing-negation',
    BOTH,
    "I tried to give him some advice, but he wasn't listening.",
    'Négation : wasn’t puis le verbe en -ing.',
  ),
  fait(
    'deux-actions',
    BOTH,
    'The past continuous and the past simple help us to show how two past actions or situations are connected.',
    'Les deux prétérits relient deux actions passées.',
  ),
  fait(
    'simple-habitude',
    PRES,
    'something that happens regularly in the present:',
    'Présent simple : ce qui arrive régulièrement.',
  ),
  fait(
    'simple-negation',
    PRES,
    'We use do and does to make negatives with the present simple.',
    'Négation au présent simple : do ou does.',
  ),
  fait('present-en-cours', NOW, 'activities at the moment of speaking:', 'Présent be + ing : au moment où l’on parle.'),
  fait(
    'present-negation',
    NOW,
    "We make negatives by putting not (or n't) after am, is or are:",
    'Négation : not après am, is ou are.',
  ),
  fait('liste', 'british-council-irregular-verbs', 'Irregular verbs', 'Tableau des verbes irréguliers (verbs.ts).'),
];
