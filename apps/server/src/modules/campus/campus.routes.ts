import type { FastifyInstance } from 'fastify';
import { api } from '@epicademie/shared';
import { route } from '../../core/http/route.ts';
import type { Ownership } from '../accounts/index.ts';
import type { CampusService } from './campus.service.ts';

/** Routes du Campus : profil de la famille connectée seulement (404 sinon) ; règles dans le service. */
export function campusRoutes(campus: CampusService, owns: Ownership) {
  return async (app: FastifyInstance) => {
    route(app, api.campus, async ({ params, actor }) => {
      await owns.profile(actor(), params.id);
      return campus.state(params.id);
    });
    route(app, api.campusUnlock, async ({ params, body, actor }) => {
      await owns.profile(actor(), params.id);
      return campus.unlock(params.id, body);
    });
    route(app, api.campusReplay, async ({ params, body, actor }) => {
      await owns.profile(actor(), params.id);
      return campus.replay(params.id, body);
    });
    route(app, api.campusSite, async ({ params, body, actor }) => {
      await owns.profile(actor(), params.id);
      return campus.site(params.id, body.building);
    });
    route(app, api.campusAnswer, async ({ params, body, actor }) => {
      await owns.profile(actor(), params.id);
      return campus.answer(params.id, body);
    });
    route(app, api.campusReset, async ({ params, body, actor }) => {
      await owns.profile(actor(), params.id);
      return campus.reset(params.id, body.building);
    });
  };
}
