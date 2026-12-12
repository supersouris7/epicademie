import { expect, test } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';

/** Statistiques d'usage : rubrique de la console et réglage de la famille (les 3 profils d'écran). */

test.describe('console d’administration', () => {
  // En-têtes du frontal de pilotage (secret fictif défini dans playwright.config.ts).
  test.use({
    extraHTTPHeaders: {
      'X-Epicademie-Operateur': 'secret-operateur-e2e-0123456789-abcdefghij',
      'X-Epicademie-Operateur-Nom': 'Recette',
    },
  });

  test('rubrique « Usages » : agrégats, période au choix, sans défilement de la page', async ({ page }) => {
    await page.goto('/admin');
    await page.getByRole('tab', { name: 'Usages' }).click();
    await expect(page.getByRole('heading', { name: 'Par appareil', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Parties par appareil et par mode' })).toBeVisible();
    const week = page.getByRole('button', { name: '7 jours' });
    await week.click();
    await expect(week).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('heading', { name: 'Par mode de jeu' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});

test('Espace parent : opposition aux statistiques d’usage enregistrée par le serveur', async ({ page }) => {
  test.setTimeout(60_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Usa${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);

  await page.goto('/parent/reglages');
  const box = page.getByRole('checkbox', { name: 'Compter nos parties dans les statistiques d’usage' });
  await expect(box).toBeChecked();
  await box.click();
  await expect(box).not.toBeChecked();
  await expect(box).toBeEnabled();
  const saved = await page.request.get('/api/v1/family/usage-stats');
  expect(await saved.json()).toEqual({ enabled: false });
});
