import type { CampusEquipment, CampusMonument, CampusState } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { mainAction, monumentAction, type Target } from './actions.ts';
import { Referent, Stars } from './Stars.tsx';
import { Sheet } from './Sheet.tsx';

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

interface Props {
  readonly target: Target;
  readonly state: CampusState;
  readonly busy: boolean;
  readonly notice: string;
  readonly onFund: (id: CampusEquipment['id'] | CampusMonument['id']) => void;
  readonly onRun: (id: CampusEquipment['id'] | CampusMonument['id']) => void;
  readonly onSensor: () => void;
  readonly onClose: () => void;
}

const MONUMENT_TEXT: Record<CampusMonument['state'], (m: CampusMonument) => string> = {
  locked: (m) => m.condition,
  ready: () => 'Les trois bâtiments du quartier sont au niveau 3 : ce monument peut être construit.',
  built: () => 'Monument construit. Son Défi réunit les trois bâtiments du quartier (6 cartes, gratuit).',
  done: () => 'Défi du quartier réussi. Tu peux le rejouer pour gagner plus d’étoiles.',
};

function Notice({ text }: { readonly text: string }) {
  return (
    <p role="status" className="text-success min-h-[1.3em] text-sm font-bold">
      {text}
    </p>
  );
}

function MonumentSheet({
  m,
  state,
  busy,
  notice,
  onFund,
  onRun,
  onClose,
}: Omit<Props, 'target' | 'onSensor'> & { readonly m: CampusMonument }) {
  const quarter = state.quarters.find((q) => q.id === m.quarter);
  const action = monumentAction(m, state.coins);
  return (
    <Sheet title={m.name} onClose={onClose}>
      <div className="flex items-center gap-3">
        {quarter && <Referent name={quarter.referent.name} quarter={quarter.id} />}
        <p className="text-sm leading-snug font-bold">{MONUMENT_TEXT[m.state](m)}</p>
      </div>
      {(m.state === 'built' || m.state === 'done') && <Stars count={m.stars} />}
      <GameButton
        variant={action.kind === 'run' ? 'accent' : 'success'}
        className="w-full"
        disabled={action.disabled || busy}
        onClick={() => (action.kind === 'run' ? onRun(m.id) : onFund(m.id))}
      >
        {action.label}
      </GameButton>
      {action.reason && <p className="text-center text-sm font-bold">{action.reason}</p>}
      <Notice text={notice} />
    </Sheet>
  );
}

function Levels({ e }: { readonly e: CampusEquipment }) {
  return (
    <ol className="grid gap-2" aria-label="Niveaux">
      {e.levels.map((text, i) => (
        <li
          key={i}
          aria-current={i + 1 === e.level ? 'step' : undefined}
          className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm ${i < e.level ? 'bg-success/30' : 'bg-surface-2'} ${i + 1 === e.level ? 'ring-gold ring-2' : ''}`}
        >
          <strong className="w-12 shrink-0">Niv. {i + 1}</strong>
          <span className="min-w-0 flex-1 leading-tight">{text}</span>
          <Stars count={e.stars[i] ?? 0} size={16} />
        </li>
      ))}
    </ol>
  );
}

function EquipmentSheet({
  e,
  state,
  busy,
  notice,
  onFund,
  onRun,
  onSensor,
  onClose,
}: Omit<Props, 'target'> & { readonly e: CampusEquipment }) {
  const quarter = state.quarters.find((q) => q.id === e.quarter);
  const action = mainAction(e, state.coins);
  const module = e.id === 'eco-mare' && e.level > 0 ? quarter?.module : null;
  const funding = action.kind === 'fund' || action.kind === 'improve';
  return (
    <Sheet title={e.name} onClose={onClose}>
      <div className="flex items-center gap-3">
        {quarter && <Referent name={quarter.referent.name} quarter={quarter.id} />}
        <p className="text-sm leading-snug font-bold">{quarter?.problem}</p>
        <GameIcon id={e.icon} size={40} />
      </div>
      <Levels e={e} />
      <p className="bg-surface-2 rounded-xl p-3 text-sm leading-snug">{e.requirement}</p>
      <p className="text-sm leading-snug opacity-90">Notions : {e.notions}</p>
      <GameButton
        variant={funding ? 'success' : 'accent'}
        className="w-full"
        disabled={action.disabled || busy}
        onClick={() => (funding ? onFund(e.id) : onRun(e.id))}
      >
        {action.label}
      </GameButton>
      {action.reason && <p className="text-center text-sm font-bold">{action.reason}</p>}
      {e.tested && action.kind === 'improve' && (
        <GameButton variant="surface" size="sm" className="w-full" disabled={busy} onClick={() => onRun(e.id)}>
          Rejouer : {e.name} niv. {e.level}
        </GameButton>
      )}
      {module && (
        <GameButton
          variant="accent"
          size="sm"
          className="w-full"
          disabled={module.installed || !module.canInstall || busy}
          onClick={onSensor}
        >
          {module.installed
            ? 'Capteur de pH installé'
            : `Installer un capteur de pH · ${plural(module.diamonds, 'diamant')}`}
        </GameButton>
      )}
      <Notice text={notice} />
    </Sheet>
  );
}

/**
 * Fiche d'un bâtiment ou d'un monument : le problème à résoudre, les trois niveaux avec leurs étoiles, la règle et le bouton
 * principal (construire, lancer la campagne, améliorer ou rejouer). Le serveur décide de tout : ici on affiche et on envoie.
 */
export function BuildingSheet({ target, ...rest }: Props) {
  return target.kind === 'monument' ? (
    <MonumentSheet m={target.item} {...rest} />
  ) : (
    <EquipmentSheet e={target.item} {...rest} />
  );
}
