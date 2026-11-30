import { useEffect, useState, type ReactNode } from 'react';
import type { Question } from '@epicademie/content';
import { HintBubble, HintButton, type HintAid } from './HintAid.tsx';

/** Déroulé de l'objet Indice sur une question : bouton, bulle de Questy et « ? » du pavé. */

export interface HintAidParts {
  /** Bouton de la barre d'outils. */
  readonly tool: ReactNode;
  /** Bulle de Questy (null : fermée). */
  readonly bubble: ReactNode;
  /** « ? » du pavé : la même action que le bouton, sans jamais refermer la bulle. */
  readonly ask: (() => void) | undefined;
}

/** Ouverture de la bulle : d'elle-même à chaque nouvel indice et au 2e essai. */
function useBubble(news: string, hasNews: boolean) {
  const [open, setOpen] = useState(hasNews);
  const [seen, setSeen] = useState(news);
  if (news !== seen) {
    setSeen(news);
    setOpen(hasNews);
  }
  // Échap ferme la bulle (clavier, télécommande).
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);
  return [open, setOpen] as const;
}

export function useHintAid(aid: HintAid | undefined, question: Question): HintAidParts {
  const level = aid?.level ?? 0;
  const retry = aid?.retry ?? null;
  const hasText = level > 0 || retry !== null;
  const [open, setOpen] = useBubble(`${level}:${retry?.nonce ?? 0}`, hasText);
  if (!aid) return { tool: null, bubble: null, ask: undefined };
  const empty = !hasText && aid.count <= 0;
  // Rien à relire : le toucher utilise un objet (ou dit que le sac est vide).
  const ask = () => (hasText || empty ? setOpen(true) : aid.onUse());
  return {
    ask,
    tool: <HintButton aid={aid} hasText={hasText} open={open} onPress={() => (open ? setOpen(false) : ask())} />,
    bubble: open ? <HintBubble aid={aid} question={question} onClose={() => setOpen(false)} /> : null,
  };
}
