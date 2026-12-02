import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { useRealtime } from '../realtime/index.ts';

/** Fin de duel : XP de participation (jusqu’au plafond du jour) et, au premier duel du jour, le coffre. */
export function ArenaRewardNote({ arenaId }: { readonly arenaId: string }) {
  const reward = useRealtime((s) => (s.reward?.arenaId === arenaId ? s.reward : null));
  const qc = useQueryClient();
  useEffect(() => {
    // XP, pièces et diamant affichés : relus après le crédit du serveur.
    if (reward) void qc.invalidateQueries({ queryKey: ['profiles'] });
  }, [reward, qc]);
  if (!reward) return null;
  if (reward.xp === 0) {
    return (
      <p className="cartoon bg-surface px-4 py-2 font-bold" role="status">
        Beau duel ! Ton XP de duel du jour est au complet : joue pour le plaisir, elle revient demain.
      </p>
    );
  }
  return (
    <>
      <p className="cartoon bg-success px-4 py-2 font-bold text-white" role="status">
        +{reward.xp} XP pour avoir joué !
      </p>
      {reward.chest ? (
        <ChestReveal chest={reward.chest} />
      ) : (
        <p className="text-muted font-bold">Coffre du jour déjà ouvert : un autre t’attend demain.</p>
      )}
    </>
  );
}
