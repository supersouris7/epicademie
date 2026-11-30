import { expect, test, type Page } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Lisibilité des questions sur les 3 profils (en portrait sur téléphone) : figure entière sans
 * défilement, aucun débordement horizontal (question à figure et explication), aucun mot coupé
 * dans les réponses, clavier entier.
 */
async function newPlayer(page: Page): Promise<void> {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Lis${Date.now() % 100000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
}

/** Largeur de page au-delà de l'écran, et boutons qui sortent à gauche ou à droite. */
const horizontalOverflow = (page: Page) =>
  page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out: string[] = [];
    if (document.documentElement.scrollWidth > vw) out.push(`page : ${document.documentElement.scrollWidth} > ${vw}`);
    for (const el of document.querySelectorAll<HTMLElement>('button, h1, [data-figure]')) {
      const r = el.getBoundingClientRect();
      if (r.width > 1 && (r.right > vw + 1 || r.left < -1)) {
        out.push(
          `${el.tagName} « ${el.textContent.trim().slice(0, 30)} » ${Math.round(r.left)}→${Math.round(r.right)}`,
        );
      }
    }
    return out;
  });

/** Parties de la figure cachées : hors de l'écran ou rognées par un bloc à défilement. */
const hiddenFigure = (page: Page) =>
  page.locator('[data-figure]').evaluate((figure) => {
    const r = figure.getBoundingClientRect();
    const out: string[] = [];
    if (r.height < 60) out.push(`figure écrasée (${Math.round(r.height)} px)`);
    if (r.top < 0 || r.bottom > window.innerHeight + 1) out.push('figure hors de l’écran');
    for (let el: Element | null = figure; el; el = el.parentElement) {
      if (getComputedStyle(el).overflowY === 'visible') continue;
      const box = el.getBoundingClientRect();
      if (r.top < box.top - 1 || r.bottom > box.bottom + 1 || el.scrollHeight > el.clientHeight + 1) {
        if (el === figure) out.push('figure à défilement interne');
        else if (r.top < box.top - 1 || r.bottom > box.bottom + 1) out.push('figure rognée');
      }
    }
    return out;
  });

/** Mots des boutons de réponse répartis sur deux lignes. */
const cutWords = (page: Page) =>
  page.getByRole('tabpanel').evaluate((panel) => {
    const out: string[] = [];
    const walker = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.parentElement?.closest('button')) continue;
      for (const word of (node.textContent ?? '').matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, word.index);
        range.setEnd(node, word.index + word[0].length);
        if (new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1) out.push(word[0]);
      }
    }
    return out;
  });

async function openQuestion(page: Page, path: string): Promise<void> {
  await page.goto(`/partie/entrainement/${path}`);
  await expect(page.getByRole('tabpanel')).toBeVisible();
}

const FIGURES = [
  'mcm1-donnees/mcm1-probleme-donnees',
  'mcm1-nombres/mcm1-demi-droite',
  'mcm1-geometrie/mcm1-symetrie',
  'm5-algorithmique/m5-blocs-boucle',
  'm5-angles/m5-angles-paralleles',
];

test('questions à figure : figure entière, sans débordement ni mot coupé', async ({ page }) => {
  test.setTimeout(90_000);
  await newPlayer(page);
  for (const path of FIGURES) {
    await openQuestion(page, path);
    await expect(page.locator('[data-figure]')).toBeVisible();
    // Fin de l'animation d'entrée de la question.
    await expect.poll(() => horizontalOverflow(page), { message: path }).toEqual([]);
    await expect.poll(() => hiddenFigure(page), { message: path }).toEqual([]);
    expect(await cutWords(page), path).toEqual([]);
  }
});

test('téléphone, figure haute : figure entière, touches de 44 px, indice du 2e essai visible', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'smartphone', 'disposition du téléphone tenu droit');
  await newPlayer(page);
  await openQuestion(page, 'm4-espace/m4-volumes-usuels');
  await expect.poll(() => hiddenFigure(page)).toEqual([]);
  const panel = page.getByRole('tabpanel');
  for (const key of await panel.getByRole('button').all()) {
    expect((await key.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  }
  await panel.getByRole('button', { name: 'Moins' }).click();
  await panel.getByRole('button', { name: '1', exact: true }).click();
  await panel.getByRole('button', { name: 'OK' }).click();
  await expect(page.getByText('Indice :')).toBeInViewport({ ratio: 1 });
  await expect.poll(() => hiddenFigure(page)).toEqual([]);
});

test('téléphone, bulle de l’Indice ouverte : figure entière, hors de l’énoncé, rouvrable sans frais', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'smartphone', 'disposition du téléphone tenu droit');
  await newPlayer(page);
  for (const path of ['m4-espace/m4-volumes-usuels', 'mcm1-geometrie/mcm1-symetrie']) {
    await openQuestion(page, path);
    await page.getByRole('button', { name: /^Utiliser un Indice/ }).click();
    await expect(page.getByText('Indice :')).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: 'Fermer', exact: true })).toBeInViewport({ ratio: 1 });
    await expect.poll(() => hiddenFigure(page), { message: path }).toEqual([]);
    // La bulle reste sous la figure : elle ne la recouvre pas.
    const figure = (await page.locator('[data-figure]').boundingBox())!;
    const bubble = (await page.locator('[data-hint-bubble]').boundingBox())!;
    expect(bubble.y).toBeGreaterThanOrEqual(figure.y + figure.height - 1);
    await page.getByRole('button', { name: 'Fermer', exact: true }).click();
    await page.getByRole('button', { name: 'Revoir l’indice' }).click();
    await expect(page.getByText('Indice :')).toBeVisible();
    await expect.poll(() => horizontalOverflow(page), { message: path }).toEqual([]);
  }
});

test('symétrie : on touche le quadrillage puis on valide', async ({ page }) => {
  await newPlayer(page);
  await openQuestion(page, 'mcm1-geometrie/mcm1-symetrie');
  const grid = page.getByRole('img', { name: /touche un nœud/ });
  await expect.poll(() => hiddenFigure(page)).toEqual([]);
  await grid.click();
  await expect(page.getByRole('button', { name: 'OK' })).toBeEnabled();
});

test('clavier : toutes les touches, accents compris, sont entières', async ({ page }) => {
  await newPlayer(page);
  await openQuestion(page, 'a5-verbes-irreguliers/a5-participe');
  const keys = page.getByRole('group', { name: 'Clavier' }).getByRole('button');
  await expect(page.getByRole('button', { name: 'î', exact: true })).toBeInViewport({ ratio: 1 });
  for (const key of await keys.all()) await expect(key).toBeInViewport({ ratio: 0.99 });
});

test('explication après erreur : rien ne déborde, « Le truc à retenir » et « Pause » entiers', async ({ page }) => {
  await newPlayer(page);
  await openQuestion(page, 'm5-calcul/m5-tables');
  const wrong = async () => {
    await page.getByRole('button', { name: 'Moins' }).click();
    await page.getByRole('button', { name: '1', exact: true }).click();
    await page.getByRole('button', { name: 'OK' }).click();
  };
  await wrong();
  await expect(page.getByText(/Essaie encore !/)).toBeVisible();
  await page.getByRole('button', { name: 'Fermer', exact: true }).click();
  await wrong();
  await expect(page.getByRole('region', { name: 'Explication de Questy' })).toBeVisible();
  for (const name of ['Le truc à retenir', 'Pause']) {
    await expect(page.getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 1 });
  }
  await expect.poll(() => horizontalOverflow(page)).toEqual([]);
});
