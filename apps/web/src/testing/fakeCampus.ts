import { CampusConflict, createCampusSim } from '@epicademie/content';
import type { CampusDecorAction, CampusEventId, CampusTargetId, api } from '@epicademie/shared';

/** Réglages du faux Campus (par défaut : pas encore ouvert, comme un joueur qui n'a pas fini de partie). */
export interface FakeCampusOptions {
  readonly available?: boolean;
  readonly coins?: number;
  readonly diamonds?: number;
}

type Handler = (call: { params: Record<string, string>; body: unknown }) => unknown;
type FakeFail = new (status: number, code: string, message: string) => Error;

/** Le Campus du faux serveur : mêmes règles que le serveur (`createCampusSim`), refus en 409. */
export function campusHandlers(options: FakeCampusOptions, Fail: FakeFail): Partial<Record<keyof typeof api, Handler>> {
  const sim = createCampusSim({
    coins: options.coins ?? 0,
    diamonds: options.diamonds,
    available: options.available ?? false,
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
    campusFund: guard((body: { targetId: Parameters<typeof sim.fund>[0] }) => sim.fund(body.targetId)),
    campusModule: guard(() => sim.installSensor()),
    campusStart: guard((body: { targetId: CampusTargetId }) => sim.start(body.targetId)),
    campusAnswer: guard((body: { position: number; choice: string }) => sim.answer(body)),
    campusIgnore: guard((body: { eventId: CampusEventId }) => sim.ignore(body.eventId)),
    campusDecor: guard((body: CampusDecorAction) => sim.decor(body)),
    campusNotebook: () => sim.notebook(),
  };
}
