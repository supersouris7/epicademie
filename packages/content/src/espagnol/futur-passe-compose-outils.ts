/** Générateurs communs aux chapitres « Le futur » et « Le passé composé » (lot es-3e-01). */
import type { QuestionDraft } from '../types.ts';
import type { Rng } from '../rng.ts';
import { SUBJECTS, capital, de, distractors } from './passe-simple.ts';
import { PERSONS, PRONOUN, type Person } from './present-reguliers-faits.ts';
import { dotted, noAccent, options } from './present-reguliers.ts';

export type Wrong = readonly [text: string, why: string];

export const PROGRAMME =
  'Programme du cycle 4 (2020), en vigueur en 3e ; programme d’espagnol du collège (arrêté du 5 mai 2025, annexe 9), classe de 3e';

export const otherPersons = (rng: Rng, form: (p: Person) => string, p: Person): Wrong[] =>
  rng
    .shuffle(PERSONS.filter((q) => q !== p))
    .map((q) => [form(q), `« ${form(q)} » va avec « ${PRONOUN[q]} », pas avec « ${PRONOUN[p]} ».`] as const);

export const unaccented = (right: string): readonly Wrong[] =>
  noAccent(right) === right ? [] : [[noAccent(right), `Il manque l’accent écrit : on écrit « ${right} ».`]];

/** Complément dans le message (`rest`), puis quand on parle de la personne (`el`) ou qu'on lui parle (`tu`). */
export interface Message<V extends string> {
  readonly who: string;
  readonly intro: string;
  readonly items: readonly (readonly [verb: V, rest: string])[];
}

export interface Conjugation<V extends string> {
  readonly tense: string;
  readonly verbs: readonly V[];
  readonly fr: (v: V) => string;
  readonly rests: (v: V) => readonly string[];
  readonly markers: readonly string[];
  readonly form: (v: V, p: Person) => string;
  /** Erreurs typiques, de la plus éloignée à la plus proche. */
  readonly far: (v: V, p: Person) => readonly Wrong[];
  readonly near: (v: V, p: Person) => readonly Wrong[];
  /** Première des deux bulles gardées quand il faut d'abord remplacer le sujet (niveau 4). */
  readonly core: 0 | 1;
  /** Trois bulles avant la réponse. */
  readonly steps: (v: V, p: Person) => readonly [string, string, string];
  readonly hint: string;
  readonly messages: readonly Message<V>[];
}

export const bubbles = <V extends string>(c: Conjugation<V>, v: V, p: Person): string[] => [
  ...c.steps(v, p),
  `Écris : **${c.form(v, p)}**`,
];

/** Niveaux 1 (3 propositions éloignées) et 2 (4 propositions proches). */
export function qcm<V extends string>(c: Conjugation<V>, rng: Rng, level: 1 | 2): QuestionDraft {
  const v = rng.pick(c.verbs);
  const p = rng.pick(level === 1 ? (['yo', 'tu', 'el'] as const) : PERSONS);
  const right = c.form(v, p);
  const marker = rng.pick(c.markers);
  const rest = rng.pick(c.rests(v));
  const pool =
    level === 1 ? c.far(v, p) : [...c.near(v, p), ...otherPersons(rng, (q) => c.form(v, q), p), ...c.far(v, p)];
  const { answer, traps } = options(rng, right, distractors(right, pool, level === 1 ? 2 : 3));
  return {
    prompt: `Choisis la forme de « ${v} » (${c.fr(v)}) ${c.tense} : « ${marker}, ${PRONOUN[p]} … ${rest}. »`,
    answer,
    traps,
    hint: c.hint,
    steps: bubbles(c, v, p),
  };
}

