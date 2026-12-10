import { PathList, PathPlayButton, RewardsHeading } from '../../shared/ui/Path.tsx';
import { Navigate, useNavigate, useParams } from 'react-router';
import { type Chapter, getOpenChapter, maxLevelOf } from '@epicademie/content';
import { acquired, medal, nextChapterTier, nextMedal } from '@epicademie/engine';
import { chestOfMatter, type Profile, type SkillProgress } from '@epicademie/shared';
import { chestIcon } from '../../design/items.ts';
import { MEDAL_CHESTS } from '../../shared/ui/game/chestNames.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { useDisabledSkills, useMasteryRewards, useSkills } from './api.ts';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import { masteryOf } from '../../shared/lib/progress.ts';
import { skillPath, skillPlayPath } from './path.ts';
import { earnedTier } from './mastery.ts';
import { ChestReward, PathStep, useCollect } from './MasteryViews.tsx';
import { useToast } from '../../shared/ui/Toast.tsx';
import { useChapterAccess } from '../parent/index.ts';
import { PremiumLock } from '../../shared/ui/game/PremiumLock.tsx';
import { useContent } from '../../shared/lib/content.ts';

/** Chapitre réservé à l'abonnement familial. */
const LOCKED = 'Ce chapitre fait partie de l’abonnement familial : demande à tes parents !';

/** Entraînement : le chemin des notions d'un chapitre, jusqu'à son coffre. */
export function Notions({ profile }: { readonly profile: Profile }) {
  const { subject = '', chapterId = '' } = useParams();
  useContent(subject);
  const navigate = useNavigate();
  const chapter = getOpenChapter(chapterId);
  const { data } = useSkills(profile.id);
  const { data: disabled } = useDisabledSkills();
  const canPlay = useChapterAccess();
  const [toast, showToast] = useToast(3000);
  if (chapter?.subject !== subject) return <Navigate to={`/jouer/entrainement/${subject}`} replace />;
  const states = new Map((data ?? []).map((s) => [s.skillId, s]));
  const open = (skillId: string) => void navigate(skillPath({ chapterId: chapter.id, skillId }));
  return (
    <PageShell title={chapter.title} hideTitle back={`/jouer/entrainement/${subject}?classe=${chapter.grade}`}>
      {/* Chemin de notions, chacune avec sa médaille ; au bout, le coffre du chapitre. */}
      <PathList wide label="Chemin des notions">
        {chapter.skills.map((s) => {
          const st = states.get(s.id);
          const m = masteryOf(st, profile.gender);
          const off = disabled?.has(s.id) === true;
          const titleId = `notion-${s.id}`;
          const target = { chapterId: chapter.id, skillId: s.id };
          // Prochain coffre à gagner sur la notion : celui de la prochaine médaille, fermé.
          const next = nextMedal(st, maxLevelOf(s.id));
          return (
            <PathStep key={s.id} done={acquired(st)}>
              <div
                className={`cartoon bg-surface relative flex flex-wrap items-center gap-3 p-4 ${off ? 'opacity-60' : 'cartoon-press'}`}
              >
                {/* Toute la tuile (hors « Jouer ») ouvre la fiche de la notion. */}
                <button
                  type="button"
                  onClick={() => open(s.id)}
                  disabled={off}
                  className="-m-1 flex min-w-0 flex-1 flex-wrap items-center gap-3 p-1 text-left after:absolute after:inset-0"
                >
                  {/* Médaille tout à gauche, même taille que dans le combat de boss (64 px). */}
                  <span className="shrink-0" data-testid="notion-medal">
                    <MedalBadge medal={medal(st)} size={64} />
                  </span>
                  {next && (
                    <span className="shrink-0" data-testid="notion-next-chest">
                      <GameIcon
                        id={chestIcon(chestOfMatter(next.medal))}
                        size={40}
                        label={`Prochain coffre : ${MEDAL_CHESTS[next.medal]}`}
                      />
                    </span>
                  )}
                  {/* Titre sur toute la largeur, état en dessous : rien n'écrase le titre sur téléphone. */}
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span id={titleId} className="font-display text-xl tracking-wide">
                      {s.title}
                    </span>
                    {!canPlay(chapter.id) && <PremiumLock />}
                    <span className="text-sm font-bold" style={{ color: m.color }}>
                      {m.label}
                    </span>
                  </span>
                  {off && <span className="bg-surface-2 rounded-full px-3 py-1 text-sm font-bold">en maintenance</span>}
                </button>
                <PathPlayButton
                  aria-describedby={titleId}
                  disabled={off}
                  onClick={() => (canPlay(chapter.id) ? void navigate(skillPlayPath(target)) : showToast(LOCKED))}
                >
                  Jouer
                </PathPlayButton>
              </div>
            </PathStep>
          );
        })}
        <ChapterRewards profile={profile} chapter={chapter} states={states} disabled={disabled} />
      </PathList>
      {toast}
    </PageShell>
  );
}

/** Bas du chemin : le coffre du chapitre (grisé tant qu'il n'est pas gagné, ou à récupérer d'un toucher). */
function ChapterRewards({
  profile,
  chapter,
  states,
  disabled,
}: {
  readonly profile: Profile;
  readonly chapter: Chapter;
  readonly states: ReadonlyMap<string, SkillProgress>;
  readonly disabled: ReadonlySet<string> | undefined;
}) {
  const { data: rewards = [] } = useMasteryRewards(profile.id);
  const { collect, view } = useCollect(profile);
  const earned = earnedTier(rewards, 'chapitre', chapter.id);
  // Une notion en maintenance ne compte pas, comme sur le serveur.
  const skillIds = chapter.skills.map((s) => s.id).filter((id) => !disabled?.has(id));
  const next = nextChapterTier({ id: chapter.id, skillIds }, (id) => states.get(id)?.best ?? 0, earned);
  return (
    <>
      <RewardsHeading />
      <PathStep last>
        <ChestReward
          rewards={rewards}
          kind="chapitre"
          target={chapter.id}
          next={next}
          allDone="Tous les coffres du chapitre sont à toi !"
          iconSize={64}
          onCollect={collect}
        />
        {view}
      </PathStep>
    </>
  );
}
