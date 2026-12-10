import type {
  CampusAnswer,
  CampusAnswerResult,
  CampusBuildingId,
  CampusReplay,
  CampusSiteOpened,
  CampusState,
  CampusUnlock,
} from '@epicademie/shared';
import {
  answer,
  campusState,
  CampusRefusal,
  initialData,
  replay,
  reset,
  siteView,
  unlock,
  type CampusData,
} from './rules.ts';

/** Refus métier du Campus simulé (le serveur répond 409 avec ce message). */
export { CampusRefusal as CampusConflict };

/**
 * Campus simulé en mémoire avec les MÊMES règles que le serveur (`rules.ts`) : pour les tests de l'interface et de bout en
 * bout, où un profil de test n'a pas de pièces. Les règles de validation du serveur (atomicité, isolation) restent
 * démontrées par ses propres tests.
 */
export function createCampusSim(start: { coins: number; available?: boolean; data?: CampusData }) {
  let coins = start.coins;
  let data: CampusData = start.data ?? initialData();
  let draws = 0;
  const seed = (): number => 1000 + ++draws * 7919;

  const state = (): CampusState => campusState(data, coins, start.available ?? true);
  const opened = (id: CampusBuildingId): CampusSiteOpened => ({ state: state(), site: siteView(data, id) });

  return {
    state,
    coins: (): number => coins,
    unlock(input: CampusUnlock): CampusSiteOpened {
      const done = unlock(data, coins, input, seed());
      coins -= done.price;
      data = done.data;
      return opened(input.building);
    },
    replay(input: CampusReplay): CampusSiteOpened {
      data = replay(data, input, seed());
      return opened(input.building);
    },
    site: (id: CampusBuildingId): CampusSiteOpened => opened(id),
    answer(input: CampusAnswer): CampusAnswerResult {
      const done = answer(data, input);
      data = done.data;
      return done.result;
    },
    reset(id: CampusBuildingId): CampusState {
      const done = reset(data, id);
      coins += done.refund;
      data = done.data;
      return state();
    },
    /** Données brutes (tests). */
    data: (): CampusData => data,
  };
}
