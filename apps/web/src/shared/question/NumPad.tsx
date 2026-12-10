import { useEffect } from 'react';
import { useBlankAnswer } from './blankAnswer.ts';
import { keyIsForGame } from '../lib/keys.ts';
import type { Separator } from './entry.ts';

interface NumPadProps {
  readonly onKey: (key: string) => void;
  readonly onSubmit: () => void;
  /** Rien de saisi : le bouton OK devient « ? » (« je ne sais pas »). */
  readonly onUnknown?: () => void;
  readonly canSubmit: boolean;
  readonly allowComma?: boolean;
  readonly allowMinus?: boolean;
  /** Touche à la place de la virgule (réponse écrite en chiffres : point, « : » ou « h »). */
  readonly separator?: Separator;
  /** Touche spéciale à la place de la virgule (ex. passer au dénominateur). */
  readonly extraKey?: { readonly label: string; readonly ariaLabel: string; readonly onPress: () => void };
}

const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];
/** Largeur du 0 selon le nombre de cases libres de la dernière rangée. */
const ZERO_SPAN: Record<number, string> = { 1: '', 2: 'col-span-2', 3: 'col-span-3' };

/** Pavé numérique tactile géant (+ clavier physique). */
export function NumPad({
  onKey,
  onSubmit,
  canSubmit,
  allowComma = true,
  allowMinus = true,
  separator = ',',
  extraKey,
  onUnknown,
}: NumPadProps) {
  const blank = useBlankAnswer();
  // Entrée valide ; sans réponse, elle demande le coup de pouce de l'entraînement (quand « ? » n'est pas proposé).
  const enter = canSubmit ? onSubmit : onUnknown ? null : blank;
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!keyIsForGame(e)) return;
      if (document.body.dataset.keyboard) return;
      if (/^\d$/.test(e.key)) onKey(e.key);
      else if (allowComma && [separator, ...(separator === ',' || separator === '.' ? [',', '.'] : [])].includes(e.key))
        onKey(separator);
      else if (e.key === '-' && allowMinus) onKey('−');
      else if (e.key === 'Backspace') onKey('⌫');
      else if (e.key === 'Enter' && enter) enter();
      // « ? » au clavier : « je ne sais pas », quand rien n'est saisi.
      else if (e.key === '?' && !canSubmit && onUnknown) onUnknown();
      // Fraction : « / », Tab ou les flèches passent du numérateur au dénominateur.
      else if (extraKey && ['/', 'Tab', 'ArrowDown', 'ArrowUp'].includes(e.key)) extraKey.onPress();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onKey, canSubmit, allowComma, allowMinus, separator, onUnknown, extraKey, enter]);

  // Les touches remplissent la hauteur de la zone de saisie (même taille quel que soit l'onglet).
  const keyClass =
    'cartoon cartoon-press font-display h-full min-h-11 text-3xl [@media(max-height:500px)]:min-h-10 [@media(max-height:500px)]:text-2xl';
  const key = (k: string, label = k, span = '') => (
    <button
      key={k}
      type="button"
      onClick={() => onKey(k)}
      className={`${keyClass} bg-surface ${span}`}
      aria-label={label === '⌫' ? 'Effacer' : label === '−' ? 'Moins' : label}
    >
      {label}
    </button>
  );
  return (
    <div className="mx-auto grid h-full min-h-0 w-full max-w-md grid-cols-4 gap-2 xl:max-w-lg">
      <div className="col-span-3 grid min-h-0 grid-cols-3 grid-rows-4 gap-2">
        {KEYS.map((k) => key(k))}
        {/* Dernière rangée sans trou : le 0 prend la place des touches absentes (− ou virgule). */}
        {allowMinus && key('−')}
        {key('0', '0', ZERO_SPAN[3 - (allowMinus ? 1 : 0) - (allowComma || extraKey ? 1 : 0)])}
        {allowComma
          ? key(separator)
          : extraKey && (
              <button
                type="button"
                onClick={extraKey.onPress}
                aria-label={extraKey.ariaLabel}
                className={`${keyClass} bg-accent text-white`}
              >
                {extraKey.label}
              </button>
            )}
      </div>
      <div className="grid min-h-0 grid-rows-[1fr_3fr] gap-2">
        {key('⌫')}
        <SubmitKey className={keyClass} canSubmit={canSubmit} onSubmit={onSubmit} onUnknown={onUnknown} />
      </div>
    </div>
  );
}

/**
 * Touche de validation : « OK » dès qu'une réponse est saisie ; sinon « ? » (si permis), qui
 * répond « je ne sais pas » au lieu d'une réponse au hasard.
 */
export function SubmitKey({
  className,
  canSubmit,
  onSubmit,
  onUnknown,
}: {
  readonly className: string;
  readonly canSubmit: boolean;
  readonly onSubmit: () => void;
  readonly onUnknown?: () => void;
}) {
  const blank = useBlankAnswer();
  const help = !canSubmit && onUnknown !== undefined;
  // Sans réponse, « OK » reste actif (entraînement) : il demande un coup de pouce.
  const empty = !canSubmit && !help && blank !== null;
  return (
    <button
      type="button"
      onClick={help ? onUnknown : empty ? blank : onSubmit}
      disabled={!canSubmit && !help && !empty}
      aria-label={help ? 'Je ne sais pas' : 'OK'}
      className={`${className} ${help ? 'bg-accent' : 'bg-success'} text-white disabled:opacity-40`}
    >
      {help ? '?' : 'OK'}
    </button>
  );
}
