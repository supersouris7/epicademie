import { afterEach, describe, expect, it, vi } from 'vitest';
import { installChunkReload, isChunkLoadError, recoverFromChunkError, reportChunkFailure } from './chunkReload.ts';

/** Comme Vite : l'événement porte l'erreur ; le rechargement est décidé juste après. */
const fail = (payload = new Error('morceau introuvable')) => {
  window.dispatchEvent(Object.assign(new Event('vite:preloadError'), { payload }));
  vi.advanceTimersByTime(0);
};

describe('écran introuvable après une mise à jour', () => {
  afterEach(() => {
    sessionStorage.clear();
    vi.useRealTimers();
  });

  it('recharge la page, sans boucler', () => {
    vi.useFakeTimers({ now: 1_000_000 });
    const reload = vi.fn();
    const remove = installChunkReload(reload);
    fail();
    fail();
    expect(reload).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(61_000);
    fail();
    expect(reload).toHaveBeenCalledTimes(2);
    remove();
  });

  it('téléchargement d’avance en échec : pas de rechargement ; attendu par un écran : oui', () => {
    vi.useFakeTimers({ now: 1_000_000 });
    const reload = vi.fn();
    const remove = installChunkReload(reload);
    const early = new Error('en arrière-plan');
    window.dispatchEvent(Object.assign(new Event('vite:preloadError'), { payload: early }));
    reportChunkFailure(early, false);
    vi.advanceTimersByTime(0);
    expect(reload).not.toHaveBeenCalled();
    // La même erreur rendue à un écran affiché (module partagé) : on recharge.
    reportChunkFailure(early, true);
    fail(early);
    expect(reload).toHaveBeenCalledTimes(1);
    remove();
  });

  it('hors ligne : pas de rechargement', () => {
    vi.useFakeTimers();
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValueOnce(false);
    const reload = vi.fn();
    const remove = installChunkReload(reload);
    fail();
    expect(reload).not.toHaveBeenCalled();
    remove();
  });
});

describe('erreur d’import dynamique qui atteint la barrière d’erreur', () => {
  afterEach(() => sessionStorage.clear());
  const chunk = new TypeError(
    'error loading dynamically imported module: https://exemple.test/assets/Entrainement-abc.js',
  );

  it('reconnaît un morceau introuvable, pas une autre erreur', () => {
    expect(isChunkLoadError(chunk)).toBe(true);
    expect(isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: x'))).toBe(true);
    expect(isChunkLoadError(new Error('Importing a module script failed.'))).toBe(true);
    expect(isChunkLoadError(new Error('x is undefined'))).toBe(false);
  });

  it('recharge une seule fois, puis laisse l’écran d’erreur', () => {
    const reload = vi.fn();
    expect(recoverFromChunkError(chunk, reload)).toBe(true);
    expect(recoverFromChunkError(chunk, reload)).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('autre erreur : aucun rechargement', () => {
    const reload = vi.fn();
    expect(recoverFromChunkError(new Error('boum'), reload)).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});
