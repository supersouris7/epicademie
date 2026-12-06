import { expect, test, type Page } from '@playwright/test';
import { buildCampaign } from '../packages/content/src/index.ts';
import type { CampusTargetId } from '../packages/shared/src/index.ts';
import { stubCampus } from './campusStub.ts';
import { newPlayer } from './players.ts';

/**
 * Campus « L'université qui grandit » sur les 3 profils. Un profil de test n'a pas de pièces : les réponses du Campus
 * viennent d'un faux serveur (voir campusStub.ts) qui applique les mêmes règles et les mêmes cartes ; la validation du
 * serveur est démontrée par ses tests.
 */
async function startCampus(page: Page, coins: number) {
  const stub = await stubCampus(page, { coins });
  await page.goto('/hub');
  return stub;
}

const scene = (page: Page) => page.getByRole('group', { name: 'Vue du campus' });
const building = (page: Page, name: string) => scene(page).getByRole('button', { name: new RegExp(`^${name}`) });
const quarter = (page: Page, name: string) => page.getByRole('button', { name: new RegExp(`^Quartier ${name}`) });

/** Mène la campagne par défaut (1re du niveau) jusqu'à l'enregistrement : le bouton principal la lance. */
async function campaign(page: Page, target: CampusTargetId, level: number, launch: string) {
  await page.getByRole('button', { name: launch }).click();
  const { cards } = buildCampaign({ target, level, seed: null });
  const dialog = page.getByRole('dialog');
  for (const [i, card] of cards.entries()) {
    await expect(dialog.getByText(`Carte ${i + 1} / ${cards.length}`)).toBeVisible();
    if (card.kind === 'ordre') {
      for (const id of card.correct.split(','))
        await dialog
          .getByRole('button', { name: card.choices.find((c) => c.id === id)?.label ?? '', exact: true })
          .click();
      await dialog.getByRole('button', { name: 'Valider l’ordre' }).click();
    } else
      await dialog
        .getByRole('button', { name: card.choices.find((c) => c.id === card.correct)?.label ?? '', exact: true })
        .click();
    await dialog.getByRole('button', { name: i === cards.length - 1 ? 'Continuer' : 'Carte suivante' }).click();
  }
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText(/^Campagne enregistrée · 3 étoiles/)).toBeVisible();
}

test('parcours : ouvrir un quartier, construire, jouer, voir le niveau changer, carnet', async ({ browser }) => {
  test.setTimeout(120_000);
  const page = await newPlayer(browser, `Camp${Date.now() % 100000}`, {});
  const stub = await startCampus(page, 400);

  // Accueil : la bande Campus mène au campus en un toucher.
  await page
    .getByRole('region', { name: 'Campus' })
    .getByRole('button', { name: /Campus/ })
    .click();
  await expect(page).toHaveURL(/\/campus$/);
  await expect(scene(page)).toBeVisible();
  await expect(page.getByText('Lance la campagne : Jardin expérimental, niveau 1 (gratuite).')).toBeVisible();
  await expect(page.getByText(/4 étudiants · 0 étoile · 1 bâtiment sur 12/)).toBeVisible();

  // Le Jardin est offert : sa campagne est gratuite (bouton principal de l'objectif).
  await campaign(page, 'eco-jardin', 1, 'Lancer : Jardin expérimental niv. 1');
  await expect(page.getByText('Choisis un quartier à ouvrir : un premier bâtiment coûte 40 pièces.')).toBeVisible();

  // Technologie : emplacement libre, 40 pièces, niveau 1 et chantier.
  await quarter(page, 'Technologie').click();
  await expect(building(page, 'Atelier de fabrication, emplacement libre')).toBeVisible();
  await expect(building(page, 'Éolienne, bâché')).toBeVisible();
  await building(page, 'Atelier de fabrication').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Construire · 40 pièces' }).click();
  await expect(page.getByText('Chantier terminé : tu peux lancer une campagne.')).toBeVisible();
  await expect(page.getByRole('status', { name: '360 pièces' })).toBeVisible();
  await page.getByRole('button', { name: 'Fermer' }).click();
  await expect(building(page, 'Atelier de fabrication, niveau 1 sur 3')).toBeVisible();

  // Campagne de l'Atelier (gratuite), puis amélioration à 90 pièces : le niveau change.
  await campaign(page, 'tech-atelier', 1, 'Lancer : Atelier de fabrication niv. 1');
  await building(page, 'Atelier de fabrication').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Améliorer · 90 pièces' }).click();
  await page.getByRole('button', { name: 'Fermer' }).click();
  await expect(building(page, 'Atelier de fabrication, niveau 2 sur 3')).toBeVisible();
  expect(stub.coins()).toBe(400 - 40 - 90);
  // Le deuxième bâtiment du quartier s'est ouvert avec la campagne du premier.
  await expect(building(page, 'Éolienne, emplacement libre, construction à 120 pièces')).toBeVisible();

  // Carnet de décisions.
  await page.getByRole('button', { name: /^Carnet/ }).click();
  const book = page.getByRole('dialog', { name: 'Carnet de décisions' });
  await expect(book.getByText(/Jardin expérimental · niveau 1/)).toBeVisible();
  await expect(book.getByText(/Atelier de fabrication · niveau 1/)).toBeVisible();
  await expect(book.getByText(/J’ai /).first()).toBeVisible();
});

