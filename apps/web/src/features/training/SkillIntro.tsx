import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { formatAnswer, getOpenChapter, getSkill, maxLevelOf, type Skill } from '@epicademie/content';
import { medal } from '@epicademie/engine';
import type { Profile } from '@epicademie/shared';
import { freshQuestion, rememberPrompt } from '../../shared/lib/recent.ts';
import { masteryOf } from '../../shared/lib/progress.ts';
import { Figure } from '../../shared/question/figures/Figure.tsx';
import { MathText } from '../../shared/question/MathText.tsx';
import { MemoContent } from '../../shared/question/Memo.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { NextMedalLine } from './NextMedal.tsx';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { ScreenSkeleton } from '../../shared/ui/Skeleton.tsx';
import { useChapterAccess } from '../parent/index.ts';
import { useDisabledSkills, useSkills } from './api.ts';
import { useContent } from '../../shared/lib/content.ts';

/** Graine de départ de l'exemple résolu : le même exemple à chaque visite de la fiche. */
const EXAMPLE_SEED = 1;

/**
 * Fiche d'une notion avant la série : « Le truc à retenir » et un exemple résolu, puis
 * « C'est parti » (toujours à l'écran : la fiche se passe d'un toucher).
 */
export function SkillIntro({ profile }: { readonly profile: Profile }) {
  const { subject = '', chapterId = '', skillId = '' } = useParams();
  useContent(subject);
  const chapter = getOpenChapter(chapterId);
  const skill = chapter?.skills.some((s) => s.id === skillId) ? getSkill(skillId) : undefined;
  const { data: progress } = useSkills(profile.id);
  const { data: disabled } = useDisabledSkills();
  const canPlay = useChapterAccess();
  const list = `/jouer/entrainement/${subject}/${chapterId}`;
  if (chapter?.subject !== subject) return <Navigate to={`/jouer/entrainement/${subject}`} replace />;
  // Notion inconnue (ancienne adresse de l'Épreuve comprise) : retour au chemin du chapitre.
  if (!skill) return <Navigate to={list} replace />;
  if (!canPlay(chapter.id)) return <Navigate to={`/jouer/entrainement/${subject}`} replace />;
  if (!progress || !disabled) return <ScreenSkeleton />;
  if (disabled.has(skill.id)) return <Navigate to={list} replace />;
  const state = progress.find((p) => p.skillId === skill.id);
  return (
    <PageShell title={skill.title} back={list}>
      <div className="flex items-center gap-3">
        <MedalBadge medal={medal(state)} size={56} />
        <span className="font-bold">{masteryOf(state, profile.gender).label}</span>
      </div>
      <NextMedalLine state={state} maxLevel={maxLevelOf(skill.id)} />
      <section aria-label="Le truc à retenir" className="cartoon bg-surface flex flex-col gap-3 p-4">
        <MemoContent skill={skill} />
      </section>
      <Example profileId={profile.id} skill={skill} chapterId={chapter.id} />
    </PageShell>
  );
}

function Example({
  profileId,
  skill,
  chapterId,
}: {
  readonly profileId: string;
  readonly skill: Skill;
  readonly chapterId: string;
}) {
  const navigate = useNavigate();
  const [question] = useState(
    () =>
      freshQuestion({ skillId: skill.id, level: 1, seed: EXAMPLE_SEED }, { seen: new Set(), recent: [] }, () => 2)
        .question,
  );
  const start = () => {
    // La série évite de reposer l'exemple qui vient d'être résolu.
    rememberPrompt(profileId, skill.id, question.prompt);
    void navigate(`/partie/entrainement/${chapterId}/${skill.id}`);
  };
  return (
    <>
      <section aria-labelledby="exemple" className="cartoon bg-surface flex flex-col gap-3 p-4">
        <h2 id="exemple" className="font-display text-xl tracking-wide">
          Un exemple
        </h2>
        <p className="text-xl font-bold">
          <MathText text={question.prompt} terms />
        </p>
        {question.figure && <Figure figure={question.figure} maxHeight="16rem" />}
        <ol className="flex list-decimal flex-col gap-2 pl-6 text-lg" aria-label="Résolution pas à pas">
          {question.steps.map((step, i) => (
            <li key={i}>
              <MathText text={step} terms />
            </li>
          ))}
        </ol>
        <p className="text-lg font-bold">
          Réponse : <MathText text={formatAnswer(question)} />
        </p>
      </section>
      {/* Barre opaque collée en bas : sa place est réservée, la fin de la fiche se lit au-dessus. */}
      <div className="bg-bg border-outline sticky bottom-0 z-10 -mx-4 mt-auto -mb-6 flex justify-center border-t-2 px-4 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:-mx-6 sm:-mb-8">
        <GameButton size="lg" icon="icons-navigation-play" onClick={start}>
          C’est parti
        </GameButton>
      </div>
    </>
  );
}
