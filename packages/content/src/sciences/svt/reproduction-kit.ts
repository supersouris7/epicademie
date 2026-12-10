import type { Qcm } from './kit.ts';
import { variantes, type Definitions, type Saisie } from './terre-kit.ts';

// ——— Types et saisie communs aux notions du chapitre « Reproduction et sexualité » (4e) ———

export interface Rangement {
  readonly prompt: string;
  readonly suite: readonly string[];
  readonly indice: string;
  readonly explication: string;
}

export interface Trous {
  readonly prompt: string;
  /** Segments autour des trous (un de plus que de trous). */
  readonly parts: readonly string[];
  /** [propositions, indice de la bonne]. */
  readonly choix: readonly (readonly [readonly string[], number])[];
  readonly indice: string;
  readonly explication: string;
}

export interface Dossier {
  readonly titre: string;
  readonly lignes: readonly string[];
  readonly questions: readonly Qcm[];
}

/** Saisie d'un terme défini : variantes avec article, erreurs expliquées par leur propre définition. */
export const saisieur =
  <T extends string>(defs: Definitions<T>, indice: string) =>
  (
    t: T,
    articles: readonly string[],
    erreurs: readonly T[],
    autresFormes: readonly string[] = [],
  ): Saisie & { readonly t: T } => ({
    t,
    prompt: `Écris le terme qui désigne ${defs[t]}.`,
    accepted: [...variantes(t, ...articles), ...autresFormes],
    erreurs: erreurs.map((e) => [e, `« ${e} » désigne ${defs[e]}.`] as const),
    indice,
    explication: `La définition décrit ${defs[t]}.`,
  });
