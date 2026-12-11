import { PathList, PathPlayButton } from '../../shared/ui/Path.tsx';
import { Navigate, useNavigate, useParams } from 'react-router';
import { chaptersOf } from '@epicademie/content';
import { gradeInfo, SUBJECTS, subjectLabel, subjectTarget, type Profile } from '@epicademie/shared';
import { useDisabledSkills, useMasteryRewards, useSkills } from './api.ts';
import { claimedTier, earnedTier, medalName, titleOf } from './mastery.ts';
import { PathStep, PlayerTitles } from './MasteryViews.tsx';
import { SubjectRewards } from './SubjectRewards.tsx';
import { useGradeSwipe } from '../../shared/lib/swipe.ts';
import { GradeStepper } from '../../shared/ui/GradeStepper.tsx';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { useGradeChoice } from '../../shared/lib/grades.ts';
import { chapterProgress } from '../../shared/lib/progress.ts';
import { useToast } from '../../shared/ui/Toast.tsx';
import { PremiumLock } from '../../shared/ui/game/PremiumLock.tsx';
import { useChapterAccess } from '../parent/index.ts';
import { usePreloadContent } from '../../shared/lib/content.ts';
import { chapterStart, skillPlayPath } from './path.ts';

/** Chapitre réservé à l'abonnement familial. */
const LOCKED = 'Ce chapitre fait partie de l’abonnement familial : demande à tes parents !';

/** Entraînement : choix du chapitre d'une matière. */
export function Chapters({ profile }: { readonly profile: Profile }) {
  const { subject = '' } = useParams();
  const navigate = useNavigate();
  usePreloadContent(subject);
  const info = SUBJECTS.find((s) => s.id === subject);
  const { grade, grades, own, setGrade } = useGradeChoice(profile, subject);
  const swipe = useGradeSwipe(grades, grade, setGrade);
  const chapters = chaptersOf(subject, grade);
  const { data } = useSkills(profile.id);
  const { data: rewards = [] } = useMasteryRewards(profile.id);
  const canPlay = useChapterAccess();
  const { data: disabled } = useDisabledSkills();
  const [toast, showToast] = useToast(3000);
  if (!info || chapters.length === 0) return <Navigate to="/jouer/entrainement" replace />;
  const states = new Map((data ?? []).map((s) => [s.skillId, s]));
  const target = subjectTarget(info.id, grade);
  const trophy = claimedTier(rewards, 'matiere', target);
  return (
    <PageShell
      swipe={swipe}
      title={`Entraînement · ${subjectLabel(info.id, grade)}`}
      hideTitle
      back="/jouer/entrainement"
      actions={<GradeStepper grades={grades} value={grade} own={own} onChange={setGrade} />}
    >
      <PlayerTitles profile={profile} titles={trophy ? [titleOf(trophy, target)] : []} />
      <p className="text-muted text-lg font-bold">Choisis un chapitre du programme de {gradeInfo(grade).name}.</p>
      {/* Chemin des chapitres, chacun avec sa médaille ; au bout, les coffres de la matière et le titre. */}
      <PathList wide label="Chemin des chapitres">
        {chapters.map((c) => {
          const p = chapterProgress(
            c.skills.map((s) => s.id),
            states,
          );
          // Médaille du chapitre : le palier de sa notion la plus faible (attribué par le serveur).
          const medal = earnedTier(rewards, 'chapitre', c.id);
          const start = chapterStart(c, states, disabled ?? new Set());
          const titleId = `chapitre-${c.id}`;
          // Chapitre réservé à l'abonnement : la tuile et « Jouer » expliquent, comme au Mode Histoire.
          const go = (to: string) => (canPlay(c.id) ? void navigate(to) : showToast(LOCKED));
          return (
            <PathStep key={c.id} done={p.total > 0 && p.acquired === p.total}>
              <div className="cartoon cartoon-press bg-surface relative flex flex-wrap items-center gap-3 p-4">
                {/* Toute la tuile (hors « Jouer ») ouvre le chemin des notions du chapitre. */}
                <button
                  type="button"
                  onClick={() => go(`/jouer/entrainement/${subject}/${c.id}`)}
                  className="-m-1 flex min-w-0 flex-1 items-center gap-3 p-1 text-left after:absolute after:inset-0"
                >
                  <span className="shrink-0" data-testid="chapter-medal">
                    <MedalBadge medal={medal ?? 'aucune'} size={64} label="" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-2">
                    <span id={titleId} className="font-display text-2xl tracking-wide">
                      {c.title}
                    </span>
                    {!canPlay(c.id) && <PremiumLock />}
                    <span className="text-muted text-sm font-bold">
                      {p.acquired} / {p.total} notion{p.total > 1 ? 's' : ''} acquise{p.total > 1 ? 's' : ''}
                      {medal && ` · ${medalName(medal)}`}
                    </span>
                    <span className="bg-surface-2 border-outline h-3 overflow-hidden rounded-full border-2">
                      <span className="bg-success block h-full" style={{ width: `${(p.acquired / p.total) * 100}%` }} />
                    </span>
                  </span>
                </button>
                {/* Même bouton et même place que sur les tuiles de boss (PathPlayButton partagé). */}
                <PathPlayButton
                  aria-describedby={titleId}
                  disabled={!disabled || !start}
                  onClick={() => start && go(skillPlayPath(start))}
                >
                  Jouer
                </PathPlayButton>
              </div>
            </PathStep>
          );
        })}
        <SubjectRewards profile={profile} subject={info.id} grade={grade} chapters={chapters} rewards={rewards} />
      </PathList>
      {toast}
    </PageShell>
  );
}
