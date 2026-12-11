import { expect, test, type Page } from '@playwright/test';
import { choiceOrder, initialData, type CampusData } from '../packages/content/src/index.ts';
import type { CampusBuildingId } from '../packages/shared/src/index.ts';
import { stubCampus, type CampusStub } from './campusStub.ts';
import { newPlayer } from './players.ts';

/**
 * Campus v4 sur les 3 profils. Un profil de test n'a pas de pièces : les réponses du Campus viennent d'un faux serveur (voir
 * campusStub.ts) qui applique les mêmes règles et les mêmes questions ; la validation du serveur est démontrée par ses tests.
 */
async function startCampus(page: Page, coins: number, data?: CampusData) {
  const stub = await stubCampus(page, { coins, ...(data ? { data } : {}) });
  await page.goto('/campus');
  await expect(page.getByRole('region', { name: /bâtiments du campus/ })).toBeVisible();
  return stub;
}

const base = initialData();
const nature = (patch: Partial<CampusData['buildings']['nature']>): CampusData => ({
  ...base,
  buildings: { ...base.buildings, nature: { ...base.buildings.nature, ...patch } },
});
const node = (page: Page, name: RegExp) =>
  page.getByRole('region', { name: /bâtiments du campus/ }).getByRole('button', { name });
const dock = (page: Page) => page.locator('.cp-dock').getByRole('button').first();

/** Répond au chantier ouvert : la graine est celle du faux serveur, la bonne réponse est recalculée comme sur le serveur. */
async function solve(page: Page, stub: CampusStub, building: CampusBuildingId, errors = 0) {
  for (let position = 0; position < 3; position++) {
    const site = stub.data().sites[building];
    if (!site) throw new Error('aucun chantier');
    const right = choiceOrder(site.seed, site.position).indexOf(0);
    const answers = page.locator('.cp-ans');
    await expect(answers).toHaveCount(3);
    if (position < errors) {
      await answers.nth((right + 1) % 3).click();
      await expect(page.getByText(/Pas tout à fait/)).toBeVisible();
    }
    await answers.nth(right).click();
    await expect(page.locator('.cp-why.good')).toBeVisible();
    if (position < 2) await expect(page.locator('.cp-why.good')).toHaveCount(0, { timeout: 4000 });
  }
  await expect(page.getByRole('button', { name: 'Voir mon campus' })).toBeVisible({ timeout: 4000 });
}

