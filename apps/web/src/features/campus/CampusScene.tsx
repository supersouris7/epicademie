import type { CampusEquipment, CampusEquipmentId } from '@epicademie/shared';

/** Emplacement de chaque équipement sur l'île (pourcentages de la scène). */
const SPOTS: Record<CampusEquipmentId, { left: string; top: string }> = {
  jardin: { left: '12%', top: '46%' },
  mare: { left: '37%', top: '24%' },
  observatoire: { left: '62%', top: '8%' },
  serre: { left: '66%', top: '52%' },
};

/**
 * Vue du campus : une île avec les quatre équipements. Un équipement construit s'allume (bordure verte, pleine
 * couleur) ; les autres restent éteints. Décoratif : l'état est écrit à côté (« n équipements construits sur 4 »).
 */
export function CampusScene({ equipment }: { readonly equipment: readonly CampusEquipment[] }) {
  return (
    <div aria-hidden className="relative isolate mx-auto h-36 w-full max-w-md sm:h-44">
      <div
        className="border-outline absolute inset-x-[6%] top-[22%] -z-10 h-[62%] -rotate-[10deg] rounded-[50%] border-[length:var(--stroke-sm)] bg-[var(--af-green-700)] shadow-[0_10px_0_var(--af-cyan-700),0_18px_0_var(--af-violet-900)]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(110deg, color-mix(in srgb, var(--af-green-300) 35%, transparent) 0 1px, transparent 1px 14px)',
        }}
      />
      {equipment.map((e) => (
        <div
          key={e.id}
          data-built={e.level > 0}
          className={`border-outline absolute grid h-12 w-12 place-items-center rounded-2xl border-[length:var(--stroke-sm)] text-2xl transition-opacity ${
            e.level > 0
              ? 'bg-[var(--af-cyan-700)] shadow-[0_0_0_3px_var(--success),0_5px_0_var(--shadow)]'
              : 'bg-[var(--af-violet-900)] opacity-45 shadow-[0_5px_0_var(--shadow)]'
          }`}
          style={SPOTS[e.id]}
        >
          {e.icon}
        </div>
      ))}
    </div>
  );
}
