import type { Question } from '@epicademie/content';
import type { ItemId } from '@epicademie/shared';
import type { HintControl } from '../../../shared/question/HintAid.tsx';
import { ReportButton } from '../../../shared/question/ReportButton.tsx';
import { GameHud } from '../../../shared/ui/game/GameHud.tsx';
import { BattleHud, type StageProps } from './BattleStage.tsx';
import { ItemBar } from './ItemBar.tsx';
import { hasItems } from './itemSlots.ts';

/**
 * HUD d'un combat : barre de combat, objets équipés, signalement et Pause. Pendant la mise en scène
 * (dialogues avant combat), il est vide : ni Pause ni objets (personnages en grand).
 */
export function BossHud({
  stage,
  question,
  onPause,
  hint,
  onUseItem,
}: {
  readonly stage: StageProps;
  /** Question à l'écran (absente pendant les transitions). */
  readonly question: Question | undefined;
  readonly onPause: () => void;
  /** Objet Indice équipé : son emplacement ouvre aussi la bulle de Questy. */
  readonly hint: HintControl | undefined;
  readonly onUseItem: (item: ItemId) => void;
}) {
  const s = stage.screen;
  const staging = s.intro || s.arrival;
  const asked = !s.scene && !s.rage && question;
  // Dialogues avant combat : aucun HUD (il serait vide), la scène monte tout en haut.
  if (staging) return null;
  return (
    <GameHud
      onPause={onPause}
      equipment={
        s.battle && (
          <ItemBar battle={s.battle} disabled={s.busy || s.missed !== null || !asked} hint={hint} onUse={onUseItem} />
        )
      }
      hasEquipment={s.battle ? hasItems(s.battle, hint) : false}
      report={asked && <ReportButton question={asked} />}
    >
      <BattleHud {...stage} />
    </GameHud>
  );
}
