/**
 * Anglais 3e, « Questions et connecteurs » (lot an-3e-06) : données citées. Chaque fait porte l’identifiant de sa source
 * (registre `sources.ts`) et une citation exacte (programme d’anglais du collège ; copies d’archive web.archive.org
 * des pages du British Council, relevé du 29/11/2026). Les espaces et retours à la ligne sont réduits à une espace.
 * Les personnages, phrases et documents des exercices sont inventés.
 *
 * Programme : la 3e (2025) cite les interrogatifs de fréquence, de degré et de mesure, les marqueurs « when, while,
 * as soon as, in the meantime », les connecteurs « yet, on the contrary, on the one hand/on the other hand » et les
 * différences entre anglais britannique et anglais américain.
 */
import type { Fait } from './presentation-faits.ts';

const fait = (id: string, sourceId: string, quote: string, claim: string): Fait => ({ id, sourceId, quote, claim });
const PROG = 'anglais-college-2025';
const OFTEN = 'bc-how-often';
const LONG = 'bc-how-long';
const FORMS = 'bc-question-forms';
const ESSAY = 'bct-for-against-essay';
const BOTH = 'bc-past-continuous-simple';
const COND = 'bc-conditionals-first-second';
const CLAUSES = 'bc-time-if-clauses';
const BRAM = 'bc-british-american';

export const FAITS: readonly Fait[] = [
  // Interrogatifs.
  fait(
    'programme-interrogatifs',
    PROG,
    '(B1) Les éléments interrogatifs portant sur la fréquence (How often? / How many times?), le degré (How much? / How well?) et les mesures (How tall? / How long? / How wide?)',
    'Fréquence, degré et mesures sont au programme de 3e.',
  ),
  fait(
    'programme-exemples',
    PROG,
    'How much does the ticket cost? How long does it take to fly to Miami? How wide is the Grand Canyon? How many hours does the film last?',
    'Exemples officiels : prix, durée, largeur, nombre d’heures.',
  ),
  fait(
    'how-often',
    OFTEN,
    'We use how often and ever to ask questions about frequency. how often comes at the beginning of the clause:',
    'how often interroge sur la fréquence, en début de question.',
  ),
  fait('frequence-fois', OFTEN, 'I go swimming twice a week.', 'Réponse de fréquence : un nombre de fois par période.'),
  fait('how-long-for', LONG, 'We use for to say how long:', 'for répond à how long.'),
  fait(
    'mot-avant-verbe',
    FORMS,
    'If there is a question word (why, what, where, how, etc.), it goes before the verb.',
    'Le mot interrogatif vient avant le verbe.',
  ),
  fait(
    'do-does',
    FORMS,
    'For other verbs in the present simple, we use the auxiliary verb do / does in the question.',
    'Présent simple : do ou does.',
  ),
  fait('did', FORMS, 'We use the auxiliary verb did in the past simple.', 'Prétérit : did.'),

  // Opposition et contraste.
  fait(
    'programme-opposition',
    PROG,
    '(B1) Exprimer une opposition, une concession ou un contraste (yet, on the contrary, on the one hand/on the other hand, etc.).',
    'yet, on the contrary et on the one hand / on the other hand sont au programme de 3e.',
  ),
  fait(
    'exemple-one-hand',
    PROG,
    'On the one hand, I agree it’s great to earn money.',
    'on the one hand présente un premier côté.',
  ),
  fait(
    'exemple-other-hand',
    PROG,
    'But, on the other hand, you must admit it’s very time-consuming.',
    'on the other hand présente l’autre côté.',
  ),
  fait(
    'exemple-contrary',
    PROG,
    'On the contrary, the actress who played Juliet was as pretty as Claire Danes.',
    'Exemple officiel de on the contrary.',
  ),
  fait(
    'argument-oppose',
    ESSAY,
    'On the other hand, reality TV might set a bad example for young children.',
    'on the other hand introduit l’argument opposé.',
  ),

  // Temps.
  fait(
    'programme-marqueurs',
    PROG,
    '(B1) Utiliser des marqueurs temporels plus étendus (in a couple of days, over the past years, when, while, as soon as, in the meantime, etc.)',
    'Ces marqueurs de temps sont au programme de 3e.',
  ),
  fait(
    'programme-subordonnees',
    PROG,
    '(B1) Les propositions relatives (who, that, etc.) Et les subordonnées (when, while, as, etc.)',
    'when, while et as ouvrent des subordonnées.',
  ),
  fait(
    'exemple-couple',
    PROG,
    'in a couple of days, it will be my birthday',
    'in a couple of days annonce un futur proche.',
  ),
  fait(
    'as-soon-as',
    COND,
    'It is also common to use this structure with unless, as long as, as soon as or in case instead of if.',
    'as soon as suit la même construction que if.',
  ),
  fait(
    'futur-present',
    CLAUSES,
    'In time clauses with words like when, after and until, we often use present tense forms to talk about the future:',
    'Après un mot de temps, le présent peut parler du futur.',
  ),
  fait(
    'pas-will',
    CLAUSES,
    'We do not normally use will in time clauses and conditional clauses:',
    'Pas de will après le mot de temps.',
  ),
  fait('while-en-cours', BOTH, 'While I was studying, I suddenly felt sleepy.', 'while introduit une action en cours.'),

  // Anglais britannique et américain.
  fait(
    'programme-varietes',
    PROG,
    'Repérer des différences lexicales entre l’anglais britannique et l’anglais américain (pavement/sidewalk, lift/elevator)',
    'Les différences de vocabulaire sont au programme de 3e.',
  ),
  fait(
    'comprendre',
    BRAM,
    'British people and American people can always understand each other – but there are a few notable differences between British English and American English',
    'Les deux variétés se comprennent mais diffèrent.',
  ),
  fait('autumn', BRAM, 'autumn = fall', 'autumn (britannique), fall (américain).'),
  fait('boot', BRAM, 'boot (of a car) = trunk', 'boot, trunk : le coffre.'),
  fait('chemist', BRAM, 'chemist’s = drug store', 'chemist’s, drug store : la pharmacie.'),
  fait('cupboard', BRAM, 'cupboard = closet', 'cupboard, closet : le placard.'),
  fait('flat', BRAM, 'flat = apartment', 'flat, apartment : l’appartement.'),
  fait('lift', BRAM, 'lift = elevator', 'lift, elevator : l’ascenseur.'),
  fait('nappy', BRAM, 'nappy = diaper', 'nappy, diaper : la couche.'),
  fait('pavement', BRAM, 'pavement = sidewalk', 'pavement, sidewalk : le trottoir.'),
  fait('petrol', BRAM, 'petrol = gas/gasoline', 'petrol, gas : l’essence.'),
  fait('rubbish', BRAM, 'rubbish = trash', 'rubbish, trash : les déchets.'),
  fait('tap', BRAM, 'tap = faucet', 'tap, faucet : le robinet.'),
  fait('trousers', BRAM, 'trousers = pants', 'trousers, pants : le pantalon.'),
  fait('tre', BRAM, 'US theater, center Brit. theatre, centre', 'Britannique -tre, américain -ter.'),
  fait('our', BRAM, 'Brit. colour, labour', 'Britannique -our.'),
  fait(
    'our-or',
    BRAM,
    'Some words that end in ‘-our’ in British English end in ‘-or’ in American English.',
    'Britannique -our, américain -or.',
  ),
  fait('courts', BRAM, 'Brit. catalogue, programme', 'Formes britanniques longues.'),
  fait(
    'courts-us',
    BRAM,
    'Some words are shorter in American English than in British English. US catalog, program',
    'Formes américaines courtes.',
  ),
];
