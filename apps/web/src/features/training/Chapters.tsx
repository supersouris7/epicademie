import { motion } from 'motion/react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { chaptersOf } from '@epicademie/content';
import { gradeInfo, REVIEW_CHAPTER, SUBJECTS, subjectLabel, type Profile } from '@epicademie/shared';
import { useDisabledSkills, useSkills } from './api.ts';
import { dueReviews } from './picks.ts';
import { ReviewButton } from './ReviewButton.tsx';
import { GradeTabs } from '../../shared/ui/GradeTabs.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { localToday } from '../../shared/lib/dates.ts';
import { useGradeChoice } from '../../shared/lib/grades.ts';
import { chapterProgress, suggestChapter } from '../../shared/lib/progress.ts';
import { useEntrance } from '../../shared/lib/entrance.ts';
import { useToast } from '../../shared/ui/Toast.tsx';
import { PremiumLock } from '../../shared/ui/game/PremiumLock.tsx';
import { useChapterAccess } from '../parent/index.ts';

/** Chapitre réservé à l'abonnement familial. */
const LOCKED = 'Ce chapitre fait partie de l’abonnement familial : demande à tes parents !';

/** Entraînement : choix du chapitre d'une matière. */
export function Chapters({ profile }: { readonly profile: Profile }) {
  const enter = useEntrance();
  const { subject = '' } = useParams();
  const navigate = useNavigate();
  const info = SUBJECTS.find((s) => s.id === subject);
  const { grade, grades, own, setGrade } = useGradeChoice(profile, subject);
  const chapters = chaptersOf(subject, grade);
  const { data } = useSkills(profile.id);
  const canPlay = useChapterAccess();
  const { data: disabled } = useDisabledSkills();
  const [toast, showToast] = useToast(3000);
  if (!info || chapters.length === 0) return <Navigate to="/jouer/entrainement" replace />;
  const states = new Map((data ?? []).map((s) => [s.skillId, s]));
  const today = localToday();
  const suggestion = suggestChapter(chapters, states, today);
  const why = suggestion?.why ?? '';
  // Révisions du jour de la matière (toutes classes).
  const reviews = dueReviews([...states.values()], today, {
    canPlay,
    disabled: disabled ?? new Set(),
    subject,
  });
  return (
    <PageShell title={`Entraînement · ${subjectLabel(info.id, grade)}`} back="/jouer/entrainement">
      <GradeTabs grades={grades} value={grade} own={own} onChange={setGrade} />
      {reviews.length > 0 && (
        <ReviewButton
          count={reviews.length}
          onClick={() => void navigate(`/partie/entrainement/${REVIEW_CHAPTER}/${subject}`)}
        />
      )}
      {suggestion && (
        <button
          type="button"
          onClick={() => void navigate(`/jouer/entrainement/${subject}/${suggestion.chapter.id}`)}
          className="cartoon cartoon-press bg-primary flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
        >
          <span className="flex flex-col">
            <span className="text-sm font-bold text-[color:var(--text-on-light)]">Je te propose · {why}</span>
            <span className="font-display text-toon text-2xl tracking-wide">{suggestion.chapter.title}</span>
          </span>
          <span className="font-display text-toon text-3xl" aria-hidden>
            ▶
          </span>
        </button>
      )}
      <p className="text-muted text-lg font-bold">
        {suggestion ? 'Ou choisis' : 'Choisis'} un chapitre du programme de {gradeInfo(grade).name}.
      </p>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {chapters.map((c, i) => {
          const p = chapterProgress(
            c.skills.map((s) => s.id),
            states,
            today,
          );
          return (
            <motion.li
              key={c.id}
              initial={enter ? { y: 20, opacity: 0 } : false}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.03 }}
              className="relative"
            >
              <button
                type="button"
                onClick={() =>
                  canPlay(c.id) ? void navigate(`/jouer/entrainement/${subject}/${c.id}`) : showToast(LOCKED)
                }
                className="cartoon cartoon-press bg-surface flex w-full flex-col gap-2 p-4 text-left"
              >
                <span className="font-display text-2xl tracking-wide">{c.title}</span>
                {!canPlay(c.id) && <PremiumLock />}
                <span className="text-muted text-sm font-bold">
                  {p.acquired} / {p.total} notion{p.total > 1 ? 's' : ''} acquise{p.total > 1 ? 's' : ''}
                </span>
                <span className="bg-surface-2 border-outline h-3 overflow-hidden rounded-full border-2">
                  <span className="bg-success block h-full" style={{ width: `${(p.acquired / p.total) * 100}%` }} />
                </span>
              </button>
              {p.due > 0 && (
                <span
                  className="cartoon bg-danger font-display absolute -top-3 -right-2 px-2 text-base text-white"
                  style={{ borderRadius: '9999px' }}
                >
                  {p.due} à revoir
                </span>
              )}
            </motion.li>
          );
        })}
      </ul>
      {toast}
    </PageShell>
  );
}
