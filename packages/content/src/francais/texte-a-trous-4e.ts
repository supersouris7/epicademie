import type { QuestionDraft, Rich } from '../types.ts';
import { completer, texte, type Segment } from './grammaire-5e-outils.ts';

/**
 * Texte à compléter, trou par trou : le texte est montré en document (chaque trou marqué « … »), puis un champ par
 * trou (« Trou 1 : »). Un texte différent donne donc un énoncé différent.
 */
export function aCompleter(
  segments: readonly Segment[],
  c: { prompt: Rich; hint: Rich; etapes: readonly Rich[]; ajout?: string },
): QuestionDraft {
  const lignes = segments.map((s, i) => `${i + 1}. ${s.avant}…${s.apres}`);
  return completer(
    segments.map((s, i) => ({ libelle: `Trou ${i + 1} :`, blank: s.blank })),
    {
      prompt: c.prompt,
      hint: c.hint,
      etapes: c.etapes,
      figure: texte(c.ajout ? [...lignes, c.ajout] : lignes, 'Le texte'),
    },
  );
}
