import { expect, test, type Locator, type Page } from '@playwright/test';
import { fmt, generate } from '../packages/content/src/index.ts';
import type { BattleAnswerResult, BattleView } from '../packages/shared/src/index.ts';
import { openAnswer } from './answer.ts';
import { skipDialogue } from './dialogues.ts';
import { createFirstProfile, signupFamily } from './family.ts';
import { expectSceneUnderHud, hiddenStatement } from './hudChecks.ts';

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

const heightOf = async (key: Locator) => (await key.boundingBox())?.height ?? 0;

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
  await openAnswer(page);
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

test('clavier : toutes les touches, accents compris, sont entières', async ({ page }, info) => {
  await newPlayer(page);
  await openQuestion(page, 'a5-verbes-irreguliers/a5-participe');
  await openAnswer(page);
  const keys = page.getByRole('group', { name: 'Clavier' }).getByRole('button');
  await expect(page.getByRole('button', { name: 'î', exact: true })).toBeInViewport({ ratio: 1 });
  for (const key of await keys.all()) await expect(key).toBeInViewport({ ratio: 0.99 });
  if (info.project.name === 'smartphone') {
    await expect
      .poll(async () => Math.min(...(await keys.all().then((all) => Promise.all(all.map(heightOf))))))
      .toBeGreaterThanOrEqual(43.5);
  }
});

