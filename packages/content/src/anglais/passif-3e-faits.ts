/**
 * Anglais 3e, « La voix passive » (lot an-3e-04) : données citées. Chaque fait porte l’identifiant de sa source
 * (registre `sources.ts`) et une citation exacte (programme d’anglais du collège ; copies d’archive web.archive.org
 * des pages du British Council, relevé du 29/11/2026). Les espaces et retours à la ligne sont réduits à une espace.
 * Les participes passés irréguliers viennent du tableau du British Council (verbs.ts). Les personnages, phrases et
 * documents des exercices sont inventés.
 *
 * Programme : la 3e (2025, B1) cite « La voix passive » ; les quatre notions du référentiel en relèvent.
 */
import type { Fait } from './presentation-faits.ts';

const fait = (id: string, sourceId: string, quote: string, claim: string): Fait => ({ id, sourceId, quote, claim });
const PROG = 'anglais-college-2025';
const PASSIVES = 'bc-passives';
const VOICE = 'bc-active-passive';
const PRONOUNS = 'bc-personal-pronouns';
const IRR = 'british-council-irregular-verbs';

export const FAITS: readonly Fait[] = [
  fait('programme-passif', PROG, '(B1) La voix passive', 'La voix passive est au programme de 3e.'),
  fait(
    'formation',
    PASSIVES,
    'We make the passive using the verb be + past participle. We start the sentence with the object.',
    'Passif : be + participe passé ; le complément d’objet devient le sujet.',
  ),
  fait(
    'temps',
    PASSIVES,
    'Only the form of be changes to make the tense. The past participle stays the same.',
    'Seul be porte le temps ; le participe passé ne change pas.',
  ),
  fait('present', PASSIVES, 'is/are + past participle', 'Au présent simple : is ou are + participe passé.'),
  fait('preterit', PASSIVES, 'was/were + past participle', 'Au prétérit simple : was ou were + participe passé.'),
  fait('exemple-present', PASSIVES, 'A lot of olive oil is produced in Italy.', 'Exemple de passif au présent.'),
  fait('exemple-preterit', PASSIVES, 'This book was written by Angela Davis.', 'Exemple de passif au prétérit.'),
  fait(
    'focus',
    PASSIVES,
    'We use the passive voice to change the focus of the sentence.',
    'Le passif change ce que la phrase met en avant.',
  ),
  fait(
    'agent-inutile',
    PASSIVES,
    'It is not always necessary to add who or what did the action.',
    'On n’est pas obligé de dire qui a fait l’action.',
  ),
  fait(
    'sans-agent',
    PASSIVES,
    "when we prefer not to mention who or what does the action (for example, it's not known, it's obvious or we don't want to say)",
    'Le passif sert quand l’auteur de l’action n’est pas nommé.',
  ),
  fait('ecrit-formel', PASSIVES, 'in more formal or scientific writing.', 'Le passif sert à l’écrit formel.'),
  fait(
    'passif-be',
    VOICE,
    'Passive forms are made up of the verb be with a past participle:',
    'Les formes passives réunissent be et un participe passé.',
  ),
  fait(
    'actif-passif',
    VOICE,
    'Transitive verbs have both active and passive forms:',
    'Un verbe avec complément d’objet a une forme active et une forme passive.',
  ),
  fait(
    'by',
    VOICE,
    'If we want to show the person or thing doing the action, we use by:',
    'by introduit la personne ou la chose qui fait l’action.',
  ),
  fait(
    'pronom-apres-preposition',
    PRONOUNS,
    'We use object pronouns as the object of a verb:',
    'Les pronoms compléments (me, him, her, us, them) suivent un verbe ou une préposition.',
  ),
  fait('pronom-preposition', PRONOUNS, 'and after prepositions:', 'Après une préposition : pronom complément.'),
  fait('participes', IRR, 'Irregular verbs', 'Tableau des participes passés irréguliers (verbs.ts).'),
];
