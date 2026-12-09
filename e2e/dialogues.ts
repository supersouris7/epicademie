import { expect, type Locator, type Page } from '@playwright/test';

/** Dialogues avant combat : une réplique par toucher, puis le combat commence. */
export async function skipDialogue(page: Page): Promise<void> {
  const pass = page.getByRole('button', { name: 'Passer' });
  await pass.waitFor({ timeout: 15_000 });
  await page.waitForTimeout(700); // anti double-toucher, au début seulement
  for (let k = 0; k < 6 && (await pass.count()) > 0; k++) await pass.click({ timeout: 2000 });
  await expect(pass).toHaveCount(0);
}

/**
 * Dialogue en bulles : touche l'écran jusqu'à ce que `count` bulles soient à l'écran, la dernière entièrement écrite
 * (un toucher finit d'écrire la bulle en cours, le suivant affiche la suivante).
 */
export async function revealBubbles(page: Page, scene: Locator, count: number): Promise<void> {
  const bubbles = scene.getByRole('status');
  await expect(bubbles.first()).toBeVisible({ timeout: 15_000 });
  const zone = scene.locator('[data-tap-zone]');
  for (let k = 0; k < count * 4 && (await bubbles.count()) < count; k++) {
    await page.waitForTimeout(300); // anti double-toucher au début, puis le temps de voir la bulle
    await zone.click();
  }
  await expect(bubbles).toHaveCount(count);
  await zone.click(); // finit d'écrire la dernière
}
