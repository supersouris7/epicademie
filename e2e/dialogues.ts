import { expect, type Page } from '@playwright/test';

/** Dialogues avant combat : une réplique par toucher, puis le combat commence. */
export async function skipDialogue(page: Page): Promise<void> {
  const pass = page.getByRole('button', { name: 'Passer' });
  await pass.waitFor({ timeout: 15_000 });
  await page.waitForTimeout(700); // anti double-toucher, au début seulement
  for (let k = 0; k < 6 && (await pass.count()) > 0; k++) await pass.click({ timeout: 2000 });
  await expect(pass).toHaveCount(0);
}
