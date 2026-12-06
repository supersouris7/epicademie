import type { SubjectId } from '@epicademie/shared';
import { MATHS_REFERENTIAL } from './maths.ts';
import { SCIENCES_REFERENTIAL } from './sciences.ts';
import type { Competence, Referential, ReferentialGrade } from './types.ts';

export type { Competence, Referential, ReferentialGrade } from './types.ts';
export { MATHS_REFERENTIAL } from './maths.ts';
export { SCIENCES_REFERENTIAL } from './sciences.ts';

/** Référentiels d'évaluation disponibles, par matière (l'anglais viendra ensuite). */
export const REFERENTIALS: readonly Referential[] = [MATHS_REFERENTIAL, SCIENCES_REFERENTIAL];

export const getReferential = (subject: SubjectId): Referential | undefined =>
  REFERENTIALS.find((r) => r.subject === subject);

export const competencesOf = (subject: SubjectId, grade: ReferentialGrade): readonly Competence[] =>
  getReferential(subject)?.grades[grade] ?? [];
