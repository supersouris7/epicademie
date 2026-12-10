import { expect, type Page } from '@playwright/test';

/**
 * Téléphone : la réponse à saisir est repliée au repos dans la barre (« OK » seul reste visible) ;
 * l'onglet « Répondre » l'ouvre. Sans effet ailleurs (la réponse y est ouverte d'emblée).
 * Attend la touche OK.
 */
export async function openAnswer(page: Page): Promise<void> {
  const ok = page.getByRole('button', { name: 'OK', exact: true });
  const tab = page.getByRole('tab', { name: 'Répondre' });
  if ((await tab.count()) > 0 && (await tab.getAttribute('aria-selected')) !== 'true') await tab.click();
  await expect(ok).toBeVisible();
}
