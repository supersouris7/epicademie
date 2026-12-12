import { expect, test } from '@playwright/test';
import { newPlayer } from './players.ts';

/**
 * Captures « amis connectés » (bulle de l'accueil, alerte au menu et en partie) : `CAPTURES_230=<dossier>`
 * les écrit ; sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_230;

test('captures : bulle des connectés et alerte « est connecté(e) »', async ({ browser }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(180_000);
  const suffix = Date.now() % 10000;
  const family: { email?: string } = {};
  const lea = await newPlayer(browser, `Léa${suffix}`, family);
  const name = info.project.name;
  await lea.goto('/hub');
  await expect(lea.getByRole('heading', { name: 'En famille' })).toBeVisible();
  // Tom arrive : bulle sur « En famille » et alerte au menu.
  const arriving = newPlayer(browser, `Tom${suffix}`, family);
  await expect(lea.getByText('est connecté(e)')).toBeVisible({ timeout: 60_000 });
  await lea.waitForTimeout(300);
  await lea.screenshot({ path: `${dir}/${name}-1-menu.png` });
  await expect(lea.getByRole('img', { name: '1 joueur connecté' })).toBeVisible();
  await lea.getByRole('heading', { name: /En famille/ }).scrollIntoViewIfNeeded();
  await lea.waitForTimeout(4500);
  await lea.screenshot({ path: `${dir}/${name}-2-bulle.png` });
  // En partie : Tom se reconnecte pendant que Léa joue.
  await lea.goto('/partie/entrainement/m5-calcul/m5-tables');
  await expect(lea.locator('main, #root').first()).toBeVisible();
  await lea.waitForTimeout(2000);
  const tom = await arriving;
  await tom.close();
  const later = newPlayer(browser, `Zoé${suffix}`, family);
  await expect(lea.getByText('est connecté(e)')).toBeVisible({ timeout: 60_000 });
  await lea.screenshot({ path: `${dir}/${name}-3-partie.png` });
  await (await later).close();
});
