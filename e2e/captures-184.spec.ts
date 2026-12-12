import { expect, test, type Page } from '@playwright/test';
import type { Chest, Daily, WeekFire } from '../packages/shared/src/index.ts';
import { weekDays, weekOf } from '../packages/engine/src/index.ts';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures de l'écran d'ouverture « Feu de la semaine » (plein écran, fond des menus, flamme qui naît au
 * centre puis rejoint sa place sur la ligne) : `CAPTURES_184=<dossier>` les écrit, une par profil (tablette
 * et smartphone) ; sans cette variable (CI), le test est ignoré.
 */

/** Feu de la semaine simulé : `logs` jours joués (les premiers de la semaine). */
function fireOf(day: string, logs: number): WeekFire {
  const week = weekOf(day);
  return {
    week: week[0] ?? day,
    days: weekDays(week, new Set(week.slice(0, logs))),
    logs,
    steps: ([2, 4, 7] as const).map((rank) => ({
      days: rank,
      granted: logs >= rank,
      opened: rank === 4 ? logs >= rank : true,
      item: rank === 7 && logs >= rank ? 'soin' : null,
    })),
  };
}
const dir = process.env.CAPTURES_184;

async function readDaily(page: Page): Promise<Daily> {
  const profiles = (await (await page.request.get('/api/v1/profiles')).json()) as { id: string }[];
  return (await (await page.request.get(`/api/v1/profiles/${profiles[0]?.id}/daily`)).json()) as Daily;
}

/** Feu de la semaine simulé : `logs` jours joués, et les coffres de flamme rattrapés à montrer. */
async function mockFire(page: Page, logs: number, chests: Chest[] = []) {
  const real = await readDaily(page);
  await page.route('**/api/v1/profiles/*/daily', (route) => {
    return route.fulfill({ json: { ...real, fire: fireOf(real.day, logs) } satisfies Daily });
  });
  await page.route('**/api/v1/profiles/*/daily/fire/catch-up', (route) =>
    route.fulfill({ json: { chests, weeks: chests.map(() => weekOf(real.day)[0]!), steps: [] } }),
  );
  await page.route('**/api/v1/profiles/*/daily/fire/seen', (route) => route.fulfill({ status: 204 }));
  // L'ouverture du jour n'a pas encore été vue sur cet appareil.
  await page.addInitScript(() => {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith('epicademie.flamme.')) localStorage.removeItem(key);
    }
  });
}

test('captures : ouverture « Feu de la semaine », jour sans récompense et 4e jour avec coffre', async ({
  page,
}, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Feu${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);

  // Jour sans récompense : 5 jours joués, la flamme rejoint sa station sur la ligne, puis un toucher pour jouer.
  await mockFire(page, 5);
  await page.goto('/hub');
  const opening = page.getByTestId('daily-opening');
  await opening.waitFor();
  await expect(opening.getByTestId('opening-flame')).toBeVisible();
  await expect(opening.locator('[data-testid="week-station"]')).toHaveCount(7);
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${dir}/${info.project.name}-1-ouverture-5-jours.png` });
  await opening.click();
  await expect(opening).toHaveCount(0);

  // 4e jour : le coffre de flamme rattrapé s'ouvre depuis l'ouverture, puis retour au jeu.
  const won: Chest = {
    rarity: 'epique',
    startRarity: 'epique',
    from: 'Feu de la semaine',
    items: { indice: 1 },
    coins: 65,
    diamonds: 0,
    hero: null,
  };
  await mockFire(page, 4, [won]);
  await page.goto('/hub');
  await opening.waitFor();
  await expect(opening.getByTestId('opening-flame')).toBeVisible();
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${dir}/${info.project.name}-2-ouverture-4e-jour.png` });
  await opening.click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Ouvrir le coffre/ })
    .click();
  await expect(page.getByText('+65 pièces')).toBeVisible();
  await page.screenshot({ path: `${dir}/${info.project.name}-3-coffre-ouvert.png` });
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(opening).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
