import { expect, type Page } from '@playwright/test';

/**
 * Téléphone : la saisie est repliée au repos ; touche le champ de réponse pour ouvrir le pavé ou le
 * clavier. Sans effet ailleurs. Réservé aux réponses à saisir : attend le champ replié ou la touche OK.
 */
export async function openAnswer(page: Page): Promise<void> {
  const field = page.getByRole('button', { name: /^Ta réponse/ });
  await expect(field.or(page.getByRole('button', { name: 'OK', exact: true })).first()).toBeVisible();
  if (await field.isVisible()) await field.click();
}
