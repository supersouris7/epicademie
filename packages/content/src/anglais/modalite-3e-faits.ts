/**
 * Anglais 3e, « Modalité » (lot an-3e-03) : données citées. Chaque fait porte l’identifiant de sa source (registre
 * `sources.ts`) et une citation exacte (programme d’anglais du collège ; copies d’archive web.archive.org des pages du
 * British Council, relevé du 29/11/2026). Les espaces et retours à la ligne sont réduits à une espace. Les personnages,
 * messages et scènes des exercices sont inventés.
 *
 * Programme : la 3e (2025, B1) cite « might/mightn’t, would/wouldn’t, ought/ought not to, be able to, be allowed to,
 * etc. » ; would est travaillé avec les hypothèses (lot an-3e-02). « must ou have to » relève des contraintes que le
 * programme de 3e demande d’exprimer avec « une gamme plus étendue de modaux » (exemple : had to).
 */
import type { Fait } from './presentation-faits.ts';

const fait = (id: string, sourceId: string, quote: string, claim: string): Fait => ({ id, sourceId, quote, claim });
const PROG = 'anglais-college-2025';
const MAY = 'bc-may-might';
const PROBA = 'bc-probability';
const MODAL = 'bc-modals-deduction';
const WILL = 'bc-conditionals-first-second';
const ADVICE = 'bc-suggestions-obligations';
const PAST = 'bc-past-ability';
const CAN = 'bc-can-could';
const VERBS = 'bc-verbs-infinitive';
const RULES = 'bc-modals-permission';
const SNACK = 'bc-teens-obligation-advice';

export const FAITS: readonly Fait[] = [
  fait(
    'programme-modalite',
    PROG,
    '(B1) Les auxiliaires de modalité et les formes lexicalisées : might/mightn’t, would/wouldn’t, ought/ought not to, be able to, be allowed to, etc.',
    'might, ought to, be able to et be allowed to sont au programme de 3e.',
  ),
  fait(
    'programme-contraintes',
    PROG,
    'Demander l’autorisation et exprimer simplement la permission, l’interdiction, ou des contraintes à l’aide d’une gamme plus étendue de modaux.',
    'La 3e exprime la permission, l’interdiction et les contraintes avec des modaux.',
  ),
  fait(
    'programme-exemple-ought',
    PROG,
    'ought to be on time on his first day at work.',
    'ought to est suivi de la base verbale.',
  ),
  fait(
    'programme-exemple-had-to',
    PROG,
    'migrants had to cross the Pacific Ocean.',
    'had to dit une obligation passée.',
  ),
  fait(
    'programme-exemple-allowed',
    PROG,
    'allowed to go to school.',
    'weren’t allowed to + base verbale : une permission refusée dans le passé.',
  ),
  fait(
    'might-usage',
    MAY,
    'We use might when we are not sure about something in the present or future:',
    'might : on n’est pas sûr, au présent ou pour l’avenir.',
  ),
  fait('might-negation', MAY, 'The negative forms are may not and might not.', 'La négation de might est might not.'),
  fait(
    'may-might-possible',
    PROBA,
    'We use may, might and could to say that something is possible, but not certain:',
    'may, might et could : possible, sans certitude.',
  ),
  fait(
    'modal-base',
    MODAL,
    'Note that these verbs, like all modal verbs, are followed by an infinitive without to.',
    'Après un modal, base verbale sans to.',
  ),
  fait(
    'will-base',
    WILL,
    'In first conditional sentences, the structure is usually: if/when + present simple >> will + infinitive.',
    'will est suivi de la base verbale.',
  ),
  fait(
    'conseil-should',
    ADVICE,
    'We use should and shouldn’t to make suggestions and give advice:',
    'should donne un conseil.',
  ),
  fait(
    'conseil-ought',
    ADVICE,
    'Generally, should and ought to express advice rather than obligation.',
    'should et ought to donnent un conseil plutôt qu’une obligation (réponse de l’équipe LearnEnglish).',
  ),
  fait(
    'capacite',
    CAN,
    'Here could describes ability. One way to test this is to see if you can replace it with be able to.',
    'be able to exprime la capacité (réponse de l’équipe LearnEnglish).',
  ),
  fait(
    'capacite-passe',
    PAST,
    'When we talk about achieving something on a specific occasion in the past, we use was/were able to (= had the ability to) and managed to (= succeeded in doing something difficult).',
    'was/were able to : une réussite à un moment précis du passé.',
  ),
  fait(
    'capacite-passe-negation',
    PAST,
    "When we talk about a specific occasion when someone didn't have the ability to do something, we can use wasn't/weren't able to, didn't manage to or couldn't.",
    'La négation au passé est wasn’t ou weren’t able to.',
  ),
  fait(
    'permission-allow',
    VERBS,
    'let has no passive form. We use allow instead:',
    'Au passif, on dit be allowed to pour « avoir la permission de ».',
  ),
  fait(
    'permission-exemple',
    VERBS,
    'We were allowed to go in free at the weekend.',
    'be allowed to est suivi de la base verbale.',
  ),
  fait(
    'interdit',
    RULES,
    "We use can't and mustn't to show that something is prohibited – it is not allowed.",
    'mustn’t interdit.',
  ),
  fait(
    'obligation',
    RULES,
    'We use have to and must to express obligation. There is a slight difference between the way we use them.',
    'have to et must disent une obligation.',
  ),
  fait(
    'obligation-externe',
    RULES,
    'Have to shows us that the obligation comes from outside the speaker.',
    'have to : l’obligation vient souvent de l’extérieur.',
  ),
  fait(
    'obligation-passee',
    RULES,
    "Note that we don't use must to express obligation in the past. We use have to instead.",
    'Au passé, on emploie had to.',
  ),
  fait('pas-oblige', RULES, 'We use don’t have to to show that there is no obligation.', 'don’t have to : pas obligé.'),
  fait(
    'have-accord',
    SNACK,
    'Have changes in the third person singular (he/she/it has); but must doesn’t change.',
    'has to avec he, she, it ; must ne change pas.',
  ),
  fait(
    'have-got-to',
    SNACK,
    'Yes, we use both have got to, for obligation, and had better, for advice, a lot in speaking.',
    'have got to dit aussi une obligation, surtout à l’oral.',
  ),
  fait(
    'ecrit',
    SNACK,
    'Have to is more frequent in conversation; must is used more in formal writing, for example in written notices.',
    'must est plus employé dans l’écrit soutenu.',
  ),
];
