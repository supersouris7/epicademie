import { test } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures et vidéo de l'écran « Mes titres » (écran plein animé) : `CAPTURES_212=<dossier>` les écrit ;
 * sans cette variable (CI), le test est ignoré. Un titre de bronze est posé par l'API simulée.
 */
const dir = process.env.CAPTURES_212;
const SCREENS = { smartphone: { width: 412, height: 915 }, 'ordinateur-tv': { width: 1920, height: 1080 } };

test('captures : écran « Mes titres »', async ({ page, browser }, info) => {
  test.skip(!dir || info.project.name !== 'smartphone', 'captures à la demande');
  test.setTimeout(120_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Tit${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  const state = await page.context().storageState();
  for (const [screen, viewport] of Object.entries(SCREENS)) {
    const context = await browser.newContext({
      viewport,
      storageState: state,
      recordVideo: { dir: `${dir}/tmp`, size: viewport },
    });
    const tab = await context.newPage();
    // Titre de classe de bronze déjà récupéré.
    await tab.route('**/api/v1/profiles/*/mastery-rewards', async (route) => {
      const list = (await (await route.fetch()).json()) as unknown[];
      const bronze = { kind: 'classe', target: '5e', tier: 'bronze', chestPending: false, titlePending: false };
      await route.fulfill({ json: [...list, bronze] });
    });
    await tab.goto('/hub');
    await tab.getByRole('button', { name: /Entraînement/ }).click();
    await tab.getByRole('list', { name: 'Chemin des matières' }).waitFor();
    await tab.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await tab.waitForTimeout(600);
    await tab.getByRole('button', { name: /Voir tous les titres/ }).click();
    await tab.waitForTimeout(250);
    await tab.screenshot({ path: `${dir}/${screen}-1-ouverture.png` });
    await tab.waitForTimeout(1400);
    await tab.screenshot({ path: `${dir}/${screen}-2-mes-titres.png` });
    await tab.waitForTimeout(1500);
    const video = tab.video();
    await context.close();
    await video?.saveAs(`${dir}/${screen}.webm`);
  }
});
