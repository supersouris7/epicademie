import { test } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';
import { skipEmperor } from './heroSelect.ts';

/**
 * Captures de l'encadré « équipement » du Mode Histoire : `CAPTURES_222=<dossier>` les écrit (vidéo comprise) ;
 * sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_222;

test('captures : encadré équipement', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  // Inventaire fourni : 2 boucliers, 3 soins, 1 indice ; l'équipement est gardé côté page.
  let equipped: string[] = ['bouclier'];
  await page.route('**/api/v1/profiles/*/bosses', async (route) => {
    const res = await route.fetch();
    const body = (await res.json()) as Record<string, unknown>;
    await route.fulfill({ json: { ...body, inventory: { bouclier: 2, soin: 3, indice: 1 }, equipped } });
  });
  await page.route('**/api/v1/profiles/*/equipment', async (route) => {
    const res = await route.fetch({ method: 'GET', url: route.request().url().replace('/equipment', '/bosses') });
    const body = (await res.json()) as Record<string, unknown>;
    equipped = (route.request().postDataJSON() as { items: string[] }).items;
    await route.fulfill({ json: { ...body, inventory: { bouclier: 2, soin: 3, indice: 1 }, equipped } });
  });
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Equi${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Un garçon' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  await page.getByRole('button', { name: /^Mode Histoire/ }).click();
  await skipEmperor(page);
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  const closeUp = page.getByRole('dialog', { name: /te provoque/ });
  await page.waitForTimeout(700);
  await closeUp.getByRole('button', { name: 'Passer' }).click();
  const box = page.locator('section[aria-labelledby="equipement"]');
  await box.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await box.screenshot({ path: `${dir}/${info.project.name}-1-encadre.png` });
  await page.getByRole('button', { name: /^Soin × 3 dans l’inventaire/ }).click();
  await page.waitForTimeout(900);
  await box.screenshot({ path: `${dir}/${info.project.name}-2-equipe.png` });
  await page.getByRole('button', { name: /^Indice × 1 dans l’inventaire/ }).click();
  await page.waitForTimeout(900);
  await box.screenshot({ path: `${dir}/${info.project.name}-3-plein.png` });
  await page.screenshot({ path: `${dir}/${info.project.name}-4-page.png`, fullPage: true });
  // Petit téléphone (320 px) : l'effet passe sur 2 ou 3 lignes sans déborder.
  await page.setViewportSize({ width: 320, height: 640 });
  await page.waitForTimeout(400);
  await box.screenshot({ path: `${dir}/${info.project.name}-5-etroit.png` });
});
