import { useNavigate } from 'react-router';
import { playedGrade, REVIEW_CHAPTER, type Profile } from '@epicademie/shared';
import { localToday } from '../../shared/lib/dates.ts';
import { useBilling, useChapterAccess } from '../parent/index.ts';
import { useDisabledSkills, useSkills } from './api.ts';
import { ALL_SUBJECTS, dueReviews, surprisePick } from './picks.ts';
import { ReviewButton } from './ReviewButton.tsx';

/**
 * Jouer sans choisir, en tête de l'écran Entraînement : « Surprends-moi » (une notion proposée
 * par le moteur) et les révisions du jour de toutes les matières.
 */
export function TrainingShortcuts({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const { data: progress } = useSkills(profile.id);
  const { data: disabled, isPending: disabledPending } = useDisabledSkills();
  const { isPending: billingPending } = useBilling();
  const canPlay = useChapterAccess();
  // On ne propose rien avant de savoir ce qui est jouable.
  const ready = progress !== undefined && !disabledPending && !billingPending;
  const playable = { canPlay, disabled: disabled ?? new Set<string>() };
  const today = localToday();
  const reviews = ready ? dueReviews(progress, today, playable) : [];

  const surprise = () => {
    if (!ready) return;
    const options = { ...playable, grade: playedGrade(profile.grade), random: Math.random() };
    const pick = surprisePick(progress, today, options);
    if (pick) void navigate(`/partie/entrainement/${pick.chapterId}/${pick.skillId}`);
  };

  return (
    <div className="grid gap-4 sm:auto-cols-fr sm:grid-flow-col">
      <button
        type="button"
        onClick={surprise}
        disabled={!ready}
        className="cartoon cartoon-press bg-primary flex w-full items-center justify-between gap-3 px-5 py-4 text-left disabled:opacity-60"
      >
        <span className="flex flex-col">
          <span className="font-display text-toon text-2xl tracking-wide">Surprends-moi</span>
          <span className="text-sm font-bold text-[color:var(--text-on-light)]">
            Je choisis pour toi, et c’est parti !
          </span>
        </span>
        <span className="font-display text-toon text-3xl" aria-hidden>
          ▶
        </span>
      </button>
      {reviews.length > 0 && (
        <ReviewButton
          count={reviews.length}
          onClick={() => void navigate(`/partie/entrainement/${REVIEW_CHAPTER}/${ALL_SUBJECTS}`)}
        />
      )}
    </div>
  );
}