test('explication après erreur : rien ne déborde, « Le truc à retenir » et « Pause » entiers', async ({ page }) => {
  await newPlayer(page);
  await openQuestion(page, 'm5-calcul/m5-tables');
  const wrong = async () => {
    await openAnswer(page);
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

/** Libellés de moins de 14 px et commandes de moins de 44 px parmi ceux qui sont affichés. */
const tooSmall = (page: Page, targets: string) =>
  page.evaluate((selector) => {
    const out: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width <= 1 || r.height <= 1 || el.closest('.sr-only, svg')) continue;
      const text = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (text && size < 14) out.push(`texte ${size} px : ${el.textContent.trim().slice(0, 30)}`);
    }
    for (const el of document.querySelectorAll<HTMLElement>(selector)) {
      const r = el.getBoundingClientRect();
      if (r.width > 1 && (r.width < 43.5 || r.height < 43.5)) {
        const name = el.getAttribute('aria-label') ?? el.textContent.trim();
        out.push(`cible ${Math.round(r.width)}×${Math.round(r.height)} : ${name.slice(0, 30)}`);
      }
    }
    return out;
  }, targets);

test('libellés de 14 px, cibles de 44 px, grand écran occupé', async ({ page }, info) => {
  await newPlayer(page);
  await expect.poll(() => tooSmall(page, 'nav button, button[title]')).toEqual([]);
  await openQuestion(page, 'm4-espace/m4-volumes-usuels');
  await expect.poll(() => tooSmall(page, 'main section > div button, [role="tab"], [data-hud] button')).toEqual([]);
  if (info.project.name === 'ordinateur-tv') {
    const size = await page.getByRole('tab', { name: 'Répondre' }).evaluate((e) => getComputedStyle(e).fontSize);
    expect(parseFloat(size)).toBeGreaterThanOrEqual(18);
    expect((await page.locator('main').boundingBox())!.width).toBeGreaterThan(1300);
  }
  // Accents : 44 px de large dès que le clavier a la place (téléphone compris).
  await openQuestion(page, 'a5-verbes-irreguliers/a5-participe');
  await openAnswer(page);
  await expect.poll(() => tooSmall(page, '[aria-label="Lettres accentuées"] button')).toEqual([]);
  await page.goto('/parent');
  await expect.poll(() => tooSmall(page, 'header button, header a, main > a')).toEqual([]);
  await page.goto('/parent/profils');
  await expect(page.getByRole('link', { name: /^Modifier le profil/ })).toBeVisible();
  await expect.poll(() => tooSmall(page, 'main li a')).toEqual([]);
});

test('téléphone : en-tête bas, onglets en bas, figure agrandie sous l’énoncé', async ({ page }, info) => {
  test.skip(info.project.name !== 'smartphone', 'disposition du téléphone tenu droit');
  await newPlayer(page);
  const height = page.viewportSize()!.height;
  const nav = (await page.getByRole('navigation', { name: 'Menu principal' }).boundingBox())!;
  expect(nav.y + nav.height).toBeGreaterThanOrEqual(height - 1);
  const player = (await page.getByRole('group', { name: 'Mon joueur' }).boundingBox())!;
  expect(player.y + player.height).toBeLessThanOrEqual(90);
  // Rien de fixe en haut : l'héroïne entière, sous l'en-tête.
  const hero = (await page.getByRole('button', { name: /changer de héros/ }).boundingBox())!;
  expect(hero.y).toBeGreaterThanOrEqual(player.y + player.height);

  await openQuestion(page, 'm4-espace/m4-volumes-usuels');
  await expect.poll(() => hiddenFigure(page)).toEqual([]);
  await page.getByRole('button', { name: 'Agrandir la figure' }).click();
  const zoom = page.getByRole('dialog', { name: 'Figure agrandie' });
  const title = (await page.locator('main h1').boundingBox())!;
  expect((await zoom.boundingBox())!.y).toBeGreaterThanOrEqual(title.y + title.height - 1);
  // La Pause reste devant la figure agrandie : « Reprendre » se touche.
  await page.getByRole('button', { name: 'Pause' }).click();
  const pause = page.getByRole('alertdialog', { name: 'Pause' });
  await pause.getByRole('button', { name: 'Reprendre' }).click();
  await expect(pause).toHaveCount(0);
  await zoom.getByRole('button', { name: 'Réduire la figure' }).click();
  await expect(zoom).toHaveCount(0);
});

test('combat : tir et riposte sous le HUD, énoncé jamais recouvert, boss entier', async ({ page }) => {
  test.setTimeout(120_000);
  await newPlayer(page);
  const started = page.waitForResponse((r) => r.url().endsWith('/api/v1/battles'));
  await page.goto('/partie/boss/m5-relatifs');
  let view = (await (await started).json()) as BattleView;
  await skipDialogue(page);

  // Une erreur puis des bonnes réponses, jusqu'à l'arrivée du boss.
  for (let turn = 0; view.mobsDefeated < 4 && turn < 8; turn++) {
    const main = page.locator(`main[data-turn="${view.turn}"]`);
    await expect(main).toBeVisible({ timeout: 10_000 });
    await expect.poll(() => hiddenStatement(page)).toBe('');
    const asked = view.question!;
    const { answer } = generate(asked.skillId, asked.level, asked.seed);
    const right = turn > 0;
    const sent = page.waitForResponse((r) => r.url().includes('/answers'));
    if (answer.kind === 'choice') {
      const index = right ? answer.correct : answer.correct === 0 ? 1 : 0;
      await main.getByRole('tabpanel').getByRole('button').nth(index).click();
    } else if (answer.kind === 'number') {
      await openAnswer(page);
      await page.keyboard.type(right ? fmt(answer.value).replace('−', '-') : '987654');
      await page.keyboard.press('Enter');
    } else throw new Error(`réponse ${answer.kind} non gérée`);
    view = ((await (await sent).json()) as BattleAnswerResult).battle;
    if (turn < 2) await expectSceneUnderHud(page);
    if (!right) {
      await expect.poll(() => hiddenStatement(page)).toBe('');
      for (const name of ['Le truc à retenir', 'Continuer']) {
        await expect(page.getByRole('button', { name })).toBeInViewport({ ratio: 1 });
      }
      await page.getByRole('button', { name: 'Continuer' }).click();
    }
  }
  // Arrivée terminée (dernier mot affiché) : le boss tient tout entier dans la scène.
  const arrival = page.getByTestId('boss-arrival');
  await expect(arrival.getByRole('status')).toHaveCount(3, { timeout: 15_000 });
  const stage = arrival.getByRole('img', { name: / contre / });
  await expect
    .poll(() =>
      stage.evaluate((frame) => {
        const box = frame.getBoundingClientRect();
        return [...frame.querySelectorAll('img')].every((img) => {
          const r = img.getBoundingClientRect();
          return r.left >= box.left - 1 && r.right <= box.right + 1 && r.bottom <= window.innerHeight;
        });
      }),
    )
    .toBe(true);
});
