import { choice } from '../build.ts';
import type { Rng } from '../rng.ts';
import type { ClozeBlank, QuestionDraft, Rich } from '../types.ts';
import { at, textTraps } from './outils.ts';

/** Petits outils communs aux chapitres de français de 5e. */

export type Piege = readonly [string, string];

const sansPoint = (s: string) => s.replace(/\s*[.!?]$/, '');

/** QCM : la bonne proposition puis les pièges expliqués. La dernière bulle donne la réponse. */
export function qcm(
  rng: Rng,
  prompt: string,
  [bon, ...pieges]: readonly [string, ...Piege[]],
  hint: Rich,
  steps: readonly Rich[],
): QuestionDraft {
  const { answer, traps } = choice(
    rng,
    bon,
    pieges.map(([label, why]) => ({ label, why })),
  );
  return { prompt, answer, traps, hint, steps: [...steps, `Choisis : **${sansPoint(bon)}**.`] };
}

/** Saisie courte. */
export function saisie(
  prompt: string,
  accepted: readonly string[],
  pieges: readonly Piege[],
  hint: Rich,
  steps: readonly Rich[],
): QuestionDraft {
  return {
    prompt,
    answer: { kind: 'text', accepted: [...accepted] },
    traps: textTraps(accepted, pieges),
    hint,
    steps: [...steps, `Écris : **${at(accepted, 0)}**.`],
  };
}

export const liste = (options: readonly string[], juste: string): ClozeBlank => ({
  mode: 'list',
  options: [...options],
  correct: options.indexOf(juste),
});

export const ecrit = (accepted: readonly string[]): ClozeBlank => ({ mode: 'text', accepted: [...accepted] });

export const gras = (mots: readonly string[]) => mots.map((m) => `**${m}**`).join(' ; ');

export const sansAccent = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '');
/** Les écritures données, puis les mêmes sans accent (pour une notion qui ne porte pas sur eux). */
export const ecritures = (...list: readonly string[]): string[] => [...new Set([...list, ...list.map(sansAccent)])];

/** Colonne de droite mélangée, jamais déjà en face de la colonne de gauche. */
export function melangeDroite(rng: Rng, droite: readonly string[]): string[] {
  const out = rng.shuffle(droite);
  return out.every((x, i) => x === droite[i]) ? out.reverse() : out;
}

export const capitale = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
