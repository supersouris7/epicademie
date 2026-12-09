/**
 * Après une mise à jour, les morceaux de l'ancienne version n'existent plus sur le serveur : une page
 * restée ouverte ne peut plus charger un écran. On la recharge, une fois par délai (pas de boucle si
 * le réseau est coupé : l'écran de secours prend alors le relais). Un téléchargement d'avance qui
 * échoue ne recharge rien : la page en cours (une partie, peut-être) n'en a pas besoin.
 */

const KEY = 'epicademie:rechargement';
const DELAY_MS = 60_000;

const background = new WeakSet();
const awaited = new WeakSet();

/** Dit si un écran affiché attendait le code qui n'a pas pu être chargé. */
export function reportChunkFailure(error: unknown, isAwaited: boolean) {
  if (error instanceof Object) (isAwaited ? awaited : background).add(error);
}

/** Recharge la page, une fois par délai (garde en sessionStorage contre toute boucle) ; dit si elle l'a fait. */
function reloadOnce(reload: () => void): boolean {
  if (!navigator.onLine) return false;
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY)) < DELAY_MS) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    return false; // Stockage indisponible : sans mémoire du dernier essai, on ne recharge pas.
  }
  reload();
  return true;
}

/** Messages d'un import dynamique dont le fichier n'existe plus (Chrome, Firefox, Safari, Webpack). */
const CHUNK_ERROR = /dynamically imported module|importing a module script failed|ChunkLoadError|Loading chunk/i;

export const isChunkLoadError = (error: unknown): boolean =>
  error instanceof Error && (CHUNK_ERROR.test(error.message) || CHUNK_ERROR.test(error.name));

/**
 * Filet pour une erreur qui atteint la barrière d'erreur : si c'est un morceau introuvable (mise à jour
 * pendant la session), recharge la page une seule fois et renvoie `true` ; sinon `false` (écran d'erreur).
 */
export function recoverFromChunkError(error: unknown, reload: () => void = () => window.location.reload()): boolean {
  return isChunkLoadError(error) && reloadOnce(reload);
}

export function installChunkReload(reload: () => void = () => window.location.reload()): () => void {
  const recover = (error: object) => {
    if (background.has(error) && !awaited.has(error)) return;
    reloadOnce(reload);
  };
  // Après la suite de l'import en échec, qui dit s'il était attendu.
  const onError = (event: Event & { readonly payload?: unknown }) => {
    const error = event.payload instanceof Object ? event.payload : event;
    setTimeout(() => recover(error));
  };
  window.addEventListener('vite:preloadError', onError);
  return () => window.removeEventListener('vite:preloadError', onError);
}
