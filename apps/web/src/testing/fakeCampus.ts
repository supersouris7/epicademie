import { CampusConflict, createCampusSim, type CampusData } from '@epicademie/content';
import type { CampusAnswer, CampusBuildingId, CampusReplay, CampusUnlock, api } from '@epicademie/shared';

/** Réglages du faux Campus (par défaut : pas encore ouvert, comme un joueur qui n'a pas fini de partie). */
export interface FakeCampusOptions {
  readonly available?: boolean;
  readonly coins?: number;
  /** Données de départ (arbres déjà avancés). */
  readonly data?: CampusData;
}

type Handler = (call: { params: Record<string, string>; body: unknown }) => unknown;
type FakeFail = new (status: number, code: string, message: string) => Error;

/** Le Campus du faux serveur : mêmes règles que le serveur (`createCampusSim`), refus en 409. */
export function campusHandlers(options: FakeCampusOptions, Fail: FakeFail): Partial<Record<keyof typeof api, Handler>> {
  const sim = createCampusSim({
    coins: options.coins ?? 0,
    available: options.available ?? false,
    ...(options.data ? { data: options.data } : {}),
  });
  const guard =
    (run: (body: never) => unknown): Handler =>
    ({ body }) => {
      try {
        return run(body as never);
      } catch (error) {
        if (error instanceof CampusConflict) throw new Fail(409, 'CONFLICT', error.message);
        throw error;
      }
    };
  return {
    campus: () => sim.state(),
    campusUnlock: guard((body: CampusUnlock) => sim.unlock(body)),
    campusReplay: guard((body: CampusReplay) => sim.replay(body)),
    campusSite: guard((body: { building: CampusBuildingId }) => sim.site(body.building)),
    campusAnswer: guard((body: CampusAnswer) => sim.answer(body)),
    campusReset: guard((body: { building: CampusBuildingId }) => sim.reset(body.building)),
  };
}
