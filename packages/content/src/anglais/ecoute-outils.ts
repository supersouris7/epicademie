/**
 * Outils communs aux chapitres « Écouter et comprendre » de 4e et de 3e : document entendu ou affiché, réponses
 * courtes en français et notion « repères culturels » à cinq niveaux.
 */
import type { Level, QuestionDraft } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice } from '../build.ts';
import { typedTraps } from './outils-4e.ts';
import { dotted } from './outils-5e.ts';
import { pairs } from './pronoms.ts';
import { de, shuffledOther, some } from './temps.ts';

const EN = 'en-GB';
const ABOUT = 'Écrit pour l’exercice.';

export interface Landmark {
  readonly id: string;
  /** Faits cités (fichier `…-faits.ts` du lot) qui appuient le repère. */
  readonly facts: readonly string[];
  readonly listener: string;
  /** Nom court, pour l'association. */
  readonly name: string;
  /** Nom dit dans un programme de cours (niveau 5) ; absent : jamais dans un programme. */
  readonly say?: string;
  readonly topic: string;
  /** Repères proches : jamais proposés ensemble. */
  readonly group: string;
  readonly lines: readonly string[];
  /** Phrase en irlandais : lue à l'écran, jamais par la voix anglaise. */
  readonly readOnly?: boolean;
  readonly question: string;
  readonly good: string;
  readonly wrong: readonly (readonly [string, string])[];
  readonly typed: {
    readonly ask: string;
    readonly accepted: readonly [string, ...string[]];
    readonly trap: readonly [string, string];
  };
  /** Ligne qui contient la réponse. */
  readonly key: string;
  /** Mots traduits pour l'explication. */
  readonly help: string;
  /** Description unique pour l'association, sans le nom. */
  readonly clue: string;
}

/** Programme de cours (niveau 5) : quatre repères, dits dans cet ordre de passage. */
export interface Plan {
  readonly pupil: string;
  readonly stops: readonly [string, string, string, string];
}

export const document = (title: string, lines: readonly string[]) => ({
  kind: 'document' as const,
  title,
  lines: [...lines],
  credit: ABOUT,
});

/** Document entendu, ou affiché (une question sur trois) quand la voix anglaise manque. */
export function heard(
  rng: Rng,
  lines: readonly string[],
  context: string,
  task: string,
  readOnly = false,
): Pick<QuestionDraft, 'prompt' | 'audio' | 'figure'> {
  if (readOnly || rng.int(0, 2) === 0)
    return { prompt: `${context} Lis le texte. ${task}`, figure: document('Texte', lines) };
  return { prompt: `${context} Écoute. ${task}`, audio: { text: lines.join(' '), lang: EN } };
}

/** Phrase citée sans ponctuation finale : une bulle reste courte. */
export const cited = (line: string) => `« ${line.replace(/[.!?]+$/, '')} »`;
const noAccent = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '');
/** Réponse en français : avec ou sans point, avec ou sans accents (la notion porte sur l'anglais). */
export const french = (forms: readonly string[]) => dotted([...new Set(forms.flatMap((f) => [f, noAccent(f)]))]);
export const cloze = (
  parts: readonly string[],
  blanks: Extract<QuestionDraft['answer'], { kind: 'cloze' }>['blanks'],
) => ({
  kind: 'cloze' as const,
  parts: [...parts],
  blanks,
});

const NAME = 'Repère un nom propre ou un mot clé.';
const about = (l: Landmark) => `${l.listener} suit une présentation culturelle.`;
const heardMark = (rng: Rng, l: Landmark, task: string) => heard(rng, l.lines, about(l), task, l.readOnly);

/** Les deux phrases : chaque mot traduit ensuite y figure. */
const retrieve = (l: Landmark) => `Retrouve les phrases : ${l.lines.map(cited).join(' puis ')}`;

function aboutWhat(rng: Rng, landmarks: readonly Landmark[]): QuestionDraft {
  const l = rng.pick(landmarks);
  const wrong: Landmark[] = [];
  for (const o of rng.shuffle(landmarks))
    if (wrong.length < 2 && o.group !== l.group && wrong.every((w) => w.group !== o.group)) wrong.push(o);
  const { answer, traps } = choice(
    rng,
    l.topic,
    wrong.map((o) => ({
      label: o.topic,
      why: `Rien dans le document ne parle de « ${o.topic} ». Cherche le nom propre.`,
    })),
  );
  return {
    ...heardMark(rng, l, 'Trouve de quoi parle le document.'),
    answer,
    traps,
    hint: 'Repère les noms propres et les mots proches du français.',
    steps: [NAME, retrieve(l), l.help, `Retiens la réponse : **${l.topic}**`],
  };
}

