import { test, type Page } from '@playwright/test';
import type { Daily } from '../packages/shared/src/index.ts';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures du menu « Aujourd'hui » et de l'ouverture du jour avec la barre de la série : `CAPTURES_219=<dossier>`
 * les écrit (vidéo de l'ouverture comprise) ; sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_219;

async function readDaily(page: Page): Promise<Daily> {
  const profiles = (await (await page.request.get('/api/v1/profiles')).json()) as { id: string }[];
  return (await (await page.request.get(`/api/v1/profiles/${profiles[0]?.id}/daily`)).json()) as Daily;
}

test('captures : onglet « Aujourd’hui » et ouverture du jour', async ({ page, browser }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Auj${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  const real = await readDaily(page);
  // 4 jours d'affilée, coffre du jour prêt : la pastille jaune s'allume sur l'onglet.
  const daily: Daily = {
    ...real,
    quests: real.quests.map((q) => ({ ...q, count: q.target, done: true })),
    chest: { ready: true, opened: false },
    streak: {
      days: 4,
      chests: [
        { days: 4, granted: true, opened: true },
        { days: 7, granted: false, opened: false },
      ],
    },
  };
  const state = await page.context().storageState();
  const context = await browser.newContext({
    viewport: page.viewportSize()!,
    storageState: state,
    recordVideo: { dir: `${dir}/tmp`, size: page.viewportSize()! },
  });
  const tab = await context.newPage();
  // L'ouverture du jour n'a pas encore été vue sur cet appareil.
  await tab.addInitScript(() => {
    for (const key of Object.keys(localStorage)) if (key.startsWith('epicademie.flamme.')) localStorage.removeItem(key);
  });
  await tab.route('**/api/v1/profiles/*/daily', (route) => route.fulfill({ json: daily }));
  await tab.route('**/api/v1/profiles/*/daily/streak/catch-up', (route) =>
    route.fulfill({ json: { chests: [], keys: [] } }),
  );
  await tab.goto('/hub');
  // Ouverture du jour : la barre de la série avance jusqu'au 4e jour.
  await tab.getByTestId('daily-opening').waitFor();
  await tab.waitForTimeout(3200);
  await tab.screenshot({ path: `${dir}/${info.project.name}-1-ouverture.png` });
  await tab.getByTestId('daily-opening').click();
  await tab.waitForTimeout(900);
  await tab.screenshot({ path: `${dir}/${info.project.name}-2-accueil.png`, fullPage: true });
  await tab
    .getByRole('navigation', { name: 'Menu principal' })
    .getByRole('button', { name: 'Missions', exact: true })
    .click();
  await tab.getByRole('region', { name: 'Série quotidienne' }).waitFor();
  await tab.waitForTimeout(900);
  await tab.screenshot({ path: `${dir}/${info.project.name}-3-aujourdhui.png`, fullPage: true });
  const video = tab.video();
  await context.close();
  await video?.saveAs(`${dir}/${info.project.name}.webm`);
});
