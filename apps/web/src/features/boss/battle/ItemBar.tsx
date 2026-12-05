import { itemRefusal } from '@epicademie/engine';
import { ITEM_INFO, MAX_ITEMS_PER_BATTLE, type BattleView, type ItemId } from '@epicademie/shared';
import { GameIcon } from '../../../shared/ui/game/GameIcon.tsx';
import { ITEM_ICONS } from '../../../design/items.ts';
import { HUD_ITEM, type HintControl } from '../../../shared/question/HintAid.tsx';
import { useMenuClose } from '../../../shared/ui/game/gameMenu.tsx';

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
  const close = useMenuClose();
  const menu = close !== null;
  const reread = hint?.taken && !battle.equipped.includes('indice') ? battle.equipped.length : -1;
  if (menu && battle.equipped.length === 0 && reread < 0) return null;
  return (
    <div className={menu ? 'flex flex-col gap-2' : 'flex gap-1.5'} aria-label="Objets équipés">
      {Array.from({ length: MAX_ITEMS_PER_BATTLE }, (_, i) => {
        const item = battle.equipped[i] ?? (i === reread ? 'indice' : undefined);
        if (!item && menu) return null;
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
        if (menu)
          return (
            <button
              key={`${item}-${i}`}
              type="button"
              onClick={() => {
                if (aid) aid.press();
                else onUse(item);
                close();
              }}
              aria-label={aid ? aid.label : `${ITEM_INFO[item].name} : ${ITEM_INFO[item].effect}`}
              className={`cartoon cartoon-press bg-surface-2 flex min-h-12 w-full items-center gap-3 px-3 text-left ${off ? 'opacity-45' : ''}`}
            >
              <GameIcon id={ITEM_ICONS[item]} size="sm" />
              <span className="font-display text-base">{ITEM_INFO[item].name}</span>
              <span className="text-muted min-w-0 flex-1 text-xs leading-tight font-bold">
                {ITEM_INFO[item].effect}
              </span>
            </button>
          );
        return (
          <button
            key={`${item}-${i}`}
            type="button"
            onClick={aid ? aid.press : () => onUse(item)}
            aria-label={aid ? aid.label : `${ITEM_INFO[item].name} : ${ITEM_INFO[item].effect}`}
            title={ITEM_INFO[item].effect}
            className={`cartoon cartoon-press bg-surface-2 relative flex h-11 w-11 items-center justify-center ${HUD_ITEM} ${off ? 'opacity-45' : ''}`}
          >
            <GameIcon id={ITEM_ICONS[item]} size="sm" />
          </button>
        );
      })}
    </div>
  );
}
