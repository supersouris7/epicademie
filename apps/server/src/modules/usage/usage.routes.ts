import type { FastifyInstance } from 'fastify';
import { api } from '@epicademie/shared';
import { route } from '../../core/http/route.ts';
import type { UsageService } from './usage.service.ts';

/** Routes des statistiques d'usage (accès et permissions du contrat vérifiés par `route()`). */
export function usageRoutes(service: UsageService) {
  return async (app: FastifyInstance) => {
    route(app, api.adminUsage, ({ params }) => service.report(params.days));
    route(app, api.usageSetting, ({ actor }) => service.setting(actor().familyId));
    route(app, api.setUsageSetting, ({ actor, body }) => service.setSetting(actor().familyId, body));
  };
}
