import { strongHint, type Question } from '@epicademie/content';
import { MAX_HINTS_PER_QUESTION } from '@epicademie/engine';
import { ITEM_ICONS } from '../../design/items.ts';
import { GameIcon } from '../ui/game/GameIcon.tsx';
import { Questy } from '../ui/mascot/Questy.tsx';
import { MathText } from './MathText.tsx';

/**
 * Équipement et bulle de l'indice (le déroulé est dans `useHintAid`).
 *
 * Règle d'aide unique (ADR 0072) : l'indice vient du quota (série à l'Entraînement, combat au Mode
 * Histoire) ou de l'objet Indice équipé (renforcé, sans perte d'XP) ; la bulle de Questy se pose
 * sur la zone de réponse, jamais sur l'énoncé. Un toucher prend l'indice ; la bulle se ferme et se
 * rouvre sans rien prendre de plus.
 */
export interface HintAid {
  /** Indices disponibles (quota de la série à l'Entraînement ; quota du combat + objets Indice équipés au Mode Histoire). */
  readonly count: number;
  /** Indices déjà pris pour la question : 0, 1 (indice) ou 2 (indice renforcé). */
  readonly level: number;
  /** Ce que Questy dit quand il n'y a plus d'objet. */
  readonly emptyMessage: string;
  /** 2e essai : ce qui cloche, avec l'indice de la correction (aucun objet utilisé). */
  readonly retry?: { readonly why?: string; readonly blank?: boolean; readonly nonce: number } | null;
  readonly onUse: () => void;
}

/** Ce que l'équipement du HUD affiche et fait. */
export interface HintControl {
  readonly count: number;
  /** Plus d'objet et rien à relire. */
  readonly empty: boolean;
  /** Un indice a déjà été pris pour la question. */
  readonly taken: boolean;
  readonly label: string;
  readonly press: () => void;
}

/**
 * Objet des équipements du HUD (tous les appareils) : même gabarit que la case vide (contour fin, sans
 * ombre portée), pour que les objets restent alignés sur la ligne du HUD. L'appui réduit l'objet au lieu de le décaler.
 */
export const HUD_ITEM = 'rounded-xl border-2 shadow-none active:transform-none! active:shadow-none! active:scale-95';

/** « OK » sans réponse : un coup de pouce, jamais une erreur annoncée. */
const BLANK_MESSAGE = 'Pas de souci, voici un coup de pouce !';

/** Texte de la bulle : ce qui cloche (2e essai), l'indice, puis l'indice renforcé. */
function HintLines({ aid, question }: { readonly aid: HintAid; readonly question: Question }) {
  const { retry, level } = aid;
  if (!retry && level === 0) return <p>{aid.emptyMessage}</p>;
  return (
    <>
      {retry && <p>{retry.blank ? BLANK_MESSAGE : retry.why ? <MathText text={retry.why} /> : 'Pas encore…'}</p>}
      <p className="mt-1">
        <strong>Indice :</strong> <MathText text={question.hint} />
      </p>
      {level >= MAX_HINTS_PER_QUESTION && (
        <p className="mt-1">
          <strong>Indice renforcé :</strong> <MathText text={strongHint(question)} />
        </p>
      )}
      {retry && <p className="text-muted mt-1">Essaie encore !</p>}
    </>
  );
}

export function HintBubble({
  aid,
  question,
  onClose,
}: {
  readonly aid: HintAid;
  readonly question: Question;
  readonly onClose: () => void;
}) {
  const stronger = !aid.retry && aid.level > 0 && aid.level < MAX_HINTS_PER_QUESTION && aid.count > 0;
  return (
    <div data-hint-bubble className="absolute inset-x-0 top-0 z-10 flex max-h-full items-start gap-2 p-0.5 pb-1.5">
      <div className="cartoon bg-surface flex max-h-full min-w-0 flex-1 flex-col gap-2 px-3 py-2">
        <div className="phone:text-sm min-h-0 overflow-y-auto text-base font-bold" role="status">
          <HintLines aid={aid} question={question} />
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
          <span className="mr-auto">
            <Questy mood="wink" size={48} />
          </span>
          {stronger && (
            <button
              type="button"
              onClick={aid.onUse}
              aria-label={`Utiliser un autre Indice, il t’en reste ${aid.count}`}
              className="cartoon cartoon-press bg-surface-2 flex min-h-11 items-center gap-1.5 px-3 text-sm font-bold"
            >
              <GameIcon id={ITEM_ICONS.indice} size="xs" />
              Plus fort ×{aid.count}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="cartoon cartoon-press bg-accent text-toon font-display min-h-11 px-4 text-base"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
