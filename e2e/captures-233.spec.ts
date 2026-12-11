import { expect, test } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';
import { skipEmperor } from './heroSelect.ts';

/**
 * Captures de « Mon héros » dans le menu matière du Mode Histoire (encadré, puis choix ouvert) :
 * `CAPTURES_233=<dossier>` les écrit ; sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_233;

test('captures : mon héros au menu du Mode Histoire', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  const name = info.project.name;
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill('Léa');
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  await page.getByRole('button', { name: 'Histoire', exact: true }).click();
  const emperor = page.getByRole('dialog', { name: 'L’Empereur du Savoir' });
  await emperor
    .or(page.getByRole('button', { name: 'Maths', exact: true }))
    .first()
    .waitFor();
  if (await emperor.isVisible()) await skipEmperor(page);
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  const mine = page.getByRole('region', { name: 'Mon héros' });
  await expect(mine).toBeVisible();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${dir}/${name}-1-encadre.png` });
  // Côte à côte dès la tablette ; au-dessus de l'équipement sur smartphone.
  const a = (await mine.boundingBox())!;
  const b = (await page.getByRole('region', { name: 'Équipe-toi pour ce combat' }).boundingBox())!;
  if (name === 'smartphone') expect(a.y + a.height).toBeLessThanOrEqual(b.y + 1);
  else expect(a.x + a.width).toBeLessThanOrEqual(b.x + 1);

  await mine.getByRole('button', { name: /Changer de héros/ }).click();
  await expect(page.getByRole('dialog', { name: 'Choisis ton héros' })).toBeVisible();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${dir}/${name}-2-choix.png` });
  // Le choix couvre tout l'écran : rien du menu n'est atteignable derrière (points testés en haut, milieu et bas).
  const covered = await page.evaluate(() => {
    const dlg = document.querySelector('[role="dialog"][aria-modal="true"]')!;
    return [0.1, 0.5, 0.9].every((f) => {
      const hit = document.elementFromPoint(window.innerWidth / 2, window.innerHeight * f);
      return hit !== null && dlg.contains(hit);
    });
  });
  expect(covered).toBe(true);
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true);
  // Retour propre au menu.
  await page.getByRole('dialog', { name: 'Choisis ton héros' }).getByRole('button', { name: 'Retour' }).click();
  await expect(page.getByRole('dialog', { name: 'Choisis ton héros' })).toHaveCount(0);
  await expect(mine.getByRole('button', { name: /Changer de héros/ })).toBeFocused();
  await page.screenshot({ path: `${dir}/${name}-3-retour-menu.png` });
});
