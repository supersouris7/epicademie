import { queryOptions, useQuery } from '@tanstack/react-query';
import { api, type AnswerSubmit, type Feeling, type HintRequest, type SessionCreate } from '@epicademie/shared';
import { request } from '../../shared/api/client.ts';
import { LONG_FRESH_MS } from '../../shared/api/queryClient.ts';

/** Appels au serveur pour l'entraînement : progression par notion, partie, réponses, bilan. */
export { bossesKey, journeyKey, skillsKey, useSkills } from '../../shared/api/queries.ts';

export const masteryKey = (profileId: string) => ['mastery-rewards', profileId] as const;

/** Paliers de chapitre et de matière gagnés, relus à chaque visite (une partie a pu en ajouter). */
export const useMasteryRewards = (profileId: string) =>
  useQuery({
    queryKey: masteryKey(profileId),
    queryFn: () => request(api.masteryRewards, { params: { id: profileId } }),
    staleTime: 0,
  });

/** Coffres pas encore montrés : demandés une fois par visite (le serveur ne les redonne pas). */
export const useMasteryClaim = (profileId: string) =>
  useQuery({
    queryKey: ['mastery-claim', profileId],
    queryFn: () => request(api.claimMasteryRewards, { params: { id: profileId } }),
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });

export const startSession = (input: SessionCreate) => request(api.startSession, { body: input });

export const submitAnswer = (sessionId: string, answer: AnswerSubmit) =>
  request(api.answerSession, { params: { id: sessionId }, body: answer });

export const takeHint = (sessionId: string, question: HintRequest) =>
  request(api.takeHint, { params: { id: sessionId }, body: question });

export const finishSession = (sessionId: string) => request(api.finishSession, { params: { id: sessionId } });

export const rateSession = (sessionId: string, feeling: Feeling) =>
  request(api.rateSession, { params: { id: sessionId }, body: { feeling } });

export const markConfused = (sessionId: string, skillId: string) =>
  request(api.markConfused, { params: { id: sessionId }, body: { skillId } });

export const disabledSkillsQuery = queryOptions({
  queryKey: ['content', 'disabled'] as const,
  queryFn: async () => new Set((await request(api.disabledContent)).skills),
  staleTime: LONG_FRESH_MS,
});

/** Notions désactivées par l'équipe (en maintenance) : le jeu ne les propose plus. */
export const useDisabledSkills = () => useQuery(disabledSkillsQuery);
