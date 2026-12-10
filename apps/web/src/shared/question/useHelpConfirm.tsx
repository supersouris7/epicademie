import { useState } from 'react';
import { UnknownConfirm } from './UnknownConfirm.tsx';

/** « ? » avec confirmation : `ask` ouvre la fenêtre, `dialog` est à afficher. */
export function useHelpConfirm(onUnknown: (() => void) | undefined, message: string | undefined) {
  const [asking, setAsking] = useState(false);
  return {
    ask: onUnknown && message !== undefined ? () => setAsking(true) : onUnknown,
    dialog:
      asking && onUnknown && message !== undefined ? (
        <UnknownConfirm
          message={message}
          onConfirm={() => {
            setAsking(false);
            onUnknown();
          }}
          onCancel={() => setAsking(false)}
        />
      ) : null,
  };
}
