import { expect, test } from '@playwright/test';
import { loginFamily } from './family.ts';
import { newPlayer } from './players.ts';

test('Plusieurs joueurs : connectés, message, profil déjà ouvert refusé', async ({ browser }) => {
  test.setTimeout(120_000);
  const suffix = Date.now() % 10000;
  const family: { email?: string } = {};
  const lea = await newPlayer(browser, `Léa${suffix}`, family);
  const tom = await newPlayer(browser, `Tom${suffix}`, family);

  // Tom arrive : petite bulle chez Léa (elle était déjà connectée).
  await expect(lea.getByRole('status').filter({ hasText: `Tom${suffix} vient de se connecter` })).toBeVisible();
  // Questy annonce les joueurs connectés dans « Mes amis » (plus sur l'accueil).
  await expect(lea.getByRole('button', { name: /Joueurs connectés/ })).toHaveCount(0);
  await lea.getByRole('button', { name: 'Mes amis' }).click();
  await expect(lea.getByRole('button', { name: /Joueurs connectés : [1-9]/ })).toBeVisible();
  await expect(lea.getByText(new RegExp(`Tom${suffix}`)).first()).toBeVisible();

  // Message prédéfini : notification en haut de l'écran de Tom.
  await lea.getByRole('button', { name: /Joueurs connectés/ }).click();
  // Chaque joueur avec son contour (de base sans titre de classe), image réellement chargée.
  const frame = lea.getByRole('list', { name: 'Joueurs connectés' }).locator('img[data-frame="base"]').first();
  await expect.poll(() => frame.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  await lea.getByRole('button', { name: `Message à Tom${suffix}` }).click();
  await lea.getByRole('button', { name: 'Bien joué !' }).click();
  await expect(tom.getByRole('alert')).toContainText('Bien joué !');

  // Le profil de Léa ouvert sur un autre appareil : ce nouvel appareil prend la main,
  // l'ancien revient au choix du joueur avec un message.
  const other = await (await browser.newContext()).newPage();
  await loginFamily(other, family.email ?? '');
  await other.getByRole('button', { name: new RegExp(`^Léa${suffix}`) }).click();
  await expect(other).toHaveURL(/hub/);
  await expect(lea.getByText(/ouvert sur un autre appareil/).first()).toBeVisible();
});
