import { expect, type Page } from '@playwright/test';

/** Création du profil : le joueur confirme le héros proposé sur l’écran arcade. */
export async function chooseHero(page: Page): Promise<void> {
  const select = page.getByRole('dialog', { name: 'Choisis ton héros' });
  await select.getByRole('button', { name: 'Choisir' }).click();
  await expect(select).toHaveCount(0);
}

/** L’Empereur du Savoir se présente (la première fois seulement) à l’entrée du Mode Histoire : deux touchers. */
export async function skipEmperor(page: Page): Promise<void> {
  const emperor = page.getByRole('dialog', { name: 'L’Empereur du Savoir' });
  await expect(emperor).toBeVisible();
  for (let k = 0; k < 2 && (await emperor.isVisible()); k++) {
    await page.waitForTimeout(700); // anti double-toucher
    await emperor.getByRole('button', { name: 'Passer' }).click();
  }
  await expect(emperor).toHaveCount(0);
}
