import { expect, test } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures de l'accueil refait (héros retiré, encadré du jour à sa place, modes en bandes pleine largeur sur
 * téléphone) : `CAPTURES_163=<dossier>` les écrit, une par profil (smartphone, tablette, ordinateur-tv) ;
 * sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_163;

test('captures : accueil avec l’encadré du jour', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Hub${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  await page.goto('/hub');
  await expect(page.getByRole('list', { name: 'Jouer' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Feu de la semaine' })).toBeVisible();
  await expect(page.getByRole('region', { name: /^Missions du jour/ })).toBeVisible();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${dir}/${info.project.name}-accueil.png`, fullPage: true });
});
