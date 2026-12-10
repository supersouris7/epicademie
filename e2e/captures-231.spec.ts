import { test, type Page } from '@playwright/test';
import { skipDialogue } from './dialogues.ts';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures de l'écran de question sur téléphone (démo) : `CAPTURES_231=<dossier>` les écrit ;
 * sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_231;

async function newPlayer(page: Page): Promise<void> {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Cap${Date.now() % 100000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
}

test('captures : question sur téléphone (QCM, calculatrice, brouillon, équipement)', async ({ page }, info) => {
  test.skip(!dir || info.project.name !== 'smartphone', 'captures à la demande, téléphone seulement');
  test.setTimeout(120_000);
  await newPlayer(page);
  const shot = async (name: string) => {
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${dir}/${info.project.name}-${name}.png` });
  };

  // QCM : aucun outil, seules les réponses.
  await page.goto('/partie/entrainement/m5-angles/m5-angles-paralleles');
  await page.getByRole('heading', { level: 1 }).waitFor();
  await shot('1-qcm');

  // Réponse numérique : pavé déplié d'emblée, puis calculatrice ouverte.
  await page.goto('/partie/entrainement/m5-espace/m5-disque');
  await page.getByRole('heading', { level: 1 }).waitFor();
  await shot('2-numerique-pave');
  await page.getByRole('tab', { name: 'Calculatrice' }).click();
  await shot('3-calculatrice');

  // Brouillon : pleine page, dessin seulement.
  await page.getByRole('tab', { name: 'Brouillon' }).click();
  const canvas = page.getByRole('img', { name: /Zone de brouillon/ });
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + 30, box.y + 40);
  await page.mouse.down();
  await page.mouse.move(box.x + 200, box.y + 120, { steps: 10 });
  await page.mouse.up();
  await shot('4-brouillon');

  // Menu Équipement d'un combat de boss (bouclier et indice équipés).
  await page.route('**/api/v1/battles', async (route) => {
    const response = await route.fetch();
    const view = (await response.json()) as object;
    await route.fulfill({ response, json: { ...view, equipped: ['bouclier', 'indice'] } });
  });
  await page.goto('/partie/boss/m5-relatifs');
  await skipDialogue(page);
  await page.locator('main[data-turn]').waitFor({ timeout: 10_000 });
  await shot('5-combat');
  await page.getByRole('tab', { name: 'Équipement' }).click();
  await shot('6-combat-equipement');
});
