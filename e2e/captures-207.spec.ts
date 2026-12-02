import { expect, test, type Page } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures des tuiles de l'Entraînement (bouton « Jouer ») à côté de celles du Mode Histoire :
 * `CAPTURES_207=<dossier>` les écrit ; sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_207;

test.use({ deviceScaleFactor: 2 });

test('captures : tuiles de l’Entraînement', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  // Version gratuite : on voit à la fois des tuiles ouvertes et des tuiles réservées à l'abonnement.
  await signupFamily(page, undefined, { premium: false });
  await page.getByPlaceholder('Ex. Léa').fill(`Cap${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  await shoot(page, '/jouer/entrainement/maths', 'Chemin des chapitres', `${info.project.name}-chapitres`);
  await shoot(page, '/jouer/entrainement/maths/m5-calcul', 'Chemin des notions', `${info.project.name}-notions`);
  await page.goto('/jouer/boss/maths');
  // Gros plan du boss à l'entrée : un toucher le passe.
  const closeUp = page.getByRole('dialog');
  await closeUp.waitFor();
  await expect(async () => {
    if (await closeUp.isVisible()) await closeUp.click();
    await expect(closeUp).toBeHidden({ timeout: 500 });
  }).toPass();
  await shoot(page, null, 'Chemin des boss', `${info.project.name}-boss-reference`);
});

async function shoot(page: Page, url: string | null, list: string, name: string) {
  if (url) await page.goto(url);
  await page.getByRole('list', { name: list }).waitFor();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${dir}/${name}.png` });
}
