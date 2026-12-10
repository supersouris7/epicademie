/**
 * Élément (indice, champ de réponse) amené à l'écran s'il tombe sous le pli (petit écran, grande figure).
 * Référence stable : le défilement n'a lieu qu'à l'apparition.
 */
export function showInView(element: HTMLElement | null): void {
  if (element && 'scrollIntoView' in element) element.scrollIntoView({ block: 'nearest' });
}
