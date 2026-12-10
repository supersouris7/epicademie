import { useEffect } from 'react';
import { queryOptions, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { api, type Daily } from '@epicademie/shared';
import { request } from '../../shared/api/client.ts';
import { bossesKey } from '../../shared/api/queries.ts';

/** Rendez-vous du jour : quêtes, coffres et série, tenus par le serveur. */
export const dailyQuery = (profileId: string) =>
  queryOptions({
    queryKey: ['daily', profileId] as const,
    queryFn: () => request(api.daily, { params: { id: profileId } }),
    // Les quêtes avancent en jouant : relues à chaque retour à l'accueil.
    staleTime: 0,
  });

/** Calendrier des activités : les jours joués d'un mois (`AAAA-MM`). */
export const playedMonthQuery = (profileId: string, month: string) =>
  queryOptions({
    queryKey: ['played-month', profileId, month] as const,
    queryFn: () => request(api.playedMonth, { params: { id: profileId, month } }),
    // Jouer ajoute un jour : relu à chaque retour sur l'onglet.
    staleTime: 0,
  });

/** Ouverture du coffre du jour : la carte, le solde et le sac sont remis à jour. */
export function useOpenDailyChest(profileId: string) {
  const qc = useQueryClient();
  const { queryKey } = dailyQuery(profileId);
  return useMutation({
    mutationFn: () => request(api.openDailyChest, { params: { id: profileId } }),
    onSuccess: ({ daily }) => {
      qc.setQueryData<Daily>(queryKey, daily);
      refreshLoot(qc, profileId);
    },
    // Jour changé, ou coffre déjà pris ailleurs : l'écran se remet à jour.
    onError: () => void qc.invalidateQueries({ queryKey }),
  });
}

/** Ouverture du coffre de flamme de la semaine : la ligne, le solde et le sac sont remis à jour. */
export function useOpenFireChest(profileId: string) {
  const qc = useQueryClient();
  const { queryKey } = dailyQuery(profileId);
  return useMutation({
    mutationFn: () => request(api.openFireChest, { params: { id: profileId } }),
    onSuccess: ({ daily }) => {
      qc.setQueryData<Daily>(queryKey, daily);
      refreshLoot(qc, profileId);
    },
    // Déjà ouvert ailleurs, ou feu pas complet : la ligne se remet à jour.
    onError: () => void qc.invalidateQueries({ queryKey }),
  });
}

/**
 * Feu de la semaine : demandé une fois par visite de l'accueil. Le serveur attribue les étapes
 * atteintes (rattrapage compris) et renvoie les coffres ouverts d'office tant qu'ils n'ont pas été
 * signalés vus, ce qui est fait une fois affichés.
 */
export const fireCatchUpKey = (profileId: string) => ['fire-catch-up', profileId] as const;

/** Demande du rattrapage du feu de la semaine (sans signaler les coffres vus). */
export function useFireCatchUpQuery(profileId: string) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: fireCatchUpKey(profileId),
    queryFn: async () => {
      const result = await request(api.claimFire, { params: { id: profileId } });
      if (result.chests.length > 0 || result.steps.length > 0) {
        refreshLoot(qc, profileId);
        // Une étape vient d'être attribuée : la ligne se remet à jour.
        await qc.invalidateQueries({ queryKey: dailyQuery(profileId).queryKey });
      }
      return result;
    },
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
}

/** Rattrapage du feu, signalé vu une fois les coffres affichés. */
export function useFireCatchUp(profileId: string) {
  const query = useFireCatchUpQuery(profileId);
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
