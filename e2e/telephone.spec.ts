import { expect, test, type Page } from '@playwright/test';
import { skipDialogue } from './dialogues.ts';
import { createFirstProfile, signupFamily } from './family.ts';
import { expectEquipmentFullyVisible, expectHud, openGameMenu } from './hudChecks.ts';

/**
 * Téléphone tenu droit : barre d'outils fine en bas, un seul outil ouvert, énoncé jamais masqué,
 * choix toujours affichés, saisie repliée au repos, équipements du combat dans l'onglet sac.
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

test('saisie : réponse repliée au repos, barre en bas, un seul outil, énoncé et HUD toujours visibles', async ({
  page,
}) => {
  await newPlayer(page);
  await page.goto('/partie/entrainement/m5-espace/m5-disque');
  const tab = (name: string) => page.getByRole('tab', { name });
  const key = page.getByRole('button', { name: '7', exact: true });
  const opened = page.getByRole('tab', { selected: true });
  const title = page.getByRole('heading', { level: 1 });
  // Au repos : le pavé est replié dans la barre, seul le champ de réponse reste au-dessus.
  await expect(key).toBeHidden();
  await expect(opened).toHaveCount(0);
  const field = page.getByRole('button', { name: 'Ta réponse' });
  await expect(field).toBeVisible();
  await expect(title).toBeInViewport({ ratio: 1 });
  await expectHud(page);
  const height = page.viewportSize()!.height;
  const hud = await box(page, '[data-hud]');
  const bar = await box(page, '[role="tablist"]');
  expect(bar.y + bar.height).toBeGreaterThanOrEqual(height - 24);
  expect(bar.height).toBeLessThanOrEqual(56);
  for (const t of await page.getByRole('tab').all()) {
    expect((await t.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
  }
  // Le champ de réponse replié est aussi une cible tactile.
  expect((await field.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
  // Entraînement : plus d'onglet sac (l'indice est le quota de la série, dans l'en-tête).
  await expect(tab('Équipement')).toHaveCount(0);
  await expect(page.getByText('Indices : 3 restants')).toBeVisible();
  // Toucher le champ de réponse ouvre le pavé.
  await field.click();
  await expect(key).toBeVisible();
  await expect(opened).toHaveCount(1);
  await expect(tab('Répondre')).toHaveAttribute('aria-selected', 'true');
  await expect(title).toBeInViewport({ ratio: 1 });
  expect((await box(page, '[data-hud]')).y).toBe(hud.y);
  await expect(page.getByRole('button', { name: 'OK' })).toBeEnabled();
  // Retoucher l'icône Réponse replie le pavé.
  await tab('Répondre').click();
  await expect(key).toBeHidden();
  await expect(opened).toHaveCount(0);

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
  // Réponse envoyée : la question suivante arrive, sa réponse repliée au repos ; OK reste actif (coup de pouce sans réponse).
  await expect(ok).toBeEnabled();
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
  // Réponse au clavier de l’appareil : repliée au repos, l’icône Réponse (ou le champ) l’ouvre.
  await expect(page.getByRole('tab', { name: 'Répondre' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Ta réponse' })).toBeHidden();
  await page.getByRole('button', { name: 'Ta réponse' }).click();
  const answer = page.getByRole('textbox', { name: 'Ta réponse' });
  await expect(answer).toBeInViewport({ ratio: 1 });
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

test('combat : équipements dans le sac, signalement et Pause dans le menu du HUD', async ({ page }) => {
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
  // Téléphone : le HUD n'a qu'un bouton (son menu) ; le sac ne propose que les équipements, icône et nom.
  await expect(page.locator('[data-hud]').getByRole('button')).toHaveCount(1);
  await page.getByRole('tab', { name: 'Équipement' }).click();
  const items = page.getByRole('tabpanel').getByLabel('Objets équipés').getByRole('button');
  // Indice gratuit en tête (ADR 0072), puis les 2 objets équipés.
  await expect(items).toHaveCount(3);
  await expect(items.first()).toContainText('Indice gratuit');
  await expect(items.nth(1)).toContainText('Bouclier');
  await expectEquipmentFullyVisible(page);
  await page.getByRole('tab', { name: 'Équipement' }).click();
  await expectHud(page, { equipment: true });
});

test('combat sans objet équipé : l’onglet équipement ne montre que l’indice gratuit (3, ADR 0072)', async ({
  page,
}) => {
  await newPlayer(page);
  await page.route('**/api/v1/battles', async (route) => {
    const response = await route.fetch();
    const view = (await response.json()) as object;
    await route.fulfill({ response, json: { ...view, equipped: [] } });
  });
  await page.goto('/partie/boss/m5-relatifs');
  await skipDialogue(page);
  await expect(page.locator('main[data-turn]')).toBeVisible({ timeout: 10_000 });
  // L'indice gratuit du combat tient dans l'équipement même sans objet : l'onglet sac s'affiche.
  const tab = page.getByRole('tab', { name: 'Équipement' });
  await expect(tab).toBeVisible();
  await tab.click();
  const items = page.getByRole('tabpanel').getByLabel('Objets équipés').getByRole('button');
  await expect(items).toHaveCount(1);
  await expect(items.first()).toContainText('Indice gratuit');
  await tab.click();
  await openGameMenu(page);
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Signaler cette question' })).toBeVisible();
});
