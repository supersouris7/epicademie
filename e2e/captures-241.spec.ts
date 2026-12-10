import { test, type Locator, type Page } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures de l'opération posée (démo) : `CAPTURES_241=<dossier>` les écrit ;
 * sans cette variable (CI), le test est ignoré. Smartphone (360×640) et tablette.
 */
const dir = process.env.CAPTURES_241;

async function newPlayer(page: Page): Promise<void> {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Cap${Date.now() % 100000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
}

test('captures : opération posée (addition, retenues, soustraction, multiplication, envoi)', async ({ page }, info) => {
  test.skip(!dir || info.project.name === 'ordinateur-tv', 'captures à la demande, smartphone et tablette');
  test.setTimeout(120_000);
  const phone = info.project.name === 'smartphone';
  if (phone) await page.setViewportSize({ width: 360, height: 640 });
  await newPlayer(page);
  await page.goto('/partie/entrainement/m6-division/m6-division-decimale');
  await page.getByRole('tab', { name: 'Opération' }).click();
  const tool: Locator = phone
    ? page.getByRole('dialog', { name: 'Opération posée en pleine page' })
    : page.locator('[data-tool="operation"]');
  const shot = async (name: string) => {
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${dir}/${info.project.name}-${name}.png` });
  };
  const at = (name: string) => tool.getByRole('button', { name, exact: true });
  const type = async (digits: string) => {
    for (const d of digits) await at(d).click();
  };
  // Nombres posés : taper de gauche à droite (calé sur les unités) ; résultat : en partant des unités.
  const fill = async (row: string, digits: string) => {
    await at(`unités, ${row} : vide`).click();
    await type(digits);
  };

  // 1. Addition, 2 lignes : 347 + 58.
  await fill('ligne 1', '347');
  await fill('ligne 2', '58');
  await fill('résultat', '504');
  await shot('1-addition-2-lignes');

  // 2. Addition, 3 lignes avec retenues (la 3e ligne apparaît quand la 2e est remplie).
  await tool.getByRole('button', { name: 'Tout effacer' }).click();
  await fill('ligne 1', '857');
  await fill('ligne 2', '968');
  await fill('ligne 3', '549');
  await at('dizaines, retenue, ligne 1 : vide').click();
  await type('21');
  await fill('résultat', '4732');
  await shot('2-addition-3-lignes-retenues');

  // 3. Soustraction avec virgule : 52,40 − 18,75 = 33,65.
  await tool.getByRole('button', { name: 'Soustraction' }).click();
  await tool.getByRole('button', { name: 'Tout effacer' }).click();
  await at('centaines, ligne 1 : vide').click();
  await at('Virgule à droite de la case choisie').click();
  const decimal = async (row: string, digits: string) => {
    await at(`dizaines, ${row} : vide`).click();
    await type(digits);
  };
  await decimal('ligne 1', '5240');
  await decimal('ligne 2', '1875');
  await at('centièmes, résultat : vide').click();
  await type('5633');
  await shot('3-soustraction');

  // 4. Multiplication avec produits partiels : 347 × 28.
  await tool.getByRole('button', { name: 'Multiplication' }).click();
  await tool.getByRole('button', { name: 'Tout effacer' }).click();
  await fill('ligne 1', '347');
  await fill('ligne 2', '28');
  await fill('produit partiel 1', '6772');
  await at('dizaines, produit partiel 2 : vide').click();
  await type('496');
  await fill('résultat', '6179');
  await shot('4-multiplication-produits-partiels');

  // 5. Résultat envoyé dans la réponse.
  await tool.getByRole('button', { name: /Envoyer 9716 dans ma réponse/ }).click();
  await shot('5-resultat-envoye');
});
