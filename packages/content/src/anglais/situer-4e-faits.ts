/**
 * Anglais 4e, « Situer dans le temps » (lot an-4e-06) : données citées. Chaque fait porte l’identifiant de sa source
 * (registre `sources.ts`) et une citation exacte du texte consulté le 29/11/2026 (copies d’archive web.archive.org des
 * pages du British Council ; programme d’anglais du collège ; programme de langues du cycle 2). Les espaces et retours
 * à la ligne sont réduits à une espace. Les personnages, fiches et frises des exercices sont inventés.
 */
import type { Fait } from './presentation-faits.ts';

const fait = (id: string, sourceId: string, quote: string, claim: string): Fait => ({ id, sourceId, quote, claim });
const PROG = 'anglais-college-2025';
const LONG = 'bc-how-long';
const WHEN = 'bc-when-time-dates';
const PAST = 'bc-past-simple';
const REPORT = 'bc-reported-speech-statements';

export const FAITS: readonly Fait[] = [
  fait(
    'programme-situer',
    PROG,
    '(A2+) Situer avec précision dans le temps, en mobilisant une gamme variée de marqueurs temporels (two days ago, for three years, since 2018, when I was ten, in the coming month, the following year, over the next few hours, etc.)',
    'for, since, ago, when I was ten et the following year sont au programme de 4e (niveau A2+).',
  ),
  fait(
    'programme-dates',
    PROG,
    'Exprimer les dates à l’aide de marqueurs temporels simples : today, this morning, tomorrow, yesterday, during the 21st century, etc.',
    'Dates et périodes ; during devant un siècle.',
  ),
  fait(
    'programme-connecteurs',
    PROG,
    '(A2+) Les connecteurs chronologiques (before, afterwards, etc.)',
    'before et afterwards ordonnent des faits.',
  ),
  fait('for', LONG, 'We use for to say how long:', 'for dit combien de temps.'),
  fait('for-fini', PAST, 'I lived abroad for ten years.', 'for avec une durée terminée, au prétérit simple.'),
  fait(
    'since',
    LONG,
    'We use since with the present perfect or the past perfect to say when something started:',
    'since dit quand cela a commencé.',
  ),
  fait(
    'from-to',
    LONG,
    'We use from … to/until to say when something starts and finishes:',
    'from … to ou until : le début et la fin.',
  ),
  fait('sans-for', LONG, 'We can also use a noun phrase without for:', 'Une durée peut s’employer sans for.'),
  fait(
    'ago',
    WHEN,
    'We use ago with the past simple to say how long before the time of speaking something happened:',
    'ago : il y a, avec le prétérit simple.',
  ),
  fait('at-heures', WHEN, 'We use at with:', 'at : heures, repas, at night.'),
  fait('in-periodes', WHEN, 'years, centuries, decades:', 'in : années, siècles, décennies.'),
  fait('in-decennie', WHEN, 'in the 1980s', 'Les années 1980 : in the 1980s.'),
  fait('in-siecle', WHEN, 'in the 20th century', 'Au 20e siècle : in the 20th century.'),
  fait('on-jours', WHEN, 'We use on with:', 'on : jours et dates.'),
  fait('on-date', WHEN, 'on June the fifteenth', 'Une date avec on et un nombre ordinal.'),
  fait('last-next', WHEN, 'next week/month/year', 'next year : l’année prochaine, vue d’aujourd’hui.'),
  fait('when-be', PAST, 'When I was a boy, I walked a mile to school every day.', 'when + was pour un temps passé.'),
  fait(
    'passe-duree',
    PAST,
    'something that was true for some time in the past:',
    'Le prétérit simple dit ce qui était vrai un certain temps.',
  ),
  fait('age', 'lve-c2-2026', 'I’m 6 years old.', 'L’âge se dit avec be, et peut prendre years old.'),
  fait(
    'veille-lendemain',
    REPORT,
    'yesterday changes to the day before, tomorrow changes to the next/following day and ago changes to before.',
    'the day before : la veille ; the next ou following day : le lendemain ; before remplace ago.',
  ),
];
