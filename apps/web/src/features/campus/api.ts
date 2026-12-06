import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  api,
  type CampusDecorAction,
  type CampusEquipmentId,
  type CampusEventId,
  type CampusMonumentId,
  type CampusState,
  type CampusTargetId,
} from '@epicademie/shared';
import { request } from '../../shared/api/client.ts';

/** Campus : l'état (solde, bâtiments, prix, règles, objectif) est tenu par le serveur, relu à chaque visite. */
export const campusKey = (profileId: string) => ['campus', profileId] as const;

const campusQuery = (profileId: string) =>
  queryOptions({
    queryKey: campusKey(profileId),
    queryFn: () => request(api.campus, { params: { id: profileId } }),
    staleTime: 0,
  });

export const useCampus = (profileId: string) => useQuery(campusQuery(profileId));

export const notebookKey = (profileId: string) => ['campus-notebook', profileId] as const;

export const useNotebook = (profileId: string) =>
  useQuery({
    queryKey: notebookKey(profileId),
    queryFn: () => request(api.campusNotebook, { params: { id: profileId } }),
    staleTime: 0,
  });

/** Construction, amélioration, module, décor : le serveur rend l'état à jour ; le solde des compteurs est relu avec lui. */
function useCampusAction<V>(profileId: string, call: (variables: V) => Promise<CampusState>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: call,
    onSuccess: (state) => {
      qc.setQueryData(campusKey(profileId), state);
      void qc.invalidateQueries({ queryKey: ['profiles'] });
    },
    // Déjà fait dans un autre onglet, solde changé : l'écran se remet à jour.
    onError: () => void qc.invalidateQueries({ queryKey: campusKey(profileId) }),
  });
}

export const useBuild = (profileId: string) =>
  useCampusAction(profileId, (targetId: CampusEquipmentId | CampusMonumentId) =>
    request(api.campusFund, { params: { id: profileId }, body: { targetId } }),
  );

export const useSensor = (profileId: string) =>
  useCampusAction(profileId, () =>
    request(api.campusModule, { params: { id: profileId }, body: { module: 'ph' as const } }),
  );

export const useIgnore = (profileId: string) =>
  useCampusAction(profileId, (eventId: CampusEventId) =>
    request(api.campusIgnore, { params: { id: profileId }, body: { eventId } }),
  );

export const useDecor = (profileId: string) =>
  useCampusAction(profileId, (action: CampusDecorAction) =>
    request(api.campusDecor, { params: { id: profileId }, body: action }),
  );

export const startRun = (profileId: string, targetId: CampusTargetId) =>
  request(api.campusStart, { params: { id: profileId }, body: { targetId } });

export const answerCard = (profileId: string, position: number, choice: string) =>
  request(api.campusAnswer, { params: { id: profileId }, body: { position, choice } });
