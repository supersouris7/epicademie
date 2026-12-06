import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type CampusLevelId } from '@epicademie/shared';
import { request } from '../../shared/api/client.ts';

/** Campus : l'état (solde, projets, emplacements) est tenu par le serveur, relu à chaque visite. */
export const campusKey = (profileId: string) => ['campus', profileId] as const;

const campusQuery = (profileId: string) =>
  queryOptions({
    queryKey: campusKey(profileId),
    queryFn: () => request(api.campus, { params: { id: profileId } }),
    staleTime: 0,
  });

export const useCampus = (profileId: string) => useQuery(campusQuery(profileId));

export const useNotebook = (profileId: string) =>
  useQuery({
    queryKey: ['campus-notebook', profileId] as const,
    queryFn: () => request(api.campusNotebook, { params: { id: profileId } }),
    staleTime: 0,
  });

/** Financement : le serveur rend l'état à jour ; le solde des compteurs est relu avec lui. */
export function useFund(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (nodeId: CampusLevelId) => request(api.campusFund, { params: { id: profileId }, body: { nodeId } }),
    onSuccess: (state) => {
      qc.setQueryData(campusKey(profileId), state);
      void qc.invalidateQueries({ queryKey: ['profiles'] });
    },
    // Déjà financé dans un autre onglet, solde changé : l'écran se remet à jour.
    onError: () => void qc.invalidateQueries({ queryKey: campusKey(profileId) }),
  });
}

export const startRun = (profileId: string, nodeId: CampusLevelId) =>
  request(api.campusStart, { params: { id: profileId }, body: { nodeId } });

export const answerCard = (profileId: string, cardId: string, choice: string) =>
  request(api.campusAnswer, { params: { id: profileId }, body: { cardId, choice } });
