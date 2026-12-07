import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { qcm, type Qcm } from './kit.ts';

/** QCM du chapitre « Météo, climat et géologie » (5e) : la dernière bulle dit quoi retenir. */
export function qcmGuide(rng: Rng, q: Qcm, targetSeconds: number): QuestionDraft {
  return { ...qcm(rng, q, targetSeconds), steps: [...q.explication, `Retiens la réponse : **${q.bonne}**.`] };
}
