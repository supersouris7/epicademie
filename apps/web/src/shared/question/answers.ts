import { fmt, formatAnswer, zoneName, type Question, type Response } from '@epicademie/content';
import { accord, type Gender } from '@epicademie/shared';

export { formatAnswer };

/** Réponse donnée par l'élève, en texte enrichi (« Tu as répondu … »). */
export function formatResponse(q: Question, r: Response): string {
  const unit = q.answer.kind === 'number' && q.answer.unit ? ` ${q.answer.unit}` : '';
  switch (r.kind) {
    case 'number':
      return `${r.text}${unit}`;
    case 'fraction':
      return r.den.trim() === '' || r.den === '1' ? r.num : `{${r.num}/${r.den}}`;
    case 'choice':
      return q.answer.kind === 'choice' ? (q.answer.options[r.index] ?? '') : '';
    case 'point':
      return q.figure?.kind === 'grid' && q.figure.axes ? `le point (${fmt(r.x)} ; ${fmt(r.y)})` : 'ce nœud';
    case 'zone':
      return q.answer.kind === 'zone' ? (zoneName(q.answer.map, r.zone) ?? r.zone) : r.zone;
    case 'text':
      return r.text;
    case 'order': {
      const a = q.answer;
      return a.kind === 'order' ? r.order.map((i) => a.items[i] ?? '').join(' → ') : '';
    }
    case 'match': {
      const a = q.answer;
      return a.kind === 'match' ? a.left.map((l, i) => `${l} ↔ ${a.right[r.pairs[i] ?? -1] ?? '?'}`).join(' ; ') : '';
    }
    case 'cloze':
      return r.answers.join(' ; ');
    case 'unknown':
      return '';
  }
}

/** « Maîtrisée seul(e) » accordé au profil ; tournure neutre si le genre n'est pas renseigné. */
export const unaidedMessage = (gender: Gender | null | undefined) =>
  gender ? accord(gender, 'Tu l’as maîtrisée seul', 'Tu l’as maîtrisée seule') : 'Maîtrisée sans aide';

/** Message de fin de série pour une notion : sa médaille (meilleure série) et la suite. */
export function medalMessage(
  s: {
    readonly answered: number;
    readonly bestBefore: number;
    readonly bestAfter: number;
    readonly due: string | null;
  },
  gender?: Gender | null,
): string {
  const when = s.due
    ? new Date(`${s.due}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
    : '';
  if (s.bestAfter >= 6)
    return s.bestBefore >= 6 ? 'Toujours en diamant : bravo !' : `Médaille de diamant ! ${unaidedMessage(gender)} !`;
  // Déjà en or : la suite à viser est dite une seule fois, à la place du coffre (bilan).
  if (s.bestAfter === 5)
    return s.bestBefore >= 5
      ? 'Toujours en or : bravo !'
      : 'Médaille d’or : notion réussie ! Le Diamant t’attend : tout seul, du premier coup !';
  if (s.answered < 4) return 'Fais une série complète sur cette notion pour gagner sa médaille.';
  if (s.bestAfter === 4) return 'Argent, bravo ! L’or t’attend : trouve tout, presque sans aide.';
  if (s.bestAfter === 3) return 'Bronze : encore deux questions à réussir pour l’or !';
  return `Pas encore de médaille : réessaie ${when ? `dès ${when}` : 'bientôt'}, ça vient !`;
}

/** Réponses saisies par les composants structurés (ordre, association, texte à trous). */
export const isStructured = (a: Question['answer']) => a.kind === 'order' || a.kind === 'match' || a.kind === 'cloze';

/**
 * Deux colonnes au plus ; une seule quand le plus long mot ne tient pas dans une demi-largeur :
 * le texte passe à la ligne entre les mots, jamais au milieu d'un mot.
 */
export function choiceColumns(options: readonly string[]): string {
  const longest = Math.max(0, ...options.flatMap((o) => o.split(/\s+/).map((word) => word.length)));
  return `repeat(auto-fit, minmax(min(100%, max(calc(50% - 0.375rem), calc(${longest}ch + 2.5rem))), 1fr))`;
}

export type TypedAnswer = Extract<Question['answer'], { kind: 'number' | 'fraction' | 'text' }>;

/** Réponse à saisir (pavé ou clavier) : repliable sur téléphone. Les choix, eux, restent affichés. */
export const isTyped = (a: Question['answer']): a is TypedAnswer => ['number', 'fraction', 'text'].includes(a.kind);
