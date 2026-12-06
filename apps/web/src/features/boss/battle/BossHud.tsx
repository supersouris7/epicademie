import { motion, useReducedMotion } from 'motion/react';
import type { Question } from '@epicademie/content';
import type { ItemId } from '@epicademie/shared';
import type { HintControl } from '../../../shared/question/HintAid.tsx';
import { ReportButton } from '../../../shared/question/ReportButton.tsx';
import { GameHud } from '../../../shared/ui/game/GameHud.tsx';
import { BattleHud, type StageProps } from './BattleStage.tsx';
import { ItemBar } from './ItemBar.tsx';
import { hasItems } from './itemSlots.ts';

/**
 * HUD d'un combat : barre de combat, objets équipés, signalement et Pause. Pendant les dialogues (avant le combat,
 * arrivée du boss) il est caché, mais sa place est réservée (les personnages ne bougent pas quand il arrive) ;
 * à la fin du dialogue il glisse depuis le haut jusqu'à sa place.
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
  const reduce = useReducedMotion();
  const hidden = s.arrival || (s.intro && s.introStage === 'boss');
  const asked = !s.scene && !s.rage && question;
  return (
    <motion.div
      data-hud-slot
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
      initial={false}
      animate={hidden ? { y: -140, opacity: 0 } : { y: 0, opacity: 1 }}
      transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 20 }}
      className="shrink-0"
    >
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
    </motion.div>
  );
}
