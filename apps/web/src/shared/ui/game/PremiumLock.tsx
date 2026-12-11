import { LockIcon } from './LockBadge.tsx';

/** Pastille « Abonnement » sur un chapitre réservé à l'abonnement familial. */
export function PremiumLock() {
  return (
    <span className="bg-accent inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold text-white">
      <LockIcon size={16} />
      Abonnement
    </span>
  );
}
