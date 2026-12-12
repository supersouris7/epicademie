import type { Rich, Sens, Skill } from '../types.ts';
import type { Banque } from './culture-6e.donnees.ts';
import { draft, type Guide } from './culture-6e.ts';
import type { Fait } from './phrases.donnees.ts';

/** Faits et fabrique de notions communs aux chapitres « Lire et comprendre » et « Culture littéraire » de 5e. */

const PROGRAMME = 'francais-cycle4-2026';

/** Citation du programme de français du cycle 4. */
export const prog = (id: string, citation: string): Fait => ({ id: `l5-prog-${id}`, source: PROGRAMME, citation });
/** Article du Dictionnaire de l'Académie française, 9e édition. */
export const acad = (article: string, citation: string, id = article): Fait => ({
  id: `l5-def-${id}`,
  source: `academie-${article}`,
  citation,
});
/** Article du Trésor de la langue française informatisé. */
export const tlf = (article: string, citation: string, id = article): Fait => ({
  id: `l5-def-${id}`,
  source: `cnrtl-${article}`,
  citation,
});

export interface Notion5e {
  readonly id: string;
  readonly title: string;
  readonly memo: readonly Rich[];
  /** Objectif ou entrée du programme travaillé. */
  readonly programme: Fait;
  readonly faits: readonly Fait[];
  readonly sens: { readonly type: Sens['type']; readonly text: Rich; readonly fait: Fait };
  readonly banque: Banque;
  readonly guide: Guide;
}

export const notion5e = (n: Notion5e): Skill => ({
  id: n.id,
  title: n.title,
  levels: 5,
  version: 1,
  sens: [{ type: n.sens.type, text: n.sens.text, source: n.sens.fait.source, citation: n.sens.fait.citation }],
  lesson: {
    memo: n.memo,
    source: `Programme de français du cycle 4 (arrêté du 18 février 2026), 5e — « ${n.programme.citation} »`,
    sources: [...new Set([n.programme, n.sens.fait, ...n.faits].map((f) => f.source).concat(PROGRAMME))],
  },
  generate: draft(n.banque, n.guide),
});

/** Les faits d'une liste de notions (contrôlés par les tests). */
export const faitsDe = (notions: readonly Notion5e[]): Fait[] =>
  notions.flatMap((n) => [n.programme, n.sens.fait, ...n.faits]);
