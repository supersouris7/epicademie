import { expect, test, type Page } from '@playwright/test';
import { campusQuestions } from '../packages/content/src/index.ts';
import type { CampusEquipmentId } from '../packages/shared/src/index.ts';
import { stubCampus } from './campusStub.ts';
import { newPlayer } from './players.ts';

/**
 * Campus « Université » sur les 3 profils. Un profil de test n'a pas de pièces : les réponses du Campus viennent d'un
 * faux serveur (voir campusStub.ts) qui applique les mêmes règles et les mêmes questions ; la validation du serveur est
 * démontrée par ses tests.
 */
async function startCampus(page: Page, coins: number) {
  const stub = await stubCampus(page, { coins });
  await page.goto('/hub');
  return stub;
}

const tree = (page: Page) => page.getByRole('region', { name: 'Arbre de recherche' });
const node = (page: Page, name: string) => tree(page).getByRole('button', { name: new RegExp(`^${name}`) });

/** Mène la campagne par défaut (1re du niveau) d'un équipement jusqu'à l'enregistrement. */
async function campaign(
  page: Page,
  id: CampusEquipmentId,
  level: number,
  offset = 0,
  run = 'Lancer la campagne de validation',
) {
  await page.getByRole('button', { name: run }).click();
  const questions = campusQuestions(id, level, { seed: null, offset, ph: false });
  const dialog = page.getByRole('dialog');
  for (const [i, q] of questions.entries()) {
    await expect(dialog.getByText(`Question ${i + 1} / ${questions.length}`)).toBeVisible();
    await dialog.getByRole('button', { name: q.answer ? 'Vrai' : 'Faux' }).click();
    await expect(dialog.getByText(/^Bonne réponse\./)).toBeVisible();
    await dialog
      .getByRole('button', { name: i === questions.length - 1 ? 'Enregistrer la campagne' : 'Question suivante' })
      .click();
  }
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText(`Campagne enregistrée · ${questions.length}/${questions.length}`)).toBeVisible();
}

test('parcours : campagne du Jardin, Station, Observatoire et Serre, amélioration, capteur de pH, carnet', async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const page = await newPlayer(browser, `Camp${Date.now() % 100000}`, {});
  const stub = await startCampus(page, 700);

  // Accueil : la bande Campus mène à l'Université en un toucher.
  await page
    .getByRole('region', { name: 'Campus' })
    .getByRole('button', { name: /Campus/ })
    .click();
  await expect(page).toHaveURL(/\/campus$/);
  await expect(page.getByRole('heading', { name: 'Université' })).toBeVisible();
  await expect(page.getByText('1 équipement construit sur 4')).toBeVisible();
  await expect(node(page, 'Station de la mare')).toHaveAccessibleName('Station de la mare, verrouillé');

  // La Station demande une campagne avec le Jardin.
  await node(page, 'Station de la mare').click();
  await expect(page.getByText('Termine une campagne avec Jardin expérimental.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Financer · 110 pièces' })).toBeDisabled();
  await node(page, 'Jardin expérimental').click();
  await expect(page.getByRole('button', { name: 'Améliorer · 100 pièces' })).toBeDisabled();
  await campaign(page, 'jardin', 1);

  // Station : financée (110), campagne gratuite du niveau 1 sur le parcours de la mare.
  await node(page, 'Station de la mare').click();
  await page.getByRole('button', { name: 'Financer · 110 pièces' }).click();
  await expect(page.getByText('Équipement prêt pour une campagne.')).toBeVisible();
  await expect(page.getByRole('status', { name: '590 pièces' })).toBeVisible();
  await expect(page.getByText('2 équipements construits sur 4')).toBeVisible();
  await campaign(page, 'mare', 1);

  // Capteur de pH : 3 diamants, une question de plus.
  await node(page, 'Station de la mare').click();
  await page.getByRole('button', { name: 'Installer un capteur de pH · 3 diamants' }).click();
  await expect(page.getByRole('button', { name: 'Capteur de pH installé' })).toBeDisabled();
  await expect(page.getByRole('status', { name: '3 diamants' })).toBeVisible();

  // Observatoire (125) et Serre (150, ouverte par la Station).
  await node(page, 'Observatoire').click();
  await page.getByRole('button', { name: 'Financer · 125 pièces' }).click();
  await expect(page.getByText('3 équipements construits sur 4')).toBeVisible();
  await node(page, 'Serre écologique').click();
  await page.getByRole('button', { name: 'Financer · 150 pièces' }).click();
  await expect(page.getByText('4 équipements construits sur 4')).toBeVisible();
  expect(stub.coins()).toBe(700 - 110 - 125 - 150);

  // Jardin : amélioration (100) après sa campagne ; la campagne du niveau 2 est gratuite.
  await node(page, 'Jardin expérimental').click();
  await page.getByRole('button', { name: 'Améliorer · 100 pièces' }).click();
  await expect(page.getByText('Équipement · Niveau 2 / 3')).toBeVisible();
  await campaign(page, 'jardin', 2, 1);
  // Niveau 2 déjà validé : une nouvelle campagne coûte 15 pièces.
  await expect(page.getByRole('button', { name: 'Nouvelle campagne · 15 pièces' })).toBeVisible();

  // Carnet de terrain : thème, niveau, score.
  await page.getByRole('tab', { name: /^Carnet/ }).click();
  const book = page.getByRole('region', { name: 'Carnet de terrain' });
  await expect(book.getByText('Biodiversité · Niveau 1')).toBeVisible();
  await expect(book.getByText('Qualité de l’eau · Niveau 1')).toBeVisible();
  await expect(book.getByText('Biodiversité · Niveau 2')).toBeVisible();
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
      if (r.right > vw + 1 || r.left < -1) out.push(`hors écran : « ${el.textContent.trim().slice(0, 25)} »`);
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

