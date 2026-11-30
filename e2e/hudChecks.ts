import { expect, type Page } from '@playwright/test';

/** Sortie d'une partie : Pause, « Quitter … » dans le menu, puis confirmation. */
export async function quitFromPause(page: Page, quit: string): Promise<void> {
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('alertdialog', { name: 'Pause' }).getByRole('button', { name: quit }).click();
  await page.waitForTimeout(700); // anti double-toucher
  await page
    .getByRole('alertdialog', { name: `${quit} ?` })
    .getByRole('button', { name: quit })
    .click();
}

/** Les répliques de combat s'affichent sous le HUD : ni ses boutons ni les objets ne sont couverts. */
export async function expectQuipsUnderHud(page: Page): Promise<void> {
  const quips = page.locator('[data-quips] > div');
  await expect(quips.first()).toBeVisible();
  const frame = (await page.locator('[data-hud]').boundingBox())!;
  // Elles glissent à leur place en arrivant : on attend la position finale.
  for (const quip of await quips.all()) {
    await expect
      .poll(async () => (await quip.boundingBox())?.y ?? 0)
      .toBeGreaterThanOrEqual(frame.y + frame.height - 1);
  }
}

/**
 * Règles du HUD, sur tous les appareils : en haut de l'écran ; aucun bouton « Quitter » ; Pause (cible
 * ≥ 44 px) en bas à droite du HUD, le drapeau de signalement à sa gauche ; équipements en bas à gauche.
 */
export async function expectHud(
  page: Page,
  { flag = true, equipment = false }: { flag?: boolean; equipment?: boolean } = {},
): Promise<void> {
  const hud = page.locator('[data-hud]');
  const pause = hud.getByRole('button', { name: 'Pause' });
  await expect(pause).toBeVisible();
  await expect(page.getByRole('button', { name: /^Quitter/ })).toHaveCount(0);
  const width = page.viewportSize()!.width;
  // Rien ne dépasse en largeur (sinon le téléphone dézoome et les boutons se déplacent).
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  const frame = (await hud.boundingBox())!;
  const box = (await pause.boundingBox())!;
  expect(frame.y).toBeLessThanOrEqual(20);
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(Math.abs(box.x + box.width - (frame.x + frame.width))).toBeLessThanOrEqual(1);
  expect(Math.abs(box.y + box.height - (frame.y + frame.height))).toBeLessThanOrEqual(1);
  // Rien ne le recouvre.
  await pause.click({ trial: true });
  if (flag) {
    const report = hud.getByRole('button', { name: 'Signaler cette question' });
    await expect(report).toBeVisible();
    const side = (await report.boundingBox())!;
    expect(side.height).toBeGreaterThanOrEqual(44);
    expect(Math.abs(side.x + side.width - box.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(side.y - box.y)).toBeLessThanOrEqual(1);
  }
  if (equipment) {
    const items = (await hud.getByLabel('Objets équipés').boundingBox())!;
    expect(Math.abs(items.x - frame.x)).toBeLessThanOrEqual(1);
    expect(items.x + items.width).toBeLessThan(box.x);
    expect(Math.abs(items.y + items.height / 2 - (box.y + box.height / 2))).toBeLessThanOrEqual(2);
  }
}
