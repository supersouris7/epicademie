import type { Db } from '../../db/client.ts';
import { disabledSkills } from '../pedagogy/index.ts';
import { trainingRepo } from '../training/index.ts';
import type { PlayerMedals } from './duel-access.ts';

/** Lecture en base des médailles d'un joueur, pour le verrou du Duel (lecture seule). */
export const medalsReader =
  (db: Db) =>
  async (profileId: string): Promise<PlayerMedals> => {
    const [progress, disabled] = await Promise.all([trainingRepo(db).skillStates(profileId), disabledSkills(db)]);
    return { progress, disabled: new Set(disabled) };
  };
