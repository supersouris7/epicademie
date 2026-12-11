/**
 * Anglais 3e, « Hypothèse et regret » (lot an-3e-02) : données citées. Chaque fait porte l’identifiant de sa source
 * (registre `sources.ts`) et une citation exacte (programme d’anglais du collège ; programme du cycle 4 de 2020 ;
 * copies d’archive web.archive.org des pages du British Council, relevé du 29/11/2026). Les espaces et retours à la
 * ligne sont réduits à une espace. Les personnages, messages et scènes des exercices sont inventés.
 *
 * Programme : la 3e (2025, B1) cite l’hypothèse (présent et futur, prétérit et would), le prétérit pour un souhait ou
 * un regret et le past perfect. Elle n’écrit pas « wish + past perfect » : la quatrième notion applique le past
 * perfect du programme au regret d’un fait passé. Le programme de 2020, encore celui du brevet, demande de formuler
 * des hypothèses.
 */
import type { Fait } from './presentation-faits.ts';

const fait = (id: string, sourceId: string, quote: string, claim: string): Fait => ({ id, sourceId, quote, claim });
const PROG = 'anglais-college-2025';
const COND = 'bc-conditionals-first-second';
const CLAUSES = 'bc-time-if-clauses';
const WISH = 'bc-wish-if-only';
const PERF = 'bc-past-perfect';

export const FAITS: readonly Fait[] = [
  fait(
    'programme-hypothese',
    PROG,
    '(B1) Le présent et le futur pour exprimer une hypothèse (If she goes to San Francisco, she will visit the Golden Gate Bridge. / If I went to London, I would visit the Victoria and Albert Museum.)',
    'if + présent avec will, et if + prétérit avec would, sont au programme de 3e.',
  ),
  fait(
    'programme-souhait-regret',
    PROG,
    '(B1) Le prétérit pour exprimer un souhait ou un regret (I wish I knew, he wishes he were, etc.)',
    'I wish + prétérit est au programme de 3e.',
  ),
  fait(
    'programme-past-perfect',
    PROG,
    '(B1) Maitriser les conjugaisons et l’usage des temps du passé : les verbes réguliers et irréguliers les plus courants au prétérit, le prétérit en be+ing ainsi que le past perfect',
    'Le past perfect est au programme de 3e.',
  ),
  fait(
    'programme-2020-hypotheses',
    'cycle4-2020',
    'Formuler des hypothèses sur un contenu, un événement ou une expérience future.',
    'Le programme de 2020 demande de formuler des hypothèses.',
  ),
  fait(
    'premier-usage',
    COND,
    'We use the first conditional when we talk about future situations we believe are real or possible.',
    'if + présent, will : une situation future réelle ou possible.',
  ),
  fait(
    'premier-forme',
    COND,
    'In first conditional sentences, the structure is usually: if/when + present simple >> will + infinitive.',
    'Présent simple après if, will + base verbale dans l’autre partie.',
  ),
  fait(
    'ordre-libre',
    COND,
    'The order of the clauses does not change the meaning.',
    'Les deux parties de la phrase peuvent échanger leur place.',
  ),
  fait(
    'second-usage',
    COND,
    'The second conditional is used to imagine present or future situations that are impossible or unlikely in reality.',
    'if + prétérit, would : une situation imaginée, impossible ou peu probable.',
  ),
  fait(
    'second-forme',
    COND,
    'The structure is usually: if + past simple >> + would + infinitive.',
    'Prétérit après if, would + base verbale dans l’autre partie.',
  ),
  fait(
    'second-were',
    COND,
    'When if is followed by the verb be, it is grammatically correct to say if I were, if he were, if she were and if it were. However, it is also common to hear these structures with was, especially in the he/she form.',
    'Après if, were est correct à toutes les personnes ; was s’entend aussi.',
  ),
  fait(
    'if-pas-will',
    CLAUSES,
    'We do not normally use will in time clauses and conditional clauses:',
    'En général, pas de will dans la partie qui suit if.',
  ),
  fait(
    'if-passe',
    CLAUSES,
    'Some conditional clauses are like hypotheses, so we use past tense forms.',
    'Une hypothèse imaginée se dit avec une forme du passé.',
  ),
  fait(
    'wish-usage',
    WISH,
    'We use wish and if only to talk about things that we would like to be different in either the present or the past.',
    'wish dit ce que l’on aimerait différent, au présent ou dans le passé.',
  ),
  fait(
    'wish-present',
    WISH,
    'We can use wish/if only + a past form to talk about a present situation we would like to be different.',
    'wish + prétérit : un souhait sur la situation présente.',
  ),
  fait('wish-exemple', WISH, 'He wishes he could afford a holiday.', 'could est le passé employé à la place de can.'),
  fait(
    'wish-passe',
    WISH,
    'We can use wish/if only + a past perfect form to talk about something we would like to change about the past.',
    'wish + past perfect : un souhait sur un fait passé.',
  ),
  fait(
    'wish-passe-exemple',
    WISH,
    "They wish they hadn't eaten so much chocolate.",
    'La négation du past perfect est hadn’t + participe passé.',
  ),
  fait(
    'participes-irreguliers',
    'british-council-irregular-verbs',
    'Irregular verbs',
    'Les participes passés irréguliers viennent du tableau du British Council (verbs.ts).',
  ),
  fait(
    'past-perfect-forme',
    PERF,
    'We use the past perfect simple (had + past participle) to talk about time up to a certain point in the past.',
    'Le past perfect se forme avec had et le participe passé.',
  ),
];
