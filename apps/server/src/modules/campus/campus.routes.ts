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
    route(app, api.campusFund, async ({ params, body, actor }) => {
      await owns.profile(actor(), params.id);
      return campus.fund(params.id, body.targetId);
    });
    route(app, api.campusModule, async ({ params, actor }) => {
      await owns.profile(actor(), params.id);
      return campus.installSensor(params.id);
    });
    route(app, api.campusStart, async ({ params, body, actor }) => {
      await owns.profile(actor(), params.id);
      return campus.start(params.id, body.targetId);
    });
    route(app, api.campusAnswer, async ({ params, body, actor }) => {
      await owns.profile(actor(), params.id);
      return campus.answer(params.id, body);
    });
    route(app, api.campusIgnore, async ({ params, body, actor }) => {
      await owns.profile(actor(), params.id);
      return campus.ignore(params.id, body.eventId);
    });
    route(app, api.campusDecor, async ({ params, body, actor }) => {
      await owns.profile(actor(), params.id);
      return campus.decor(params.id, body);
    });
    route(app, api.campusNotebook, async ({ params, actor }) => {
      await owns.profile(actor(), params.id);
      return campus.notebook(params.id);
    });
  };
}
