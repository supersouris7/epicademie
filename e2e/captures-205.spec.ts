import { test } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';
import { skipEmperor } from './heroSelect.ts';

/**
 * Captures des traits des parcours : `CAPTURES_205=<dossier>` les écrit ; sans cette variable (CI),
 * le test est ignoré.
 */
const dir = process.env.CAPTURES_205;

test('captures : traits des parcours', async ({ page }, info) => {
  test.skip(!dir || info.project.name === 'ordinateur-tv', 'captures à la demande');
  test.setTimeout(120_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Cap${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  const shot = async (name: string) => {
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${dir}/${info.project.name}-${name}.png`, fullPage: true });
  };

  await page.getByRole('button', { name: /^Entraînement/ }).click();
  await page.getByRole('list', { name: 'Chemin des matières' }).waitFor();
  await shot('matieres');
  await page
    .getByRole('button', { name: /^Maths/ })
    .first()
    .click();
  const chapitres = page.getByRole('list', { name: 'Chemin des chapitres' });
  await chapitres.waitFor();
  await shot('chapitres');
  await chapitres.getByRole('button').first().click();
  await page.getByRole('list', { name: 'Chemin des notions' }).waitFor();
  await shot('notions');

  await page.goto('/');
  await page.getByRole('button', { name: 'Histoire', exact: true }).click();
  await skipEmperor(page);
  await page.getByRole('list', { name: 'Chemin des matières' }).waitFor();
  await shot('histoire');
});
