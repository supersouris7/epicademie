import { expect, test, type Page } from '@playwright/test';
import { fmt, generate } from '../packages/content/src/index.ts';
import type { BattleAnswerResult, BattleView } from '../packages/shared/src/index.ts';
import { openAnswer } from './answer.ts';
import { revealBubbles, skipDialogue } from './dialogues.ts';
import { createFirstProfile, signupFamily } from './family.ts';
import { expectSceneUnderHud, hiddenStatement, isPhonePortrait } from './hudChecks.ts';

/**
 * Lisibilité des questions sur les 3 profils (en portrait sur téléphone) : figure entière sans
 * défilement, aucun débordement horizontal (question à figure et explication), aucun mot coupé
 * dans les réponses, champ de réponse entier.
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
  await openQuestion(page, 'm5-espace/m5-volumes');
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

test('téléphone, « OK » sans réponse : coup de pouce, figure entière, bulle hors de l’énoncé', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'smartphone', 'disposition du téléphone tenu droit');
  await newPlayer(page);
  for (const path of ['m4-espace/m4-volumes-usuels', 'm4-transformations/m4-demi-tour']) {
    await openQuestion(page, path);
    await openAnswer(page);
    // Plus d'objet Indice à l'entraînement : ni sac, ni équipement.
    await expect(page.getByRole('tab', { name: 'Équipement' })).toHaveCount(0);
    const ok = page.getByRole('button', { name: 'OK', exact: true });
    await expect(ok).toBeEnabled();
    await ok.click();
    await expect(page.getByText('Pas de souci, voici un coup de pouce !')).toBeInViewport({ ratio: 1 });
    await expect(page.getByText('Indice :')).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: 'Fermer', exact: true })).toBeInViewport({ ratio: 1 });
    await expect.poll(() => hiddenFigure(page), { message: path }).toEqual([]);
    // La bulle reste sous la figure : elle ne la recouvre pas.
    const figure = (await page.locator('[data-figure]').boundingBox())!;
    const bubble = (await page.locator('[data-hint-bubble]').boundingBox())!;
    expect(bubble.y).toBeGreaterThanOrEqual(figure.y + figure.height - 1);
    await expect.poll(() => horizontalOverflow(page), { message: path }).toEqual([]);
  }
});

test('symétrie : on touche le quadrillage puis on valide', async ({ page }) => {
  await newPlayer(page);
  // Notion jouée en touchant le quadrillage dès le niveau 1 (en 5e, le niveau 1 de la symétrie est un QCM).
  await openQuestion(page, 'm4-transformations/m4-demi-tour');
  const grid = page.getByRole('img', { name: /touche un nœud/ });
  await expect.poll(() => hiddenFigure(page)).toEqual([]);
  await grid.click();
  await expect(page.getByRole('button', { name: 'OK' })).toBeEnabled();
});

test('réponse écrite : champ de l’appareil entier, sans correction ni suggestion', async ({ page }) => {
  await newPlayer(page);
  await openQuestion(page, 'a5-verbes-irreguliers/a5-participe');
  // Téléphone : le champ est replié au repos, l’onglet « Répondre » l’ouvre.
  if (isPhonePortrait(page)) await openAnswer(page);
  const field = page.getByRole('textbox', { name: 'Ta réponse' });
  await expect(field).toBeInViewport({ ratio: 1 });
  await expect(field).toHaveAttribute('autocomplete', 'off');
  await expect(field).toHaveAttribute('autocorrect', 'off');
  await expect(field).toHaveAttribute('autocapitalize', 'none');
  await expect(field).toHaveAttribute('spellcheck', 'false');
  await expect(page.getByRole('group', { name: 'Clavier' })).toHaveCount(0);
  await field.fill('été');
  await expect(page.getByRole('button', { name: 'OK', exact: true })).toBeInViewport({ ratio: 1 });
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
  // Téléphone tenu droit : la Pause est dans le menu du HUD, qui se touche.
  for (const name of [/^Le truc à retenir$/, /^(Pause|Menu de la partie)$/]) {
    await expect(page.getByRole('button', { name })).toBeInViewport({ ratio: 1 });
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
  await openQuestion(page, 'm4-espace/m4-volumes-usuels');
  await expect.poll(() => tooSmall(page, 'main section > div button, [role="tab"], [data-hud] button')).toEqual([]);
  if (info.project.name === 'ordinateur-tv') {
    const size = await page.getByRole('tab', { name: 'Répondre' }).evaluate((e) => getComputedStyle(e).fontSize);
    expect(parseFloat(size)).toBeGreaterThanOrEqual(18);
    expect((await page.locator('main').boundingBox())!.width).toBeGreaterThan(1300);
  }
  // Réponse écrite : le champ et sa touche de validation se touchent sans viser (téléphone : champ ouvert d'abord).
  await openQuestion(page, 'a5-verbes-irreguliers/a5-participe');
  if (isPhonePortrait(page)) await openAnswer(page);
  await expect.poll(() => tooSmall(page, '[data-native-answer] :is(input, button)')).toEqual([]);
  await page.goto('/parent');
  await expect.poll(() => tooSmall(page, 'header button, header a, main > a')).toEqual([]);
  await page.goto('/parent/profils');
  await expect(page.getByRole('link', { name: /^Modifier le profil/ })).toBeVisible();
  await expect.poll(() => tooSmall(page, 'main li a')).toEqual([]);
});

test('téléphone : figure agrandie sous l’énoncé', async ({ page }, info) => {
  test.skip(info.project.name !== 'smartphone', 'disposition du téléphone tenu droit');
  await newPlayer(page);

  await openQuestion(page, 'm5-espace/m5-volumes');
  await expect.poll(() => hiddenFigure(page)).toEqual([]);
  await page.getByRole('button', { name: 'Agrandir la figure' }).click();
  const zoom = page.getByRole('dialog', { name: 'Figure agrandie' });
  const title = (await page.locator('main h1').boundingBox())!;
  expect((await zoom.boundingBox())!.y).toBeGreaterThanOrEqual(title.y + title.height - 1);
  // La Pause reste devant la figure agrandie : « Reprendre » se touche (téléphone : Pause est dans le menu, sous la figure).
  if (!isPhonePortrait(page)) {
    await page.getByRole('button', { name: 'Pause' }).click();
    const pause = page.getByRole('alertdialog', { name: 'Pause' });
    await pause.getByRole('button', { name: 'Reprendre' }).click();
    await expect(pause).toHaveCount(0);
  }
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
  await revealBubbles(page, arrival, 3);
  const stage = arrival.getByRole('img', { name: / contre / });
  await expect
    .poll(() =>
      stage.evaluate((frame) => {
        const box = frame.getBoundingClientRect();
        return [...frame.querySelectorAll('img:not([data-sprite]), [data-pose-figure]')].every((img) => {
          const r = img.getBoundingClientRect();
          return r.left >= box.left - 1 && r.right <= box.right + 1 && r.bottom <= window.innerHeight;
        });
      }),
    )
    .toBe(true);
});
