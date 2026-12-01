import { expect, test } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';
import { skipEmperor } from './heroSelect.ts';

test('Mode Histoire : choix du héros au premier lancement, puis à la demande', async ({ page }) => {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Heros${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  // Accueil : aucun héros, ni choix de héros.
  await expect(page.getByRole('region', { name: 'Feu de la semaine' })).toBeVisible();
  await expect(page.locator('main [data-sprite]')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /changer de héros/ })).toHaveCount(0);

  const story = page.getByRole('button', { name: /^Mode Histoire/ });
  await story.click();
  const select = page.getByRole('dialog', { name: 'Choisis ton héros' });
  const lina = select.getByRole('radio', { name: /Lina/ });
  const alex = select.getByRole('radio', { name: /Alex/ });
  await expect(lina).toBeChecked();
  await expect(page.getByRole('dialog', { name: 'L’Empereur du Savoir' })).toHaveCount(0);
  // Côte à côte, entiers à l’écran, et faciles à toucher.
  const view = page.viewportSize()!;
  const boxes = [];
  for (const hero of [alex, lina]) {
    await expect(hero.locator('[data-sprite]')).toBeInViewport({ ratio: 1 });
    const card = (await hero.boundingBox())!;
    const sprite = (await hero.locator('[data-sprite]').boundingBox())!;
    expect(card.height).toBeGreaterThanOrEqual(44);
    expect(sprite.x).toBeGreaterThanOrEqual(card.x);
    expect(sprite.x + sprite.width).toBeLessThanOrEqual(card.x + card.width + 1);
    boxes.push(card);
  }
  expect(boxes[0]!.x + boxes[0]!.width).toBeLessThanOrEqual(boxes[1]!.x);
  expect(boxes[1]!.x + boxes[1]!.width).toBeLessThanOrEqual(view.width);

  await alex.click();
  await expect(alex).toBeChecked();
  await select.getByRole('button', { name: 'Choisir' }).click();
  await skipEmperor(page);
  await expect(page.getByRole('button', { name: 'Maths', exact: true })).toBeVisible();

  // Lancement suivant (après rechargement) : directement les matières.
  await page.reload();
  const again = page.getByRole('button', { name: 'Sélectionner un héros' });
  await expect(again).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await again.click();
  await expect(alex).toBeChecked();
  await lina.click();
  await select.getByRole('button', { name: 'Choisir' }).click();
  await expect(select).toHaveCount(0);
  // Le nouveau choix est gardé.
  await page.reload();
  await again.click();
  await expect(lina).toBeChecked();
});
