import { expect, test, type Page } from '@playwright/test';
import { generate } from '../packages/content/src/index.ts';
import type { BattleView } from '../packages/shared/src/index.ts';
import { openAnswer } from './answer.ts';
import { answerBattle } from './battle.ts';
import { skipDialogue } from './dialogues.ts';
import { createFirstProfile, signupFamily } from './family.ts';
import { capture, expectBarFire, expectSmoothFire } from './fireChecks.ts';
import { chooseHero, skipEmperor } from './heroSelect.ts';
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
    const shown = page.getByText(/^Niveau \d$/);
    await expect(shown).toHaveCount(1);
    const { answer } = generate('m5-tables', Number((await shown.innerText()).slice(-1)) as 1 | 2 | 3, 1);
    if (answer.kind !== 'number') throw new Error('réponse attendue : nombre');
    const sent = page.waitForResponse((r) => r.url().endsWith('/answers'));
    await type(page, String(answer.value.n));
    await sent;
    await expectBarFire(page, level);
    if (i === 2) await capture(page, info, 'entrainement-1-sans-serie');
    if (i === 3) await capture(page, info, 'entrainement-2-braises');
    if (i === 4) await capture(page, info, 'entrainement-3-feu');
    // Bonne réponse : la question suivante arrive toute seule.
    if (i < 4) await expect(page.getByText(/^\+\d+ XP/)).toHaveCount(0);
  }
});

/** Défi : « Calcule 3 × 2. » à chaque question (hasard figé le temps du tirage). */
async function answerDefi(page: Page, text: string) {
  await page.evaluate(() => {
    const real = Math.random;
    Math.random = () => 0;
    window.setTimeout(() => (Math.random = real), 800);
  });
  await type(page, text);
  await page.waitForTimeout(900);
  await expect(page.getByText('Calcule 3 × 2.')).toBeVisible();
}

async function startDefi(page: Page, defi: 'chrono' | 'survie') {
  await page.goto(`/partie/defi/${defi}/maths`);
  const start = page.getByRole('button', { name: /C’est parti/ });
  await expect(start).toBeVisible();
  await page.evaluate(() => {
    const real = Math.random;
    Math.random = () => 0;
    window.setTimeout(() => (Math.random = real), 2000);
  });
  await start.click();
  await expect(page.getByText('Calcule 3 × 2.')).toBeVisible();
}

test('Défis : le score prend feu au combo ×3, jamais la barre de temps', async ({ page }, info) => {
  test.setTimeout(120_000);
  await newPlayer(page, 'Brasier');
  await mockMedals(page);
  await createFirstProfile(page);

  await startDefi(page, 'survie');
  await expectBarFire(page, null);
  await capture(page, info, 'survie-1-sans-serie');
  await answerDefi(page, '6');
  await answerDefi(page, '6');
  await expectBarFire(page, 'embers');
  await capture(page, info, 'survie-2-braises');
  await answerDefi(page, '6');
  await expectBarFire(page, 'flames');
  await capture(page, info, 'survie-3-feu');
  await expectSmoothFire(page, info, page.getByTestId('bar-fire').locator('canvas'), 'Survie');
  // Erreur : le feu s'éteint puis disparaît.
  await answerDefi(page, '5');
  await expectBarFire(page, null);

  await startDefi(page, 'chrono');
  await capture(page, info, 'chrono-1-sans-serie');
  await answerDefi(page, '6');
  await answerDefi(page, '6');
  await capture(page, info, 'chrono-2-braises');
  await answerDefi(page, '6');
  await expectBarFire(page, 'flames');
  await capture(page, info, 'chrono-3-feu');
  const time = page.getByRole('progressbar', { name: 'Temps restant' });
  await expect(time.locator('..').getByTestId('bar-fire')).toHaveCount(0);

  // Animations réduites : image figée.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await startDefi(page, 'survie');
  for (let i = 0; i < 3; i++) await answerDefi(page, '6');
  await expect(page.getByTestId('bar-fire')).toHaveAttribute('data-still', 'true');
});

test('Mode Histoire : la vie du boss prend feu au 3e coup d’affilée', async ({ page }, info) => {
  test.setTimeout(120_000);
  await newPlayer(page, 'Flamme');
  await createFirstProfile(page);
  await page.getByRole('button', { name: /^Mode Histoire/ }).click();
  await chooseHero(page);
  await skipEmperor(page);
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  const provoke = page.getByRole('dialog', { name: /te provoque/ });
  await expect(provoke).toBeVisible();
  await page.waitForTimeout(700); // anti double-toucher
  await provoke.getByRole('button', { name: 'Passer' }).click();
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
  await expect(arrival.getByRole('status')).toHaveCount(3, { timeout: 8000 });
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
});
