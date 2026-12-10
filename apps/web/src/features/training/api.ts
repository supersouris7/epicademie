import { queryOptions, useQuery } from '@tanstack/react-query';
import { api, type AnswerSubmit, type HintRequest, type SessionCreate } from '@epicademie/shared';
import { request } from '../../shared/api/client.ts';
import { LONG_FRESH_MS } from '../../shared/api/queryClient.ts';

/** Appels au serveur pour l'entraînement : progression par notion, partie, réponses, bilan. */
export { bossesKey, journeyKey, skillsKey, useSkills } from '../../shared/api/queries.ts';

export const masteryKey = (profileId: string) => ['mastery-rewards', profileId] as const;

export const learningKey = (profileId: string) => ['learning', profileId] as const;

/** Rapport d’apprentissage du joueur (révisions dues, notions à retravailler) ; même cache que l’Espace parent. */
export const useLearningReport = (profileId: string) =>
  useQuery({
    queryKey: learningKey(profileId),
    queryFn: () => request(api.learningReport, { params: { id: profileId } }),
  });

/** Paliers de chapitre et de matière gagnés, relus à chaque visite (une partie a pu en ajouter). */
export const useMasteryRewards = (profileId: string) =>
  useQuery({
    queryKey: masteryKey(profileId),
    queryFn: () => request(api.masteryRewards, { params: { id: profileId } }),
    staleTime: 0,
  });

export const startSession = (input: SessionCreate) => request(api.startSession, { body: input });

export const submitAnswer = (sessionId: string, answer: AnswerSubmit) =>
  request(api.answerSession, { params: { id: sessionId }, body: answer });

/** Indice demandé avant de répondre (1 par question, 3 par série ; le serveur compte, ADR 0070). */
export const takeHint = (sessionId: string, q: HintRequest) =>
  request(api.takeHint, { params: { id: sessionId }, body: q });

export const finishSession = (sessionId: string) => request(api.finishSession, { params: { id: sessionId } });

export const markConfused = (sessionId: string, skillId: string) =>
  request(api.markConfused, { params: { id: sessionId }, body: { skillId } });

export const disabledSkillsQuery = queryOptions({
  queryKey: ['content', 'disabled'] as const,
  queryFn: async () => new Set((await request(api.disabledContent)).skills),
  staleTime: LONG_FRESH_MS,
});

/** Notions désactivées par l'équipe (en maintenance) : le jeu ne les propose plus. */
export const useDisabledSkills = () => useQuery(disabledSkillsQuery);
