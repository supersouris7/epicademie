import { test, type Page, type TestInfo } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';
import { skipEmperor } from './heroSelect.ts';
import { mockMedals } from './medals.ts';

/**
 * Captures d'écran des cadenas harmonisés : `CAPTURES_188=<dossier>` les écrit (profil smartphone) ;
 * sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_188;

async function shot(page: Page, info: TestInfo, name: string, bottom = false): Promise<void> {
  if (bottom) await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${dir}/${info.project.name}-${name}.png` });
}

test('captures : cadenas et creux des médailles', async ({ page }, info) => {
  test.skip(!dir || info.project.name !== 'smartphone', 'captures à la demande');
  test.setTimeout(90_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Cap${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await mockMedals(page, 3);
  await createFirstProfile(page);

  // Défi verrouillé (accueil).
  await page
    .getByRole('button', { name: /^Survie/ })
    .first()
    .scrollIntoViewIfNeeded();
  await shot(page, info, '6-defi-verrouille');

  // Matière : coupe bloquée, prochain titre grisé avec cadenas.
  await page.getByRole('button', { name: /Entraînement/ }).click();
  await page.getByRole('list', { name: 'Chemin des matières' }).waitFor();
  await shot(page, info, '3-matiere-classe', true);
  await page.getByRole('button', { name: /Prochain titre/ }).click();
  await shot(page, info, '5-mes-titres');
  await page.getByRole('button', { name: 'Fermer' }).click();

  // Chapitres : creux de médaille et coffre bloqué.
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  await page.getByRole('list', { name: 'Chemin des chapitres' }).waitFor();
  await shot(page, info, '1-chapitres');
  await shot(page, info, '2-chapitres-bas', true);

  // Mode Histoire : Empereur et reliques sans cadenas.
  await page.goto('/hub');
  await page.getByRole('button', { name: /^Mode Histoire/ }).click();
  await skipEmperor(page);
  await page.getByRole('list', { name: 'Chemin des matières' }).waitFor();
  await shot(page, info, '4-histoire-empereur', true);
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  const closeUp = page.getByRole('dialog', { name: 'Sorcier π te provoque' });
  await page.waitForTimeout(700);
  await closeUp.getByRole('button', { name: 'Passer' }).click();
  await page.getByRole('list', { name: 'Chemin des boss' }).waitFor();
  await shot(page, info, '4b-histoire-reliques', true);
});
