import { expect, test, type Page } from '@playwright/test';
import type { Chest, Daily } from '../packages/shared/src/index.ts';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures de l'écran d'ouverture « Série de feu » (plein écran, fond des menus, feu du fond, sans barre de
 * la série) : `CAPTURES_184=<dossier>` les écrit, une par profil (tablette et smartphone) ; sans cette
 * variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_184;

async function readDaily(page: Page): Promise<Daily> {
  const profiles = (await (await page.request.get('/api/v1/profiles')).json()) as { id: string }[];
  return (await (await page.request.get(`/api/v1/profiles/${profiles[0]?.id}/daily`)).json()) as Daily;
}

/** Réponses du jour simulées : `days` jours d'affilée, et les coffres de la série encore à récupérer. */
async function mockStreak(page: Page, days: number, chests: Chest[] = []) {
  const real = await readDaily(page);
  await page.route('**/api/v1/profiles/*/daily', (route) => {
    const granted = ([4, 7] as const).map((rank) => ({ days: rank, granted: days >= rank, opened: days >= rank }));
    return route.fulfill({ json: { ...real, streak: { days, chests: granted } } satisfies Daily });
  });
  await page.route('**/api/v1/profiles/*/daily/streak/catch-up', (route) =>
    route.fulfill({ json: { chests, keys: chests.map(() => ({ cycle: real.day, days: 4 as const })) } }),
  );
  await page.route('**/api/v1/profiles/*/daily/streak/seen', (route) => route.fulfill({ status: 204 }));
  // L'ouverture du jour n'a pas encore été vue sur cet appareil.
  await page.addInitScript(() => {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith('epicademie.flamme.')) localStorage.removeItem(key);
    }
  });
}

test('captures : ouverture « Série de feu », jour sans récompense et 4e jour avec coffre', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Feu${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);

  // Jour sans récompense : 5 jours d'affilée, le feu monté, puis un toucher pour jouer.
  await mockStreak(page, 5);
  await page.goto('/hub');
  const opening = page.getByTestId('daily-opening');
  await opening.waitFor();
  await expect(opening).toContainText('5');
  await expect(opening).toContainText('jours d’affilée !');
  await expect(opening).toContainText('Touche l’écran pour jouer');
  await page.waitForTimeout(2800);
  await page.screenshot({ path: `${dir}/${info.project.name}-1-ouverture-5-jours.png` });
  await opening.click();
  await expect(opening).toHaveCount(0);

  // 4e jour : récompense annoncée, puis l'écran d'ouverture du coffre et le retour au jeu.
  const won: Chest = {
    rarity: 'rare',
    from: 'Série quotidienne',
    items: { indice: 1 },
    coins: 20,
    diamonds: 0,
    hero: null,
  };
  await mockStreak(page, 4, [won]);
  await page.goto('/hub');
  await opening.waitFor();
  await expect(opening).toContainText('4');
  await expect(opening).toContainText('Touche pour récupérer ta récompense');
  await page.waitForTimeout(2800);
  await page.screenshot({ path: `${dir}/${info.project.name}-2-ouverture-4e-jour.png` });
  await opening.click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Ouvrir le coffre/ })
    .click();
  await expect(page.getByText('+20 pièces')).toBeVisible();
  await page.screenshot({ path: `${dir}/${info.project.name}-3-coffre-ouvert.png` });
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(opening).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
