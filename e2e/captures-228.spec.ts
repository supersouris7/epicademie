import { expect, test, type Page } from '@playwright/test';
import { newPlayer } from './players.ts';

/** Captures de démonstration (à la demande) : `CAPTURES_228=<dossier>`. */
const dir = process.env.CAPTURES_228;

async function answerOnce(page: Page, name: string): Promise<void> {
  const headers = { origin: new URL(page.url()).origin };
  const profiles = (await (await page.request.get('/api/v1/profiles')).json()) as { id: string; name: string }[];
  const profileId = profiles.find((p) => p.name === name)?.id;
  const created = await page.request.post('/api/v1/sessions', {
    headers,
    data: { profileId, mode: 'entrainement', subject: 'maths', chapterId: 'm5-calcul', skillId: 'm5-tables' },
  });
  const { id } = (await created.json()) as { id: string };
  await page.request.post(`/api/v1/sessions/${id}/answers`, {
    headers,
    data: {
      skillId: 'm5-tables',
      level: 1,
      seed: 1,
      variant: false,
      response: { kind: 'number', text: '0' },
      durationMs: 2000,
      attempt: 1,
    },
  });
  await page.request.post(`/api/v1/sessions/${id}/finish`, { headers });
}

test('captures de démonstration', async ({ browser }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(240_000);
  const n = info.project.name;
  const suffix = Date.now() % 10000;
  const family: { email?: string } = {};
  const lea = await newPlayer(browser, `Léa${suffix}`, family);
  const tom = await newPlayer(browser, `Tom${suffix}`, family);
  await answerOnce(lea, `Léa${suffix}`);
  await answerOnce(tom, `Tom${suffix}`);
  for (const [who, page] of [
    ['lea', lea],
    ['tom', tom],
  ] as const) {
    await page.goto('/jour');
    await expect(page.getByRole('region', { name: 'Feu de la semaine' })).toBeVisible();
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${dir}/${n}-serie-${who}.png` });
  }
  const shots: [string, string][] = [
    ['entrainement', '/jouer/entrainement'],
    ['histoire', '/jouer/boss'],
    ['chrono', '/partie/defi/chrono/maths'],
    ['boss-chapitres', '/jouer/boss/maths'],
    ['notions', '/jouer/entrainement/maths/m5-calcul'],
  ];
  for (const [label, url] of shots) {
    await lea.goto(url);
    await lea.waitForTimeout(1500);
    if (label === 'boss-chapitres') {
      await lea.mouse.click(20, 20);
      await lea.waitForTimeout(1500);
    }
    await lea.screenshot({ path: `${dir}/${n}-${label}.png` });
  }
  await lea.goto('/jouer/entrainement');
  await lea.getByRole('button', { name: /Voir tous les titres/ }).click();
  await lea.waitForTimeout(1800);
  await lea.screenshot({ path: `${dir}/${n}-titres.png` });
  // Tablette tenue en portrait.
  if (n === 'tablette') {
    await lea.setViewportSize({ width: 810, height: 1080 });
    for (const [label, url] of shots.slice(3)) {
      await lea.goto(url);
      await lea.waitForTimeout(1500);
      if (label === 'boss-chapitres') {
        await lea.mouse.click(20, 20);
        await lea.waitForTimeout(1500);
      }
      await lea.screenshot({ path: `${dir}/${n}-portrait-${label}.png` });
    }
  }
});
