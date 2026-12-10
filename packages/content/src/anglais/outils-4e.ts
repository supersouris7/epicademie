/** Outils communs aux notions d’anglais de 4e (lot an-4e-01) : personnes, verbes, saisies acceptées. */
import type { QuestionDraft, Sens } from '../types.ts';
import type { Rng } from '../rng.ts';
import { choice, type Option } from '../build.ts';
import { dotted, type TextTrap } from './outils-5e.ts';
import { IRREGULAR_VERBS, regularised } from './verbs.ts';

export interface Subject {
  /** En début de phrase. */
  readonly name: string;
  readonly pronoun: 'he' | 'she' | 'they';
  readonly plural: boolean;
}
const one = (name: string, pronoun: 'he' | 'she'): Subject => ({ name, pronoun, plural: false });
const two = (name: string): Subject => ({ name, pronoun: 'they', plural: true });

/** Prénoms inventés. */
export const SINGLES: readonly Subject[] = [
  one('Tom', 'he'),
  one('Lisa', 'she'),
  one('Emir', 'he'),
  one('Maya', 'she'),
];
export const SUBJECTS: readonly Subject[] = [...SINGLES, two('Tom and Lisa'), two('Emir and Maya')];

export const was = (s: Subject) => (s.plural ? 'were' : 'was');
export const has = (s: Subject) => (s.plural ? 'have' : 'has');

export interface Verb {
  readonly base: string;
  readonly past: string;
  readonly participle: string;
  readonly ing: string;
  /** 3e personne du singulier, au présent. */
  readonly s: string;
  /** Complément qui suit le verbe. */
  readonly obj: string;
  /** Sens en français, à l’infinitif. */
  readonly fr: string;
  readonly irregular: boolean;
}

/** Les formes irrégulières viennent toutes du tableau cité (verbs.ts) ; les autres prennent -ed ou -d. */
const verb = (base: string, ing: string, s: string, obj: string, fr: string): Verb => {
  const found = IRREGULAR_VERBS.find((v) => v.base === base);
  const regular = regularised(base);
  return {
    base,
    past: found?.past[0] ?? regular,
    participle: found?.participle ?? regular,
    ing,
    s,
    obj,
    fr,
    irregular: found !== undefined,
  };
};

export const VERBS: readonly Verb[] = [
  verb('visit', 'visiting', 'visits', 'the castle', 'visiter le château'),
  verb('watch', 'watching', 'watches', 'the match', 'regarder le match'),
  verb('play', 'playing', 'plays', 'hockey', 'jouer au hockey'),
  verb('climb', 'climbing', 'climbs', 'a hill', 'gravir une colline'),
  verb('cook', 'cooking', 'cooks', 'dinner', 'préparer le dîner'),
  verb('paint', 'painting', 'paints', 'a poster', 'peindre une affiche'),
  verb('clean', 'cleaning', 'cleans', 'the kitchen', 'nettoyer la cuisine'),
  verb('write', 'writing', 'writes', 'a postcard', 'écrire une carte postale'),
  verb('take', 'taking', 'takes', 'photos', 'prendre des photos'),
  verb('eat', 'eating', 'eats', 'a sandwich', 'manger un sandwich'),
  verb('make', 'making', 'makes', 'a model', 'fabriquer une maquette'),
  verb('build', 'building', 'builds', 'a robot', 'construire un robot'),
  verb('buy', 'buying', 'buys', 'a map', 'acheter une carte'),
  verb('see', 'seeing', 'sees', 'a hockey match', 'voir un match de hockey'),
  verb('break', 'breaking', 'breaks', 'a chair', 'casser une chaise'),
  verb('speak', 'speaking', 'speaks', 'to the coach', 'parler à l’entraîneur'),
  verb('win', 'winning', 'wins', 'the race', 'gagner la course'),
  verb('meet', 'meeting', 'meets', 'a new friend', 'rencontrer un nouvel ami'),
];
export const verbOf = (base: string): Verb => {
  const v = VERBS.find((x) => x.base === base);
  if (!v) throw new Error(`verbe inconnu : ${base}`);
  return v;
};
export const verbsIn = (...bases: readonly string[]) => bases.map(verbOf);
/** Présent simple accordé avec le sujet. */
export const present = (s: Subject, v: Verb) => (s.plural ? v.base : v.s);

/** Pièges d’une saisie : jamais une réponse juste, jamais deux fois le même texte ; ponctuation finale tolérée. */
export function typedTraps(accepted: readonly string[], traps: readonly TextTrap[]): TextTrap[] {
  const right = new Set(accepted.map((a) => a.toLowerCase()));
  const out = new Map<string, TextTrap>();
  for (const t of traps)
    for (const text of dotted([t.text]))
      if (!right.has(text.toLowerCase()) && !out.has(text.toLowerCase()))
        out.set(text.toLowerCase(), { text, why: t.why });
  return [...out.values()];
}

/** QCM : réponse juste et erreurs typiques mélangées. */
export function qcm(
  rng: Rng,
  prompt: string,
  right: string,
  wrong: readonly Option[],
  help: Pick<QuestionDraft, 'hint' | 'steps'>,
): QuestionDraft {
  return { prompt, ...choice(rng, right, wrong), ...help };
}

/** Saisie : réponses acceptées avec ou sans point final. */
export function typed(
  prompt: string,
  accepted: readonly string[],
  traps: readonly TextTrap[],
  hint: string,
  steps: readonly string[],
): QuestionDraft {
  const all = [...new Set(dotted(accepted))];
  return { prompt, answer: { kind: 'text', accepted: all }, traps: typedTraps(all, traps), hint, steps };
}

export const blank = (...accepted: readonly string[]) => ({ mode: 'text' as const, accepted: [...accepted] });
/** Forme négative d’un auxiliaire, contractée ou non. */
export const negated = (aux: 'did' | 'was' | 'were' | 'has' | 'have', rest: string) => [
  `${aux}n’t ${rest}`,
  `${aux} not ${rest}`,
];

/** Une phrase à un trou d’un récit. */
export interface Gap {
  readonly before: string;
  readonly after: string;
  readonly accepted: readonly string[];
}
/** Texte à trous formé de phrases présentées dans l’ordre donné. */
export function story(gaps: readonly Gap[]) {
  const parts = [
    ...gaps.map((g, i) => `${i === 0 ? '' : `${gaps[i - 1]?.after ?? ''} `}${g.before}`),
    gaps.at(-1)?.after ?? '',
  ];
  return { kind: 'cloze' as const, parts, blanks: gaps.map((g) => blank(...g.accepted)) };
}
export const gap = (before: string, after: string, ...accepted: string[]): Gap => ({ before, after, accepted });
export const solutions = (gaps: readonly Gap[]) => gaps.map((g) => g.accepted[0] ?? '').join(' ; ');

/** Phrase « sens de la matière » et son passage cité. */
export const sens = (type: Sens['type'], text: string, source: string, citation: string): Sens => ({
  type,
  text,
  source,
  citation,
});

/** Référence officielle d’une notion de 4e. */
export const reference4e = (detail: string, pages: string) =>
  `Programme d’anglais du collège (arrêté du 5 mai 2025), classe de 4e — ${detail}. Règles : British Council, ${pages}.`;
