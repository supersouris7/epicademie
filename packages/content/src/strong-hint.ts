import { fmt, frac } from './rational.ts';
import type { Question } from './types.ts';

/**
 * Indice renforcé (objet « Indice » du Mode Histoire) : le début de la méthode, sans la réponse.
 * Construit à partir de la correction de la question ; si sa 1re étape montre déjà la réponse, un
 * coup de pouce selon le type de réponse la remplace.
 */
export function strongHint(q: Question): string {
  const first = q.steps[0];
  if (first && q.steps.length > 1 && first !== q.hint && !reveals(first, q)) return `Pour commencer : ${first}`;
  return nudge(q);
}

const plain = (text: string) => text.replaceAll('**', '').toLocaleLowerCase('fr');

/** Réponse attendue en texte (vide quand elle ne s'écrit pas en une seule valeur). */
function expected({ answer }: Question): string {
  switch (answer.kind) {
    case 'number':
      return fmt(answer.value);
    case 'fraction':
      return frac(answer.value);
    case 'choice':
      return answer.options[answer.correct] ?? '';
    case 'text':
      return answer.accepted[0] ?? '';
    default:
      return '';
  }
}

/** Une étape qui met un résultat en gras ou reprend la réponse en dit trop. */
function reveals(step: string, q: Question): boolean {
  const answer = plain(expected(q));
  return step.includes('**') || (answer !== '' && plain(step).includes(answer));
}

function nudge(q: Question): string {
  const { answer } = q;
  if (answer.kind === 'choice' && answer.options.length > 2) {
    const wrong = answer.options.filter((_, i) => i !== answer.correct);
    return `Tu peux écarter ce choix : ${wrong[q.seed % wrong.length] ?? ''}`;
  }
  if (answer.kind === 'text') return `La réponse commence par « ${(answer.accepted[0] ?? '').charAt(0)} ».`;
  if (answer.kind === 'number') {
    const digits = fmt(answer.value).replace(/\D/g, '').length;
    return `Ta réponse s’écrit avec ${digits} chiffre${digits > 1 ? 's' : ''}.`;
  }
  return 'Repère d’abord ce que l’on te donne, puis ce que l’on cherche.';
}
