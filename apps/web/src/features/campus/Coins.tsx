import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';

/** Prix écrit avec la pièce du jeu (l'accessibilité passe par le libellé du bouton ou du nœud). */
export function Coins({ n }: { readonly n: number }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      {n}
      <GameIcon id="icons-resources-coin" size={20} />
    </span>
  );
}
