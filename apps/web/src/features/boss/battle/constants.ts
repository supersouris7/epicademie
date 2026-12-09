import type { Response } from '@epicademie/content';
import type { BattleView } from '@epicademie/shared';

/** Réglages de la mise en scène du combat de boss (durées en millisecondes). */

/** Après une erreur : ce qui s'est passé, avant de passer à la suite. */
export interface Missed {
  readonly given: Response;
  readonly why?: string;
  readonly next: BattleView;
}

export const STAGE_LABEL = { mob: '', probleme: 'Problème', piege: 'Piège !' } as const;
/** Durées de l'animation d'un tir (ms). */
export const HIT_MS = 800;
export const NEXT_MS = 2400;
/** Durée de la scène en grand après une erreur, avant l'explication. */
export const MISS_SCENE_MS = 2200;
/** Entrée en scène avec le mot de Questy, puis arrivée du boss (le temps de lire). */
export const INTRO_MS = 11000;
/** Invocation du 1er mob : le boss le fait surgir (~1,8 s), puis s'efface, puis la question arrive. */
export const SUMMON_HOLD_MS = 1800;
export const SUMMON_EXIT_MS = 600;
export const SUMMON_END_MS = 300;
/** Invocation du mob suivant, dans la scène, avant la question. */
export const SUMMON_NEXT_MS = 2400;
/** Rage : début, montée progressive (flashs blancs), rage ; 3 s chacune. */
export const RAGE_STEP_MS = 3000;
/** Pose finale (KO du boss ou défaite du héros) avant le bilan. */
export const FINAL_POSE_MS = 3200;
