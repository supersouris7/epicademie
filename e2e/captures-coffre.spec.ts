import { expect, test, type Page } from '@playwright/test';
import { openAnswer } from './answer.ts';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures du coffre automatique (`CAPTURES_COFFRE=<dossier>`) : le coffre gagné s'ouvre tout seul à la fin de
 * la série, avant le bilan, qui en garde une pastille non cliquable. Ignorées sans cette variable (CI).
 */
const dir = process.env.CAPTURES_COFFRE;

const shot = async (page: Page, file: string, wait = 1200) => {
  await page.waitForTimeout(wait);
  await page.screenshot({ path: `${dir}/${file}.png` });
};

test('captures : coffre automatique avant le bilan', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(150_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Cof${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  await page.getByRole('button', { name: /Entraînement/ }).click();
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  await page
    .getByRole('list', { name: 'Chemin des chapitres' })
    .getByRole('button', { name: /Calcul mental/ })
    .first()
    .click();
  await page.getByRole('button', { name: /Tables de multiplication/ }).click();
  await page.getByRole('button', { name: 'C’est parti' }).click();
  const summary = {
    regular: { answered: 5, correct: 5 },
    variants: { answered: 0, correct: 0 },
    scoreOn20: 20,
    xpGained: 45,
    coinsGained: 5,
    perfect: true,
    levelBefore: 1,
    levelAfter: 1,
    chest: null,
    skills: [],
    chests: [{ rarity: 'rare', from: 'Calcul mental', items: { bouclier: 1 }, coins: 10, diamonds: 0, hero: null }],
  };
  await page.route('**/api/v1/sessions/*/finish', async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, json: summary });
  });
  const ok = page.getByRole('button', { name: /^(OK|Ta réponse.*)$/ });
  const next = page.getByRole('button', { name: /^Suivant|^Continuer$|^Oui, j’essaie$/ });
  const chest = page.getByRole('dialog', { name: /^Un coffre/ });
  for (let i = 0; i < 80; i++) {
    await expect(ok.or(next).or(chest).first()).toBeVisible();
    if (await chest.isVisible()) break;
    if (await ok.isVisible()) {
      await openAnswer(page);
      await page.getByRole('button', { name: 'Moins' }).click();
      await page.getByRole('button', { name: '1', exact: true }).click();
      await page.getByRole('button', { name: 'OK' }).click();
      await expect(next.or(page.getByText(/Essaie encore !/))).toBeVisible();
      const close = page.getByRole('button', { name: 'Fermer', exact: true });
      if (await close.isVisible()) await close.click();
      continue;
    }
    const last = /Continuer|essaie/.test((await next.textContent()) ?? '');
    await next.click();
    if (last) await expect(next).toBeHidden();
  }
  // Récompense d'abord : le coffre est là tout seul, sans bouton « Un coffre à ouvrir ».
  await expect(page.getByRole('button', { name: /coffre à ouvrir/ })).toHaveCount(0);
  await shot(page, `${info.project.name}-coffre-ferme`);
  await chest.getByRole('button', { name: /Ouvrir le coffre/ }).click();
  const opened = page.getByRole('dialog', { name: /^Coffre d/ });
  await expect(opened).toContainText('Bouclier +1');
  await shot(page, `${info.project.name}-coffre-ouvert`, 2500);
  await opened.getByRole('button', { name: 'Continuer' }).click();
  // Puis le bilan, avec la pastille d'information.
  await expect(page.getByTestId('end-value')).toBeVisible();
  await expect(page.getByText('1 coffre', { exact: true })).toBeVisible();
  await shot(page, `${info.project.name}-bilan-pastille`);
});
