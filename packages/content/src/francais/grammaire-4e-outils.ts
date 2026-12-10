import type { Sens, Skill } from '../types.ts';
import { at } from './outils.ts';
import type { Fait } from './phrases.donnees.ts';
import { ecritures } from './grammaire-5e-outils.ts';

/** Outils communs aux chapitres de grammaire de 4e (les formes de questions sont celles de la 5e). */

export interface Notion4e {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly string[];
  /** Fait tiré du programme de 4e, puis les autres faits cités. */
  readonly faits: readonly Fait[];
  readonly sens: readonly Sens[];
  readonly generate: Skill['generate'];
}

export const notion4e = (n: Notion4e): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: 1,
  lesson: {
    memo: n.memo,
    source: `Programme de français du cycle 4 (BO n° 10 de 2026), 4e — « ${at(n.faits, 0).citation} »`,
    sources: [...new Set(n.faits.map((f) => f.source))],
  },
  sens: n.sens,
  generate: n.generate,
});

/** Un groupe recopié : avec ou sans les virgules qui l’entourent, avec ou sans point final. */
export const groupeEcrit = (groupe: string): string[] =>
  ecritures(groupe, `${groupe}.`, `${groupe},`, `, ${groupe}`, `, ${groupe},`);
