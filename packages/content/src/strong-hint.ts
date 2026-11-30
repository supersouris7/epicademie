import { fmt, frac } from './rational.ts';
import type { Question } from './types.ts';

/**
 * Indice renforcé (objet « Indice » du Mode Histoire) : un pas de plus, jamais la réponse entière.
 * Réponse composée (ordre, paires, trous) : un seul élément au plus, car la correction la dévoile.
 * Sinon la 1re étape de la correction, ou un coup de pouce si elle montre déjà la réponse.
 */
export function strongHint(q: Question): string {
  const { answer } = q;
  if (answer.kind === 'order' || answer.kind === 'match' || answer.kind === 'cloze') return partial(answer);
  const first = q.steps[0];
  if (first && q.steps.length > 1 && first !== q.hint && !reveals(first, q)) return `Pour commencer : ${first}`;
  return nudge(q);
}

const plain = (text: string) => text.replaceAll('**', '').toLocaleLowerCase('fr');

const GENERIC = 'Repère d’abord ce que l’on te donne, puis ce que l’on cherche.';
/** En dessous, la 1re lettre d'un mot le donne presque en entier. */
const MIN_LETTERS = 3;

/** Un élément d'une réponse composée, seulement s'il en reste au moins deux à trouver. */
function partial(answer: Extract<Question['answer'], { kind: 'order' | 'match' | 'cloze' }>): string {
  if (answer.kind === 'order' && answer.items.length > 2) {
    return `Place en premier : ${answer.items[answer.correct[0] ?? 0] ?? ''}`;
  }
  if (answer.kind === 'match' && answer.left.length > 2) {
    return `Voici une paire : ${answer.left[0] ?? ''} → ${answer.right[answer.pairs[0] ?? 0] ?? ''}`;
  }
  return GENERIC;
}

/** Réponses attendues en texte (aucune quand elle ne s'écrit pas en une seule valeur). */
function expected({ answer }: Question): readonly string[] {
  switch (answer.kind) {
    case 'number':
      return [fmt(answer.value)];
    case 'fraction':
      return [frac(answer.value)];
    case 'choice':
      return [answer.options[answer.correct] ?? ''];
    case 'text':
      return answer.accepted;
    default:
      return [];
  }
}

/** Une étape qui met un résultat en gras ou reprend la réponse en dit trop. */
function reveals(step: string, q: Question): boolean {
  return step.includes('**') || expected(q).some((a) => a !== '' && plain(step).includes(plain(a)));
}

function nudge(q: Question): string {
  const { answer } = q;
  if (answer.kind === 'choice' && answer.options.length > 2) {
    const wrong = answer.options.filter((_, i) => i !== answer.correct);
    return `Tu peux écarter ce choix : ${wrong[q.seed % wrong.length] ?? ''}`;
  }
  const word = answer.kind === 'text' ? (answer.accepted[0] ?? '') : '';
  if (word.length >= MIN_LETTERS) return `La réponse commence par « ${word.charAt(0)} ».`;
  if (answer.kind === 'number') {
    const digits = fmt(answer.value).replace(/\D/g, '').length;
    return `Ta réponse s’écrit avec ${digits} chiffre${digits > 1 ? 's' : ''}.`;
  }
  return GENERIC;
}
