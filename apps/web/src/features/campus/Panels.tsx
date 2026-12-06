import type {
  CampusDecor,
  CampusDecorAction,
  CampusEquipment,
  CampusMonument,
  CampusNotebookEntry,
  CampusState,
  CampusTargetId,
} from '@epicademie/shared';
import { CAMPUS_SLOT_IDS } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { LockIcon } from '../../shared/ui/game/LockBadge.tsx';
import { Sheet } from './Sheet.tsx';
import { Stars } from './Stars.tsx';
import type { Pick } from './actions.ts';

const LINE = 'border-[var(--af-violet-300)]';
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

function statusOf(e: CampusEquipment) {
  return e.level > 0 ? `Niveau ${e.level} / 3` : e.unlocked ? 'À construire' : 'Verrouillé';
}

function Node({
  icon,
  name,
  status,
  selected,
  locked,
  onSelect,
}: {
  readonly icon: string;
  readonly name: string;
  readonly status: string;
  readonly selected: boolean;
  readonly locked: boolean;
  readonly onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={`${name}, ${status.toLowerCase()}`}
      onClick={onSelect}
      className={`cartoon cartoon-press focus-visible:outline-gold flex min-h-16 w-full max-w-64 items-center gap-2 p-2 text-left focus-visible:outline-4 focus-visible:outline-offset-2 ${selected ? 'bg-accent ring-gold ring-4' : 'bg-surface-2'}`}
    >
      <span className="bg-surface grid h-10 w-10 shrink-0 place-items-center rounded-xl" aria-hidden>
        <GameIcon id={icon} size={28} />
      </span>
      <span className="min-w-0">
        <strong className="font-display block text-sm leading-tight sm:text-base">{name}</strong>
        <small className="flex items-center gap-1 text-sm leading-tight">
          {locked && <LockIcon size={14} />}
          {status}
        </small>
      </span>
    </button>
  );
}

interface TreeProps {
  readonly state: CampusState;
  readonly quarterId: string;
  readonly selected: string | null;
  readonly busy: boolean;
  readonly onPick: (pick: Pick) => void;
  readonly onRun: (id: CampusTargetId) => void;
  readonly onClose: () => void;
}

/** Arbre d'un quartier : premier bâtiment, puis les deux suivants, puis le monument ; les projets transverses en dessous. */
export function TreePanel({ state, quarterId, selected, busy, onPick, onRun, onClose }: TreeProps) {
  const quarter = state.quarters.find((q) => q.id === quarterId);
  const equipment = (quarter?.equipment ?? [])
    .map((id) => state.equipment.find((e) => e.id === id))
    .filter((e) => e !== undefined);
  const [first, second, third] = equipment;
  const monument: CampusMonument | undefined = state.monuments.find((m) => m.quarter === quarterId);
  const node = (e: CampusEquipment | undefined) =>
    e && (
      <Node
        icon={e.icon}
        name={e.name}
        status={statusOf(e)}
        selected={selected === e.id}
        locked={!e.unlocked && e.level === 0}
        onSelect={() => onPick({ kind: 'equipment', id: e.id })}
      />
    );
  return (
    <Sheet title={`Arbre : ${quarter?.name ?? ''}`} onClose={onClose}>
      <section aria-label="Arbre de recherche" className="flex flex-col items-center gap-5 pb-2">
        {quarter?.state === 'soon' && <p className="text-center font-bold">{quarter.condition}</p>}
        <div className="relative flex w-full justify-center">
          {node(first)}
          <span aria-hidden className={`absolute top-full left-1/2 h-5 border-l-2 ${LINE}`} />
        </div>
        <div className="relative grid w-full grid-cols-2 justify-items-center gap-3">
          <span
            aria-hidden
            className={`absolute -top-3 right-1/4 left-1/4 h-3 rounded-t-lg border-2 border-b-0 ${LINE}`}
          />
          {node(second)}
          {node(third)}
        </div>
        {monument && (
          <div className="relative flex w-full justify-center">
            <span aria-hidden className={`absolute -top-5 left-1/2 h-5 border-l-2 ${LINE}`} />
            <Node
              icon="icons-subjects-geographie"
              name={monument.name}
              status={
                monument.state === 'locked'
                  ? 'Bâché'
                  : monument.state === 'ready'
                    ? 'À construire'
                    : monument.state === 'done'
                      ? 'Défi réussi'
                      : 'Construit'
              }
              selected={selected === monument.id}
              locked={monument.state === 'locked'}
              onSelect={() => onPick({ kind: 'monument', id: monument.id })}
            />
          </div>
        )}
        {quarter?.module && (
          <p className="bg-surface-2 w-full rounded-xl p-2 text-center text-sm font-bold">
            Module : {quarter.module.name} ·{' '}
            {quarter.module.installed ? 'installé' : plural(quarter.module.diamonds, 'diamant')}
          </p>
        )}
      </section>
      <section aria-label="Projets transverses" className="flex flex-col gap-2">
        <h3 className="font-display text-xl">Projets de deux quartiers</h3>
        {state.projects.map((p) => (
          <div key={p.id} className="bg-surface-2 flex flex-col gap-1 rounded-xl p-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <strong>{p.name}</strong>
              <span className="font-bold">
                {p.state === 'done' ? 'Terminé' : p.state === 'open' ? 'Ouvert' : 'Bâché'}
              </span>
            </div>
            <p className="leading-snug">{p.state === 'locked' ? p.condition : p.summary}</p>
            {p.state !== 'locked' && (
              <div className="flex items-center justify-between gap-2">
                <Stars count={p.stars} size={16} />
                <GameButton variant="accent" size="sm" disabled={busy} onClick={() => onRun(p.id)}>
                  {p.state === 'done' ? 'Rejouer' : 'Lancer'} : {p.name}
                </GameButton>
              </div>
            )}
          </div>
        ))}
      </section>
    </Sheet>
  );
}

