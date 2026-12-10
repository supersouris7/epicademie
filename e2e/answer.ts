import { expect, type Page } from '@playwright/test';

/**
 * Téléphone : la réponse à saisir est repliée au repos dans la barre ; l'onglet « Répondre » l'ouvre.
 * Sans effet ailleurs (la réponse y est ouverte d'emblée). Attend la touche OK.
 */
export async function openAnswer(page: Page): Promise<void> {
  const ok = page.getByRole('button', { name: 'OK', exact: true });
  const tab = page.getByRole('tab', { name: 'Répondre' });
  await expect(ok.or(tab).first()).toBeVisible();
  if (!(await ok.isVisible()) && (await tab.isVisible())) await tab.click();
  await expect(ok).toBeVisible();
}
