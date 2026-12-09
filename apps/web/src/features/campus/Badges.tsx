import { useCampus } from './api.ts';

/**
 * « Mes badges » : les badges du Campus gagnés (un par voie terminée), en une rangée compacte (pictogramme et nom). Rien tant
 * qu'aucun badge n'est gagné. Affichée dans le bloc du titre de l'écran Progrès.
 */
export function CampusBadges({ profileId }: { readonly profileId: string }) {
  const { data } = useCampus(profileId);
  const earned = data?.collection.filter((v) => v.best !== null) ?? [];
  if (earned.length === 0) return null;
  return (
    <section aria-label="Mes badges" className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
      <h3 className="font-display text-sm tracking-wide">Mes badges</h3>
      <ul className="flex flex-wrap gap-1.5">
        {earned.map((v) => (
          <li
            key={v.id}
            className="border-outline bg-surface-2 flex items-center gap-1 rounded-full border-[length:var(--stroke-sm)] px-2 py-0.5 text-sm font-bold"
          >
            <span aria-hidden>{v.icon}</span>
            {v.badge}
          </li>
        ))}
      </ul>
    </section>
  );
}
