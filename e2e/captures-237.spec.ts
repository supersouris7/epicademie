import { expect, test } from '@playwright/test';
import { fmt, generate } from '../packages/content/src/index.ts';
import { newPlayer } from './players.ts';

/** Captures du calendrier des activités (onglet Missions) : `CAPTURES_237=<dossier>` les écrit ; sans cette variable (CI), ignoré. */
const dir = process.env.CAPTURES_237;

test('captures : calendrier des activités', async ({ browser }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  const name = info.project.name;
  const page = await newPlayer(browser, `Léa${Date.now() % 10000}`, {});
  // Une série réussie aujourd'hui : le jour est joué (le calendrier le marque d'un feu).
  const headers = { origin: new URL(page.url()).origin };
  const profiles = (await (await page.request.get('/api/v1/profiles')).json()) as { id: string }[];
  const profileId = profiles[0]?.id;
  const skillId = 'm5-tables';
  const created = await page.request.post('/api/v1/sessions', {
    headers,
    data: { profileId, mode: 'entrainement', subject: 'maths', chapterId: 'm5-calcul', skillId },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()) as { id: string };
  const { answer } = generate(skillId, 1, 1);
  if (answer.kind !== 'number') throw new Error('réponse attendue : nombre');
  const response = { kind: 'number', text: fmt(answer.value).replace('−', '-').replace(/\s/g, '') };
  const answered = await page.request.post(`/api/v1/sessions/${id}/answers`, {
    headers,
    data: { skillId, level: 1, seed: 1, variant: false, response, durationMs: 2000, attempt: 1 },
  });
  expect(answered.status()).toBe(200);
  expect((await page.request.post(`/api/v1/sessions/${id}/finish`, { headers })).status()).toBe(200);

  const viewport = info.project.use.viewport;
  if (viewport) await page.setViewportSize(viewport);
  await page.goto('/jour');
  const days = page.getByRole('list', { name: 'Jours du mois' });
  await expect(days).toBeVisible();
  await expect(days.getByRole('listitem', { name: /aujourd’hui/ })).toHaveAccessibleName(/joué/);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${dir}/${name}-1-missions.png`, fullPage: true });
  await days.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${dir}/${name}-2-calendrier.png` });
  await page.getByRole('button', { name: 'Mois précédent' }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${dir}/${name}-3-mois-precedent.png`, fullPage: true });
});
