import { useEffect } from 'react';
import {
  queryOptions,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { weekOf } from '@epicademie/engine';
import { api, type Daily, type StreakChestDays } from '@epicademie/shared';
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

/**
 * Jours joués cette semaine (lundi → dimanche autour de `day`, 0 à 7) : le calendrier des activités
 * donne les jours joués par mois, et la semaine peut chevaucher deux mois.
 */
export function useWeekPlayed(profileId: string, day: string): number {
  const week = weekOf(day);
  const months = [...new Set(week.map((d) => d.slice(0, 7)))];
  const results = useQueries({ queries: months.map((month) => playedMonthQuery(profileId, month)) });
  const played = new Set(results.flatMap((r) => r.data?.days ?? []));
  return week.filter((d) => played.has(d)).length;
}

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

/** Ouverture d'un coffre de la série gagné : la barre, le solde et le sac sont remis à jour. */
export function useOpenStreakChest(profileId: string) {
  const qc = useQueryClient();
  const { queryKey } = dailyQuery(profileId);
  return useMutation({
    mutationFn: (days: StreakChestDays) => request(api.openStreakChest, { params: { id: profileId }, body: { days } }),
    onSuccess: ({ daily }) => {
      qc.setQueryData<Daily>(queryKey, daily);
      refreshLoot(qc, profileId);
    },
    // Déjà ouvert ailleurs : la barre se remet à jour.
    onError: () => void qc.invalidateQueries({ queryKey }),
  });
}

/**
 * Coffres de la série : demandés une fois par visite de l'accueil. Le serveur attribue ceux qui sont
 * gagnés, et les renvoie tant qu'ils n'ont pas été signalés vus, ce qui est fait une fois affichés.
 */
export const streakCatchUpKey = (profileId: string) => ['streak-catch-up', profileId] as const;

/** Demande des coffres de la série (sans signaler qu'ils sont vus). */
export function useStreakCatchUpQuery(profileId: string) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: streakCatchUpKey(profileId),
    queryFn: async () => {
      const result = await request(api.claimStreakChests, { params: { id: profileId } });
      if (result.chests.length > 0) {
        refreshLoot(qc, profileId);
        // Un coffre vient d'être attribué : il s'ouvre aussi sur la barre.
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

/** Coffres de la série, signalés vus une fois affichés (par la barre de la série). */
export function useStreakCatchUp(profileId: string) {
  const query = useStreakCatchUpQuery(profileId);
  const keys = query.data?.keys;
  useEffect(() => {
    if (!keys?.length) return;
    // Échec sans gravité : les coffres seront montrés de nouveau à la prochaine visite.
    request(api.seeStreakChests, { params: { id: profileId }, body: { keys } }).catch(() => undefined);
  }, [profileId, keys]);
  return query;
}

/** Pièces et objets d'un coffre : solde et sac à jour. */
function refreshLoot(qc: QueryClient, profileId: string): void {
  void qc.invalidateQueries({ queryKey: ['profiles'] });
  void qc.invalidateQueries({ queryKey: bossesKey(profileId) });
}
