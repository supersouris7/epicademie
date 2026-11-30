import { useCallback, useEffect, useState } from 'react';
import type { HeroId } from '@epicademie/shared';
import { BattleArena, type ArenaEnemy, type EnemyState } from '../../../shared/battle/BattleArena.tsx';
import { BossSays, HeroSays, QuestySays, Shake } from '../../../shared/battle/BattleScenes.tsx';
import type { ArrivalLines, IntroStage } from './state.ts';
import type { Exchange } from '../../../shared/lib/dialogue.ts';
import { PassZone } from '../../../shared/ui/game/PassZone.tsx';
import type { AnimationState } from '../../../design/assets.ts';
import { bossOf } from '../../../design/bosses.ts';

/** Apparition automatique des répliques (ms) : la première une fois les personnages entrés. */
const FACE_OFF_AT_MS = { first: 1000, then: 1900 };
const ARRIVAL_AT_MS = { first: 2200, then: 1300 };

/** Répliques affichées : une de plus à chaque toucher, ou toute seule au rythme prévu. */
function useReplies(total: number, pace: { readonly first: number; readonly then: number }) {
  const [shown, setShown] = useState(0);
  const showNext = useCallback(() => setShown((n) => n + 1), []);
  useEffect(() => {
    if (shown >= total) return;
    // Un toucher relance le minuteur : la réplique suivante garde son temps de lecture.
    const t = window.setTimeout(showNext, shown === 0 ? pace.first : pace.then);
    return () => window.clearTimeout(t);
  }, [shown, total, pace, showNext]);
  return { shown, showNext };
}

/**
 * Mise en scène en grand, personnages entiers : entrée en scène (face-à-face boss ↔ héros,
 * vannes aller-retour) ou arrivée du boss après le dernier mob (il se présente, le héros réagit,
 * Questy encourage). Sans bouton ni message : chaque toucher
 * (ou Entrée/Espace) affiche la réplique suivante ; après la dernière, il lance la suite.
 */
export function BattleIntro({
  hero,
  heroState,
  enemy,
  enemyState,
  shield,
  arena,
  boss,
  introStage,
  arrival,
  exchange,
  arrivalLines,
  onContinue,
}: {
  readonly hero: HeroId;
  readonly heroState: AnimationState;
  readonly enemy: ArenaEnemy | null;
  readonly enemyState: EnemyState;
  readonly shield: boolean;
  readonly arena: string;
  readonly boss: ReturnType<typeof bossOf>;
  readonly introStage: IntroStage;
  readonly arrival: boolean;
  readonly exchange: readonly Exchange[];
  readonly arrivalLines: ArrivalLines | null;
  readonly onContinue: () => void;
}) {
  // Arrivée du boss : il se présente, le héros réagit, Questy encourage.
  const replies = arrival
    ? arrivalLines
      ? [
          <BossSays
            bossId={boss.id}
            name={boss.name}
            expression={arrivalLines.boss.face}
            text={arrivalLines.boss.text}
            delay={0}
          />,
          <HeroSays hero={hero} face={arrivalLines.hero.face} text={arrivalLines.hero.text} delay={0} />,
          <QuestySays text={arrivalLines.questy} pose="bravo" mood="proud" delay={0} />,
        ]
      : []
    : exchange.map((e) =>
        e.speaker === 'boss' ? (
          <BossSays bossId={boss.id} name={boss.name} expression={e.line.face} text={e.line.text} delay={0} />
        ) : (
          <HeroSays hero={hero} face={e.line.face} text={e.line.text} delay={0} />
        ),
      );
  const { shown, showNext } = useReplies(replies.length, arrival ? ARRIVAL_AT_MS : FACE_OFF_AT_MS);
  return (
    <div
      className="relative flex min-h-0 flex-1 flex-col justify-start gap-3"
      data-testid={arrival ? 'boss-arrival' : 'battle-intro'}
    >
      <Shake delay={arrival ? 0.9 : 0} key={arrival ? 'arrival' : 'intro'}>
        <BattleArena
          hero={hero}
          heroState={heroState}
          enemy={enemy}
          enemyState={enemyState}
          shot={0}
          riposte={0}
          shield={shield}
          arena={arena}
          sky={boss.sky}
          heroEntrance={!arrival}
          entrance={arrival || introStage !== 'exit'}
          entranceSeconds={arrival ? 1.8 : 0.9}
        />
      </Shake>
      {/*
        Face-à-face (vannes aller-retour) ou arrivée du boss : scène en haut, répliques dessous dans
        l'ordre ; sans place (téléphone), les plus anciennes remontent et sortent par le haut
        (colonne inversée : le débordement part vers le haut, la dernière réplique reste visible).
      */}
      <div className="flex min-h-0 flex-1 flex-col-reverse justify-end gap-3 overflow-hidden">
        {replies
          .slice(0, shown)
          .map((reply, i) => <div key={i}>{reply}</div>)
          .reverse()}
      </div>
      {(arrival || introStage === 'boss') && <PassZone onPass={shown < replies.length ? showNext : onContinue} />}
    </div>
  );
}
