import { ECONOMY } from '@epicademie/engine';
import { ITEM_INFO, type FireStep } from '@epicademie/shared';
import { ITEM_ICONS } from '../../design/items.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';

/** Côté d'une mini-icône de récompense (px). */
export const REWARD_ICON = 28;

/** Coche d'une récompense gagnée ; la version téléphone ne la montre pas. */
export function WonCheck() {
  return <GameIcon id="icons-navigation-check" size={18} className="phone:hidden absolute -top-1 -right-2" />;
}

/** Ce que l'étape donne, en icône et en mots (les mots ne sont lus que par les lecteurs d'écran). */
function rewardOf({ days, item }: FireStep) {
  const { coins } = ECONOMY.fireSteps[days];
  if (coins > 0) return { icon: 'icons-resources-coin', amount: coins, name: `${coins} pièces` };
  if (item) return { icon: ITEM_ICONS[item], amount: 0, name: `objet bonus, ${ITEM_INFO[item].name}` };
  return { icon: 'icons-navigation-inventory', amount: 0, name: 'objet bonus' };
}

/** Une étape du feu attribuée d'office : sa récompense, assombrie tant qu'elle n'est pas reçue. */
export function StepSlot({ step }: { readonly step: FireStep }) {
  const { icon, amount, name } = rewardOf(step);
  return (
    <div className="flex flex-col items-center">
      <span className="relative flex">
        <GameIcon id={icon} size={REWARD_ICON} className={step.granted ? '' : 'brightness-75 grayscale-50'} />
        {step.granted && <WonCheck />}
      </span>
      {amount > 0 && (
        <span aria-hidden className="phone:hidden text-sm leading-5 font-bold">
          {amount}
        </span>
      )}
      <span className="sr-only">{`${step.days} jours : ${name}, ${step.granted ? 'reçu' : 'à gagner'}`}</span>
    </div>
  );
}
