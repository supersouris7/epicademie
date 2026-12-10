import { useSyncExternalStore } from 'react';

/** Téléphone tenu droit : même requête que la variante CSS `phone` (index.css). */
export const PHONE_PORTRAIT_QUERY = '(orientation: portrait) and (max-width: 640px)';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(PHONE_PORTRAIT_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

export const usePhonePortrait = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(PHONE_PORTRAIT_QUERY).matches);
