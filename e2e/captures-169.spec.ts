import { expect, test } from '@playwright/test';
import { newPlayer } from './players.ts';

/**
 * Captures de la barre du joueur (avatar + pseudo de 20 caractères, pièces et diamants à droite sur la ligne du
 * pseudo, niveau et barre d'XP sur toute la largeur dessous sur téléphone ; une ligne avec l'XP au centre sur
 * tablette et PC), avec de grands montants (99 999 pièces, 99 999 diamants) :
 * `CAPTURES_169=<dossier>` les écrit ; sans cette variable (CI), le test est ignoré.
 * Un projet Playwright = un profil (tablette, smartphone, ordinateur-tv) ; le smartphone est ramené à 360×740.
 */
const dir = process.env.CAPTURES_169;

test('captures : barre du joueur', async ({ browser }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(240_000);
  const page = await newPlayer(browser, 'Maximilien-Alexandre', {});
  const name = info.project.name;
  if (name === 'smartphone') await page.setViewportSize({ width: 360, height: 740 });
  else {
    const viewport = info.project.use.viewport;
    if (viewport) await page.setViewportSize(viewport);
  }
  // Grands montants (affichage seulement).
  await page.route(/\/api\/v1\/profiles(\/[^/]+)?$/, async (route) => {
    const body = (await (await route.fetch()).json()) as
      { coins: number; diamonds: number } | { coins: number; diamonds: number }[];
    const rich = (p: { coins: number; diamonds: number }) => ({ ...p, coins: 99_999, diamonds: 99_999 });
    await route.fulfill({ json: Array.isArray(body) ? body.map(rich) : rich(body) });
  });
  await page.goto('/hub');
  const player = page.getByRole('group', { name: 'Mon joueur' });
  await expect(player).toContainText('Maximilien-Alexandre');
  await expect(player.getByLabel(/ pièces$/)).toHaveAccessibleName('99999 pièces');
  await expect(player.getByLabel(/ diamants?$/)).toHaveAccessibleName('99999 diamants');
  await page.waitForTimeout(500);
  await page.screenshot({
    path: `${dir}/${name}-barre-joueur.png`,
    clip: { x: 0, y: 0, width: page.viewportSize()!.width, height: 260 },
  });
});
