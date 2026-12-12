import type { SubjectId } from '@epicademie/shared';
import { ANGLAIS_REFERENTIAL } from './anglais.ts';
import { ESPAGNOL_REFERENTIAL } from './espagnol.ts';
import { FRANCAIS_REFERENTIAL } from './francais.ts';
import { GEOGRAPHIE_REFERENTIAL } from './geographie.ts';
import { HISTOIRE_REFERENTIAL } from './histoire.ts';
import { MATHS_REFERENTIAL } from './maths.ts';
import { SCIENCES_REFERENTIAL } from './sciences.ts';
import type { Competence, Referential, ReferentialGrade } from './types.ts';

export type { Competence, Referential, ReferentialGrade } from './types.ts';
export { ANGLAIS_REFERENTIAL } from './anglais.ts';
export { ESPAGNOL_REFERENTIAL } from './espagnol.ts';
export { FRANCAIS_REFERENTIAL } from './francais.ts';
export { GEOGRAPHIE_REFERENTIAL } from './geographie.ts';
export { HISTOIRE_REFERENTIAL } from './histoire.ts';
export { MATHS_REFERENTIAL } from './maths.ts';
export { SCIENCES_REFERENTIAL } from './sciences.ts';

/** Référentiels d'évaluation disponibles, par matière (ajoutées au fil des contenus). */
export const REFERENTIALS: readonly Referential[] = [
  MATHS_REFERENTIAL,
  ANGLAIS_REFERENTIAL,
  ESPAGNOL_REFERENTIAL,
  FRANCAIS_REFERENTIAL,
  GEOGRAPHIE_REFERENTIAL,
  HISTOIRE_REFERENTIAL,
  SCIENCES_REFERENTIAL,
];

export const getReferential = (subject: SubjectId): Referential | undefined =>
  REFERENTIALS.find((r) => r.subject === subject);

export const competencesOf = (subject: SubjectId, grade: ReferentialGrade): readonly Competence[] =>
  getReferential(subject)?.grades[grade] ?? [];
