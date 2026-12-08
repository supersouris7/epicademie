import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  api,
  type CampusAnswer,
  type CampusBuildingId,
  type CampusReplay,
  type CampusSiteOpened,
  type CampusState,
  type CampusUnlock,
} from '@epicademie/shared';
import { request } from '../../shared/api/client.ts';

/** Campus : l'état (solde, arbres, prix, étoiles, collection) est tenu par le serveur, relu à chaque visite. */
export const campusKey = (profileId: string) => ['campus', profileId] as const;

const campusQuery = (profileId: string) =>
  queryOptions({
    queryKey: campusKey(profileId),
    queryFn: () => request(api.campus, { params: { id: profileId } }),
    staleTime: 0,
  });

export const useCampus = (profileId: string) => useQuery(campusQuery(profileId));

/** Débloquer, rejouer, reprendre un chantier : le serveur rend l'état à jour et la question ; le solde est relu avec lui. */
function useOpenSite<V>(profileId: string, call: (variables: V) => Promise<CampusSiteOpened>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: call,
    onSuccess: (opened) => {
      qc.setQueryData(campusKey(profileId), opened.state);
      void qc.invalidateQueries({ queryKey: ['profiles'] });
    },
    // Déjà fait dans un autre onglet, solde changé : l'écran se remet à jour.
    onError: () => void qc.invalidateQueries({ queryKey: campusKey(profileId) }),
  });
}

export const useUnlock = (profileId: string) =>
  useOpenSite(profileId, (body: CampusUnlock) => request(api.campusUnlock, { params: { id: profileId }, body }));

export const useReplay = (profileId: string) =>
  useOpenSite(profileId, (body: CampusReplay) => request(api.campusReplay, { params: { id: profileId }, body }));

export const useResume = (profileId: string) =>
  useOpenSite(profileId, (building: CampusBuildingId) =>
    request(api.campusSite, { params: { id: profileId }, body: { building } }),
  );

/** « Recommencer l'arbre » : pièces rendues, retour à l'étape 1. */
export function useReset(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (building: CampusBuildingId) =>
      request(api.campusReset, { params: { id: profileId }, body: { building } }),
    onSuccess: (state: CampusState) => {
      qc.setQueryData(campusKey(profileId), state);
      void qc.invalidateQueries({ queryKey: ['profiles'] });
    },
    onError: () => void qc.invalidateQueries({ queryKey: campusKey(profileId) }),
  });
}

export const answerQuestion = (profileId: string, body: CampusAnswer) =>
  request(api.campusAnswer, { params: { id: profileId }, body });
