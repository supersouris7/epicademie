import { expect, test } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';
import { mockMedals } from './medals.ts';

/** Défis verrouillés par matière : cinq notions médaillées pour y jouer. */
test('défis : matière verrouillée puis débloquée', async ({ page }) => {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Defi${Date.now() % 100000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await mockMedals(page, 3);
  await createFirstProfile(page);

  // Accueil : les deux défis portent un cadenas, annoncé au lecteur d'écran.
  const tile = page.getByRole('button', { name: 'Survie : verrouillé, 3 médailles sur 5 en Maths' });
  await expect(tile).toContainText('Maths : 3/5 médailles');
  await expect(
    page.getByRole('button', { name: 'Contre-la-montre : verrouillé, 3 médailles sur 5 en Maths' }),
  ).toBeVisible();
  await tile.click();
  const dialog = page.getByRole('alertdialog', { name: 'Pas encore débloqué' });
  await expect(dialog).toContainText('Gagne encore 2 médailles en Maths');
  await expect(dialog.getByRole('button', { name: 'M’entraîner' })).toBeInViewport();
  await dialog.getByRole('button', { name: 'Plus tard' }).click();

  // Choix de la matière : même verrou, avec le chemin vers l'Entraînement.
  await page.goto('/jouer/survie');
  const maths = page.getByRole('button', { name: 'Maths : verrouillé, 3 médailles sur 5' });
  await expect(maths).not.toContainText('3/5');
  await maths.click();
  await expect(page.getByRole('alertdialog')).toContainText('3/5 médailles en Maths');
  await page.getByRole('alertdialog').getByRole('button', { name: 'M’entraîner' }).click();
  await expect(page).toHaveURL(/\/jouer\/entrainement\/maths$/);

  // Cinq médailles (bronze) : maths débloquées, le défi se joue.
  await mockMedals(page, 5);
  await page.goto('/hub');
  await page.getByRole('button', { name: 'Survie', exact: true }).click();
  await expect(page.getByRole('button', { name: /^Anglais : verrouillé/ })).toBeVisible();
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  await page.getByRole('button', { name: /C’est parti/ }).click();
  await expect(page.getByRole('img', { name: '3 cœurs sur 3' })).toBeVisible();
});
