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
  await page.goto('/partie/entrainement/m5-espace/m5-disque');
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
  for (let i = 0; i < 2; i++) await tool.getByRole('button', { name: 'Plus de lignes' }).click();
  await fits();
  await tool.getByRole('button', { name: 'Plus de colonnes' }).click();
  await tool.getByRole('button', { name: 'Plus de colonnes' }).click();
  await fits();
  await tool.getByRole('button', { name: 'Multiplication' }).click();
  await tool.getByRole('button', { name: 'Plus de produits' }).click();
  await fits();
  await tool.getByRole('button', { name: 'Addition' }).click();
  for (let i = 0; i < 2; i++) await tool.getByRole('button', { name: 'Moins de colonnes' }).click();

  const type = async (digits: string) => {
    for (const d of digits) await tool.getByRole('button', { name: d, exact: true }).click();
  };
  await tool.getByRole('button', { name: 'unités, ligne 1 : vide' }).click();
  await type('743');
  await tool.getByRole('button', { name: 'unités, ligne 2 : vide' }).click();
  await type('85');
  await tool.getByRole('button', { name: 'unités, résultat : vide' }).click();
  await type('504');
  await expect(tool.getByRole('button', { name: 'dizaines, ligne 1 : 4' })).toBeVisible();

  await tool.getByRole('button', { name: /Envoyer 405 dans ma réponse/ }).click();
  await expect(tool).toBeHidden();
  await page.getByRole('button', { name: 'OK', exact: true }).click();
  // La réponse (fausse : l'outil ne corrige pas) est évaluée par la partie : l'élève voit le retour.
  await expect(page.getByRole('status')).toContainText('Pas encore');
});
