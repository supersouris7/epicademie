import { test } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures du menu principal pendant le défilement (ce qui remonte disparaît au milieu du HUD) :
 * `CAPTURES_197=<dossier>` les écrit ; sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_197;

test('captures : défilement sous le HUD du menu principal', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Cap${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  await page.getByRole('group', { name: 'Mon joueur' }).waitFor();
  for (const y of [120, 260]) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: `${dir}/${info.project.name}-defilement-${y}.png`,
      clip: { x: 0, y: 0, width: page.viewportSize()!.width, height: 260 },
    });
  }
});
