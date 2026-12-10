import { test } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';
import { chooseHero } from './heroSelect.ts';

/**
 * Captures de l'écran « Qui joue ? » (quatre joueurs, tout sur un écran) : `CAPTURES_210=<dossier>` les écrit ;
 * sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_210;

test('captures : écran « Qui joue ? »', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  await signupFamily(page);
  for (const [i, name] of ['Léa', 'Tom', 'Inès', 'Noé'].entries()) {
    if (i > 0) {
      await page.getByRole('button', { name: 'Changer de joueur' }).click();
      await page.getByRole('button', { name: /Nouveau joueur/ }).click();
    }
    await page.getByPlaceholder('Ex. Léa').fill(name);
    await page.getByRole('button', { name: i === 1 ? 'Un garçon' : 'Une fille' }).click();
    await page.getByLabel('Date de naissance').fill('2014-03-09');
    await page.getByRole('button', { name: 'Oui', exact: true }).click();
    if (i === 0) await createFirstProfile(page);
    else {
      await page.getByRole('button', { name: /C’est parti/ }).click();
      await chooseHero(page);
    }
  }
  await page.getByRole('button', { name: 'Changer de joueur' }).click();
  await page.getByRole('button', { name: /^Léa/ }).first().waitFor();
  await page.waitForTimeout(1500);
  const fits = await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1);
  console.log(`${info.project.name} : tout sur un écran = ${fits}`);
  await page.screenshot({ path: `${dir}/${info.project.name}-qui-joue.png` });
  // Choix d'un profil : capture au milieu de l'animation.
  await page.getByRole('button', { name: /^Tom/ }).click();
  await page.waitForTimeout(160);
  await page.screenshot({ path: `${dir}/${info.project.name}-choix.png` });
});
