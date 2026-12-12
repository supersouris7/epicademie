import { expect, test, type Page } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Opération posée sur téléphone : pleine page, tout tient sans défilement à 360×640,
 * poser 347 + 58, envoyer le résultat dans la réponse puis valider.
 */
test.beforeEach(({ viewport }, info) => {
  test.skip(info.project.name !== 'smartphone' || !viewport, 'outil du téléphone tenu droit');
});

async function newPlayer(page: Page): Promise<void> {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Op${Date.now() % 100000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
}

test('poser 347 + 58 à 360×640, envoyer 405 dans la réponse, valider', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await newPlayer(page);
  await page.goto('/partie/entrainement/m6-division/m6-division-decimale');
  await page.getByRole('tab', { name: 'Opération' }).click();
  const tool = page.getByRole('dialog', { name: 'Opération posée en pleine page' });
  await expect(tool).toBeVisible();

  // Tout tient sans défilement, quelle que soit l'opération ; les touches sont à portée de pouce (≥ 44 px).
  const fits = async () => {
    const outside = await tool.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return [...el.querySelectorAll('button')]
        .filter((b) => !b.closest('h2'))
        .filter((b) => {
          const x = b.getBoundingClientRect();
          return x.bottom > r.bottom + 0.5 || x.right > r.right + 0.5 || x.top < r.top - 0.5 || x.left < r.left - 0.5;
        })
        .map((b) => `${b.getAttribute('aria-label')} ${JSON.stringify(b.getBoundingClientRect())}`);
    });
    expect(outside).toEqual([]);
    expect(await tool.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
  };
  await fits();
  for (const k of await tool.getByRole('button', { name: /^[0-9]$|Effacer|Tout effacer|Envoyer/ }).all()) {
    expect((await k.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  // Pire cas : addition à 4 lignes de 8 chiffres, puis multiplication à 3 produits partiels.
  const typeIn = async (name: string, digits: string) => {
    await tool.getByRole('button', { name }).click();
    for (const d of digits) await tool.getByRole('button', { name: d, exact: true }).click();
  };
  await typeIn('unités, ligne 1 : vide', '12345678');
  await typeIn('unités, ligne 2 : vide', '12345678');
  await typeIn('unités, ligne 3 : vide', '12345678');
  await expect(tool.getByRole('button', { name: 'unités, ligne 4 : vide' })).toBeVisible();
  await fits();
  await tool.getByRole('button', { name: 'Multiplication' }).click();
  await typeIn('unités, produit partiel 1 : vide', '123');
  await typeIn('unités, produit partiel 2 : vide', '123');
  await expect(tool.getByRole('button', { name: 'unités, produit partiel 3 : vide' })).toBeVisible();
  await fits();
  await tool.getByRole('button', { name: 'Addition' }).click();
  await tool.getByRole('button', { name: 'Tout effacer' }).click();
  await expect(tool.getByRole('button', { name: 'unités, ligne 3 : vide' })).toHaveCount(0);

  const type = async (digits: string) => {
    for (const d of digits) await tool.getByRole('button', { name: d, exact: true }).click();
  };
  await tool.getByRole('button', { name: 'unités, ligne 1 : vide' }).click();
  await type('347');
  await tool.getByRole('button', { name: 'unités, ligne 2 : vide' }).click();
  await type('58');
  await tool.getByRole('button', { name: 'unités, résultat : vide' }).click();
  await type('504');
  await expect(tool.getByRole('button', { name: 'dizaines, ligne 1 : 4' })).toBeVisible();

  await tool.getByRole('button', { name: /Envoyer 405 dans ma réponse/ }).click();
  await expect(tool).toBeHidden();
  await page.getByRole('button', { name: 'OK', exact: true }).click();
  // La réponse (fausse : l'outil ne corrige pas) est évaluée par la partie : l'élève voit le retour
  // (le compteur d'indices de la série a aussi role="status" dans l'en-tête).
  await expect(page.getByRole('status').filter({ hasText: 'Pas encore' })).toBeVisible();
});
