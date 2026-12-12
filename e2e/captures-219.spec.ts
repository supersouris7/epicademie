import { test, type Page } from '@playwright/test';
import type { Daily, WeekFire } from '../packages/shared/src/index.ts';
import { weekDays, weekOf } from '../packages/engine/src/index.ts';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures du menu « Aujourd'hui » et de l'ouverture du jour avec la ligne du feu de la semaine :
 * `CAPTURES_219=<dossier>` les écrit (vidéo de l'ouverture comprise) ; sans cette variable (CI), le test est ignoré.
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
  // 4 jours joués cette semaine, coffre du jour prêt : la 4e station s'allume sur l'onglet.
  const daily: Daily = {
    ...real,
    quests: real.quests.map((q) => ({ ...q, count: q.target, done: true })),
    chest: { ready: true, opened: false },
    fire: fireOf(real.day, 4),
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
  await tab.route('**/api/v1/profiles/*/daily/fire/catch-up', (route) =>
    route.fulfill({ json: { chests: [], weeks: [], steps: [] } }),
  );
  await tab.goto('/hub');
  // Ouverture du jour : la flamme rejoint sa 4e station sur la ligne.
  await tab.getByTestId('daily-opening').waitFor();
  await tab.waitForTimeout(2600);
  await tab.screenshot({ path: `${dir}/${info.project.name}-1-ouverture.png` });
  await tab.getByTestId('daily-opening').click();
  await tab.waitForTimeout(900);
  await tab.screenshot({ path: `${dir}/${info.project.name}-2-accueil.png`, fullPage: true });
  await tab
    .getByRole('navigation', { name: 'Menu principal' })
    .getByRole('button', { name: 'Missions', exact: true })
    .click();
  await tab.getByRole('region', { name: 'Feu de la semaine' }).waitFor();
  await tab.waitForTimeout(900);
  await tab.screenshot({ path: `${dir}/${info.project.name}-3-aujourdhui.png`, fullPage: true });
  const video = tab.video();
  await context.close();
  await video?.saveAs(`${dir}/${info.project.name}.webm`);
});
