import type { CampusEquipment, CampusEquipmentId } from '@epicademie/shared';
import { LockIcon } from '../../shared/ui/game/LockBadge.tsx';

const statusOf = (e: CampusEquipment) =>
  e.level > 0 ? `Niveau ${e.level} / 3` : e.unlocked ? 'À financer' : 'Verrouillé';

const LINE = 'border-[var(--af-violet-300)]';

function Node({
  equipment,
  selected,
  onSelect,
}: {
  readonly equipment: CampusEquipment;
  readonly selected: boolean;
  readonly onSelect: () => void;
}) {
  const status = statusOf(equipment);
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`${equipment.name}, ${status.toLowerCase()}`}
      onClick={onSelect}
      className={`cartoon cartoon-press focus-visible:outline-gold flex min-h-16 w-full max-w-64 items-center gap-2 p-2 text-left focus-visible:outline-4 focus-visible:outline-offset-2 ${
        selected ? 'bg-accent ring-gold ring-4' : 'bg-surface-2'
      }`}
    >
      <span className="bg-surface grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl" aria-hidden>
        {equipment.icon}
      </span>
      <span className="min-w-0">
        <strong className="font-display block text-sm leading-tight sm:text-base">{equipment.name}</strong>
        <small className="flex items-center gap-1 text-sm leading-tight">
          {!equipment.unlocked && equipment.level === 0 && <LockIcon size={14} />}
          {status}
        </small>
      </span>
    </button>
  );
}

/**
 * Arbre de recherche : le Jardin expérimental à la racine, la Station de la mare et l'Observatoire en dessous, la Serre
 * écologique sous la Station. Les liens sont dessinés ; un équipement s'ouvre quand une campagne a été terminée avec son parent.
 */
export function CampusTree({
  equipment,
  selected,
  onSelect,
}: {
  readonly equipment: readonly CampusEquipment[];
  readonly selected: CampusEquipmentId;
  readonly onSelect: (id: CampusEquipmentId) => void;
}) {
  const by = (id: CampusEquipmentId) => {
    const found = equipment.find((e) => e.id === id);
    if (!found) throw new Error(`équipement absent : ${id}`);
    return found;
  };
  const node = (id: CampusEquipmentId) => (
    <Node equipment={by(id)} selected={selected === id} onSelect={() => onSelect(id)} />
  );
  return (
    <div className="flex flex-col items-center gap-5 pt-1 pb-2">
      <div className="relative flex w-full justify-center">
        {node('jardin')}
        <span aria-hidden className={`absolute top-full left-1/2 h-5 border-l-2 ${LINE}`} />
      </div>
      <div className="relative grid w-full grid-cols-2 justify-items-center gap-3">
        <span
          aria-hidden
          className={`absolute -top-3 right-1/4 left-1/4 h-3 rounded-t-lg border-2 border-b-0 ${LINE}`}
        />
        {node('mare')}
        {node('observatoire')}
      </div>
      <div className="relative grid w-full grid-cols-2 justify-items-center gap-3">
        <span aria-hidden className={`absolute -top-5 left-1/4 h-5 border-l-2 ${LINE}`} />
        {node('serre')}
      </div>
    </div>
  );
}
