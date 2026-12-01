import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type TitleChoice } from '@epicademie/shared';
import { request } from '../../shared/api/client.ts';
import { journeyKey } from '../../shared/api/queries.ts';

/** Appels au serveur de « Mes progrès » : progrès personnel et titres portés. */

/** Progrès personnel et efforts de la semaine d'un profil. */
export const useJourney = (profileId: string) =>
  useQuery({
    queryKey: journeyKey(profileId),
    queryFn: () => request(api.journey, { params: { id: profileId } }),
  });

const titleChoiceKey = (profileId: string) => ['title-choice', profileId] as const;

/** Ceinture et insigne portés par un profil. */
export const useTitleChoice = (profileId: string) =>
  useQuery({
    queryKey: titleChoiceKey(profileId),
    queryFn: () => request(api.titleChoice, { params: { id: profileId } }),
  });

/** Enregistre le choix ; l'affichage suit la réponse du serveur. */
export function useSaveTitleChoice(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (choice: TitleChoice) => request(api.setTitleChoice, { params: { id: profileId }, body: choice }),
    // Un choix à la fois : deux touchers rapprochés arrivent dans l'ordre.
    scope: { id: `title-choice-${profileId}` },
    onSuccess: (saved) => qc.setQueryData(titleChoiceKey(profileId), saved),
  });
}
