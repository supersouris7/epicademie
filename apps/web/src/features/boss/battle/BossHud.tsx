import type { Question } from '@epicademie/content';
import type { ItemId } from '@epicademie/shared';
import { ReportButton } from '../../../shared/question/ReportButton.tsx';
import { GameHud } from '../../../shared/ui/game/GameHud.tsx';
import { BattleHud, type StageProps } from './BattleStage.tsx';
import { ItemBar } from './ItemBar.tsx';

/**
 * HUD d'un combat : barre de combat, objets équipés, signalement et Pause. Pendant la mise en scène
 * (dialogues avant combat), il est vide : ni Pause ni objets (personnages en grand).
 */
export function BossHud({
  stage,
  question,
  onPause,
  onUseItem,
}: {
  readonly stage: StageProps;
  /** Question à l'écran (absente pendant les transitions). */
  readonly question: Question | undefined;
  readonly onPause: () => void;
  readonly onUseItem: (item: ItemId) => void;
}) {
  const s = stage.screen;
  const staging = s.intro || s.arrival;
  const asked = !s.scene && !s.rage && question;
  return (
    <GameHud
      onPause={staging ? undefined : onPause}
      equipment={
        !staging &&
        s.battle && <ItemBar battle={s.battle} disabled={s.busy || s.missed !== null || !asked} onUse={onUseItem} />
      }
      report={!staging && asked && <ReportButton question={asked} />}
    >
      {!staging && <BattleHud {...stage} />}
    </GameHud>
  );
}
