import { expect, type Page } from '@playwright/test';

/**
 * Téléphone : le pavé est replié au repos ; touche le champ de réponse pour l'ouvrir. Sans effet
 * ailleurs. Réservé aux réponses à saisir au pavé : attend le champ replié ou la touche OK.
 */
export async function openAnswer(page: Page): Promise<void> {
  const field = page.getByRole('button', { name: /^Ta réponse/ });
  await expect(field.or(page.getByRole('button', { name: 'OK', exact: true })).first()).toBeVisible();
  if (await field.isVisible()) await field.click();
}
