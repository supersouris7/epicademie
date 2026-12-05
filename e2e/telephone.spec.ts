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

test('saisie : réponse dépliée, barre en bas, un seul outil, énoncé et HUD toujours visibles', async ({ page }) => {
  await newPlayer(page);
  await page.goto('/partie/entrainement/m5-espace/m5-disque');
  const tab = (name: string) => page.getByRole('tab', { name });
  const key = page.getByRole('button', { name: '7', exact: true });
  const opened = page.getByRole('tab', { selected: true });
  const title = page.getByRole('heading', { level: 1 });
  // Plus de champ « toucher pour répondre » : le pavé est déplié d'emblée si l'énoncé tient.
  await expect(page.getByRole('button', { name: /toucher pour répondre/ })).toHaveCount(0);
  await expect(key).toBeVisible();
  await expect(opened).toHaveCount(1);
  await expect(tab('Répondre')).toHaveAttribute('aria-selected', 'true');
  await expect(title).toBeInViewport({ ratio: 1 });
  await expectHud(page, { equipment: true });
  const height = page.viewportSize()!.height;
  const hud = await box(page, '[data-hud]');
  const bar = await box(page, '[role="tablist"]');
  expect(bar.y + bar.height).toBeGreaterThanOrEqual(height - 24);
  expect(bar.height).toBeLessThanOrEqual(56);
  for (const t of await page.getByRole('tab').all()) {
    expect((await t.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
  }
  // Indice : un équipement du menu « Équipement », plus rien dans la barre ; le OK ne donne pas d'indice.
  await tab('Équipement').click();
  await expect(page.getByRole('tabpanel').getByRole('button', { name: /^Utiliser un Indice/ })).toBeVisible();
  await tab('Équipement').click();
  await expect(
    page.getByRole('region', { name: 'Réponse et outils' }).getByRole('button', { name: /Indice/ }),
  ).toHaveCount(0);

  await expect(page.getByRole('button', { name: 'OK' })).toBeDisabled();
  await tab('Répondre').click();
  await expect(key).toBeHidden();

  for (const name of ['Calculatrice', 'Répondre']) {
    await tab(name).click();
    await expect(opened).toHaveCount(1);
    await expect(tab(name)).toHaveAttribute('aria-selected', 'true');
    await expect(title).toBeInViewport({ ratio: 1 });
    expect((await box(page, '[data-hud]')).y).toBe(hud.y);
  }
  // Brouillon : toujours en pleine page, dessin seulement.
  await tab('Brouillon').click();
  const draft = page.getByRole('dialog', { name: 'Brouillon pleine page' });
  await expect(draft).toBeVisible();
  await expect(draft.getByRole('button', { name: 'Texte au clavier' })).toHaveCount(0);
  await draft.getByRole('button', { name: 'Réduire' }).click();
  await expect(draft).toBeHidden();
  await tab('Calculatrice').click();
  // Calculatrice : toutes les touches entières, jamais écrasées.
  const panel = page.getByRole('tabpanel');
  await panel.getByRole('button', { name: '7', exact: true }).scrollIntoViewIfNeeded();
  for (const k of await panel.getByRole('button').all()) {
    expect((await k.boundingBox())!.height).toBeGreaterThanOrEqual(35);
  }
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
  // Réponse envoyée : la question suivante arrive avec son pavé déplié, OK inactif.
  await expect(ok).toBeDisabled();
});

test('QCM : aucun outil, les choix restent affichés', async ({ page }) => {
  await newPlayer(page);
  await page.goto('/partie/entrainement/m5-angles/m5-angles-paralleles');
  const choices = page.getByRole('tabpanel').getByRole('button', { name: /alternes|correspondants|opposés/ });
  await expect(choices.first()).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Répondre' })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: 'Brouillon' })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: 'Calculatrice' })).toHaveCount(0);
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

test('combat : objets, signalement et Pause dans le menu Équipement', async ({ page }) => {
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
  // Téléphone : plus d'objets dans le HUD ; le menu « Équipement » les propose, avec leur nom.
  await expect(page.locator('[data-hud]').getByRole('button')).toHaveCount(0);
  await page.getByRole('tab', { name: 'Équipement' }).click();
  const items = page.getByRole('tabpanel').getByLabel('Objets équipés').getByRole('button');
  await expect(items).toHaveCount(2);
  await expect(items.first()).toContainText('Bouclier');
  await expect(page.getByRole('tabpanel').getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(page.getByRole('tabpanel').getByRole('button', { name: 'Signaler cette question' })).toBeVisible();
  await page.getByRole('tab', { name: 'Équipement' }).click();
  await expectHud(page, { equipment: true });
});
