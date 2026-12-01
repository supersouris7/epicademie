import { useNavigate } from 'react-router';
import type { Quest } from '@epicademie/shared';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { questCount, QUESTS } from './quests.ts';

/** Anneau de progression : rayon et tour complet (px du dessin). */
const RADIUS = 28;
const AROUND = 2 * Math.PI * RADIUS;

/** Les missions du jour : une pastille ronde chacune ; un toucher mène au jeu qui la remplit. */
export function Missions({ quests }: { readonly quests: readonly Quest[] }) {
  return (
    <ul aria-label="Missions" className="grid grid-cols-3 gap-1">
      {quests.map((q) => (
        <li key={q.id} className="flex min-w-0 justify-center">
          <Mission quest={q} />
        </li>
      ))}
    </ul>
  );
}

const SHAPE = 'flex min-h-11 w-full min-w-0 flex-col items-center gap-1 rounded-2xl text-center text-sm font-bold';

function Mission({ quest }: { readonly quest: Quest }) {
  const navigate = useNavigate();
  const { word, label, icon, to } = QUESTS[quest.id];
  const count = questCount(quest);
  const name = `${word} : ${label}${quest.done ? ', faite' : count ? `, ${count}` : ''}`;
  const content = (
    <>
      <span aria-hidden className="relative flex h-16 w-16 items-center justify-center">
        <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90">
          <circle cx="32" cy="32" r={RADIUS} className="fill-surface-2 stroke-outline" strokeWidth="7" />
          <circle
            data-testid="mission-ring"
            cx="32"
            cy="32"
            r={RADIUS}
            fill="none"
            className={quest.done ? 'stroke-success' : 'stroke-gold'}
            strokeWidth="5"
            strokeDasharray={AROUND}
            strokeDashoffset={AROUND * (1 - quest.count / quest.target)}
          />
        </svg>
        <GameIcon id={icon} size={36} className="relative" />
        {quest.done && <GameIcon id="icons-navigation-check" size={28} className="absolute -right-1 -bottom-1" />}
      </span>
      <span aria-hidden className="max-w-full leading-tight">
        {word}
      </span>
    </>
  );
  if (quest.done) {
    return (
      <p className={SHAPE}>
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
      className={`${SHAPE} focus-visible:outline-gold cursor-pointer transition-transform focus-visible:outline-4 active:scale-95`}
    >
      {content}
    </button>
  );
}
