import { test } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures des icônes de modes (accueil, Multijoueur) : `CAPTURES_208=<dossier>` les écrit ;
 * sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_208;

test('captures : icônes des modes', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Cap${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  await page.getByRole('group', { name: 'Mon joueur' }).waitFor();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${dir}/${info.project.name}-accueil.png` });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${dir}/${info.project.name}-accueil-bas.png` });
});
