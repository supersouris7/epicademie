import { useEffect, useState, type ReactNode } from 'react';
import type { Question } from '@epicademie/content';
import { HintBubble, type HintAid, type HintControl } from './HintAid.tsx';

/**
 * Déroulé de l'objet Indice sur la question en cours : l'équipement à toucher (dans le HUD) et la
 * bulle de Questy (sur la zone de réponse).
 */
export interface HintAidParts {
  /** Objet Indice à poser dans les équipements du HUD (absent : pas d'aide ici). */
  readonly control: HintControl | undefined;
  /** Bulle de Questy (null : fermée). */
  readonly bubble: ReactNode;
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

function controlLabel(count: number, hasText: boolean, open: boolean): string {
  if (hasText) return open ? 'Fermer l’indice' : 'Revoir l’indice';
  return count > 0 ? `Utiliser un Indice, il t’en reste ${count}` : 'Indice : tu n’en as plus';
}

export function useHintAid(aid: HintAid | undefined, question: Question | undefined): HintAidParts {
  const level = aid?.level ?? 0;
  const retry = aid?.retry ?? null;
  const hasText = level > 0 || retry !== null;
  const [open, setOpen] = useBubble(`${question?.seed}:${level}:${retry?.nonce ?? 0}`, hasText);
  if (!aid || !question) return { control: undefined, bubble: null };
  const empty = !hasText && aid.count <= 0;
  // Un toucher ouvre ou referme la bulle ; rien à relire : il utilise un objet.
  const press = () => {
    if (open) setOpen(false);
    else if (hasText || empty) setOpen(true);
    else aid.onUse();
  };
  return {
    control: { count: aid.count, empty, taken: level > 0, label: controlLabel(aid.count, hasText, open), press },
    bubble: open ? <HintBubble aid={aid} question={question} onClose={() => setOpen(false)} /> : null,
  };
}
