import { expect, test } from '@playwright/test';
import { skipEmperor } from './heroSelect.ts';
import { newPlayer } from './players.ts';

/**
 * Captures des menus des modes de jeu (flèche de retour seule, sélecteur de classe ‹ 5e ›) :
 * `CAPTURES_164=<dossier>` les écrit ; sans cette variable (CI), le test est ignoré.
 * Un projet Playwright = un profil (tablette, smartphone, ordinateur-tv).
 */
const dir = process.env.CAPTURES_164;

test('captures : en-têtes des menus de modes compacts', async ({ browser }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(240_000);
  const page = await newPlayer(browser, `Léa${Date.now() % 10000}`, {});
  const name = info.project.name;
  const viewport = info.project.use.viewport;
  if (viewport) await page.setViewportSize(viewport);

  // En-tête : seul le bouton « Retour » est visible, le h1 reste pour les lecteurs d’écran (sr-only).
  const compact = async (path: string, title: string | RegExp) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: title })).toHaveClass(/sr-only/);
    await expect(page.getByRole('button', { name: 'Retour' })).toBeVisible();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${dir}/${name}-${path.replaceAll(/[^a-z0-9]+/gi, '-')}.png`, fullPage: true });
  };

  await compact('/jouer/entrainement', 'Entraînement : choisis ta matière');
  await compact('/jouer/entrainement/maths', /Entraînement · Maths/);
  // Sélecteur de classe ‹ 5e › sur la même ligne que la flèche de retour (même en-tête).
  const header = page.locator('header');
  await expect(header.getByRole('group', { name: 'Classe' })).toContainText('5e');
  await expect(header.getByRole('button', { name: 'Retour' })).toBeVisible();
  await compact('/jouer/entrainement/maths/m5-calcul', /Calcul/);
  await page.goto('/jouer/boss');
  if (await page.getByRole('dialog', { name: 'L’Empereur du Savoir' }).isVisible()) await skipEmperor(page);
  await compact('/jouer/boss', 'Histoire');
  await compact('/jouer/boss/maths', 'Histoire');
  await compact('/jouer/chrono', 'Contre-la-montre');
  await compact('/jouer/survie', 'Survie');
  await compact('/jouer/evaluation', 'Arène d’évaluation');
});
