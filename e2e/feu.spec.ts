import { expect, test, type Page } from '@playwright/test';
import { generate } from '../packages/content/src/index.ts';
import type { BattleView } from '../packages/shared/src/index.ts';
import { openAnswer } from './answer.ts';
import { answerBattle } from './battle.ts';
import { revealBubbles, skipDialogue } from './dialogues.ts';
import { createFirstProfile, signupFamily } from './family.ts';
import { capture, expectBarFire, expectSmoothFire } from './fireChecks.ts';
import { skipEmperor } from './heroSelect.ts';
import { mockMedals } from './medals.ts';

/** Feu des barres du HUD selon la série de bonnes réponses (le Duel est vérifié dans duel.spec.ts). */

async function newPlayer(page: Page, prefix: string) {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`${prefix}${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
}

async function type(page: Page, text: string) {
  await openAnswer(page);
  await page.keyboard.type(text);
  await page.keyboard.press('Enter');
}

test('Entraînement : la série prend feu à 5 bonnes réponses d’affilée', async ({ page }, info) => {
  test.setTimeout(90_000);
  // Tirage figé (graine 1 à chaque question) : la bonne réponse se calcule d'avance.
  await page.addInitScript(() => {
    crypto.getRandomValues = <T extends ArrayBufferView | null>(array: T): T => {
      if (array instanceof Uint32Array) array.fill(1);
      return array;
    };
  });
  await newPlayer(page, 'Feu');
  await createFirstProfile(page);
  await page.goto('/partie/entrainement/m5-calcul/m5-tables');
  const levels = [null, null, null, 'embers', 'flames'] as const;
  for (const [i, level] of levels.entries()) {
    const shown = page.getByRole('img', { name: /^Difficulté \d sur 5$/ });
    await expect(shown).toHaveCount(1);
    const { answer } = generate(
      'm5-tables',
      Number(((await shown.getAttribute('aria-label')) ?? '').split(' ')[1]) as 1 | 2 | 3,
      1,
    );
    if (answer.kind !== 'number') throw new Error('réponse attendue : nombre');
    const sent = page.waitForResponse((r) => r.url().endsWith('/answers'));
    await type(page, String(answer.value.n));
    await sent;
    await expectBarFire(page, level);
    if (i === 2) await capture(page, info, 'entrainement-1-sans-serie');
    if (i === 3) await capture(page, info, 'entrainement-2-braises');
    if (i === 4) {
      await capture(page, info, 'entrainement-3-feu');
      await expectSmoothFire(page, info, page.getByTestId('bar-fire').locator('canvas'), 'Entraînement');
    }
    // Bonne réponse : la question suivante arrive toute seule.
    if (i < levels.length - 1) await expect(page.getByText(/^\+\d+ XP/)).toHaveCount(0);
  }
});

/**
 * Défis : le hasard est figé le temps qu'une question soit tirée (première notion débloquée, les
 * tables, avec la graine voulue), puis rendu au reste de la page. Rend la bonne réponse.
 */
async function drawTables(page: Page, seed: number, action: () => Promise<void>): Promise<string> {
  await page.evaluate(
    (r) => {
      const store = window as unknown as { random?: () => number };
      store.random ??= Math.random;
      Math.random = () => r;
    },
    (seed + 0.5) / 1e9,
  );
  await action();
  // Le retour sur la réponse dure 350 ms avant la question suivante.
  await page.waitForTimeout(700);
  await page.evaluate(() => (Math.random = (window as unknown as { random: () => number }).random));
  const asked = ([1, 2, 3, 4, 5] as const).map((level) => generate('m5-tables', level, seed));
  const shown = (await page.getByRole('main').getByRole('heading', { level: 1 }).innerText()).trim();
  const question = asked.find((q) => q.prompt === shown);
  if (question?.answer.kind !== 'number') throw new Error(`question inattendue : ${shown}`);
  return String(question.answer.value.n);
}

/** Ouvre un défi ; rend de quoi répondre juste ou faux, question après question. */
async function startDefi(page: Page, defi: 'chrono' | 'survie') {
  await page.goto(`/partie/defi/${defi}/maths`);
  const start = page.getByRole('button', { name: /C’est parti/ });
  await expect(start).toBeVisible();
  let seed = 1;
  // Le décompte 3-2-1-GO passe avant la 1re question : le hasard reste figé jusqu'à son tirage.
  let expected = await drawTables(page, seed, async () => {
    await start.click();
    // Pas de décompte avec « réduire les animations ».
    await page
      .getByTestId('compte-a-rebours')
      .waitFor({ timeout: 2000 })
      .catch(() => undefined);
    await page.getByTestId('compte-a-rebours').waitFor({ state: 'detached' });
  });
  return async (right = true) => {
    const text = right ? expected : '987654';
    expected = await drawTables(page, ++seed, () => type(page, text));
  };
}

test('Défis : le score prend feu avec le combo — jamais la barre de temps du chrono', async ({ page }, info) => {
  test.setTimeout(180_000);
  await newPlayer(page, 'Brasier');
  await mockMedals(page);
  await createFirstProfile(page);

  let answer = await startDefi(page, 'survie');
  await expectBarFire(page, null);
  await capture(page, info, 'survie-1-sans-serie');
  await answer();
  await answer();
  await expectBarFire(page, 'embers');
  await capture(page, info, 'survie-2-braises');
  await answer();
  await expectBarFire(page, 'flames');
  await capture(page, info, 'survie-3-feu');
  await expectSmoothFire(page, info, page.getByTestId('bar-fire').locator('canvas'), 'Survie');
  // Erreur : le feu s'éteint puis disparaît.
  await answer(false);
  await expectBarFire(page, null);

  answer = await startDefi(page, 'chrono');
  await capture(page, info, 'chrono-1-sans-serie');
  await answer();
  await answer();
  await expectBarFire(page, 'embers');
  await capture(page, info, 'chrono-2-braises');
  await answer();
  await expectBarFire(page, 'flames');
  await capture(page, info, 'chrono-3-feu');
  // Jamais de feu sur la barre de temps du Contre-la-montre.
  const time = page.getByRole('progressbar', { name: 'Temps restant' });
  await expect(time.locator('..').getByTestId('bar-fire')).toHaveCount(0);
  // Le feu est bien derrière le score.
  await expect(
    page
      .getByLabel(/\d+ points/)
      .locator('..')
      .getByTestId('bar-fire'),
  ).toHaveCount(1);

  // Animations réduites : image figée.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  answer = await startDefi(page, 'survie');
  for (let i = 0; i < 3; i++) await answer();
  await expect(page.getByTestId('bar-fire')).toHaveAttribute('data-still', 'true');
});

test('Mode Histoire : la vie du boss prend feu au 3e coup d’affilée', async ({ page }, info) => {
  test.setTimeout(120_000);
  await newPlayer(page, 'Flamme');
  await createFirstProfile(page);
  await page.getByRole('button', { name: 'Histoire', exact: true }).click();
  await skipEmperor(page);
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  const started = page.waitForResponse((r) => r.url().endsWith('/api/v1/battles'));
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Nombres relatifs' })
    .getByRole('button', { name: 'Combattre' })
    .click();
  let view = (await (await started).json()) as BattleView;
  await skipDialogue(page);

  // Trois mobs, une erreur sur le 4e (série à zéro), puis il tombe : le boss arrive à 1 d'affilée.
  for (let i = 0; i < 3; i++) view = await answerBattle(page, view, true);
  view = await answerBattle(page, view, false);
  await page.getByRole('button', { name: 'Continuer' }).click();
  view = await answerBattle(page, view, true);
  const arrival = page.getByTestId('boss-arrival');
  await revealBubbles(page, arrival, 3);
  await arrival.getByRole('button', { name: 'Passer' }).click();
  const question = () => expect(page.locator(`main[data-turn="${view.turn}"]`)).toBeVisible({ timeout: 8000 });
  await question();
  await expectBarFire(page, null);
  await capture(page, info, 'histoire-1-sans-serie');
  view = await answerBattle(page, view, true);
  await question();
  await expectBarFire(page, 'embers');
  await capture(page, info, 'histoire-2-braises');
  view = await answerBattle(page, view, true);
  // Dernière vie : le boss passe en rage, trois touchers.
  const rage = page.getByRole('dialog', { name: /passe en rage/ });
  await expect(rage).toBeVisible();
  for (let k = 0; k < 3; k++) {
    await page.waitForTimeout(700); // anti double-toucher
    await rage.getByRole('button', { name: 'Passer' }).click();
  }
  await question();
  await expectBarFire(page, 'flames');
  await capture(page, info, 'histoire-3-feu');
  await expectSmoothFire(page, info, page.getByTestId('bar-fire').locator('canvas'), 'Histoire');
});
