import { useEffect, type RefObject } from 'react';
import { showInView } from './showInView.ts';

/** Hauteur perdue à partir de laquelle le clavier de l'appareil est considéré comme ouvert. */
const KEYBOARD_MIN_HEIGHT = 120;

/**
 * Clavier de l'appareil ouvert sur le champ : il recouvre la page sans la redimensionner. L'écran de
 * partie est alors ramené à la hauteur réellement visible (`data-typing`, voir index.css) pour que le
 * HUD, l'énoncé et le champ restent à l'écran.
 */
export function useDeviceKeyboard(field: RefObject<HTMLInputElement | null>): void {
  useEffect(() => {
    const viewport = window.visualViewport;
    const input = field.current;
    if (!viewport || !input) return;
    const root = document.documentElement;
    const reset = () => {
      delete root.dataset.typing;
      root.style.removeProperty('--visible-height');
      root.style.removeProperty('--visible-top');
    };
    const update = () => {
      // Zoom à deux doigts : la zone visible rétrécit aussi, sans clavier.
      const open =
        document.activeElement === input &&
        Math.abs(viewport.scale - 1) < 0.01 &&
        root.clientHeight - viewport.height > KEYBOARD_MIN_HEIGHT;
      if (!open) {
        reset();
        return;
      }
      const opening = root.dataset.typing === undefined;
      root.dataset.typing = '';
      root.style.setProperty('--visible-height', `${viewport.height}px`);
      root.style.setProperty('--visible-top', `${viewport.offsetTop}px`);
      // La page avait défilé vers le champ : elle revient en haut.
      if (opening) window.scrollTo(0, 0);
      // Une fois la mise en page resserrée : le trou en cours (texte à trous) et le champ à l'écran.
      requestAnimationFrame(() => {
        showInView(document.querySelector<HTMLElement>('[data-active-blank]'));
        showInView(input);
      });
    };
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    input.addEventListener('focus', update);
    input.addEventListener('blur', reset);
    update();
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
      input.removeEventListener('focus', update);
      input.removeEventListener('blur', reset);
      reset();
    };
  }, [field]);
}
