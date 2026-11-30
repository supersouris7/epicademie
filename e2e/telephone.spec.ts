import { expect, test, type Page } from '@playwright/test';
import { skipDialogue } from './dialogues.ts';
import { createFirstProfile, signupFamily } from './family.ts';
import { expectHud } from './hudChecks.ts';

/**
 * Téléphone tenu droit : barre d'outils fine en bas, un seul outil ouvert, énoncé jamais masqué,
 * choix toujours affichés, saisie repliée au repos, Indice dans les équipements du HUD.
 */
test.beforeEach(({ viewport }, info) => {
  test.skip(info.project.name !== 'smartphone' || !viewport, 'disposition du téléphone tenu droit');
});

async function newPlayer(page: Page): Promise<void> {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Tel${Date.now() % 100000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
}

const box = async (page: Page, selector: string) => (await page.locator(selector).first().boundingBox())!;

test('saisie : barre en bas, un seul outil, énoncé et HUD toujours visibles', async ({ page }) => {
  await newPlayer(page);
  await page.goto('/partie/entrainement/m5-espace/m5-disque');
  const tab = (name: string) => page.getByRole('tab', { name });
  const key = page.getByRole('button', { name: '7', exact: true });
  const field = page.getByRole('button', { name: 'Ta réponse : toucher pour répondre' });
  const opened = page.getByRole('tab', { selected: true });
  const title = page.getByRole('heading', { level: 1 });
  await expect(field).toBeVisible();
  await expect(key).toHaveCount(0);
  await expect(opened).toHaveCount(0);
  await expectHud(page);
  const height = page.viewportSize()!.height;
  const hud = await box(page, '[data-hud]');
  const bar = await box(page, '[role="tablist"]');
  expect(bar.y + bar.height).toBeGreaterThanOrEqual(height - 24);
  expect(bar.height).toBeLessThanOrEqual(56);
  for (const t of await page.getByRole('tab').all()) {
    expect((await t.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
  }
  // Indice : un équipement du HUD, plus rien dans la barre ; le OK ne donne pas d'indice.
  await expect(page.locator('[data-hud]').getByRole('button', { name: /^Utiliser un Indice/ })).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Réponse et outils' }).getByRole('button', { name: /Indice/ }),
  ).toHaveCount(0);

  await field.click();
  await expect(key).toBeVisible();
  await expect(page.getByRole('button', { name: 'OK' })).toBeDisabled();
  await tab('Répondre').click();
  await expect(key).toHaveCount(0);

  for (const name of ['Calculatrice', 'Brouillon', 'Répondre']) {
    await tab(name).click();
    await expect(opened).toHaveCount(1);
    await expect(tab(name)).toHaveAttribute('aria-selected', 'true');
    await expect(title).toBeInViewport({ ratio: 1 });
    expect((await box(page, '[data-hud]')).y).toBe(hud.y);
  }
  await tab('Calculatrice').click();
  const panel = page.getByRole('tabpanel');
  for (const k of await panel.getByRole('button').all()) await expect(k).toBeInViewport({ ratio: 0.99 });
  await tab('Calculatrice').click();
  await expect(opened).toHaveCount(0);
  await tab('Calculatrice').click();
  for (const k of ['2', '×', '3', '=']) await panel.getByRole('button', { name: k, exact: true }).click();
  await page.getByRole('button', { name: 'Envoyer 6 dans ma réponse' }).click();
  // La réponse s'ouvre avec la valeur : un seul toucher sur OK.
  await expect(tab('Répondre')).toHaveAttribute('aria-selected', 'true');
  await expect(opened).toHaveCount(1);
  await expect(title).toBeInViewport({ ratio: 1 });
  const ok = page.getByRole('button', { name: 'OK', exact: true });
  await expect(ok).toBeInViewport({ ratio: 1 });
  await expect(ok).toBeEnabled();
  await ok.click();
  await expect(ok).toHaveCount(0);
});

test('QCM : les choix restent affichés, outil ouvert compris', async ({ page }) => {
  await newPlayer(page);
  await page.goto('/partie/entrainement/m5-angles/m5-angles-paralleles');
  const choices = page.getByRole('tabpanel').getByRole('button', { name: /alternes|correspondants|opposés/ });
  await expect(choices.first()).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Répondre' })).toHaveCount(0);
  const count = await choices.count();
  await page.getByRole('tab', { name: 'Brouillon' }).click();
  await expect(page.getByRole('img', { name: /Zone de brouillon/ })).toBeVisible();
  await expect(choices).toHaveCount(count);
  for (const c of await choices.all()) await expect(c).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
});

test('clavier de l’appareil ouvert : HUD, énoncé et champ dans la hauteur visible', async ({ page }) => {
  await newPlayer(page);
  await page.goto('/partie/entrainement/a5-verbes-irreguliers/a5-participe');
  const answer = page.getByRole('textbox', { name: 'Ta réponse' });
  await expect(answer).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('tab', { name: 'Répondre' })).toHaveCount(0);
  await answer.click();
  // Aucun navigateur de test n'ouvre de clavier : la zone visible est réduite comme il le ferait.
  const visible = Math.round(page.viewportSize()!.height * 0.55);
  await page.evaluate((height) => {
    Object.defineProperty(window.visualViewport, 'height', { configurable: true, get: () => height });
    window.visualViewport!.dispatchEvent(new Event('resize'));
  }, visible);
  await expect(page.locator('html')).toHaveAttribute('data-typing', '');
  for (const target of [page.locator('[data-hud]'), page.getByRole('heading', { level: 1 }), answer]) {
    await expect
      .poll(async () => {
        const box = (await target.boundingBox())!;
        return box.y >= 0 && box.y + box.height <= visible + 1;
      })
      .toBe(true);
  }
  await answer.blur();
  await expect(page.locator('html')).not.toHaveAttribute('data-typing');
});

test('combat : objets et case vide alignés sur la ligne du HUD', async ({ page }) => {
  await newPlayer(page);
  // Deux objets et une case vide : l'équipement est fixé dans la réponse du serveur (affichage seul).
  await page.route('**/api/v1/battles', async (route) => {
    const response = await route.fetch();
    const view = (await response.json()) as object;
    await route.fulfill({ response, json: { ...view, equipped: ['bouclier', 'indice'] } });
  });
  await page.goto('/partie/boss/m5-relatifs');
  await skipDialogue(page);
  await expect(page.locator('main[data-turn]')).toBeVisible({ timeout: 10_000 });
  const slots = page.locator('[data-hud] [aria-label="Objets équipés"] > *');
  await expect(slots).toHaveCount(3);
  await expect(page.locator('[data-hud] [aria-label="Objets équipés"] > button')).toHaveCount(2);
  await expectHud(page, { equipment: true });
});
