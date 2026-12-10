import { expect, test, type Page } from '@playwright/test';
import { newPlayer } from './players.ts';

/**
 * Captures des traits de liaison (questions « relier ») : `CAPTURES_LIAISONS=<dossier>` les écrit ; sans cette
 * variable (CI), le test est ignoré. Le niveau 2 de la notion donne une association (la progression est simulée).
 */
const dir = process.env.CAPTURES_LIAISONS;
const SKILL = 'mcm1-fois-10';

test('captures : traits de liaison, saisie puis correction', async ({ browser }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(150_000);
  const name = info.project.name;
  const page = await newPlayer(browser, `Lia${Date.now() % 10000}`, {});
  await page.route('**/api/v1/profiles/*/skills', (route) =>
    route.fulfill({
      json: [
        {
          skillId: SKILL,
          stage: 2,
          due: null,
          attempts: 8,
          correct: 6,
          recent: [true],
          maintained: 0,
          best: 3,
          lastPracticed: null,
        },
      ],
    }),
  );
  await page.goto(`/partie/entrainement/mcm1-calcul-mental/${SKILL}`);
  const board = page.getByRole('toolbar', { name: 'Associer les deux colonnes' });
  await expect(board).toBeVisible({ timeout: 20_000 });
  const pairs = (await board.getByRole('button', { name: /^\d+\./ }).count()) || 3;
  const shot = async (file: string, wait = 600) => {
    await page.waitForTimeout(wait);
    await page.screenshot({ path: `${dir}/${name}-${file}.png` });
  };
  await shot('1-vide');
  // Saisie : deux paires, au clavier comme au toucher ; la 2e au toucher.
  await page.keyboard.press('1');
  await page.keyboard.press('b');
  await board.getByRole('button', { name: /^C\./ }).click();
  await expect(page.getByTestId('match-lines').locator('[data-line]')).toHaveCount(2);
  await shot('2-en-cours');
  // Le reste, en décalant d'un cran (presque sûrement faux).
  await fill(page, pairs);
  await expect(page.getByTestId('match-lines').locator('[data-line]')).toHaveCount(pairs);
  await shot('3-complet');
  await page.keyboard.press('Enter');
  // Première faute : l'indice et un 2e essai ; la 2e faute ouvre la correction.
  await expect(page.getByText('Essaie encore !')).toBeVisible();
  await shot('3b-indice');
  await page.getByRole('button', { name: 'Fermer', exact: true }).click();
  await fill(page, pairs);
  await page.keyboard.press('Enter');
  const correction = page.getByTestId('match-correction');
  await expect(correction).toBeVisible({ timeout: 10_000 });
  await expect(correction.locator('[data-sign]').first()).toBeVisible();
  await correction.scrollIntoViewIfNeeded();
  await shot('4-correction', 1200);
});

/** Associe chaque élément de gauche à l'élément suivant de la colonne de droite. */
async function fill(page: Page, n: number): Promise<void> {
  for (let i = 0; i < n; i++) {
    await page.keyboard.press(String(i + 1));
    await page.keyboard.press(String.fromCharCode(97 + ((i + 1) % n)));
  }
}
