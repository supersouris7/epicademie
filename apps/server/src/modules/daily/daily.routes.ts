import type { FastifyInstance } from 'fastify';
import { api } from '@epicademie/shared';
import { route } from '../../core/http/route.ts';
import type { Ownership } from '../accounts/index.ts';
import { createDailyService, type DailyDeps } from './daily.service.ts';

/** Routes du rendez-vous du jour (profil de la famille connectée seulement). */
export function dailyRoutes(deps: DailyDeps, owns: Ownership) {
  const service = createDailyService(deps);
  return async (app: FastifyInstance) => {
    route(app, api.daily, async ({ params, actor }) => {
      await owns.profile(actor(), params.id);
      return service.today(actor().familyId, params.id);
    });
    route(app, api.openDailyChest, async ({ params, actor }) => {
      await owns.profile(actor(), params.id);
      return service.openChest(params.id);
    });
    route(app, api.claimStreakChests, async ({ params, actor }) => {
      await owns.profile(actor(), params.id);
      return service.claimStreakChests(params.id);
    });
    route(app, api.openStreakChest, async ({ params, body, actor }) => {
      await owns.profile(actor(), params.id);
      return service.openStreakChest(params.id, body.days);
    });
    route(app, api.seeStreakChests, async ({ params, body, actor }) => {
      await owns.profile(actor(), params.id);
      await service.seeStreakChests(params.id, body.keys);
    });
    route(app, api.playedMonth, async ({ params, actor }) => {
      await owns.profile(actor(), params.id);
      return service.playedMonth(params.id, params.month);
    });
    route(app, api.playedDays, async ({ params, actor }) => {
      await owns.profile(actor(), params.id);
      return service.playedDays(params.id);
    });
  };
}
