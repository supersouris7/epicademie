import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { test, type Page } from '@playwright/test';
import type { Daily } from '../packages/shared/src/index.ts';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures et vidéo des éclairs du coffre fermé : `CAPTURES_195=<dossier>` les écrit (profil
 * smartphone, deux tailles d'écran, deux raretés) ; sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_195;
/** Encodeur fourni avec Playwright : coupe le chargement de l'accueil au début des vidéos. */
const FFMPEG = `${homedir()}/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux`;
const SCREENS = {
  smartphone: { width: 412, height: 915 },
  'ordinateur-tv': { width: 1920, height: 1080 },
} as const;

async function readDaily(page: Page): Promise<Daily> {
  const headers = { origin: new URL(page.url()).origin };
  const profiles = (await (await page.request.get('/api/v1/profiles', { headers })).json()) as { id: string }[];
  return (await (await page.request.get(`/api/v1/profiles/${profiles[0]?.id}/daily`)).json()) as Daily;
}

test('captures : éclairs du coffre fermé', async ({ page, browser }, info) => {
  test.skip(!dir || info.project.name !== 'smartphone', 'captures à la demande');
  test.setTimeout(180_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Ecl${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  const real = await readDaily(page);
  const state = await page.context().storageState();
  const daily: Daily = {
    ...real,
    quests: real.quests.map((q) => ({ ...q, count: q.target, done: true })),
    chest: { ready: true, opened: false },
  };

  for (const [screen, viewport] of Object.entries(SCREENS)) {
    for (const rarity of ['rare', 'legendaire'] as const) {
      const context = await browser.newContext({
        viewport,
        storageState: state,
        isMobile: screen === 'smartphone',
        hasTouch: screen === 'smartphone',
        recordVideo: { dir: `${dir}/tmp`, size: viewport },
      });
      const tab = await context.newPage();
      const born = Date.now();
      await tab.route('**/api/v1/profiles/*/daily', (route) => route.fulfill({ json: daily }));
      await tab.route('**/api/v1/profiles/*/daily/chest', (route) =>
        route.fulfill({
          json: { chest: { items: { indice: 1 }, coins: 20, diamonds: 0, hero: null, rarity }, daily },
        }),
      );
      await tab.goto('/hub');
      await tab.getByRole('button', { name: 'Ouvrir le coffre du jour' }).click();
      await tab.getByRole('button', { name: 'Ouvrir le coffre', exact: true }).waitFor();
      const shown = (Date.now() - born) / 1000;
      // Quatre captures prises pendant une frappe (le canvas porte alors des éclairs), espacées.
      for (let k = 1; k <= 4; k++) {
        await tab.waitForTimeout(500);
        await tab.waitForFunction(() => {
          const canvas = document.querySelector<HTMLCanvasElement>('[data-testid="chest-bolts"]');
          const probe = document.createElement('canvas');
          probe.width = 90;
          probe.height = 160;
          const ctx = probe.getContext('2d');
          if (!canvas || !ctx) return false;
          ctx.drawImage(canvas, 0, 0, 90, 160);
          const data = ctx.getImageData(0, 0, 90, 40).data;
          let lit = 0;
          for (let i = 3; i < data.length; i += 4) if ((data[i] ?? 0) > 200) lit++;
          return lit > 60;
        });
        await tab.screenshot({ path: `${dir}/${screen}-${rarity}-${k}.png`, scale: 'css' });
      }
      await tab.waitForTimeout(500);
      const video = tab.video();
      await context.close();
      const raw = `${dir}/tmp/${screen}-${rarity}.webm`;
      await video?.saveAs(raw);
      execFileSync(FFMPEG, [
        '-loglevel',
        'error',
        '-y',
        '-ss',
        String(Math.max(0, shown - 0.2)),
        '-i',
        raw,
        '-t',
        '5',
        `${dir}/${screen}-${rarity}.webm`,
      ]);
    }
  }
});
