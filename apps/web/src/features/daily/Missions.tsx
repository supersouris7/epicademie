import { useNavigate } from 'react-router';
import type { Quest } from '@epicademie/shared';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { questCount, QUESTS } from './quests.ts';

/**
 * Les missions du jour en pastilles rondes : icône, anneau de progression et mot court ; une coche
 * quand c'est fait. Toucher une pastille à faire mène au jeu qui la remplit. Aucune phrase
 * d'explication.
 */
export function Missions({ quests }: { readonly quests: readonly Quest[] }) {
  return (
    <ul aria-label="Missions" className="flex flex-wrap items-center gap-3">
      {quests.map((q) => (
        <li key={q.id}>
          <Mission quest={q} />
        </li>
      ))}
    </ul>
  );
}

/** Pastille ronde de 3,25 rem, avec l'anneau de progression autour et le mot court dessous. */
const PILL = 'relative flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-full';

function Mission({ quest }: { readonly quest: Quest }) {
  const navigate = useNavigate();
  const { label, icon, to } = QUESTS[quest.id];
  const share = questCount(quest);
  const name = `${label} : ${quest.done ? 'fait' : 'pas encore'}${share !== null ? `, ${quest.count} sur ${quest.target}` : ''}`;
  // Anneau de progression (SVG, `stroke-dasharray`) : le tour complet à 100 %.
  const ring = share !== null && (
    <svg aria-hidden viewBox="0 0 40 40" className="pointer-events-none absolute inset-0 h-full w-full -rotate-90">
      <circle cx="20" cy="20" r="18.5" fill="none" strokeWidth="3" className="stroke-locked-text" />
      <circle
        cx="20"
        cy="20"
        r="18.5"
        fill="none"
        strokeWidth="3"
        strokeDasharray={2 * Math.PI * 18.5}
        strokeDashoffset={2 * Math.PI * 18.5 * (1 - Math.min(1, share))}
        className="stroke-[var(--gold)]"
        strokeLinecap="round"
      />
    </svg>
  );
  const pill = (
    <span
      aria-hidden
      data-testid="mission-pill"
      data-checked={quest.done}
      className={`flex h-10 w-10 items-center justify-center rounded-full border-3 border-outline shadow-[0_2px_0_rgba(0,0,0,0.3)] ${
        quest.done ? 'bg-success' : 'bg-surface'
      }`}
    >
      {quest.done ? (
        <span className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]">
          <GameIcon id="icons-navigation-check" size={22} />
        </span>
      ) : (
        <GameIcon id={icon} size={24} />
      )}
    </span>
  );
  const word = (
    <span aria-hidden className="text-[0.65rem] leading-none font-bold whitespace-nowrap text-muted">
      {label}
    </span>
  );
  if (quest.done) {
    return (
      <p className="flex w-[3.25rem] flex-col items-center gap-1">
        <span className={PILL}>
          {ring}
          {pill}
        </span>
        {word}
        <span className="sr-only">{name}</span>
      </p>
    );
  }
  return (
    <button
      type="button"
      aria-label={name}
      onClick={() => void navigate(to)}
      className="focus-visible:outline-gold flex w-[3.25rem] cursor-pointer flex-col items-center gap-1 rounded-xl hover:brightness-110 focus-visible:outline-4 active:scale-[0.96]"
    >
      <span className={PILL}>
        {ring}
        {pill}
      </span>
      {word}
    </button>
  );
}