/** Rien ne dépasse en largeur, cibles d'au moins 44 px, textes d'au moins 14 px. */
async function expectReadable(page: Page, where: string) {
  const problems = await page.evaluate(() => {
    const out: string[] = [];
    const vw = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > vw + 1) out.push('défilement horizontal');
    for (const el of document.querySelectorAll<HTMLElement>('button, summary, [role="tab"]')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.height < 43.5 || r.width < 43.5)
        out.push(
          `cible trop petite : « ${el.textContent.trim().slice(0, 25)} » ${Math.round(r.width)}×${Math.round(r.height)}`,
        );
      // Les quartiers voisins du carrousel sont hors écran par construction (balayage, flèches, pastilles).
      const inCarousel = el.closest('[aria-roledescription="carrousel"]') !== null;
      if (!inCarousel && (r.right > vw + 1 || r.left < -1))
        out.push(`hors écran : « ${el.textContent.trim().slice(0, 25)} »`);
    }
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      const own = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim() !== '');
      const r = el.getBoundingClientRect();
      if (!own || r.width === 0 || r.height === 0) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 13.99) out.push(`texte trop petit (${size}px) : « ${el.textContent.trim().slice(0, 25)} »`);
    }
    return out;
  });
  expect(problems, where).toEqual([]);
}

test('smartphone (360 × 640) : scène, bulle d’objectif et bouton principal sans défilement ; cibles et textes lisibles', async ({
  browser,
}) => {
  const page = await newPlayer(browser, `Cam${Date.now() % 100000}`, {});
  await startCampus(page, 340);
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/campus');
  await expect(scene(page)).toBeVisible();
  const objective = page.getByText('Lance la campagne : Jardin expérimental, niveau 1 (gratuite).');
  const main = page.getByRole('button', { name: 'Lancer : Jardin expérimental niv. 1' });
  for (const [name, locator] of [
    ['scène', scene(page)],
    ['objectif', objective],
    ['bouton principal', main],
  ] as const) {
    const box = await locator.boundingBox();
    expect(box, name).not.toBeNull();
    expect(box!.y, name).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height, `${name} sans défilement`).toBeLessThanOrEqual(640);
  }
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  // Chaque bâtiment est un bouton d'au moins 44 px au libellé complet.
  const box = await building(page, 'Jardin expérimental').boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
  await expectReadable(page, 'vue du campus');

  await quarter(page, 'Technologie').click();
  await expectReadable(page, 'quartier Technologie');
  await main.click();
  await expectReadable(page, 'campagne');
  const dialog = await page.getByRole('dialog').boundingBox();
  expect(dialog!.y).toBeGreaterThanOrEqual(0);
  expect(dialog!.y + dialog!.height).toBeLessThanOrEqual(640 + 1);
  await page.getByRole('button', { name: 'Fermer la campagne' }).click();
  await page.getByRole('button', { name: /^Album/ }).click();
  await expectReadable(page, 'album');
});

test('tablette et ordinateur : plusieurs quartiers côte à côte', async ({ browser }) => {
  const page = await newPlayer(browser, `Tab${Date.now() % 100000}`, {});
  await startCampus(page, 340);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/campus');
  await expect(scene(page)).toBeVisible();
  const eco = await page.locator('[data-quarter="eco"]').boundingBox();
  const tech = await page.locator('[data-quarter="tech"]').boundingBox();
  expect(tech!.x).toBeGreaterThan(eco!.x + eco!.width - 2);
  expect(tech!.x + tech!.width).toBeLessThanOrEqual(1024 + 1);
});

test('clavier : un bâtiment se choisit et se travaille sans souris', async ({ browser }) => {
  const page = await newPlayer(browser, `Clav${Date.now() % 100000}`, {});
  await startCampus(page, 340);
  await page.goto('/campus');
  await expect(scene(page)).toBeVisible();
  await building(page, 'Jardin expérimental').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Jardin expérimental' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // Pastilles de quartier au clavier.
  await quarter(page, 'Informatique').focus();
  await page.keyboard.press('Enter');
  await expect(quarter(page, 'Informatique')).toHaveAttribute('aria-current', 'true');
  await page.getByRole('button', { name: 'Lancer : Jardin expérimental niv. 1' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
