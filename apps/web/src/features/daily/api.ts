import { useEffect } from 'react';
import { queryOptions, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { api, type Daily } from '@epicademie/shared';
import { request } from '../../shared/api/client.ts';
import { bossesKey } from '../../shared/api/queries.ts';

/** Rendez-vous du jour : quêtes, coffres et feu, tenus par le serveur. */
export const dailyQuery = (profileId: string) =>
  queryOptions({
    queryKey: ['daily', profileId] as const,
    queryFn: () => request(api.daily, { params: { id: profileId } }),
    // Les quêtes avancent en jouant : relues à chaque retour à l'accueil.
    staleTime: 0,
  });

/** Ouverture d'un coffre de l'encadré : la carte, le solde et le sac sont remis à jour. */
function useOpenChest(profileId: string, endpoint: typeof api.openDailyChest) {
  const qc = useQueryClient();
  const { queryKey } = dailyQuery(profileId);
  return useMutation({
    mutationFn: () => request(endpoint, { params: { id: profileId } }),
    onSuccess: ({ daily }) => {
      qc.setQueryData<Daily>(queryKey, daily);
      refreshLoot(qc, profileId);
    },
    // Jour ou semaine changés, ou coffre déjà pris ailleurs : l'écran se remet à jour.
    onError: () => void qc.invalidateQueries({ queryKey }),
  });
}

export const useOpenDailyChest = (profileId: string) => useOpenChest(profileId, api.openDailyChest);
export const useOpenFireChest = (profileId: string) => useOpenChest(profileId, api.openFireChest);

/**
 * Étapes du feu et coffres de flamme des semaines passées : demandés une fois par visite de l'accueil.
 * Le serveur attribue les étapes atteintes, et renvoie les coffres tant qu'ils n'ont pas été signalés
 * vus, ce qui est fait une fois affichés.
 */
export function useFireChestCatchUp(profileId: string) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ['fire-chest-catch-up', profileId],
    queryFn: async () => {
      const result = await request(api.claimFireChests, { params: { id: profileId } });
      if (result.chests.length > 0 || result.steps.length > 0) refreshLoot(qc, profileId);
      // Une étape vient d'être attribuée : sa coche s'affiche.
      if (result.steps.length > 0) await qc.invalidateQueries({ queryKey: dailyQuery(profileId).queryKey });
      return result;
    },
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
  const weeks = query.data?.weeks;
  useEffect(() => {
    if (!weeks?.length) return;
    // Échec sans gravité : les coffres seront montrés de nouveau à la prochaine visite.
    request(api.seeFireChests, { params: { id: profileId }, body: { weeks } }).catch(() => undefined);
  }, [profileId, weeks]);
  return query;
}

/** Pièces et objets d'un coffre : solde et sac à jour. */
function refreshLoot(qc: QueryClient, profileId: string): void {
  void qc.invalidateQueries({ queryKey: ['profiles'] });
  void qc.invalidateQueries({ queryKey: bossesKey(profileId) });
}
