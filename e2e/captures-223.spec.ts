import { test } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';
import { mockMedals } from './medals.ts';

/**
 * Captures de l'écran d'avant-défi (Contre-la-montre, Survie) : `CAPTURES_223=<dossier>` les écrit (vidéo comprise) ;
 * sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_223;

test('captures : écran d’avant-défi', async ({ page, browser }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Defi${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  const context = await browser.newContext({
    viewport: page.viewportSize()!,
    storageState: await page.context().storageState(),
    recordVideo: { dir: `${dir}/tmp-${info.project.name}`, size: page.viewportSize()! },
  });
  const tab = await context.newPage();
  await mockMedals(tab, 5);
  await tab.route('**/api/v1/profiles/*/defi-records', (route) =>
    route.fulfill({ json: [{ mode: 'chrono', subject: 'maths', grade: '5e', points: 1240 }] }),
  );
  const name = info.project.name;
  await tab.goto('/partie/defi/chrono/maths');
  await tab.getByRole('button', { name: /C’est parti/ }).waitFor();
  await tab.waitForTimeout(1500);
  await tab.screenshot({ path: `${dir}/${name}-1-chrono.png` });
  await tab.goto('/partie/defi/survie/maths');
  await tab.getByRole('button', { name: /C’est parti/ }).waitFor();
  await tab.waitForTimeout(1500);
  await tab.screenshot({ path: `${dir}/${name}-2-survie.png` });
  // Vidéo : décompte à vitesse réelle, jusqu'à la partie.
  await tab.getByRole('button', { name: /C’est parti/ }).click();
  await tab.waitForTimeout(250);
  await tab.screenshot({ path: `${dir}/${name}-3-decompte.png` });
  await tab.waitForTimeout(2500);
  // Photo du « GO ! » : le compte à rebours est ralenti (délais ×5) le temps de la prise.
  await tab.goto('/partie/defi/survie/maths');
  await tab.evaluate(() => {
    const original = window.setTimeout.bind(window);
    window.setTimeout = ((fn: () => void, ms?: number) => original(fn, (ms ?? 0) * 5)) as typeof window.setTimeout;
  });
  await tab.getByRole('button', { name: /C’est parti/ }).click();
  await tab.getByTestId('compte-a-rebours').getByText('GO !').first().waitFor();
  await tab.waitForTimeout(500);
  await tab.screenshot({ path: `${dir}/${name}-4-go.png` });
  await context.close();
});
