import type { Skill } from '../types.ts';
import { draft } from './culture-6e.ts';
import { notion5e, type Notion5e } from './lettres-5e-outils.ts';
import type { Fait } from './phrases.donnees.ts';

/** Faits et fabrique de notions des chapitres « Lire et comprendre » et « Culture littéraire » de 4e. */

const PROGRAMME = 'francais-cycle4-2026';

/** Citation du programme de français du cycle 4 (4e). */
export const prog4 = (id: string, citation: string): Fait => ({ id: `l4-prog-${id}`, source: PROGRAMME, citation });
/** Article du Dictionnaire de l'Académie française, 9e édition. */
export const acad4 = (article: string, citation: string, id = article): Fait => ({
  id: `l4-def-${id}`,
  source: `academie-${article}`,
  citation,
});
/** Article du Trésor de la langue française informatisé. */
export const tlf4 = (article: string, citation: string, id = article): Fait => ({
  id: `l4-def-${id}`,
  source: `cnrtl-${article}`,
  citation,
});

export type Notion4eLettres = Notion5e;

export const notionLettres4e = (n: Notion4eLettres): Skill => {
  const base = notion5e(n);
  return {
    ...base,
    lesson: {
      ...base.lesson,
      source: `Programme de français du cycle 4 (arrêté du 18 février 2026), 4e — « ${n.programme.citation} »`,
    },
    generate: draft(n.banque, n.guide),
  };
};