function culturalDetail(rng: Rng, landmarks: readonly Landmark[]): QuestionDraft {
  const l = rng.pick(landmarks);
  const { answer, traps } = choice(
    rng,
    l.good,
    l.wrong.map(([label, why]) => ({ label, why })),
  );
  return {
    ...heardMark(rng, l, l.question),
    answer,
    traps,
    hint: 'La réponse est dans une phrase : cherche les mots qui ressemblent au français.',
    steps: [NAME, retrieve(l), l.help, `Retiens la réponse : **${l.good}**`],
  };
}

function culturalWrite(rng: Rng, landmarks: readonly Landmark[]): QuestionDraft {
  const l = rng.pick(landmarks);
  const [good] = l.typed.accepted;
  const accepted = dotted(l.typed.accepted);
  const [text, why] = l.typed.trap;
  return {
    ...heardMark(rng, l, l.typed.ask),
    answer: { kind: 'text', accepted },
    traps: typedTraps(accepted, [{ text, why }]),
    hint: 'Vise un seul mot ou nombre précis, puis écris-le avec soin.',
    steps: [
      'Cherche une seule information dans le document.',
      `Cherche dans cette phrase : ${cited(l.key)}`,
      `Écris la réponse : **${good}**`,
    ],
  };
}

function culturalPairs(rng: Rng, landmarks: readonly Landmark[]): QuestionDraft {
  const picked = some(rng, landmarks, 5);
  const rows = picked.map((l) => [l.name, l.clue] as const);
  const half = (list: typeof rows) => `**${list.map(([a, b]) => `${a} = ${b}`).join(' ; ')}**`;
  return {
    prompt: `Associe chaque repère à ce qui lui correspond : ${rows.map((r) => r[0]).join(', ')}.`,
    answer: pairs(rng, rows),
    hint: 'Commence par le repère que tu connais le mieux : il en restera moins à placer.',
    steps: [
      'Relie d’abord les repères que tu connais déjà.',
      `Vérifie deux paires : ${half(rows.slice(0, 2))}`,
      `Vérifie deux autres paires : ${half(rows.slice(2, 4))}`,
      `Termine avec la dernière : ${half(rows.slice(4))}`,
    ],
  };
}

/** Programme de cours : quatre repères, la deuxième annoncée après la troisième. */
function lessonPlan(rng: Rng, landmarks: readonly Landmark[], plans: readonly Plan[]): QuestionDraft {
  const plan = rng.pick(plans);
  const [a, b, c, d] = plan.stops.map((id) => landmarkOf(landmarks, id)) as [Landmark, Landmark, Landmark, Landmark];
  const lines = [
    'Here is the plan for our culture lessons.',
    `First, we will talk about ${a.say ?? ''}.`,
    `Then we will talk about ${c.say ?? ''}, but before that, about ${b.say ?? ''}.`,
    `Finally, we will talk about ${d.say ?? ''}.`,
  ];
  const right = [a, b, c, d].map((l) => l.clue);
  const items = shuffledOther(rng, right);
  return {
    ...heard(rng, lines, `Le professeur ${de(plan.pupil)} annonce ses cours.`, 'Range les sujets dans l’ordre prévu.'),
    answer: { kind: 'order', items, correct: right.map((r) => items.indexOf(r)) },
    hint: 'Relie chaque nom entendu à sa description, puis surveille « before that ».',
    steps: [
      'Associe d’abord chaque nom à sa description.',
      'Repère « but before that » : ce sujet passe avant le précédent.',
      `Suis cet ordre : ${[a, b, c, d].map((l) => l.say ?? '').join(' → ')}.`,
      `Vérifie la réponse : **${right.join(' → ')}**`,
    ],
  };
}

const landmarkOf = (landmarks: readonly Landmark[], id: string): Landmark => {
  const found = landmarks.find((l) => l.id === id);
  if (!found) throw new Error(`repère inconnu : ${id}`);
  return found;
};

/** Question de la notion « repères culturels » au niveau demandé. */
export function landmarkQuestion(
  rng: Rng,
  level: Level,
  landmarks: readonly Landmark[],
  plans: readonly Plan[],
): QuestionDraft {
  if (level === 1) return aboutWhat(rng, landmarks);
  if (level === 2) return culturalDetail(rng, landmarks);
  if (level === 3) return culturalWrite(rng, landmarks);
  if (level === 4) return culturalPairs(rng, landmarks);
  return lessonPlan(rng, landmarks, plans);
}
