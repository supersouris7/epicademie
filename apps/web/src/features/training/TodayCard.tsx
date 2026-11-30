import { useNavigate } from 'react-router';
import { getChapter, getSkill } from '@epicademie/content';
import { medal } from '@epicademie/engine';
import type { Profile } from '@epicademie/shared';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import { useChapterAccess } from '../parent/index.ts';
import { useDisabledSkills, useSkills } from './api.ts';
import { NextChest } from './NextChest.tsx';
import { skillPath, todayStep } from './path.ts';

/** Carte « Aujourd'hui », en tête de l'Entraînement : reprendre sa notion en un toucher. */
export function TodayCard({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const { data: progress } = useSkills(profile.id);
  const { data: disabled } = useDisabledSkills();
  const canPlay = useChapterAccess();
  if (!progress || !disabled) return null;
  const step = todayStep(profile, progress, { canPlay, disabled });
  if (!step) return null;
  const best = progress.find((p) => p.skillId === step.skillId)?.best ?? 0;
  return (
    <section aria-labelledby="aujourdhui" className="flex flex-col gap-2">
      <h2 id="aujourdhui" className="font-display text-toon text-2xl tracking-wide">
        Aujourd’hui
      </h2>
      <button
        type="button"
        onClick={() => void navigate(skillPath(step))}
        className="cartoon cartoon-press bg-surface flex w-full items-center gap-3 p-3 text-left"
      >
        <span className="shrink-0">
          <MedalBadge medal={medal({ best })} size={56} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-muted text-sm font-bold">{step.resume ? 'Reprendre' : 'Pour commencer'}</span>
          <span className="font-display text-xl tracking-wide">{getSkill(step.skillId)?.title}</span>
          <span className="text-muted text-sm font-bold">{getChapter(step.chapterId)?.title}</span>
          <NextChest best={best} />
        </span>
        <span className="font-display text-toon text-3xl" aria-hidden>
          ▶
        </span>
      </button>
    </section>
  );
}
