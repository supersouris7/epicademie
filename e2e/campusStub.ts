import type { Page, Route } from '@playwright/test';
import { CampusConflict, createCampusSim } from '../packages/content/src/index.ts';
import {
  CampusAnswerResultSchema,
  CampusNotebookSchema,
  CampusRunSchema,
  CampusStateSchema,
  type CampusAnswer,
  type CampusDecorAction,
  type CampusEventId,
  type CampusTargetId,
} from '../packages/shared/src/index.ts';

/**
 * Faux serveur du Campus pour les parcours de bout en bout : un profil de test n'a pas de pièces (il n'en gagne qu'en
 * jouant des jours) et la base est en mémoire. Les réponses viennent de la simulation du paquet de contenu, qui applique les
 * MÊMES règles et les mêmes cartes que le serveur, et sont vérifiées par les schémas du contrat. La validation du
 * serveur (achat atomique, accès, isolation) est démontrée par ses propres tests.
 */
export interface CampusStub {
  /** Solde du faux serveur (débité par les achats). */
  readonly coins: () => number;
}

type Body = { targetId?: CampusTargetId; eventId?: CampusEventId } & Partial<CampusAnswer> & Partial<CampusDecorAction>;

export async function stubCampus(
  page: Page,
  options: { coins: number; diamonds?: number; available?: boolean },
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
      else if (get && path === '/notebook') reply = CampusNotebookSchema.parse(sim.notebook());
      else if (path === '/fund' && body.targetId)
        reply = CampusStateSchema.parse(sim.fund(body.targetId as Parameters<typeof sim.fund>[0]));
      else if (path === '/module') reply = CampusStateSchema.parse(sim.installSensor());
      else if (path === '/run' && body.targetId) reply = CampusRunSchema.parse(sim.start(body.targetId));
      else if (path === '/run/answer' && body.position !== undefined && body.choice !== undefined)
        reply = CampusAnswerResultSchema.parse(sim.answer({ position: body.position, choice: body.choice }));
      else if (path === '/ignore' && body.eventId) reply = CampusStateSchema.parse(sim.ignore(body.eventId));
      else if (path === '/decor') reply = CampusStateSchema.parse(sim.decor(body as CampusDecorAction));
    } catch (error) {
      if (!(error instanceof CampusConflict)) throw error;
      reply = { code: 'CONFLICT', error: error.message };
      status = 409;
    }
    if (reply === undefined) await route.fallback();
    else await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(reply) });
  });

  return { coins: () => sim.coins() };
}
