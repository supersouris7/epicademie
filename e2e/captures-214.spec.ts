import { test } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';
import { skipEmperor } from './heroSelect.ts';
import { mockMedals } from './medals.ts';

/**
 * Captures des menus de modes sur tablette (deux colonnes) : `CAPTURES_214=<dossier>` les écrit ;
 * sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_214;

test('captures : menus de modes sur tablette', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Tab${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await mockMedals(page, 5);
  await createFirstProfile(page);
  const shot = async (name: string) => {
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${dir}/${info.project.name}-${name}.png`, fullPage: true });
  };
  await page.goto('/jouer/entrainement');
  await page.getByRole('list', { name: 'Chemin des matières' }).waitFor();
  await shot('1-entrainement');
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  await page.getByRole('list', { name: 'Chemin des chapitres' }).waitFor();
  await shot('2-chapitres');
  await page.goto('/jouer/boss');
  await skipEmperor(page);
  await page.getByRole('list', { name: 'Chemin des matières' }).waitFor();
  await shot('3-histoire');
  await page.goto('/jouer/chrono');
  await page
    .getByRole('button', { name: /^Maths/ })
    .first()
    .waitFor();
  await shot('4-defis');
});
