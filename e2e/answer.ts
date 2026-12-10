import { expect, type Page } from '@playwright/test';

/**
 * Téléphone : le pavé est déplié d'emblée, sauf si l'énoncé a besoin de la place (il est alors replié) ;
 * l'onglet « Répondre » l'ouvre. Sans effet ailleurs. Réservé aux réponses à saisir au pavé : attend la touche OK.
 */
export async function openAnswer(page: Page): Promise<void> {
  const ok = page.getByRole('button', { name: 'OK', exact: true });
  const tab = page.getByRole('tab', { name: 'Répondre' });
  await expect(ok.or(tab).first()).toBeVisible();
  // Laisse passer la mesure de l'énoncé (le pavé se replie, le cas échéant, juste après l'affichage).
  await page.waitForTimeout(600);
  if (!(await ok.isVisible()) && (await tab.isVisible())) await tab.click();
  await expect(ok).toBeVisible();
}
