import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import type { Daily, WeekFire } from '../packages/shared/src/index.ts';
import { weekDays, weekOf } from '../packages/engine/src/index.ts';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures et vidéos de l’ouverture des coffres (échelle unique de matières) : `CAPTURES_199=<dossier>` les
 * écrit (téléphone et ordinateur-télé) ; sans cette variable (CI), le test est ignoré. Les réponses du
 * serveur sont simulées : montée forcée (bronze → or), série de 3 coffres, paliers de matière et de classe.
 */
const dir = process.env.CAPTURES_199;
/** Encodeur fourni avec Playwright : coupe le chargement de l'accueil au début des vidéos. */
const FFMPEG = `${homedir()}/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux`;
const SCREENS = {
  telephone: { width: 412, height: 915 },
  'ordinateur-tv': { width: 1920, height: 1080 },
} as const;

type Screen = keyof typeof SCREENS;
const CHEST = { items: {}, diamonds: 0, hero: null, from: 'Toutes les matières · 5e' } as const;

async function readDaily(page: Page): Promise<Daily> {
  const headers = { origin: new URL(page.url()).origin };
  const profiles = (await (await page.request.get('/api/v1/profiles', { headers })).json()) as { id: string }[];
  return (await (await page.request.get(`/api/v1/profiles/${profiles[0]?.id}/daily`)).json()) as Daily;
}
async function readDaily(page: Page): Promise<Daily> {
  const headers = { origin: new URL(page.url()).origin };
  const profiles = (await (await page.request.get('/api/v1/profiles', { headers })).json()) as { id: string }[];
  return (await (await page.request.get(`/api/v1/profiles/${profiles[0]?.id}/daily`)).json()) as Daily;
}

/** Feu de la semaine simulé : `logs` jours joués ; `pending` : étape coffre gagnée mais pas ouverte. */
function fireOf(day: string, logs: number, pending: readonly number[] = []): WeekFire {
  const week = weekOf(day);
  return {
    week: week[0] ?? day,
    days: weekDays(week, new Set(week.slice(0, logs))),
    logs,
    steps: ([2, 4, 7] as const).map((rank) => ({
      days: rank,
      granted: logs >= rank,
      opened: rank === 4 ? logs >= rank && !pending.includes(rank) : true,
      item: rank === 7 && logs >= rank ? 'soin' : null,
    })),
  };
}

/** Ouvre un contexte enregistré en vidéo (écran donné), avec la session de la famille créée. */
async function recorded(browser: Browser, state: Awaited<ReturnType<BrowserContext['storageState']>>, screen: Screen) {
  const viewport = SCREENS[screen];
  const context = await browser.newContext({
    viewport,
    storageState: state,
    isMobile: screen === 'telephone',
    hasTouch: screen === 'telephone',
    recordVideo: { dir: `${dir}/tmp`, size: viewport },
  });
  return { context, tab: await context.newPage(), born: Date.now() };
}

/** Ferme le contexte et garde ~8 s de vidéo à partir de l'écran du coffre. */
async function keepVideo(tab: Page, born: number, shown: number, name: string) {
  const video = tab.video();
  await tab.context().close();
  const raw = `${dir}/tmp/${name}.webm`;
  await video?.saveAs(raw);
  const from = Math.max(0, shown - born / 1000 - 0.2);
  execFileSync(FFMPEG, [
    '-loglevel',
    'error',
    '-y',
    '-ss',
    String(from),
    '-i',
    raw,
    '-t',
    '8.5',
    `${dir}/${name}.webm`,
  ]);
}

/** Écran du jour : les quêtes sont faites, le coffre du jour attend (réponse simulée à l'ouverture). */
async function mockDailyChest(tab: Page, daily: Daily, chest: object) {
  const ready: Daily = {
    ...daily,
    quests: daily.quests.map((q) => ({ ...q, count: q.target, done: true })),
    chest: { ready: true, opened: false },
  };
  await tab.route('**/api/v1/profiles/*/daily', (route) => route.fulfill({ json: ready }));
  await tab.route('**/api/v1/profiles/*/daily/chest', (route) =>
    route.fulfill({ json: { chest, daily: { ...ready, chest: { ready: true, opened: true } } } }),
  );
}