/** Carnet de décisions : une entrée par campagne terminée, avec la phrase « J'ai décidé… / Je me suis appuyé sur… ». */
export function NotebookPanel({
  entries,
  onClose,
}: {
  readonly entries: readonly CampusNotebookEntry[];
  readonly onClose: () => void;
}) {
  return (
    <Sheet title="Carnet de décisions" onClose={onClose}>
      {entries.length === 0 ? (
        <p>Tes campagnes terminées apparaîtront ici, avec ce que tu as décidé.</p>
      ) : (
        <ul className="flex flex-col">
          {entries.map((entry) => (
            <li key={entry.id} className="border-surface-2 flex flex-col gap-1 border-t-2 py-3 first:border-t-0">
              <div className="flex items-center justify-between gap-3">
                <strong>
                  {entry.topic}
                  {entry.topic.startsWith('Défi') ? '' : ` · niveau ${entry.level}`}
                </strong>
                <Stars count={entry.stars} size={16} />
              </div>
              {entry.journal ? (
                <p className="text-sm leading-snug">
                  {entry.journal.decided} {entry.journal.basedOn}
                </p>
              ) : (
                <p className="text-sm leading-snug">
                  {entry.score}/{entry.total} cartes réussies du premier coup.
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}

const SLOT_NAME: Record<string, string> = {
  eco: 'Écologie',
  tech: 'Technologie',
  info: 'Informatique',
  maths: 'Maths',
  langues: 'Langues',
};
const slotLabel = (slot: string) => {
  const [q = '', n = ''] = slot.split('-');
  return `${SLOT_NAME[q] ?? q} · emplacement ${n}`;
};

function DecorRow({
  d,
  busy,
  onDecor,
}: {
  readonly d: CampusDecor;
  readonly busy: boolean;
  readonly onDecor: (a: CampusDecorAction) => void;
}) {
  return (
    <li className="bg-surface-2 flex flex-wrap items-center justify-between gap-2 rounded-xl p-2 text-sm">
      <div className="min-w-0">
        <strong className="block leading-tight">{d.name}</strong>
        <small className="text-sm">{d.owned ? (d.slot ? slotLabel(d.slot) : 'Dans ta réserve') : d.how}</small>
      </div>
      {d.owned ? (
        <select
          aria-label={`Emplacement de ${d.name}`}
          value={d.slot ?? ''}
          disabled={busy}
          onChange={(ev) =>
            onDecor({ action: 'place', decorId: d.id, slot: ev.target.value === '' ? null : ev.target.value })
          }
          className="bg-surface min-h-11 rounded-lg border-2 border-[var(--outline)] px-2 font-bold"
        >
          <option value="">Dans la réserve</option>
          {CAMPUS_SLOT_IDS.filter((s) => !s.startsWith('langues')).map((s) => (
            <option key={s} value={s}>
              {slotLabel(s)}
            </option>
          ))}
        </select>
      ) : d.price !== null ? (
        <GameButton
          variant="success"
          size="sm"
          disabled={!d.canBuy || busy}
          onClick={() => onDecor({ action: 'buy', decorId: d.id })}
          aria-label={`Acheter ${d.name} · ${plural(d.price, 'pièce')}`}
        >
          Acheter · {d.price}
        </GameButton>
      ) : (
        <span className="font-bold">À gagner</span>
      )}
    </li>
  );
}

/** Album du campus : titres, étoiles, population et décors (achat et placement sur trois emplacements par quartier). */
export function AlbumPanel({
  state,
  busy,
  onDecor,
  onClose,
}: {
  readonly state: CampusState;
  readonly busy: boolean;
  readonly onDecor: (a: CampusDecorAction) => void;
  readonly onClose: () => void;
}) {
  return (
    <Sheet title="Album du campus" onClose={onClose}>
      <p className="text-sm font-bold">
        {state.stars} étoile{state.stars > 1 ? 's' : ''} · {state.population} étudiants
      </p>
      <section aria-label="Titres de campus" className="flex flex-col gap-1">
        <h3 className="font-display text-xl">Titres de campus</h3>
        <ul className="grid gap-1 text-sm">
          {state.titles.map((t) => (
            <li
              key={t.id}
              className={`rounded-lg px-3 py-1.5 ${t.earned ? 'bg-success/30 font-bold' : 'bg-surface-2'}`}
            >
              {t.earned ? `${t.name} · obtenu` : `${t.name} · ${t.hint}`}
            </li>
          ))}
        </ul>
      </section>
      <section aria-label="Décors" className="flex flex-col gap-1">
        <h3 className="font-display text-xl">Décors</h3>
        <ul className="grid gap-1">
          {state.decor.map((d) => (
            <DecorRow key={d.id} d={d} busy={busy} onDecor={onDecor} />
          ))}
        </ul>
      </section>
    </Sheet>
  );
}
