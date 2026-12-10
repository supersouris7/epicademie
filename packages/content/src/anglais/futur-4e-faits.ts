/**
 * Anglais 4e, « Futur et conditionnel » (lot an-4e-03) : données citées. Chaque fait porte l’identifiant de sa source
 * (registre `sources.ts`) et une citation exacte (copies d’archive web.archive.org des pages du British Council ;
 * programme d’anglais du collège). Pages du futur : relevé du 26/11/2026 ; autres : 28/11/2026. Les espaces et retours
 * à la ligne sont réduits à une espace. Les personnages, notes et scènes des exercices sont inventés.
 */
import type { Fait } from './presentation-faits.ts';

const fait = (id: string, sourceId: string, quote: string, claim: string): Fait => ({ id, sourceId, quote, claim });
const PROG = 'anglais-college-2025';
const FORMS = 'bc-future-forms';
const TALK = 'bc-talking-future';
const WOULD = 'bc-will-would';
const ASK = 'bc-requests-offers';
const CAN = 'bc-can-could';

export const FAITS: readonly Fait[] = [
  fait(
    'programme-futur-4e',
    PROG,
    '(A2+) L’expression du futur avec le présent be+V-ing, will et be going to + BV',
    'Les trois formes du futur sont au programme de 4e (niveau A2+).',
  ),
  fait(
    'programme-would',
    PROG,
    '(A2+) L’expression du conditionnel avec would + BV',
    'would suivi de la base verbale est au programme de 4e.',
  ),
  fait(
    'programme-politesse',
    PROG,
    'Utiliser les principales formules de politesse et d’adresse pour interpeler, saluer, remercier, prendre congé, ouvrir ou clore un échange, y compris à l’écrit.',
    'Les formules de politesse sont au programme de 4e.',
  ),
  fait(
    'choix-will',
    FORMS,
    'We use will to talk about spontaneous plans decided at the moment of speaking.',
    'will : décision prise au moment où l’on parle.',
  ),
  fait(
    'choix-going',
    FORMS,
    'We use going to to talk about plans decided before the moment of speaking.',
    'be going to : projet décidé avant de parler.',
  ),
  fait(
    'choix-be-ing',
    FORMS,
    'We usually use the present continuous when the plan is an arrangement – already confirmed with at least one other person and we know the time and place.',
    'be + ing : rendez-vous confirmé avec une autre personne, heure et lieu connus.',
  ),
  fait(
    'choix-indice',
    TALK,
    'to make predictions based on evidence we can see: Be careful! You are going to fall.',
    'be going to : prévision fondée sur ce que l’on voit.',
  ),
  fait(
    'would-hypothese',
    WOULD,
    'We use would to make hypotheses: when we imagine a situation:',
    'would sert à parler d’une situation imaginée.',
  ),
  fait(
    'would-exemple',
    WOULD,
    'I would give her a call if I could find her number.',
    'Après would, le verbe est à la base verbale.',
  ),
  fait(
    'would-demande',
    WOULD,
    'We use Will you … ? or Would you … ? to make requests:',
    'Would you… ? sert à demander quelque chose.',
  ),
  fait(
    'would-offre',
    WOULD,
    'would you like ..., would you like to ... for offers and invitations:',
    'Would you like… ? propose ou invite.',
  ),
  fait(
    'would-souhait',
    WOULD,
    "I would like …, I'd like … (you)(to) ... to say what we want or what we want to do:",
    'I’d like dit poliment ce que l’on veut.',
  ),
  fait(
    'demande-polie',
    ASK,
    'We use could you … and would you … as polite ways of telling or asking someone to do something:',
    'Could you… ? et Would you… ? sont des demandes polies.',
  ),
  fait('demande-moins-polie', ASK, 'can and will are less polite:', 'Can you… ? et Will you… ? sont moins polis.'),
  fait('offre-can', ASK, 'We use can I … to make offers:', 'Can I… ? propose de faire quelque chose.'),
  fait('offre-will', ASK, "I'll do that for you if you like.", 'I’ll… propose de faire quelque chose.'),
  fait(
    'invitation',
    ASK,
    'We use would you like (to) ... for invitations:',
    'Would you like (to)… ? invite quelqu’un.',
  ),
  fait(
    'could-demande',
    CAN,
    'We use could you … as a polite way of telling or asking someone to do something',
    'Could you… ? demande poliment à quelqu’un de faire quelque chose.',
  ),
];