test('parcours : étape 1 offerte, choix de la voie, étoiles, étape 3, badge, collection, recommencer', async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const page = await newPlayer(browser, `Camp${Date.now() % 100000}`, {});
  const stub = await stubCampus(page, { coins: 300 });
  await page.goto('/hub');
  // Accueil : la bande Campus mène au campus en un toucher.
  await page
    .getByRole('region', { name: 'Campus' })
    .getByRole('button', { name: /Campus/ })
    .click();
  await expect(page).toHaveURL(/\/campus$/);
  await expect(page.getByRole('article', { name: /Serre, Nature, bâtiment 1 sur 5, niveau 0 sur 3/ })).toBeVisible();

  // La toute première étape est offerte ; une erreur est expliquée sans coût.
  await expect(dock(page)).toHaveText(/Débloquer · offert/);
  await dock(page).click();
  await expect(page.getByRole('dialog', { name: /Chantier : Potager/ })).toBeVisible();
  await solve(page, stub, 'nature', 1);
  await expect(page.getByRole('img', { name: '2 étoiles sur 3' })).toBeVisible();
  await page.getByRole('button', { name: 'Voir mon campus' }).click();
  await expect(node(page, /Potager, étape 1 sur 3 de Serre, construite, 2 étoiles sur 3/)).toBeVisible();
  expect(stub.coins()).toBe(300);

  // Le choix de la voie : carte « Si tu choisis… », confirmation, un seul débit de 80 pièces.
  await node(page, /Hôtel à insectes/).click();
  const sheet = page.getByRole('dialog', { name: /choisis ta voie/ });
  await expect(sheet.getByText(/Si tu choisis/)).toBeVisible();
  await sheet.getByRole('button', { name: /Je choisis Animaux/ }).click();
  await page.getByRole('button', { name: 'Non, je regarde encore' }).click();
  expect(stub.coins()).toBe(300);
  await sheet.getByRole('button', { name: /Je choisis Animaux/ }).click();
  await page.getByRole('button', { name: 'Oui, je choisis Animaux' }).click();
  await expect(page.getByRole('dialog', { name: /Chantier : Hôtel à insectes/ })).toBeVisible();
  expect(stub.coins()).toBe(220);
  await solve(page, stub, 'nature');
  await page.getByRole('button', { name: 'Voir mon campus' }).click();
  await expect(node(page, /Serre vitrée, étape 2 sur 3 de Serre, voie Plantes, voie fermée/)).toBeVisible();
  await expect(
    node(page, /Hôtel à insectes, étape 2 sur 3 de Serre, voie Animaux, construite, 3 étoiles sur 3/),
  ).toBeVisible();

  // Étape 3 : 150 pièces, badge et variante.
  await node(page, /Rucher/).click();
  await dock(page).click();
  expect(stub.coins()).toBe(70);
  await solve(page, stub, 'nature');
  await expect(page.getByText(/Nouveau badge : « Ami des abeilles »/)).toBeVisible();
  await page.getByRole('button', { name: 'Voir mon campus' }).click();
  await page.getByRole('button', { name: /Collection : 1 variantes/ }).click();
  await expect(page.getByRole('dialog', { name: /Ma collection · 1\/10/ })).toBeVisible();
  await page.getByRole('button', { name: 'Fermer' }).click();

  // Recommencer l'arbre : moitié de 230 rendue, étape 1 gardée, badge gardé.
  await page.getByRole('button', { name: 'Recommencer l’arbre de Serre' }).click();
  await expect(page.getByText('115 pièces')).toBeVisible();
  await page.getByRole('button', { name: 'Oui, recommencer' }).click();
  await expect(page.getByText(/Arbre recommencé : \+115 pièces/)).toBeVisible();
  expect(stub.coins()).toBe(185);
  await expect(node(page, /Potager, étape 1 sur 3 de Serre, construite/)).toBeVisible();
  await expect(node(page, /Serre vitrée, étape 2 sur 3 de Serre, voie Plantes, à choisir/)).toBeVisible();
  await expect(page.getByRole('button', { name: /Collection : 1 variantes/ })).toBeVisible();
});

