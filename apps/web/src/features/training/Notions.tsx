import { PathList } from '../../shared/ui/Path.tsx';
import { motion } from 'motion/react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { chapterSens, type Chapter, type Sens, getOpenChapter } from '@epicademie/content';
import { medal, nextChapterTier } from '@epicademie/engine';
import type { Profile, SkillProgress } from '@epicademie/shared';
import { SensNote } from '../../shared/ui/SensNote.tsx';
import { useDisabledSkills, useMasteryRewards, useSkills } from './api.ts';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import { MEDAL_CHESTS } from '../../shared/ui/game/chestNames.ts';
import { masteryOf } from '../../shared/lib/progress.ts';
import { skillPath } from './path.ts';
import { earnedTier, tierProgress } from './mastery.ts';
import { ChestReward, PathStep, useCollect } from './MasteryViews.tsx';

/** Entraînement : le chemin des notions d'un chapitre, jusqu'à son coffre. */
export function Notions({ profile }: { readonly profile: Profile }) {
  const { subject = '', chapterId = '' } = useParams();
  const navigate = useNavigate();
  const chapter = getOpenChapter(chapterId);
  const { data } = useSkills(profile.id);
  const { data: disabled } = useDisabledSkills();
  if (chapter?.subject !== subject) return <Navigate to={`/jouer/entrainement/${subject}`} replace />;
  const states = new Map((data ?? []).map((s) => [s.skillId, s]));
  const open = (skillId: string) => void navigate(skillPath({ chapterId: chapter.id, skillId }));
  return (
    <PageShell title={chapter.title} hideTitle back={`/jouer/entrainement/${subject}?classe=${chapter.grade}`}>
      <WhyLearn sens={chapterSens(chapter)} />
      {/* Chemin de notions, chacune avec sa médaille ; au bout, le coffre du chapitre. */}
      <PathList label="Chemin des notions">
        {chapter.skills.map((s) => {
          const st = states.get(s.id);
          const m = masteryOf(st, profile.gender);
          const off = disabled?.has(s.id) === true;
          return (
            <PathStep key={s.id}>
              <motion.button
                type="button"
                onClick={() => open(s.id)}
                disabled={off}
                className="cartoon cartoon-press bg-surface flex w-full flex-wrap items-center gap-3 p-4 text-left disabled:opacity-60"
              >
                {/* Médaille tout à gauche, même taille que dans le combat de boss (64 px). */}
                <span className="shrink-0" data-testid="notion-medal">
                  <MedalBadge medal={medal(st)} size={64} />
                </span>
                {/* Titre sur toute la largeur, état en dessous : rien n'écrase le titre sur téléphone. */}
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-display text-xl tracking-wide">{s.title}</span>
                  <span className="text-sm font-bold" style={{ color: m.color }}>
                    {m.label}
                  </span>
                </span>
                {off && <span className="bg-surface-2 rounded-full px-3 py-1 text-sm font-bold">en maintenance</span>}
              </motion.button>
            </PathStep>
          );
        })}
        <ChapterRewards profile={profile} chapter={chapter} states={states} disabled={disabled} />
      </PathList>
    </PageShell>
  );
}

/** Bas du chemin : le coffre du chapitre (grisé avec sa progression, ou à récupérer d'un toucher). */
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
    <PathStep last>
      <ChestReward
        rewards={rewards}
        kind="chapitre"
        target={chapter.id}
        next={next}
        name={(tier) => MEDAL_CHESTS[tier]}
        progress={tierProgress}
        allDone="Tous les coffres du chapitre sont à toi !"
        iconSize={64}
        onCollect={collect}
      />
      {view}
    </PathStep>
  );
}

/** Ouverture du chapitre : donner envie, sans clic. Rien si le chapitre n'a pas encore de « sens ». */
function WhyLearn({ sens }: { readonly sens: readonly Sens[] }) {
  if (sens.length === 0) return null;
  return (
    <section aria-labelledby="pourquoi" className="cartoon bg-surface-2 flex flex-col gap-1 p-3">
      <h2 id="pourquoi" className="font-display text-xl tracking-wide">
        Pourquoi apprendre ça ?
      </h2>
      {sens.map((s) => (
        <SensNote key={s.text} sens={s} />
      ))}
    </section>
  );
}
