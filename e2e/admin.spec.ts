import { expect, test } from '@playwright/test';

/** En-têtes que le frontal de la page de pilotage ajoute (secret fictif défini dans playwright.config.ts). */
const OPERATOR = {
  'X-Epicademie-Operateur': 'secret-operateur-e2e-0123456789-abcdefghij',
  'X-Epicademie-Operateur-Nom': 'Recette',
};

test.describe('console d’administration (opérateur)', () => {
  test.use({ extraHTTPHeaders: OPERATOR });

  test('ouverte directement, sans compte de jeu ni choix de profil ; recherche de comptes', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('heading', { name: 'Gestion du jeu' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Indicateurs clés' })).toBeVisible();
    await page.getByRole('tab', { name: 'Familles' }).click();
    await page.getByRole('searchbox').fill('introuvable');
    await page.getByRole('button', { name: 'Rechercher' }).click();
    await expect(page.getByText('Aucun compte ne correspond.')).toBeVisible();
  });

  test('rubrique « Commerce » : inscriptions, activation, rétention, conversion, revenus et coûts (agrégats)', async ({
    page,
  }) => {
    await page.goto('/admin');
    await page.getByRole('tab', { name: 'Commerce' }).click();
    await expect(page.getByRole('region', { name: 'Indicateurs commerciaux' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Revenus et coûts' })).toBeVisible();
    await expect(page.getByRole('table', { name: 'Coûts d’exploitation' })).toBeVisible();
  });
});

test.describe('page à part', () => {
  test('fond de la console dès la page servie, sans feuille de style ni code du jeu', async ({ page }) => {
    const response = await page.goto('/admin/x');
    expect(await response?.text()).toContain('<meta name="theme-color" content="#0f172a" />');
    await expect(page.getByText('Administration accessible uniquement depuis la page de pilotage.')).toBeVisible();
    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(15, 23, 42)');
    await expect(page.locator('body')).toHaveCSS('background-image', 'none');
  });
});

test.describe('sans opérateur', () => {
  test('message, jamais de renvoi vers l’accueil du jeu', async ({ page }) => {
    await page.goto('/admin');
    await expect(page.getByText('Administration accessible uniquement depuis la page de pilotage.')).toBeVisible();
    await expect(page).toHaveURL(/\/admin$/);
  });
});
