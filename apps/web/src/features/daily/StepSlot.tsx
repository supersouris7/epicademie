import { ECONOMY } from '@epicademie/engine';
import { ITEM_INFO, type FireStep } from '@epicademie/shared';
import { ITEM_ICONS } from '../../design/items.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';

/** Ce que l'étape donne, en icône et en mots (les mots ne sont lus que par les lecteurs d'écran). */
function rewardOf({ days, item }: FireStep) {
  const { coins } = ECONOMY.fireSteps[days];
  if (coins > 0) return { icon: 'icons-resources-coin', amount: coins, name: `${coins} pièces` };
  if (item) return { icon: ITEM_ICONS[item], amount: 0, name: `objet bonus, ${ITEM_INFO[item].name}` };
  return { icon: 'icons-navigation-inventory', amount: 0, name: 'objet bonus' };
}

/** Une étape du feu attribuée d'office : sa récompense, puis une coche une fois reçue. */
export function StepSlot({ step }: { readonly step: FireStep }) {
  const { icon, amount, name } = rewardOf(step);
  return (
    <div className="flex w-20 shrink-0 flex-col items-center justify-center gap-1 p-1 text-center font-bold">
      <span className="relative flex h-14 w-14 items-center justify-center">
        <GameIcon id={icon} size={44} className={step.granted ? '' : 'brightness-75 grayscale-25'} />
        {amount > 0 && (
          <span aria-hidden className="text-toon font-display absolute -bottom-1 left-0 text-xl">
            {amount}
          </span>
        )}
        {step.granted && <GameIcon id="icons-navigation-check" size={28} className="absolute -top-1 -right-1" />}
      </span>
      <span aria-hidden>{step.days} j</span>
      <span className="sr-only">{`${step.days} jours : ${name}, ${step.granted ? 'reçu' : 'à gagner'}`}</span>
    </div>
  );
}
