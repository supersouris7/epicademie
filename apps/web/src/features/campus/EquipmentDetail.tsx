import type { CampusEquipment, CampusState } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

/**
 * Détail de l'équipement choisi : niveau, ce que permet le niveau, règle, bouton de construction ou d'amélioration
 * (avec son prix), campagne, et le capteur de pH sur la Station. Le serveur décide de tout : ici on affiche et on envoie.
 */
export function EquipmentDetail({
  equipment: e,
  state,
  busy,
  notice,
  onAct,
  onRun,
  onSensor,
}: {
  readonly equipment: CampusEquipment;
  readonly state: CampusState;
  readonly busy: boolean;
  readonly notice: string;
  readonly onAct: () => void;
  readonly onRun: () => void;
  readonly onSensor: () => void;
}) {
  const missing = e.cost !== null && e.unlocked && (e.level === 0 || e.tested) ? e.cost - state.coins : 0;
  return (
    <section aria-label={`Détail : ${e.name}`} className="cartoon bg-surface flex flex-col gap-3 p-4">
      <div className="flex items-center gap-3">
        <span className="bg-surface-2 grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-3xl" aria-hidden>
          {e.icon}
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-toon text-2xl leading-tight tracking-wide">{e.name}</h2>
          <p className="text-sm font-bold">
            {e.level > 0 ? `Équipement · Niveau ${e.level} / 3` : 'Projet de recherche'}
          </p>
        </div>
      </div>
      <ol className="grid grid-cols-3 gap-2" aria-label="Niveaux">
        {e.levels.map((_, i) => (
          <li
            key={i}
            aria-current={i + 1 === e.level ? 'step' : undefined}
            className={`rounded-lg py-1.5 text-center text-sm font-bold ${
              i < e.level ? 'bg-success text-on-light' : 'bg-surface-2'
            }`}
          >
            Niv. {i + 1}
          </li>
        ))}
      </ol>
      <p className="leading-snug">{e.levels[Math.max(e.level, 1) - 1]}</p>
      <p className="bg-surface-2 rounded-xl p-3 text-sm leading-snug">{e.requirement}</p>
      {e.action && (
        <GameButton
          variant="success"
          size="md"
          className="w-full"
          disabled={!e.canAct || busy}
          onClick={onAct}
          aria-label={`${e.action === 'fund' ? 'Financer' : 'Améliorer'} · ${plural(e.cost ?? 0, 'pièce')}`}
        >
          {e.action === 'fund' ? 'Financer' : 'Améliorer'} · {e.cost} pièces
        </GameButton>
      )}
      {missing > 0 && (
        <p className="text-center text-sm font-bold">Encore {plural(missing, 'pièce')}. Tu les gagnes en jouant.</p>
      )}
      {e.level > 0 && (
        <GameButton variant="accent" size="md" className="w-full" disabled={!e.canRun || busy} onClick={onRun}>
          {e.fee > 0 ? `Nouvelle campagne · ${e.fee} pièces` : 'Lancer la campagne de validation'}
        </GameButton>
      )}
      {e.module && e.level > 0 && (
        <GameButton
          variant="accent"
          size="md"
          className="w-full"
          disabled={e.module.installed || !e.module.canInstall || busy}
          onClick={onSensor}
        >
          {e.module.installed
            ? 'Capteur de pH installé'
            : `Installer un capteur de pH · ${plural(e.module.diamonds, 'diamant')}`}
        </GameButton>
      )}
      <p role="status" className="text-success min-h-[1.3em] text-sm font-bold">
        {notice}
      </p>
    </section>
  );
}