/** Niveau 4 : sujet à remplacer par un pronom, saisie sans aide. */
export function nominal<V extends string>(c: Conjugation<V>, rng: Rng): QuestionDraft {
  const v = rng.pick(c.verbs);
  const s = rng.pick(SUBJECTS);
  const p = s.person;
  const right = c.form(v, p);
  const marker = rng.pick(c.markers);
  const rest = rng.pick(c.rests(v));
  const wrong = distractors(
    right,
    [
      ...unaccented(right),
      ...c.near(v, p),
      ...c.far(v, p),
      ...PERSONS.map((q) => [c.form(v, q), `${s.why} « ${c.form(v, q)} » va avec « ${PRONOUN[q]} ».`] as const),
    ],
    99,
  );
  return {
    prompt: `Écris le verbe ${c.tense}, accents compris : « ${marker}, ${s.text} … (${v}) ${rest}. »`,
    answer: { kind: 'text', accepted: dotted(right) },
    traps: wrong.map(([text, why]) => ({ text, why })),
    hint: 'Remplace d’abord le sujet par un pronom, puis cherche la forme de ce pronom.',
    steps: [
      `Remplace le sujet par un pronom : ${s.why}`,
      ...c.steps(v, p).slice(c.core, c.core + 2),
      `Écris : **${right}**`,
    ],
  };
}

/** Niveau 5 : un message à « yo » à rapporter (« él / ella ») ou à transformer en questions (« tú »). */
export function message<V extends string>(c: Conjugation<V>, rng: Rng): QuestionDraft {
  const m = rng.pick(c.messages);
  const p = rng.pick(['el', 'tu'] as const);
  const forms = m.items.map(([v]) => c.form(v, p));
  const parts = m.items.map(([v, rest], i) => {
    const start = i === 0 ? '' : p === 'el' ? ' También ' : ' ¿Y ';
    return { start, end: ` (${v}) ${rest}${p === 'el' ? '.' : '?'}` };
  });
  const lead = p === 'el' ? `${m.who} ` : `${m.who}, ¿`;
  const task = p === 'el' ? `rapporte ce que dit ${m.who}` : `pose des questions à ${m.who} en disant « tú »`;
  return {
    prompt: `Lis le message ${de(m.who)}, puis ${task}. Complète ${c.tense}, accents compris.`,
    figure: {
      kind: 'document',
      title: `Le message ${de(m.who)}`,
      lines: [m.intro, ...m.items.map(([v, rest]) => `${capital(c.form(v, 'yo'))} ${rest}.`)],
      credit: 'Texte écrit pour l’exercice.',
    },
    answer: {
      kind: 'cloze',
      parts: parts.reduce<string[]>(
        (out, part) => [...out.slice(0, -1), `${out.at(-1) ?? ''}${part.start}`, part.end],
        [lead],
      ),
      blanks: forms.map((f) => ({ mode: 'text' as const, accepted: [f] })),
    },
    hint: 'Dans le message, la personne dit « yo ». Parles-tu d’elle, ou lui parles-tu ?',
    steps: [
      'Repère dans le message les trois actions : elles sont écrites avec « yo ».',
      p === 'el'
        ? 'Remplace « yo » par « él / ella », car tu parles de cette personne.'
        : 'Remplace « yo » par « tú », car tu lui parles.',
      `Mets chaque verbe ${c.tense} à cette personne.`,
      `Écris : **${forms.join(' ; ')}**`,
    ],
  };
}

// ——— Choisir le temps d'après les mots de temps ———

export interface Task {
  readonly subject: string;
  readonly verb: string;
  readonly person: Person;
  readonly after: string;
}

export const TASKS: readonly Task[] = [
  { subject: 'yo', verb: 'cantar', person: 'yo', after: 'en el coro' },
  { subject: 'tú', verb: 'escuchar', person: 'tu', after: 'un concierto' },
  { subject: 'mi hermano', verb: 'comer', person: 'el', after: 'en el comedor' },
  { subject: 'mi abuela', verb: 'bailar', person: 'el', after: 'en la plaza' },
  { subject: 'mis padres', verb: 'trabajar', person: 'ellos', after: 'en el jardín' },
  { subject: 'yo', verb: 'estudiar', person: 'yo', after: 'en la biblioteca' },
  { subject: 'tú', verb: 'beber', person: 'tu', after: 'un zumo' },
  { subject: 'mis amigos', verb: 'abrir', person: 'ellos', after: 'la tienda' },
];
