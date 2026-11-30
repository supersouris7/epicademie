import { itemRefusal } from '@epicademie/engine';
import { ITEM_INFO, MAX_ITEMS_PER_BATTLE, type BattleView, type ItemId } from '@epicademie/shared';
import { GameIcon } from '../../../shared/ui/game/GameIcon.tsx';
import { ITEM_ICONS } from '../../../design/items.ts';
import { HUD_ITEM_PHONE, type HintControl } from '../../../shared/question/HintAid.tsx';

/**
 * Les 3 emplacements d'équipement du combat : un objet équipé par case, case vide une fois utilisé.
 * L'Indice ouvre la bulle de Questy ; une fois pris, il reste à revoir dans la 1re case libre.
 */
export function ItemBar({
  battle,
  disabled,
  hint,
  onUse,
}: {
  readonly battle: BattleView;
  readonly disabled: boolean;
  readonly hint: HintControl | undefined;
  readonly onUse: (item: ItemId) => void;
}) {
  // Indice pris et plus aucun autre équipé : sa case libérée permet de le relire.
  const reread = hint?.taken && !battle.equipped.includes('indice') ? battle.equipped.length : -1;
  return (
    <div className="flex gap-1.5" aria-label="Objets équipés">
      {Array.from({ length: MAX_ITEMS_PER_BATTLE }, (_, i) => {
        const item = battle.equipped[i] ?? (i === reread ? 'indice' : undefined);
        if (!item)
          return (
            <span
              key={`vide-${i}`}
              aria-label="Emplacement vide"
              role="img"
              className="border-outline/60 h-11 w-11 rounded-xl border-2 border-dashed"
            />
          );
        const aid = item === 'indice' ? hint : undefined;
        const off = aid ? disabled || aid.empty || i === reread : disabled || itemRefusal(battle, item) !== null;
        return (
          <button
            key={`${item}-${i}`}
            type="button"
            onClick={aid ? aid.press : () => onUse(item)}
            aria-label={aid ? aid.label : `${ITEM_INFO[item].name} : ${ITEM_INFO[item].effect}`}
            title={ITEM_INFO[item].effect}
            className={`cartoon cartoon-press bg-surface-2 relative flex h-11 w-11 items-center justify-center ${HUD_ITEM_PHONE} ${off ? 'opacity-45' : ''}`}
          >
            <GameIcon id={ITEM_ICONS[item]} size="sm" />
          </button>
        );
      })}
    </div>
  );
}
