import { motion } from 'motion/react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { chapterSens, type Chapter, type Sens, getOpenChapter } from '@epicademie/content';
import { ECONOMY, medal, nextChapterTier } from '@epicademie/engine';
import type { Profile, SkillProgress } from '@epicademie/shared';
import { SensNote } from '../../shared/ui/SensNote.tsx';
import { useDisabledSkills, useMasteryRewards, useSkills } from './api.ts';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { MEDAL_CHESTS } from '../../shared/ui/game/chestNames.ts';
import { chestIcon } from '../../design/items.ts';
import { masteryOf } from '../../shared/lib/progress.ts';
import { useEntrance } from '../../shared/lib/entrance.ts';
import { skillPath } from './path.ts';
import { earnedTier, medalName, tierProgress } from './mastery.ts';
import { PathStep, PendingRewards, RewardStep } from './MasteryViews.tsx';

/** Entraînement : le chemin des notions d'un chapitre, jusqu'à son coffre et sa médaille. */
export function Notions({ profile }: { readonly profile: Profile }) {
  const enter = useEntrance();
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
      <PendingRewards profileId={profile.id} />
      <WhyLearn sens={chapterSens(chapter)} />
      {/* Chemin de notions, chacune avec sa médaille ; au bout, le coffre puis la médaille du chapitre. */}
      <ol aria-label="Chemin des notions" className="flex flex-col gap-4">
        {chapter.skills.map((s, i) => {
          const st = states.get(s.id);
          const m = masteryOf(st, profile.gender);
          const off = disabled?.has(s.id) === true;
          return (
            <PathStep key={s.id}>
              <motion.button
                type="button"
                initial={enter ? { x: -20, opacity: 0 } : false}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: i * 0.03 }}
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
        <ChapterRewards profileId={profile.id} chapter={chapter} states={states} disabled={disabled} />
      </ol>
    </PageShell>
  );
}

/** Bas du chemin : prochain coffre du chapitre et sa progression, puis la médaille. */
function ChapterRewards({
  profileId,
  chapter,
  states,
  disabled,
}: {
  readonly profileId: string;
  readonly chapter: Chapter;
  readonly states: ReadonlyMap<string, SkillProgress>;
  readonly disabled: ReadonlySet<string> | undefined;
}) {
  const { data: rewards = [] } = useMasteryRewards(profileId);
  const earned = earnedTier(rewards, 'chapitre', chapter.id);
  // Une notion en maintenance ne compte pas, comme sur le serveur.
  const skillIds = chapter.skills.map((s) => s.id).filter((id) => !disabled?.has(id));
  const next = nextChapterTier({ id: chapter.id, skillIds }, (id) => states.get(id)?.best ?? 0, earned);
  const rarity = ECONOMY.masteryChest.chapitre[next?.tier ?? 'diamant'].rarity;
  return (
    <>
      <PathStep>
        <RewardStep
          icon={<GameIcon id={chestIcon(rarity, next === null)} size={64} />}
          title={next ? MEDAL_CHESTS[next.tier] : 'Tous les coffres du chapitre sont à toi !'}
          detail={next ? tierProgress(next) : undefined}
        />
      </PathStep>
      <PathStep last>
        <RewardStep
          icon={<MedalBadge medal={earned ?? 'aucune'} size={64} label="" />}
          title={earned ? medalName(earned) : 'Médaille du chapitre'}
          detail={earned ? 'Médaille du chapitre' : 'Pas encore gagnée'}
        />
      </PathStep>
    </>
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
