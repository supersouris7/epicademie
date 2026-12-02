import { test } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';

/** Captures de la boutique : `CAPTURES_218=<dossier>` les écrit ; sans cette variable (CI), le test est ignoré. */
const dir = process.env.CAPTURES_218;

test('captures : boutique', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(90_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Bou${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  // Joueur avec des pièces (affichage seulement) : boutons d'achat actifs.
  await page.route(/\/api\/v1\/profiles(\/[^/]+)?$/, async (route) => {
    const body = (await (await route.fetch()).json()) as { coins: number } | { coins: number }[];
    const rich = (p: { coins: number }) => ({ ...p, coins: 120 });
    await route.fulfill({ json: Array.isArray(body) ? body.map(rich) : rich(body) });
  });
  await page.goto('/shop');
  await page.getByRole('heading', { name: 'Bouclier' }).waitFor();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${dir}/${info.project.name}-boutique.png`, fullPage: true });
});
