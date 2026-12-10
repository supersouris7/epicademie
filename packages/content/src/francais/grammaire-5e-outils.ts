import { choice } from '../build.ts';
import type { Rng } from '../rng.ts';
import type { ClozeBlank, Figure, QuestionDraft, Rich, Sens, Skill } from '../types.ts';
import type { Fait } from './phrases.donnees.ts';
import { appariement, at, document, textTraps } from './outils.ts';

/** Formes de questions communes aux chapitres de grammaire de 5e. */

interface Cadre {
  readonly prompt: Rich;
  readonly hint: Rich;
  /** Bulles de méthode : la bulle qui donne la réponse est ajoutée à la fin. */
  readonly etapes: readonly Rich[];
  readonly figure?: Figure;
}

const base = (c: Cadre, reponse: string) => ({
  prompt: c.prompt,
  hint: c.hint,
  steps: [...c.etapes, `Retiens la réponse : **${reponse}**${/[?!…»]$/.test(reponse) ? '' : '.'}`],
  ...(c.figure ? { figure: c.figure } : {}),
});

export const sansPoint = (t: string): string => t.replace(/\.$/, '');

const VERBES_LIGNES = ['Observe', 'Compare', 'Vérifie'] as const;

/** Bulles « une raison par ligne » : `taille` lignes par bulle, trois bulles au plus. */
export const bullesLignes = (raisons: readonly string[], taille: number): string[] =>
  Array.from({ length: Math.ceil(raisons.length / taille) }, (_, b) => {
    const lignes = raisons.slice(b * taille, (b + 1) * taille).map((r, j) => `ligne ${b * taille + j + 1} : ${r}`);
    return `${at(VERBES_LIGNES, b)} la ${lignes.join(' ; ')}.`;
  });

/** Un texte à lire, une phrase par ligne. */
export const texte = (lignes: readonly string[], titre = 'Le texte') => document(titre, lignes);

/** QCM : la bonne proposition et les erreurs typiques, chacune expliquée. */
export function qcm(rng: Rng, bon: string, faux: readonly (readonly [string, Rich])[], c: Cadre): QuestionDraft {
  const { answer, traps } = choice(
    rng,
    bon,
    faux.map(([label, why]) => ({ label, why })),
  );
  return { ...base(c, sansPoint(bon)), answer, traps, targetSeconds: 45 };
}

/** Écritures acceptées : avec ou sans point final, « œ » ou « oe ». */
export const ecritures = (...justes: readonly string[]): string[] => [
  ...new Set(
    justes.flatMap((j) => [j, sansPoint(j)]).flatMap((j) => (j.includes('œ') ? [j, j.replaceAll('œ', 'oe')] : [j])),
  ),
];

/** Saisie : écritures justes (la première est montrée) et erreurs typiques expliquées. */
export function saisie(
  accepted: readonly string[],
  pieges: readonly (readonly [string, Rich])[],
  c: Cadre,
): QuestionDraft {
  return {
    ...base(c, sansPoint(at(accepted, 0))),
    answer: { kind: 'text', accepted },
    traps: textTraps(accepted, pieges),
    targetSeconds: 60,
  };
}

/** Les mots d'une association, rangés : deux tirages différents ne montrent pas le même énoncé. */
export const aRelier = (mots: readonly string[]) =>
  texte([[...mots].sort((x, y) => x.localeCompare(y, 'fr')).join(' · ')], 'Les mots à relier');

/** Association : `cle` résume la ligne de gauche dans la bulle de réponse. */
export function relier(
  rng: Rng,
  paires: readonly {
    readonly gauche: string;
    readonly droite: string;
    readonly cle: string;
    /** Forme courte de `droite` pour la bulle de réponse. */
    readonly resume?: string;
  }[],
  c: Cadre,
): QuestionDraft {
  const { right, pairs } = appariement(
    rng,
    paires.map((p) => p.droite),
  );
  return {
    ...base(c, paires.map((p) => `${p.cle} → ${p.resume ?? p.droite}`).join(' ; ')),
    answer: { kind: 'match', left: paires.map((p) => p.gauche), right, pairs },
    targetSeconds: 90,
  };
}

/** Un trou : son libellé, puis une liste ou une saisie. */
export interface Trou {
  readonly libelle: string;
  readonly blank: ClozeBlank;
}

export const aChoisir = (libelle: string, options: readonly string[], bon: string): Trou => ({
  libelle,
  blank: { mode: 'list', options: [...options], correct: options.indexOf(bon) },
});

export const aEcrire = (libelle: string, ...justes: readonly string[]): Trou => ({
  libelle,
  blank: { mode: 'text', accepted: ecritures(...justes) },
});

const reponseDe = (b: ClozeBlank): string =>
  sansPoint(b.mode === 'list' ? at(b.options, b.correct) : at(b.accepted, 0));

/** Texte à compléter, trou par trou. */
export function completer(trous: readonly Trou[], c: Cadre): QuestionDraft {
  return {
    ...base(c, trous.map((t) => reponseDe(t.blank)).join(' ; ')),
    answer: {
      kind: 'cloze',
      parts: [...trous.map((t, i) => `${i === 0 ? '' : '. '}${t.libelle} `), '.'],
      blanks: trous.map((t) => t.blank),
    },
    targetSeconds: 120,
  };
}

export interface Notion {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly string[];
  /** Fait tiré du programme de 5e, puis les autres faits cités. */
  readonly faits: readonly Fait[];
  readonly sens: readonly Sens[];
  readonly generate: Skill['generate'];
}

export const notion = (n: Notion): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: 1,
  lesson: {
    memo: n.memo,
    source: `Programme de français du cycle 4 (BO n° 10 de 2026), 5e — « ${at(n.faits, 0).citation} »`,
    sources: [...new Set(n.faits.map((f) => f.source))],
  },
  sens: n.sens,
  generate: n.generate,
});

/** Un trou dans un texte suivi : ce qui le précède (espace comprise), le trou, ce qui le suit. */
export interface Segment {
  readonly avant: string;
  readonly blank: ClozeBlank;
  readonly apres: string;
}

export const segment = (avant: string, blank: ClozeBlank, apres: string): Segment => ({ avant, blank, apres });

/** Phrases à compléter à la suite, le trou à n'importe quelle place. */
export function aTrous(segments: readonly Segment[], c: Cadre): QuestionDraft {
  return {
    ...base(c, segments.map((s) => reponseDe(s.blank)).join(' ; ')),
    answer: {
      kind: 'cloze',
      parts: [
        ...segments.map((s, i) => `${i === 0 ? '' : `${at(segments, i - 1).apres} `}${s.avant}`),
        at(segments, segments.length - 1).apres,
      ],
      blanks: segments.map((s) => s.blank),
    },
    targetSeconds: 120,
  };
}
