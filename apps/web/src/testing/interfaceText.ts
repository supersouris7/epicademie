/**
 * Texte écrit par l'interface sur l'écran de question, sans le contenu de l'exercice (énoncé et
 * indice peuvent dire « la moitié ») : sert à vérifier qu'aucun coût n'est annoncé.
 */
export function interfaceText(): string {
  const screen = document.body.cloneNode(true) as HTMLElement;
  for (const content of screen.querySelectorAll('h1, [data-hint-bubble] [role="status"]')) content.remove();
  return screen.textContent;
}
