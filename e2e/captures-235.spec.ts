import { expect, test } from '@playwright/test';
import { newPlayer } from './players.ts';

/** Captures du glisser pour changer de classe : `CAPTURES_235=<dossier>` les écrit ; sans cette variable (CI), ignoré. */
const dir = process.env.CAPTURES_235;

test('captures : glisser pour changer de classe', async ({ browser }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  const page = await newPlayer(browser, `Léa${Date.now() % 10000}`, {});
  const name = info.project.name;
  const viewport = info.project.use.viewport;
  if (viewport) await page.setViewportSize(viewport);
  await page.goto('/jouer/entrainement/maths');
  const group = page.getByRole('group', { name: 'Classe' });
  await expect(group).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${dir}/${name}-1-avant.png` });
  const before = await group.innerText();
  // Glissement du pouce : événements tactiles synthétiques sur la page (même chemin que le doigt).
  const swipe = async (dx: number) => {
    await page.evaluate((d) => {
      const target = document.querySelector('main') ?? document.body;
      const touch = (x: number) => new Touch({ identifier: 1, target, clientX: x, clientY: 300 });
      const start = [touch(200)];
      target.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: start, changedTouches: start }));
      target.dispatchEvent(
        new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [touch(200 + d)] }),
      );
    }, dx);
    await page.waitForTimeout(500);
  };
  await swipe(-120);
  await page.screenshot({ path: `${dir}/${name}-2-glisse-gauche.png` });
  expect(await group.innerText()).not.toBe(before);
  await swipe(120);
  await page.screenshot({ path: `${dir}/${name}-3-glisse-droite.png` });
  expect(await group.innerText()).toBe(before);
});
