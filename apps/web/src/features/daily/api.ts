import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, type Daily } from '@epicademie/shared';
import { request } from '../../shared/api/client.ts';
import { bossesKey } from '../../shared/api/queries.ts';

/** Rendez-vous du jour : quêtes, coffre et feu, tenus par le serveur. */
export const dailyQuery = (profileId: string) =>
  queryOptions({
    queryKey: ['daily', profileId] as const,
    queryFn: () => request(api.daily, { params: { id: profileId } }),
    // Les quêtes avancent en jouant : relues à chaque retour à l'accueil.
    staleTime: 0,
  });

export function useOpenDailyChest(profileId: string) {
  const qc = useQueryClient();
  const { queryKey } = dailyQuery(profileId);
  return useMutation({
    mutationFn: () => request(api.openDailyChest, { params: { id: profileId } }),
    onSuccess: ({ daily }) => {
      qc.setQueryData<Daily>(queryKey, daily);
      // Pièces et objets du coffre : solde et sac à jour.
      void qc.invalidateQueries({ queryKey: ['profiles'] });
      void qc.invalidateQueries({ queryKey: bossesKey(profileId) });
    },
    // Jour changé ou coffre déjà pris ailleurs : l'écran se remet à jour.
    onError: () => void qc.invalidateQueries({ queryKey }),
  });
}