test('smartphone 360 × 640 et 390 × 844 : tout est visible sans défilement', async ({ browser }) => {
  const page = await newPlayer(browser, `Cam${Date.now() % 100000}`, {});
  await stubCampus(page, { coins: 340, data: nature({ level: 1, stars: [3, 0, 0] }) });
  for (const size of [
    { width: 360, height: 640 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(size);
    await page.goto('/campus');
    await expect(page.getByRole('article', { name: /Serre/ })).toBeVisible();
    for (const [name, locator] of [
      ['pièces', page.getByRole('status', { name: /pièces/ })],
      ['étoiles', page.getByRole('status', { name: /étoiles sur 45/ })],
      ['collection', page.getByRole('button', { name: /Collection/ })],
      ['phrase de la boucle', page.getByText(/Gagne des pièces en jouant/)],
      ['bâtiment', page.getByRole('article', { name: /Serre/ })],
      ['étape 1', node(page, /Potager/)],
      ['étape 2, voie Plantes', node(page, /Serre vitrée/)],
      ['étape 2, voie Animaux', node(page, /Hôtel à insectes/)],
      ['étape 3, voie Plantes', node(page, /Biodôme/)],
      ['étape 3, voie Animaux', node(page, /Rucher/)],
      ['flèche précédente', page.getByRole('button', { name: 'Bâtiment précédent' })],
      ['flèche suivante', page.getByRole('button', { name: 'Bâtiment suivant' })],
      ['pastilles', page.getByRole('button', { name: /bâtiment 5 sur 5/ })],
      ['bouton principal', dock(page)],
    ] as const) {
      await expect(locator, `${name} à ${size.width}×${size.height}`).toBeInViewport({ ratio: 1 });
    }
    // Rien n'est caché derrière le bas d'écran : l'élément au centre de chaque cible est la cible elle-même.
    for (const locator of [
      page.getByRole('button', { name: 'Bâtiment précédent' }),
      page.getByRole('button', { name: /bâtiment 3 sur 5/ }),
      node(page, /Rucher/),
      node(page, /Hôtel à insectes/),
      dock(page),
    ]) {
      const covered = await locator.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return top === null || !el.contains(top);
      });
      expect(covered, `cible cachée à ${size.width}×${size.height}`).toBe(false);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    expect(overflow, `défilement vertical à ${size.width}×${size.height}`).toBeLessThanOrEqual(1);
  }
});

test('nœuds : boutons d’au moins 44 px, états écrits, clavier du haut vers le bas', async ({ browser }) => {
  const page = await newPlayer(browser, `Cam${Date.now() % 100000}`, {});
  await startCampus(page, 340, nature({ level: 1, stars: [3, 0, 0] }));
  const nodes = page.getByRole('article', { name: /Serre/ }).locator('[data-step]');
  await expect(nodes).toHaveCount(5);
  for (const n of await nodes.all()) {
    const box = await n.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(43.5);
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(43.5);
    await expect(n).toHaveAttribute('aria-label', /étape \d sur 3 de Serre/);
  }
  // Ordre de lecture : étape 1, voie A (2 puis 3), voie B (2 puis 3).
  expect(
    await nodes.evaluateAll((els) => els.map((e) => `${e.getAttribute('data-step')}${e.getAttribute('data-lane')}`)),
  ).toEqual(['1', '2a', '3a', '2b', '3b']);
  await expect(node(page, /Serre vitrée.*à choisir, 80 pièces/)).toBeVisible();
});

test('changer de bâtiment : flèches, pastilles et touches ← →', async ({ browser }) => {
  const page = await newPlayer(browser, `Cam${Date.now() % 100000}`, {});
  await startCampus(page, 340, nature({ level: 1, stars: [3, 0, 0] }));
  await expect(dock(page)).toHaveText(/Choisir ma voie/);
  await page.getByRole('button', { name: 'Bâtiment suivant' }).click();
  await expect(page.getByRole('button', { name: /Énergie \(Centrale\), bâtiment 2 sur 5/ })).toHaveAttribute(
    'aria-current',
    'true',
  );
  await expect(dock(page)).toHaveText(/Débloquer/);
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('button', { name: /Robots \(Labo\), bâtiment 3 sur 5/ })).toHaveAttribute(
    'aria-current',
    'true',
  );
  await page.getByRole('button', { name: /Langues \(Maison du monde\), bâtiment 5 sur 5/ }).click();
  await expect(page.getByRole('button', { name: /bâtiment 5 sur 5/ })).toHaveAttribute('aria-current', 'true');
  // Une flèche à la fois, en attendant que le bâtiment affiché suive : des frappes trop rapprochées
  // peuvent arriver avant la réécoute du clavier et n'avancent que d'un bâtiment.
  for (const n of [4, 3, 2, 1]) {
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByRole('button', { name: `bâtiment ${n} sur 5` })).toHaveAttribute('aria-current', 'true');
  }
});

test('tablette et écrans larges : plusieurs bâtiments entiers côte à côte', async ({ browser }, info) => {
  const page = await newPlayer(browser, `Cam${Date.now() % 100000}`, {});
  await startCampus(page, 340);
  const viewport = page.viewportSize() ?? { width: 0, height: 0 };
  const expected = viewport.width >= 1000 && viewport.width > viewport.height ? 3 : viewport.width >= 700 ? 2 : 1;
  const visible = await page.locator('.cp-page').evaluateAll(
    (els) =>
      els.filter((el) => {
        const r = el.getBoundingClientRect();
        return r.left >= -1 && r.right <= window.innerWidth + 1;
      }).length,
  );
  expect(visible, info.project.name).toBe(expected);
});
