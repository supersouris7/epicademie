import { expect, test, type Page } from '@playwright/test';
import { openAnswer } from './answer.ts';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures des médailles par difficulté : `CAPTURES_MEDAILLES=<dossier>` les écrit ; sans cette variable (CI),
 * le test est ignoré. Fiche de notion (« Prochaine médaille »), annonce « Niveau débloqué ».
 */
const dir = process.env.CAPTURES_MEDAILLES;

/** Tables de multiplication : « Calcule 7 × 8. », tapé au pavé. */
async function answerRight(page: Page): Promise<void> {
  const statement = page.getByRole('heading', { level: 1, name: /\d+\s*×\s*\d+/ });
  await expect(statement).toBeVisible();
  await openAnswer(page);
  const [, a, b] = /(\d+)\s*×\s*(\d+)/.exec((await statement.textContent()) ?? '') ?? [];
  const result = String(Number(a) * Number(b));
  for (const digit of result) await page.getByRole('button', { name: digit, exact: true }).click();
  await expect(page.getByLabel('Ta réponse')).toHaveText(result);
  await page.getByRole('button', { name: 'OK', exact: true }).click();
}

test('captures : prochaine médaille sur la fiche, annonce du niveau débloqué', async ({ page }, info) => {
  test.skip(!dir || info.project.name !== 'smartphone', 'captures à la demande, smartphone');
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 360, height: 740 });
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Med${Date.now() % 100000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  await page.goto('/jouer/entrainement/maths/m5-calcul/m5-tables');
  await expect(page.getByTestId('next-medal')).toContainText('Prochaine médaille : Bronze');
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${dir}/1-fiche-prochaine-medaille.png` });
  await page.getByRole('button', { name: 'C’est parti' }).click();
  // Deux bonnes réponses au niveau 1 : la 3e question passe au niveau 2.
  await answerRight(page);
  await page.waitForTimeout(1500); // la bonne réponse enchaîne seule
  await answerRight(page);
  await page.waitForTimeout(1500); // la bonne réponse enchaîne seule
  await expect(page.getByTestId('level-unlocked')).toContainText('Niveau 2 débloqué !');
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${dir}/2-niveau-debloque.png` });
  await expect(page.getByTestId('level-unlocked')).toHaveCount(0, { timeout: 3000 });
});