test('captures : coffres à échelle unique, montée, série et chemins', async ({ page, browser }, info) => {
  test.skip(!dir || info.project.name !== 'smartphone', 'captures à la demande');
  test.setTimeout(300_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Cof${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  const daily = await readDaily(page);
  const state = await page.context().storageState();

  for (const screen of Object.keys(SCREENS) as Screen[]) {
    // 1. Montée forcée : bronze → or (deux crans), coffre du jour.
    {
      const { tab, born } = await recorded(browser, state, screen);
      await mockDailyChest(tab, daily, {
        rarity: 'epique',
        startRarity: 'commun',
        items: { soin: 1 },
        coins: 65,
        diamonds: 1,
        hero: null,
      });
      await tab.goto('/hub');
      await tab.goto('/jour');
      await tab.getByRole('button', { name: 'Ouvrir le coffre du jour' }).click();
      const chest = tab.getByRole('dialog').getByRole('button', { name: /Ouvrir le coffre/ });
      await chest.waitFor();
      const shown = Date.now() / 1000;
      await tab.waitForTimeout(2600);
      await tab.screenshot({ path: `${dir}/${screen}-montee-1-attente.png`, scale: 'css' });
      await chest.click();
      await tab.getByText('Il devient un coffre d’ARGENT !').waitFor();
      await tab.screenshot({ path: `${dir}/${screen}-montee-2-argent.png`, scale: 'css' });
      await tab.getByText('Il devient un coffre d’OR !').waitFor();
      await tab.screenshot({ path: `${dir}/${screen}-montee-3-or.png`, scale: 'css' });
      await tab.getByRole('dialog', { name: 'Coffre d’or' }).waitFor();
      await tab.waitForTimeout(2200);
      await tab.screenshot({ path: `${dir}/${screen}-montee-4-ouvert.png`, scale: 'css' });
      await keepVideo(tab, born, shown, `${screen}-montee`);
    }

    // 2. Série de 3 coffres de classe : un seul à la fois, le compteur sous le coffre.
    {
      const { tab, born } = await recorded(browser, state, screen);
      const rewards = [{ kind: 'classe', target: '5e', tier: 'bronze', chestPending: true, titlePending: false }];
      const chests = [
        { ...CHEST, rarity: 'commun', startRarity: 'commun', coins: 20 },
        { ...CHEST, rarity: 'rare', startRarity: 'commun', items: { bouclier: 1 }, coins: 35 },
        { ...CHEST, rarity: 'commun', startRarity: 'commun', coins: 20 },
      ];
      await tab.route('**/api/v1/profiles/*/mastery-rewards', (route) => route.fulfill({ json: rewards }));
      await tab.route('**/api/v1/profiles/*/mastery-rewards/collect', (route) => {
        rewards[0]!.chestPending = false;
        return route.fulfill({ json: { rewards: [{ kind: 'classe', target: '5e', tier: 'bronze' }], chests } });
      });
      await tab.goto('/jouer/entrainement');
      const path = tab.getByRole('list', { name: 'Chemin des matières' });
      await expect(path).toContainText('3 coffres de bronze');
      await tab.waitForTimeout(1800);
      await path.getByTestId('chest-reward').evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await tab.waitForTimeout(600);
      await tab.screenshot({ path: `${dir}/${screen}-chemin-classe.png`, scale: 'css' });
      await path.getByTestId('chest-reward').click();
      const first = tab.getByRole('dialog').getByRole('button', { name: /Ouvrir le coffre/ });
      await first.waitFor();
      const shown = Date.now() / 1000;
      await tab.waitForTimeout(1600);
      await tab.screenshot({ path: `${dir}/${screen}-serie-1-compteur.png`, scale: 'css' });
      for (let k = 0; k < 3; k++) {
        await tab
          .getByRole('dialog')
          .getByRole('button', { name: /Ouvrir le coffre/ })
          .click();
        await tab.getByRole('button', { name: 'Continuer' }).waitFor();
        await tab.waitForTimeout(k === 0 ? 1100 : 700);
        if (k === 0) await tab.screenshot({ path: `${dir}/${screen}-serie-2-ouvert.png`, scale: 'css' });
        await tab.getByRole('button', { name: 'Continuer' }).click();
        await tab.waitForTimeout(500);
      }
      await keepVideo(tab, born, shown, `${screen}-serie`);
    }

    // 3. Ligne du feu de la semaine et chemin d'une matière (« 2 coffres d'argent »).
    {
      const { context, tab } = await recorded(browser, state, screen);
      await tab.route('**/api/v1/profiles/*/daily', (route) =>
        route.fulfill({
          json: {
            ...daily,
            fire: fireOf(daily.day, 4, [4]),
          } satisfies Daily,
        }),
      );
      await tab.route('**/api/v1/profiles/*/daily/fire/catch-up', (route) =>
        route.fulfill({ json: { chests: [], weeks: [], steps: [] } }),
      );
      await tab.goto('/hub');
      const opening = tab.getByTestId('daily-opening');
      if (await opening.isVisible().catch(() => false)) await opening.click();
      await tab.waitForTimeout(1200);
      await tab.screenshot({ path: `${dir}/${screen}-feu-semaine.png`, scale: 'css' });
      const rewards = [
        { kind: 'matiere', target: 'maths:5e', tier: 'bronze', chestPending: false, titlePending: false },
      ];
      await tab.route('**/api/v1/profiles/*/mastery-rewards', (route) => route.fulfill({ json: rewards }));
      await tab.goto('/jouer/entrainement/maths?classe=5e');
      const chapters = tab.getByRole('list', { name: 'Chemin des chapitres' });
      await expect(chapters).toContainText('2 coffres d’argent');
      await tab.waitForTimeout(1800);
      await chapters.getByTestId('chest-reward').evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await tab.waitForTimeout(600);
      await tab.screenshot({ path: `${dir}/${screen}-chemin-matiere.png`, scale: 'css' });
      await context.close();
    }
  }
});
