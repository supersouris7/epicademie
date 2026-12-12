import { itemRefusal } from '@epicademie/engine';
import { ITEM_INFO, MAX_ITEMS_PER_BATTLE, type BattleView, type ItemId } from '@epicademie/shared';
import { GameIcon } from '../../../shared/ui/game/GameIcon.tsx';
import { ITEM_ICONS } from '../../../design/items.ts';
import { HUD_ITEM, type HintControl } from '../../../shared/question/HintAid.tsx';
import { freeHintsLeft, hasItems, rereadSlot } from './itemSlots.ts';
import { useMenuClose } from '../../../shared/ui/game/gameMenu.tsx';

/**
 * Les 3 emplacements d'équipement du combat : un objet équipé par case, case vide une fois utilisé.
 * L'Indice ouvre la bulle de Questy ; une fois pris, il reste à revoir dans la 1re case libre.
 * En tête, l'indice gratuit du combat (3 au plus, ADR 0072) tant qu'il en reste.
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
  const close = useMenuClose();
  const menu = close !== null;
  const reread = rereadSlot(battle, hint);
  const free = freeHintsLeft(battle);
  const freeHint = free > 0 ? hint : undefined;
  if (menu && !hasItems(battle, hint)) return null;
  return (
    // Jamais de retour à la ligne : les cases gardent leur cible de 44 px même si la ligne est serrée.
    <div className={menu ? 'grid grid-cols-2 gap-2' : 'flex flex-nowrap gap-1.5'} aria-label="Objets équipés">
      {freeHint && (
        <button
          key="indice-gratuit"
          type="button"
          onClick={() => {
            freeHint.press();
            close?.();
          }}
          aria-label={`Indice gratuit, ${free} restant${free > 1 ? 's' : ''}`}
          title={`Indice gratuit, ${free} restant${free > 1 ? 's' : ''} (−30 % d’XP)`}
          className={`cartoon cartoon-press bg-surface-2 flex min-w-0 items-center gap-2 px-2 text-left ${disabled || freeHint.empty ? 'opacity-45' : ''} ${menu ? 'min-h-12' : `relative h-11 min-h-11 w-11 justify-center ${HUD_ITEM}`}`}
        >
          <GameIcon id={ITEM_ICONS.indice} size="sm" />
          {menu ? (
            <>
              <span className="font-display min-w-0 text-sm leading-tight">Indice gratuit</span>
              <span className="text-muted ml-auto text-sm font-bold">×{free}</span>
            </>
          ) : null}
        </button>
      )}
      {Array.from({ length: MAX_ITEMS_PER_BATTLE }, (_, i) => {
        const item = battle.equipped[i] ?? (i === reread ? 'indice' : undefined);
        if (!item && menu) return null;
        if (!item)
          return (
            <span
              key={`vide-${i}`}
              aria-label="Emplacement vide"
              role="img"
              className="border-outline/60 h-11 w-11 shrink-0 rounded-xl border-2 border-dashed"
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
              aria-label={aid ? aid.label : ITEM_INFO[item].name}
              className={`cartoon cartoon-press bg-surface-2 flex min-h-12 min-w-0 items-center gap-2 px-2 text-left ${off ? 'opacity-45' : ''}`}
            >
              <GameIcon id={ITEM_ICONS[item]} size="sm" />
              <span className="font-display min-w-0 text-sm leading-tight">{ITEM_INFO[item].name}</span>
              {aid && <span className="text-muted ml-auto text-sm font-bold">×{aid.count}</span>}
            </button>
          );
        return (
          <button
            key={`${item}-${i}`}
            type="button"
            onClick={aid ? aid.press : () => onUse(item)}
            aria-label={aid ? aid.label : `${ITEM_INFO[item].name} : ${ITEM_INFO[item].effect}`}
            title={ITEM_INFO[item].effect}
            className={`cartoon cartoon-press bg-surface-2 relative flex h-11 w-11 shrink-0 items-center justify-center ${HUD_ITEM} ${off ? 'opacity-45' : ''}`}
          >
            <GameIcon id={ITEM_ICONS[item]} size="sm" />
          </button>
        );
      })}
    </div>
  );
}
