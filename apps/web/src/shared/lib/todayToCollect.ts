import { useQuery } from '@tanstack/react-query';
import { api } from '@epicademie/shared';
import { request } from '../api/client.ts';

/**
 * Quelque chose à récupérer dans l'onglet « Aujourd'hui » (pastille jaune) : coffre du jour prêt et pas encore pris,
 * ou coffre de flamme de la semaine gagné et pas encore ouvert. Même clé de cache que le rendez-vous du jour (`dailyQuery`).
 */
export function useTodayToCollect(profileId: string): boolean {
  const { data } = useQuery({
    queryKey: ['daily', profileId] as const,
    queryFn: () => request(api.daily, { params: { id: profileId } }),
    staleTime: 0,
  });
  if (!data) return false;
  const fireChest = data.fire.steps.find((s) => s.days === 4);
  return (data.chest.ready && !data.chest.opened) || (fireChest?.granted === true && !fireChest.opened);
}
