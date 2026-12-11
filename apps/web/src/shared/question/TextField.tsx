import { useEffect, useRef } from 'react';
import { useBlankAnswer } from './blankAnswer.ts';
import { MAX_TEXT } from './entry.ts';
import { SubmitKey } from './NumPad.tsx';
import { useDeviceKeyboard } from './useDeviceKeyboard.ts';

interface TextFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly onSubmit: () => void;
  readonly canSubmit: boolean;
  /** Rien de saisi : le bouton OK devient « ? ». */
  readonly onUnknown?: () => void;
}

/**
 * Réponse écrite avec le clavier de l'appareil. Correction, suggestions, majuscule et saisie
 * automatiques sont désactivées : l'appareil ne doit pas souffler la réponse.
 */
export function TextField({ label, value, onChange, onSubmit, canSubmit, onUnknown }: TextFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const blank = useBlankAnswer();
  useDeviceKeyboard(input);
  // Ordinateur (souris) : on tape tout de suite. Écran tactile : le clavier attend qu'on touche le champ.
  useEffect(() => {
    if (window.matchMedia('(pointer: fine)').matches) input.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="flex w-full shrink-0 items-center gap-2 pb-1.5" data-native-answer>
      <input
        ref={input}
        type="text"
        inputMode="text"
        enterKeyHint="send"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={MAX_TEXT}
        aria-label={label}
        placeholder="Écris ta réponse"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === 'Enter') {
            if (canSubmit) onSubmit();
            else if (blank && !onUnknown) blank();
          } else if (e.key === '?' && value.trim() === '' && onUnknown) onUnknown();
          else return;
          e.preventDefault();
        }}
        className="cartoon bg-surface font-display placeholder:text-muted min-h-14 w-0 min-w-0 flex-1 px-4 text-2xl placeholder:text-lg"
      />
      {/* Toucher OK garde le champ actif : sinon le clavier se ferme et le bouton bouge sous le doigt. */}
      <span role="presentation" className="flex shrink-0" onMouseDown={(e) => e.preventDefault()}>
        <SubmitKey
          className="cartoon cartoon-press font-display min-h-14 w-20 text-2xl"
          canSubmit={canSubmit}
          onSubmit={onSubmit}
          onUnknown={onUnknown}
        />
      </span>
    </div>
  );
}
