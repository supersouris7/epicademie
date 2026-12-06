import { useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { type Chapter, type Question, getOpenChapter } from '@epicademie/content';
import type { BattleView, Profile } from '@epicademie/shared';
import { RageScene, RetryCountdown } from '../../shared/battle/BattleScenes.tsx';
import { useBackGuard, useGameExit } from '../../shared/lib/gameExit.ts';
import { PauseMenu } from '../../shared/ui/game/PauseMenu.tsx';
import { Memo } from '../../shared/question/Memo.tsx';
import { useToast } from '../../shared/ui/Toast.tsx';
import { bossOf } from '../../design/bosses.ts';
import { BattleBackdrop } from '../../shared/battle/BattleBackdrop.tsx';
import { GameBackdrop } from '../../shared/ui/game/GameBackdrop.tsx';
import { Announce } from '../../shared/battle/ImpactFx.tsx';
import { BattleIntro } from './battle/BattleIntro.tsx';
import { BossHud } from './battle/BossHud.tsx';
import { BattleQuestion } from './battle/BattleQuestion.tsx';
import { BattleResults } from './battle/BattleResults.tsx';
import { ActionScene, BattleFailure, BattleWaiting } from './battle/BattleStage.tsx';
import { stagedEnemy } from './battle/enemy.ts';
import { useBattleHint } from './battle/useBattleHint.ts';
import { useFaceOff } from './battle/useFaceOff.ts';
import { useBattle } from './battle/useBattle.ts';
import { useContent } from '../../shared/lib/content.ts';

/** Combat de boss d'un chapitre (docs/SPEC.md §6.2 bis). */
export function BossPlay({ profile }: { readonly profile: Profile }) {
  const { chapterId = '' } = useParams();
  const location = useLocation();
  const chapter = getOpenChapter(chapterId);
  useContent(chapter?.subject);
  const back = `/jouer/boss/${chapter?.subject ?? 'maths'}?classe=${chapter?.grade ?? ''}`;
  const { left } = useGameExit(back);
  if (!chapter?.boss) return <Navigate to="/jouer/boss/maths" replace />;
  // Combat déjà quitté, revenu par « précédent » : on ne le relance pas (redirection en cours).
  if (left) return null;
  return <Battle key={location.key} profile={profile} chapter={chapter} />;
}

/** Question en cours, avec son énoncé généré (absente pendant les transitions). */
const askedQuestion = (battle: BattleView | null, question: Question | null) =>
  battle?.question && question ? { battle: { ...battle, question: battle.question }, question } : null;

/**
 * Écran d'un combat : enchaîne entrée en scène, questions (bandeau + énoncé, ou scène d'action
 * sous le bandeau), arrivée et rage du boss, puis bilan. Le déroulé est dans `useBattle` (minuteurs,
 * serveur) et `battle/state.ts` (mise en scène) ; ce composant ne fait qu'afficher.
 */
function Battle({ profile, chapter }: { readonly profile: Profile; readonly chapter: Chapter }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [toast, showToast] = useToast(2500);
  const boss = bossOf(chapter);
  const [memo, setMemo] = useState(false);
  const [paused, setPaused] = useState(false);
  const { state: s, question, skill, ...act } = useBattle(profile, chapter, showToast);
  const exchange = useFaceOff(profile, chapter);
  const asked = askedQuestion(s.battle, question);
  const hint = useBattleHint(s.battle, asked?.question, act.spendItem);

  // Sorties : le combat est remplacé dans l'historique (« précédent » ne le relance pas).
  const { exit, restart } = useGameExit(`/jouer/boss/${chapter.subject}?classe=${chapter.grade}`);
  // Quitter la partie ramène au menu principal.
  const leave = () => exit('/hub');
  // « Précédent » pendant le combat : même confirmation que la Pause.
  const { rearm } = useBackGuard(!s.summary && !s.error, () => setPaused(true));
  const replay = () => void navigate(location.pathname, { replace: true, state: { replay: Date.now() } });

  if (s.error) return <BattleFailure error={s.error} onReplay={replay} onLeave={leave} />;
  if (s.summary && s.retry) return <RetryCountdown hero={profile.hero} onRetry={replay} onSkip={act.skipRetry} />;
  if (s.summary)
    return (
      <BattleResults
        profileId={profile.id}
        summary={s.summary}
        chapter={chapter}
        gender={profile.gender}
        hero={profile.hero}
        onExit={exit}
      />
    );

  const stage = { screen: s, hero: profile.hero, boss };
  const staging = s.intro || s.arrival;
  return (
    <div className="relative h-dvh overflow-hidden" data-battle-screen>
      {/* Le quadrillage ne sert qu'aux animations (dialogue, tirs, ripostes, K.O.) ; pendant les questions : le fond du jeu. */}
      {staging || s.scene ? <BattleBackdrop /> : <GameBackdrop />}
      <div className="relative mx-auto flex h-full max-w-6xl flex-col gap-3 px-3 pt-3 pb-3 sm:px-4">
        <BossHud
          stage={stage}
          question={asked?.question}
          hint={hint.control}
          onPause={() => setPaused(true)}
          onUseItem={act.spendItem}
        />
        {/* Sous le HUD : scènes et questions se partagent la même zone, jamais l'une sur l'autre. */}
        {s.rage ? (
          <RageScene bossId={boss.id} name={boss.name} stage={s.rage} lines={s.rageLines} onNext={act.nextRage} />
        ) : staging ? (
          // Entrée en scène ou arrivée du boss : en grand, personnages entiers.
          <BattleIntro
            hero={profile.hero}
            heroState={s.heroState}
            enemy={stagedEnemy(boss, s)}
            enemyState={s.enemyState}
            shield={s.battle?.shield ?? false}
            boss={boss}
            introStage={s.introStage}
            arrival={s.arrival}
            exchange={exchange}
            arrivalLines={s.arrivalLines}
            onContinue={act.continueIntro}
          />
        ) : s.scene ? (
          <ActionScene {...stage} />
        ) : asked ? (
          <BattleQuestion
            battle={asked.battle}
            question={asked.question}
            skill={skill}
            missed={s.missed}
            picked={s.picked}
            onPick={act.pick}
            onSubmit={act.submit}
            bubble={hint.bubble}
            onMemo={() => setMemo(true)}
            onNext={act.next}
          />
        ) : (
          <BattleWaiting started={s.battle !== null} bossName={boss.name} />
        )}
        {memo && skill && <Memo skill={skill} onClose={() => setMemo(false)} />}
        {paused && (
          <PauseMenu
            message="Si tu quittes, le boss garde ses vies : tu pourras revenir l’affronter."
            quit="Quitter le combat"
            onRestart={restart}
            onQuit={leave}
            onResume={() => {
              setPaused(false);
              rearm();
            }}
          />
        )}
        {toast}
      </div>
      <Announce show={s.guard}>En garde !</Announce>
    </div>
  );
}
