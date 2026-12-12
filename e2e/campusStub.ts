import type { Page, Route } from '@playwright/test';
import { CampusConflict, createCampusSim, type CampusData } from '../packages/content/src/index.ts';
import {
  CampusAnswerResultSchema,
  CampusSiteOpenedSchema,
  CampusStateSchema,
  type CampusAnswer,
  type CampusBuildingId,
  type CampusReplay,
  type CampusUnlock,
} from '../packages/shared/src/index.ts';

/**
 * Faux serveur du Campus pour les parcours de bout en bout : un profil de test n'a pas de pièces (il n'en gagne qu'en
 * jouant des jours) et la base est en mémoire. Les réponses viennent de la simulation du paquet de contenu, qui applique les
 * MÊMES règles et les mêmes questions que le serveur, et sont vérifiées par les schémas du contrat. La validation du
 * serveur (achat atomique, accès, isolation) est démontrée par ses propres tests.
 */
export interface CampusStub {
  /** Solde du faux serveur (débité par les achats, crédité par « Recommencer »). */
  readonly coins: () => number;
  /** Données du faux serveur (les tests lisent la voie, le niveau et la collection). */
  readonly data: () => CampusData;
}

type Body = Partial<CampusUnlock & CampusReplay & CampusAnswer> & { building?: CampusBuildingId };

export async function stubCampus(
  page: Page,
  options: { coins: number; available?: boolean; data?: CampusData },
): Promise<CampusStub> {
  const sim = createCampusSim(options);
  await page.route(/\/api\/v1\/profiles\/[^/]+\/campus(\/.*)?$/, async (route: Route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/^.*\/campus/, '');
    const body = (request.postDataJSON() ?? {}) as Body;
    const get = request.method() === 'GET';
    let reply: unknown;
    let status = 200;
    try {
      if (get && path === '') reply = CampusStateSchema.parse(sim.state());
      else if (path === '/unlock' && body.building && body.step)
        reply = CampusSiteOpenedSchema.parse(sim.unlock({ building: body.building, step: body.step, lane: body.lane }));
      else if (path === '/replay' && body.building && body.step)
        reply = CampusSiteOpenedSchema.parse(sim.replay({ building: body.building, step: body.step }));
      else if (path === '/site' && body.building) reply = CampusSiteOpenedSchema.parse(sim.site(body.building));
      else if (path === '/answer' && body.building && body.position !== undefined && body.choice)
        reply = CampusAnswerResultSchema.parse(
          sim.answer({ building: body.building, position: body.position, choice: body.choice }),
        );
      else if (path === '/reset' && body.building) reply = CampusStateSchema.parse(sim.reset(body.building));
    } catch (error) {
      if (!(error instanceof CampusConflict)) throw error;
      reply = { code: 'CONFLICT', error: error.message };
      status = 409;
    }
    if (reply === undefined) await route.fallback();
    else await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(reply) });
  });

  return { coins: () => sim.coins(), data: () => sim.data() };
}
