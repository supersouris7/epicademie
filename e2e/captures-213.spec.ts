import { test } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';
import { mockMedals } from './medals.ts';

/**
 * Captures du choix de la matière des défis (Chrono, Survie) : `CAPTURES_213=<dossier>` les écrit ;
 * sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_213;

test('captures : choix de la matière des défis', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Def${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await mockMedals(page, 5);
  await createFirstProfile(page);
  for (const mode of ['chrono', 'survie']) {
    await page.goto(`/jouer/${mode}`);
    await page
      .getByRole('button', { name: /^Maths/ })
      .first()
      .waitFor();
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${dir}/${info.project.name}-${mode}.png`, fullPage: false });
  }
});
