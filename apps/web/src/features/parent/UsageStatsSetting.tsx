import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@epicademie/shared';
import { ApiError, request } from '../../shared/api/client.ts';
import { PARENT_GC_MS } from '../../shared/api/queryClient.ts';

const KEY = ['usage-setting'];

/** Opposition aux statistiques d'usage, pour toute la famille (appliquée par le serveur). */
export function UsageStatsSetting() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: KEY,
    queryFn: () => request(api.usageSetting),
    gcTime: PARENT_GC_MS,
    meta: { parentOnly: true },
  });
  const save = useMutation({
    mutationFn: (enabled: boolean) => request(api.setUsageSetting, { body: { enabled } }),
    onSuccess: (setting) => qc.setQueryData(KEY, setting),
  });
  return (
    <div className="flex flex-col gap-2">
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold">
        <input
          type="checkbox"
          className="accent-accent size-6 shrink-0"
          checked={data?.enabled ?? false}
          disabled={!data || save.isPending}
          onChange={(e) => save.mutate(e.target.checked)}
        />
        Compter nos parties dans les statistiques d’usage
      </label>
      <p className="text-muted text-sm">
        Type d’appareil, classe, mode de jeu, durée et réussite, lus uniquement sous forme de totaux pour améliorer le
        jeu. Si vous décochez, vos parties ne sont plus comptées et les types d’appareil déjà notés sont effacés.
      </p>
      {save.isError && (
        <p role="alert" className="text-danger font-bold">
          {save.error instanceof ApiError ? save.error.message : 'Enregistrement impossible.'}
        </p>
      )}
    </div>
  );
}
