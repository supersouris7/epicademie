import { expect, test, type Page } from '@playwright/test';
import { skipDialogue } from './dialogues.ts';
import { createFirstProfile, signupFamily } from './family.ts';
import { expectEquipmentFullyVisible, expectHudMenuCard, hudMenuButton } from './hudChecks.ts';

/**
 * Téléphone : menu du sac (équipements seuls) et menu du HUD (Signaler, Pause). Les vérifications tournent
 * toujours (projet smartphone) ; `CAPTURES_231B=<dossier>` écrit en plus les captures de démonstration.
 */
const dir = process.env.CAPTURES_231B;

async function newPlayer(page: Page): Promise<void> {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Cap${Date.now() % 100000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
}

/** Combat de boss dont l'équipement est fixé dans la réponse du serveur (affichage seul). */
async function startBoss(page: Page, equipped: readonly string[]): Promise<void> {
  await page.route('**/api/v1/battles', async (route) => {
    const response = await route.fetch();
    const view = (await response.json()) as object;
    await route.fulfill({ response, json: { ...view, equipped } });
  });
  await page.goto('/partie/boss/m5-relatifs');
  await skipDialogue(page);
  await page.locator('main[data-turn]').waitFor({ timeout: 10_000 });
}

const SIZES = [
  { name: 'pixel7', size: null },
  { name: 'iphone-se', size: { width: 375, height: 667 } },
  { name: '320x640', size: { width: 320, height: 640 } },
] as const;

test.beforeEach(({ viewport }, info) => {
  test.skip(info.project.name !== 'smartphone' || !viewport, 'téléphone seulement');
});

for (const { name, size } of SIZES) {
  test(`sac à ${name} : 3 équipements, menu entier à l’écran`, async ({ page }) => {
    test.setTimeout(120_000);
    if (size) await page.setViewportSize(size);
    const shot = async (file: string) => {
      if (!dir) return;
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${dir}/${name}-${file}.png` });
    };
    await newPlayer(page);
    await startBoss(page, ['bouclier', 'soin', 'indice']);
    await shot('1-combat');
    const tab = page.getByRole('tab', { name: 'Équipement' });
    await tab.click();
    // Indice gratuit en tête (ADR 0072), puis les 3 emplacements équipés.
    await expect(page.getByLabel('Objets équipés').getByRole('button')).toHaveCount(4);
    await expectEquipmentFullyVisible(page);
    // L'énoncé reste lisible au-dessus du menu : lui aussi à l'écran, sans être recouvert.
    await expect(page.locator('main h1')).toBeInViewport();
    await shot('2-sac');

    // Menu du HUD : Signaler et Pause, refermable ; l'onglet sac n'en contient rien.
    await tab.click();
    await hudMenuButton(page).click();
    const menu = page.getByRole('group', { name: 'Menu de la partie' });
    await expect(menu.getByRole('button', { name: 'Signaler cette question' })).toBeInViewport({ ratio: 1 });
    await expect(menu.getByRole('button', { name: 'Pause' })).toBeInViewport({ ratio: 1 });
    await expectHudMenuCard(page, 2);
    await shot('3-menu-hud');
    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
  });
}

test('combat sans objet équipé : l’équipement ne contient que l’indice gratuit (3, ADR 0072)', async ({ page }) => {
  test.setTimeout(120_000);
  await newPlayer(page);
  await startBoss(page, []);
  // L'indice gratuit du combat tient dans l'équipement même sans objet : l'onglet sac s'affiche.
  const tab = page.getByRole('tab', { name: 'Équipement' });
  await expect(tab).toBeVisible();
  await tab.click();
  await expect(page.getByRole('button', { name: 'Indice gratuit, 3 restants' })).toBeVisible();
  if (dir) {
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${dir}/pixel7-4-sans-equipement.png` });
  }
});

test('entraînement : indice sur demande (quota de 3) ; « OK » sans réponse donne un coup de pouce, sans erreur annoncée', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await newPlayer(page);
  await page.goto('/partie/entrainement/m5-espace/m5-disque');
  await page.getByRole('heading', { level: 1 }).waitFor();
  // Pas d'objet Indice : ni onglet sac, ni équipement — mais le quota d'indices de la série est affiché.
  await expect(page.getByRole('tab', { name: 'Équipement' })).toHaveCount(0);
  await expect(page.getByText('Indices : 3 restants')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Utiliser un indice, il t’en reste 3' })).toBeEnabled();
  const shot = async (file: string) => {
    if (!dir) return;
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${dir}/pixel7-${file}.png` });
  };
  await shot('5-ok-avant');
  const ok = page.getByRole('button', { name: 'OK', exact: true });
  await expect(ok).toBeEnabled();
  await ok.click();
  await expect(page.getByText('Pas de souci, voici un coup de pouce !')).toBeVisible();
  await expect(page.getByText(/Essaie encore/)).toBeVisible();
  // Ni « faux », ni croix rouge : la correction n'est pas affichée, on réessaie.
  await expect(page.getByText(/Raté|Faux|Mauvaise réponse/i)).toHaveCount(0);
  await shot('6-ok-coup-de-pouce');
});
