import type { FastifyInstance } from 'fastify';
import { api } from '@epicademie/shared';
import { route } from '../../core/http/route.ts';
import type { Ownership } from '../accounts/index.ts';
import type { UsageService } from '../usage/index.ts';
import type { BillingService } from '../billing/index.ts';
import type { TrainingService } from './training.service.ts';

/**
 * Routes HTTP de l'entraînement : vérifient que le profil ou la partie désignés appartiennent à
 * la famille connectée, puis appellent le service (aucune règle métier ici).
 */
export function trainingRoutes(
  service: TrainingService,
  owns: Ownership,
  billing: BillingService,
  usage: UsageService,
) {
  return async (app: FastifyInstance) => {
    route(app, api.listSkills, async ({ params, actor }) => {
      await owns.profile(actor(), params.id);
      return service.skills(params.id);
    });
    route(app, api.defiRecords, async ({ params, actor }) => {
      await owns.profile(actor(), params.id);
      return service.defiRecords(params.id);
    });
    route(app, api.chapterTrophies, async ({ params, actor }) => {
      await owns.profile(actor(), params.id);
      return service.chapterTrophies(params.id);
    });
    route(app, api.masteryRewards, async ({ params, actor }) => {
      await owns.profile(actor(), params.id);
      return service.masteryRewards(params.id);
    });
    route(app, api.claimMasteryRewards, async ({ params, actor }) => {
      await owns.profile(actor(), params.id);
      return service.claimMastery(params.id);
    });
    route(app, api.titleChoice, async ({ params, actor }) => {
      await owns.profile(actor(), params.id);
      return service.titleChoice(params.id);
    });
    route(app, api.setTitleChoice, async ({ params, body, actor }) => {
      await owns.profile(actor(), params.id);
      return service.setTitleChoice(params.id, body);
    });
    route(app, api.startSession, async ({ body, request, actor }) => {
      await owns.profile(actor(), body.profileId);
      // Chapitre payant : abonnement familial requis (le 1er chapitre de chaque classe est gratuit).
      await billing.requireChapter(actor().familyId, body.chapterId);
      return service.start(body, await usage.deviceFor(actor().familyId, request.headers));
    });
    route(app, api.answerSession, async ({ params, body, actor }) => {
      await owns.game(actor(), params.id);
      // Révisions et séances ciblées mêlent des chapitres : contrôle notion par notion.
      await billing.requireSkill(actor().familyId, body.skillId);
      return service.answer(params.id, body);
    });
    route(app, api.takeHint, async ({ params, body, actor }) => {
      await owns.game(actor(), params.id);
      await billing.requireSkill(actor().familyId, body.skillId);
      return service.hint(params.id, body);
    });
    route(app, api.markConfused, async ({ params, body, actor }) => {
      await owns.game(actor(), params.id);
      await service.confused(params.id, body.skillId);
    });
    route(app, api.rateSession, async ({ params, body, actor }) => {
      await owns.game(actor(), params.id);
      await service.rate(params.id, body.feeling);
    });
    route(app, api.finishSession, async ({ params, actor }) => {
      await owns.game(actor(), params.id);
      return service.finish(params.id);
    });
  };
}
