/**
 * Anglais 4e, « Modaux et pronoms » (lot an-4e-04) : données citées. Chaque fait porte l’identifiant de sa source
 * (registre `sources.ts`) et une citation exacte du texte consulté le 28/11/2026 (copies d’archive web.archive.org des
 * pages du British Council ; programme d’anglais du collège). Les espaces et retours à la ligne sont réduits à une
 * espace. Les personnages, indices et messages des exercices sont inventés.
 */
import type { Fait } from './presentation-faits.ts';

const fait = (id: string, sourceId: string, quote: string, claim: string): Fait => ({ id, sourceId, quote, claim });
const PROG = 'anglais-college-2025';
const PROBA = 'bc-probability';
const DEDUCE = 'bc-modals-deduction';
const SELF = 'bc-reflexive-pronouns';
const EACH = 'bc-reciprocal-pronouns';
const MINE = 'bc-possessives-pronouns';

export const FAITS: readonly Fait[] = [
  fait(
    'programme-probabilite',
    PROG,
    '(A2+) Les auxiliaires de modalité, notamment pour exprimer la probabilité (can, may, must)',
    'can, may et must pour la probabilité sont au programme de 4e.',
  ),
  fait(
    'programme-reciproques',
    PROG,
    '(A2+) Les verbes réfléchis et réciproques : She introduced herself. They enjoyed seeing each other, etc.',
    'Les emplois réfléchis et réciproques sont au programme de 4e.',
  ),
  fait(
    'programme-reflechis',
    PROG,
    '(A2+) Les pronoms personnels réfléchis (myself, himself, ourselves, themselves, etc.)',
    'Les pronoms réfléchis sont au programme de 4e.',
  ),
  fait(
    'programme-ami',
    PROG,
    '(A2+) Les pronoms possessifs dans quelques emplois particuliers (a friend of mine, a book of hers, etc.)',
    'La tournure a friend of mine est au programme de 4e.',
  ),
  fait(
    'may-possible',
    PROBA,
    'We use may, might and could to say that something is possible, but not certain:',
    'may, might et could : possible, sans certitude.',
  ),
  fait(
    'can-general',
    PROBA,
    'We use can to make general statements about what is possible:',
    'can : ce qui est possible en général.',
  ),
  fait(
    'can-pas-un-fait',
    PROBA,
    'We do not use can to talk about specific events:',
    'can ne s’emploie pas pour un fait précis incertain.',
  ),
  fait(
    'cant-impossible',
    PROBA,
    "We use can't or cannot to say that something is impossible:",
    'can’t ou cannot : impossible.',
  ),
  fait(
    'must-sur',
    PROBA,
    'We use must to show we are sure something is true and we have reasons for our belief:',
    'must : on est sûr, avec des raisons.',
  ),
  fait(
    'deduction',
    DEDUCE,
    'We can use modal verbs for deduction – guessing if something is true using the available information.',
    'Les modaux servent à deviner à partir d’indices.',
  ),
  fait(
    'modal-base',
    DEDUCE,
    'Note that these verbs, like all modal verbs, are followed by an infinitive without to.',
    'Après un modal, base verbale sans to.',
  ),
  fait(
    'reflechi-objet',
    SELF,
    'We use a reflexive pronoun as a direct object when the object is the same as the subject of the verb:',
    'Le pronom réfléchi désigne la même personne que le sujet.',
  ),
  fait(
    'reflechi-preposition',
    SELF,
    'We use reflexive pronouns as the object of a preposition when the object is the same as the subject of the verb:',
    'Il s’emploie aussi après une préposition.',
  ),
  fait(
    'reflechi-seul',
    SELF,
    'to show that someone did something without any help:',
    'by + pronom réfléchi : sans aide.',
  ),
  fait(
    'reflechi-sens',
    SELF,
    'Some verbs change their meaning slightly when they have a reflexive pronoun as direct object:',
    'help yourself veut dire « sers-toi ».',
  ),
  fait(
    'reciproque',
    EACH,
    'We use the reciprocal pronouns each other and one another when two or more people do the same thing.',
    'each other et one another : plusieurs personnes font la même chose.',
  ),
  fait(
    'reciproque-different',
    EACH,
    'Reciprocal pronouns and plural reflexive pronouns (ourselves, yourselves, themselves) have different meanings:',
    'each other et themselves n’ont pas le même sens.',
  ),
  fait(
    'reciproque-sujet',
    EACH,
    'Note that we do not use reciprocal pronouns as the subject of a clause.',
    'each other n’est jamais sujet.',
  ),
  fait(
    'ami-pronom',
    MINE,
    'We can use possessive pronouns and nouns after of.',
    'Après of : un pronom possessif ou un nom au génitif.',
  ),
  fait('ami-exemple', MINE, 'Susan is one of my friends. > Susan is a friend of mine.', 'a friend of mine.'),
  fait('ami-genitif', MINE, "I am one of Susan's friends. > I am a friend of Susan's.", 'a friend of Susan’s.'),
];
