import { expect, type Page } from '@playwright/test';

/** Téléphone tenu droit : Pause et drapeau ne sont plus dans le HUD mais dans son menu (toucher le HUD). */
export const isPhonePortrait = (page: Page): boolean => {
  const { width, height } = page.viewportSize()!;
  return width <= 640 && height > width;
};

/** Le bouton qui couvre le HUD du téléphone et ouvre son menu. */
export const hudMenuButton = (page: Page) => page.getByRole('button', { name: 'Menu de la partie' });

/** Ouvre le menu du HUD (Signaler, Pause) sur téléphone s'il n'est pas déjà ouvert ; ailleurs, Pause est dans le HUD. */
export async function openGameMenu(page: Page): Promise<void> {
  const toggle = hudMenuButton(page);
  // Attend l'un ou l'autre : le HUD se monte avant la question.
  await expect(toggle.or(page.getByRole('button', { name: 'Pause' })).first()).toBeVisible();
  if ((await toggle.count()) > 0 && (await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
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
 * Menu des équipements du téléphone (onglet sac ouvert) : tout est à l'écran, sans défilement caché ni rognage
 * (ni le panneau, ni la zone qui le contient), et sans phrase d'explication : icône, nom, compteur.
 */
export async function expectEquipmentFullyVisible(page: Page): Promise<void> {
  const panel = page.getByLabel('Objets équipés');
  const buttons = panel.getByRole('button');
  await expect(buttons.first()).toBeVisible();
  const { width, height } = page.viewportSize()!;
  const report = await panel.evaluate((el) => {
    const clipped: string[] = [];
    for (let node: Element | null = el; node && node !== document.body; node = node.parentElement) {
      const css = getComputedStyle(node);
      if (/(auto|scroll|hidden)/.test(css.overflowY) && node.scrollHeight > node.clientHeight + 1)
        clipped.push(`${node.tagName}.${node.className.slice(0, 40)}`);
    }
    return { clipped, cut: el.scrollHeight > el.clientHeight + 1 };
  });
  expect(report.clipped).toEqual([]);
  expect(report.cut).toBe(false);
  for (const b of await buttons.all()) {
    const r = (await b.boundingBox())!;
    expect(r.x).toBeGreaterThanOrEqual(-0.5);
    expect(r.x + r.width).toBeLessThanOrEqual(width + 0.5);
    expect(r.y).toBeGreaterThanOrEqual(0);
    expect(r.y + r.height).toBeLessThanOrEqual(height + 0.5);
    await expect(b).toBeInViewport({ ratio: 1 });
    await expect(b.locator('img')).toBeVisible();
  }
  // Pas de phrase d'usage : le texte de chaque équipement tient en un nom (et un compteur).
  for (const b of await buttons.all()) expect((await b.innerText()).length).toBeLessThanOrEqual(24);
  await expect(panel.getByRole('button', { name: 'Pause' })).toHaveCount(0);
  await expect(panel.getByRole('button', { name: 'Signaler cette question' })).toHaveCount(0);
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
  await expect(page.getByRole('button', { name: /^(Pause|Menu de la partie)$/ })).toBeInViewport({ ratio: 1 });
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
 * Menu du HUD ouvert : carte sous le burger (coin bas droit du HUD), boutons de même taille, libellés sur une ligne
 * (« Signaler », « Pause »), carte entière à l'écran et plus étroite que la moitié de l'écran.
 */
export async function expectHudMenuCard(page: Page, buttons: number): Promise<void> {
  const menu = page.getByRole('group', { name: 'Menu de la partie' });
  const items = menu.getByRole('button');
  await expect(items).toHaveCount(buttons);
  const { width, height } = page.viewportSize()!;
  const card = (await menu.boundingBox())!;
  expect(card.x).toBeGreaterThanOrEqual(0);
  expect(card.x + card.width).toBeLessThanOrEqual(width + 0.5);
  expect(card.y + card.height).toBeLessThanOrEqual(height);
  expect(card.width).toBeLessThanOrEqual(width * 0.6);
  // Mesures après l'animation d'ouverture du menu (pendant l'agrandissement, les boutons diffèrent d'un pixel).
  const measure = async () => Promise.all((await items.all()).map(async (b) => (await b.boundingBox())!));
  const spread = async () => {
    const sizes = await measure();
    return Math.max(
      ...sizes.map((r) => Math.max(Math.abs(r.width - sizes[0]!.width), Math.abs(r.height - sizes[0]!.height))),
    );
  };
  await expect.poll(spread, { message: 'boutons du menu de même taille' }).toBeLessThanOrEqual(0.5);
  for (const r of await measure()) expect(r.height).toBeLessThanOrEqual(56); // un seul rang de texte
  await expect(menu.getByText('Pause', { exact: true })).toBeVisible();
  if (buttons > 1) await expect(menu.getByText('Signaler', { exact: true })).toBeVisible();
  // Le burger est juste sous le cadre du HUD, à droite : il ne chevauche aucun portrait ; la carte est sous lui.
  const hud = (await page.locator('[data-hud]').boundingBox())!;
  const burger = (await page.locator('[data-hud-hint]').boundingBox())!;
  expect(burger.y).toBeGreaterThanOrEqual(hud.y + hud.height - 1);
  expect(burger.x + burger.width).toBeLessThanOrEqual(hud.x + hud.width + 0.5);
  expect(burger.x + burger.width).toBeGreaterThan(hud.x + hud.width - 48);
  expect(card.y).toBeGreaterThanOrEqual(burger.y + burger.height - 1);
  // La place du burger est réservée : l'énoncé (s'il y en a un à l'écran) commence en dessous.
  const title = page.locator('main h1');
  if ((await title.count()) > 0)
    expect((await title.first().boundingBox())!.y).toBeGreaterThanOrEqual(burger.y + burger.height - 1);
  // Zone tactile du HUD (burger compris) : au moins 44 px, et elle descend sous le cadre.
  const touch = (await hudMenuButton(page).boundingBox())!;
  expect(touch.height).toBeGreaterThanOrEqual(44);
  expect(touch.y + touch.height).toBeGreaterThanOrEqual(burger.y + burger.height);
}

/**
 * Téléphone tenu droit : le HUD n'a plus de dernière ligne ; il est lui-même un bouton « Menu de la partie »
 * (Signaler, Pause). L'onglet « Équipement » (sac) n'existe que s'il y a des équipements, et n'a qu'eux.
 */
async function expectPhoneMenu(page: Page, { flag, equipment }: { flag: boolean; equipment: boolean }): Promise<void> {
  const hud = page.locator('[data-hud]');
  // Le burger, plus à l'entraînement le bouton d'indice de la série (quota affiché dans le HUD).
  const hintButton = hud.getByRole('button', { name: /indice/i });
  await expect(hud.getByRole('button')).toHaveCount(1 + (await hintButton.count()));
  await expect(page.getByRole('button', { name: /^Quitter/ })).toHaveCount(0);
  const width = page.viewportSize()!.width;
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  expect((await hud.boundingBox())!.y).toBeLessThanOrEqual(20);
  // Le HUD se touche, et le dit discrètement.
  const toggle = hudMenuButton(page);
  await expect(toggle).toBeVisible();
  expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
  await expect(hud.locator('[data-hud-hint]')).toBeVisible();
  await toggle.click();
  const menu = page.getByRole('group', { name: 'Menu de la partie' });
  await expect(menu.getByRole('button', { name: 'Pause' })).toBeVisible();
  if (flag) await expect(menu.getByRole('button', { name: 'Signaler cette question' })).toBeVisible();
  await expectHudMenuCard(page, flag ? 2 : 1);
  await toggle.click();
  await expect(menu).toHaveCount(0);
  const tab = page.getByRole('tab', { name: 'Équipement' });
  if (!equipment) return expect(tab).toHaveCount(0);
  await expect(tab).toBeVisible();
  expect((await tab.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
  await tab.click();
  await expectEquipmentFullyVisible(page);
  await tab.click();
}
