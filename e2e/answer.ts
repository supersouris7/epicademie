import type { Page } from '@playwright/test';

/**
 * Téléphone : la saisie est repliée au repos ; touche le champ de réponse pour ouvrir le pavé ou le
 * clavier. Sans effet ailleurs (et pour les choix, toujours affichés). La question doit être à l'écran.
 */
export async function openAnswer(page: Page): Promise<void> {
  const field = page.getByRole('button', { name: /^Ta réponse/ });
  if (await field.isVisible()) await field.click();
}