test('smartphone (360 × 640) : l’arbre et le détail s’empilent ; cibles et textes lisibles, fenêtre de campagne entière', async ({
  browser,
}) => {
  const page = await newPlayer(browser, `Cam${Date.now() % 100000}`, {});
  await startCampus(page, 340);
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/campus');
  await expect(page.getByRole('heading', { name: 'Université' })).toBeVisible();
  await expectReadable(page, 'vue et arbre');
  const treeBox = await tree(page).boundingBox();
  const detailBox = await page.getByRole('region', { name: /^Détail/ }).boundingBox();
  expect(detailBox!.y, 'le détail est sous l’arbre').toBeGreaterThanOrEqual(treeBox!.y + treeBox!.height - 1);

  await node(page, 'Jardin expérimental').click();
  await page.getByRole('button', { name: 'Lancer la campagne de validation' }).click();
  await expectReadable(page, 'campagne');
  const box = await page.getByRole('dialog').boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(640 + 1);
  await page.getByRole('button', { name: 'Fermer la campagne' }).click();
  await page.getByRole('tab', { name: /^Carnet/ }).click();
  await expectReadable(page, 'carnet');
});

test('tablette et ordinateur : l’arbre et le détail sont côte à côte', async ({ browser }) => {
  const page = await newPlayer(browser, `Tab${Date.now() % 100000}`, {});
  await startCampus(page, 340);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/campus');
  await expect(page.getByRole('heading', { name: 'Université' })).toBeVisible();
  const treeBox = await tree(page).boundingBox();
  const detailBox = await page.getByRole('region', { name: /^Détail/ }).boundingBox();
  expect(detailBox!.x).toBeGreaterThan(treeBox!.x + treeBox!.width - 1);
});

test('clavier : un équipement se choisit et se travaille sans souris', async ({ browser }) => {
  const page = await newPlayer(browser, `Clav${Date.now() % 100000}`, {});
  await startCampus(page, 340);
  await page.goto('/campus');
  await expect(page.getByRole('heading', { name: 'Université' })).toBeVisible();
  await node(page, 'Jardin expérimental').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('region', { name: 'Détail : Jardin expérimental' })).toBeVisible();
  await page.getByRole('button', { name: 'Lancer la campagne de validation' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
