import { expect, type Page } from '@playwright/test';

/** Téléphone tenu droit : Pause, drapeau et équipements ne sont plus dans le HUD mais dans l'onglet du menu. */
export const isPhonePortrait = (page: Page): boolean => {
  const { width, height } = page.viewportSize()!;
  return width <= 640 && height > width;
};

/** Ouvre le menu de la barre d'outils quand il existe et n'est pas déjà ouvert (sinon, Pause est dans le HUD). */
export async function openGameMenu(page: Page): Promise<void> {
  const tab = page.getByRole('tab', { name: /^(Équipement|Menu)$/ });
  // Attend l'un ou l'autre : le menu se monte juste après le HUD.
  await expect(tab.or(page.getByRole('button', { name: 'Pause' })).first()).toBeVisible();
  if ((await tab.count()) > 0 && (await tab.getAttribute('aria-selected')) !== 'true') await tab.click();
}

/** Sortie d'une partie : Pause, « Quitter … » dans le menu, puis confirmation. */
export async function quitFromPause(page: Page, quit: string): Promise<void> {
  await openGameMenu(page);
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('alertdialog', { name: 'Pause' }).getByRole('button', { name: quit }).click();
  await page.waitForTimeout(700); // anti double-toucher
  await page
    .getByRole('alertdialog', { name: `${quit} ?` })
    .getByRole('button', { name: quit })
    .click();
}

/**
 * Animation d'un coup : la scène (répliques comprises) prend la place de l'énoncé, sous le HUD
 * dont la Pause reste à l'écran, sans saisie possible ; puis l'énoncé revient.
 */
export async function expectSceneUnderHud(page: Page): Promise<void> {
  const scene = page.getByTestId('battle-scene');
  await expect(scene).toBeVisible();
  // Mesures prises d'un seul coup : la scène ne dure qu'un instant.
  const during = await page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)?.getBoundingClientRect();
    return {
      hud: box('[data-hud]')!.bottom,
      scene: box('[data-testid="battle-scene"]')?.top,
      quips: box('[data-testid="battle-scene"] [data-quips]')?.top,
      inputs: document.querySelectorAll('main h1, [role="tabpanel"]').length,
    };
  });
  expect(during.scene).toBeGreaterThanOrEqual(during.hud - 1);
  expect(during.quips).toBeGreaterThanOrEqual(during.hud - 1);
  expect(during.inputs).toBe(0);
  await expect(page.getByRole('button', { name: 'Pause' })).toBeInViewport({ ratio: 1 });
  await expect(scene).toHaveCount(0);
  await expect(page.locator('main[data-turn] h1')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('[data-quips]')).toHaveCount(0);
}

/** Dernière vie : portraits en alerte rouge dans le HUD, sans symbole sur les vies. */
export async function expectLastLife(page: Page, portraits: number): Promise<void> {
  await expect(page.locator('[data-danger-halo]')).toHaveCount(portraits);
  await expect(page.locator('[data-danger-halo]').first()).toBeInViewport();
  await expect(page.locator('[data-hud] [data-alert-symbol]')).toHaveCount(0);
}

/** L'énoncé entier à l'écran, sans rien par-dessus. */
export const hiddenStatement = (page: Page) =>
  page.locator('main h1').evaluate((title) => {
    const r = title.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) return 'hors de l’écran';
    for (const [x, y] of [
      [r.left + 4, r.top + 4],
      [r.right - 4, r.top + 4],
      [r.left + 4, r.bottom - 4],
      [r.left + r.width / 2, r.top + r.height / 2],
    ] as const) {
      if (!title.contains(document.elementFromPoint(x, y))) return 'recouvert';
    }
    return '';
  });

/**
 * Téléphone : tous les équipements sur une ligne, même hauteur (≥ 44 px), même ligne de base, espacés
 * régulièrement ; ni contour épais ni ombre portée qui dépasserait de la ligne du HUD.
 */
async function expectAlignedItems(page: Page): Promise<void> {
  const items = await page.locator('[data-hud] [aria-label="Objets équipés"] > *').evaluateAll((slots) =>
    slots.map((slot) => {
      const r = slot.getBoundingClientRect();
      const css = getComputedStyle(slot);
      return {
        left: r.left,
        right: r.right,
        top: r.top,
        width: r.width,
        height: r.height,
        style: `${css.borderTopWidth} ${css.borderTopLeftRadius}`,
        // Ombre portée : non interne et décalée vers le bas.
        drop: css.boxShadow.split(/,(?![^(]*\))/).some((s) => !s.includes('inset') && /\) 0px [1-9]/.test(s)),
      };
    }),
  );
  const first = items[0]!;
  for (const [i, item] of items.entries()) {
    expect(item.height).toBeGreaterThanOrEqual(43.5);
    expect(item.width).toBeGreaterThanOrEqual(43.5);
    expect(Math.abs(item.height - first.height)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(item.top - first.top)).toBeLessThanOrEqual(0.5);
    expect(item.style).toBe(first.style);
    expect(item.drop).toBe(false);
    if (i > 1) {
      const gap = item.left - items[i - 1]!.right;
      expect(Math.abs(gap - (items[1]!.left - first.right))).toBeLessThanOrEqual(0.5);
    }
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
  if (isPhonePortrait(page)) return expectPhoneMenu(page, { flag, equipment });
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
    if (width <= 640) await expectAlignedItems(page);
  }
}

/**
 * Téléphone tenu droit : le HUD n'a plus de dernière ligne (ni Pause, ni drapeau, ni équipements) ; tout est dans
 * l'onglet « Équipement » (« Menu » sans équipement) de la barre d'outils, en bas.
 */
async function expectPhoneMenu(page: Page, { flag, equipment }: { flag: boolean; equipment: boolean }): Promise<void> {
  const hud = page.locator('[data-hud]');
  await expect(hud.getByRole('button')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Quitter/ })).toHaveCount(0);
  const width = page.viewportSize()!.width;
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  expect((await hud.boundingBox())!.y).toBeLessThanOrEqual(20);
  const tab = page.getByRole('tab', { name: equipment ? 'Équipement' : 'Menu' });
  await expect(tab).toBeVisible();
  expect((await tab.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
  await tab.click();
  const menu = page.getByRole('tabpanel');
  await expect(menu.getByRole('button', { name: 'Pause' })).toBeVisible();
  if (flag) await expect(menu.getByRole('button', { name: 'Signaler cette question' })).toBeVisible();
  // Les objets équipés (s'il y en a) sont proposés dans ce même menu ; sans objet, il ne reste que l'onglet.
  await tab.click();
}
