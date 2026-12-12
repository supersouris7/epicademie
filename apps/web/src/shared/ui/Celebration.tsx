import { useState } from 'react';
import { Confetti } from './Confetti.tsx';

/** Effet de fête : des confettis pour toute réussite (feu d'artifice et éclairs retirés à la demande du client, 06/12). */
export type CelebrationEffect = 'confetti';

/** Fête de fin de partie : décorative, sans effet sur la lecture. */
export function Celebration({ effects }: { readonly effects: readonly CelebrationEffect[] }) {
  // Les effets sont tirés une fois : un rendu de plus ne relance pas la fête.
  const [shown] = useState(effects);
  return shown.includes('confetti') ? <Confetti /> : null;
}
