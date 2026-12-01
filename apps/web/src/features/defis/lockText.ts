import { DEFI_MIN_MEDALS } from '@epicademie/engine';
import type { SubjectId } from '@epicademie/shared';

/** Textes d'un défi pas encore débloqué : ton « pas encore », ce qu'il reste à faire. */
const medals = (n: number) => (n > 1 ? 'médailles' : 'médaille');

/** « 3/5 médailles » */
export const lockCount = (count: number) => `${count}/${DEFI_MIN_MEDALS} médailles`;

/** Lecteur d'écran : « verrouillé, 3 médailles sur 5 », suivi de la matière quand elle est donnée. */
export const lockLabel = (count: number, subject: string | null = null) =>
  `verrouillé, ${count} ${medals(count)} sur ${DEFI_MIN_MEDALS}${subject === null ? '' : ` en ${subject}`}`;

/** Ce qu'il reste à gagner, dans une matière ou, sans matière commencée, dans celle de son choix. */
export const lockMessage = (missing: number, subject: string | null, count?: number) =>
  subject !== null && count !== undefined
    ? `${lockCount(count)} en ${subject} : gagne encore ${missing} ${medals(missing)} à l’Entraînement pour débloquer ce défi !`
    : subject === null
      ? `Gagne ${missing} ${medals(missing)} dans une matière à l’Entraînement pour débloquer ce défi !`
      : `Gagne encore ${missing} ${medals(missing)} en ${subject} à l’Entraînement pour débloquer ce défi !`;

/** Écran d'entraînement d'une matière (ou choix de la matière). */
export const trainingPath = (subject: SubjectId | null) =>
  subject === null ? '/jouer/entrainement' : `/jouer/entrainement/${subject}`;
