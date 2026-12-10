import { useNavigate } from 'react-router';
import type { Quest } from '@epicademie/shared';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { questCount, QUESTS } from './quests.ts';

/** Les missions du jour en liste à cocher ; toucher une ligne à faire mène au jeu qui la remplit. */
export function Missions({ quests }: { readonly quests: readonly Quest[] }) {
  return (
    <ul aria-label="Missions" className="flex flex-col gap-1">
      {quests.map((q) => (
        <li key={q.id}>
          <Mission quest={q} />
        </li>
      ))}
    </ul>
  );
}

const ROW = 'flex min-h-11 w-full items-center gap-3 rounded-xl px-2 py-1 text-left font-bold';

function Mission({ quest }: { readonly quest: Quest }) {
  const navigate = useNavigate();
  const { label, to } = QUESTS[quest.id];
  const count = questCount(quest);
  const name = `${label} : ${quest.done ? 'fait' : 'pas encore'}${count ? `, ${count}` : ''}`;
  const content = (
    <>
      <span
        aria-hidden
        data-testid="mission-box"
        data-checked={quest.done}
        className={`border-outline flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border-3 shadow-[0_2px_0_rgba(0,0,0,0.3)] ${quest.done ? 'bg-success' : 'bg-surface'}`}
      >
        {/* Légère ombre (demande produit) : la case et la coche se détachent du fond. */}
        {quest.done && (
          <span className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
            <GameIcon id="icons-navigation-check" size={24} />
          </span>
        )}
      </span>
      <span aria-hidden className="min-w-0 flex-1 leading-tight">
        {label}
      </span>
      {count && (
        <span aria-hidden className="text-muted shrink-0 text-sm tabular-nums">
          {count}
        </span>
      )}
    </>
  );
  if (quest.done) {
    return (
      <p className={ROW}>
        {content}
        <span className="sr-only">{name}</span>
      </p>
    );
  }
  return (
    <button
      type="button"
      aria-label={name}
      onClick={() => void navigate(to)}
      className={`${ROW} focus-visible:outline-gold cursor-pointer hover:brightness-110 focus-visible:outline-4 active:scale-[0.98]`}
    >
      {content}
    </button>
  );
}
