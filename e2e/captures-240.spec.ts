import { expect, test, type Page } from '@playwright/test';
import type { BattleView } from '../packages/shared/src/index.ts';
import { answerBattle } from './battle.ts';
import { signupFamily } from './family.ts';
import { skipEmperor } from './heroSelect.ts';

/**
 * Captures et vidéos de la refonte du Mode Combat (ticket 240) : `CAPTURES_240=<dossier>` les écrit ; sans cette
 * variable (CI), les tests sont ignorés. Un compte est préparé une fois (choix du héros à trois), puis chaque héros
 * joue l'ouverture (dialogue en bulles, HUD, « En garde ! ») et un échange (tir réussi, puis erreur et riposte), filmés.
 */
const dir = process.env.CAPTURES_240;
const STATE = `${dir ?? '/tmp'}/etat-240.json`;
const HEROES = ['alex', 'lina', 'pixel'] as const;

test.describe.configure({ mode: 'serial' });
test.use({ video: 'on' });

const shot = async (page: Page, file: string, wait = 0) => {
  if (wait) await page.waitForTimeout(wait);
  await page.screenshot({ path: `${dir}/${file}.png` });
};

/** Prises rapprochées pendant un coup (le tir et l'impact durent moins d'une seconde). */
async function burst(page: Page, name: string, count: number): Promise<void> {
  // Part dès que la scène d'action apparaît (le coup vient d'être joué).
  await page.getByTestId('battle-scene').waitFor({ timeout: 10_000 });
  for (let i = 1; i <= count; i++) {
    await page.screenshot({ path: `${dir}/${name}-${i}.png`, scale: 'css' });
    await page.waitForTimeout(45);
  }
}

async function openBattle(page: Page): Promise<BattleView> {
  await page.goto('/hub');
  // Série quotidienne du jour (une fois par jour) : un toucher.
  const daily = page.getByText('Touche l’écran pour jouer');
  if (
    await daily.waitFor({ state: 'visible', timeout: 2500 }).then(
      () => true,
      () => false,
    )
  )
    await daily.click();
  await page.getByRole('button', { name: /^Mode Histoire/ }).click();
  const emperor = page.getByRole('dialog', { name: 'L’Empereur du Savoir' });
  const met = await emperor.waitFor({ state: 'visible', timeout: 3000 }).then(
    () => true,
    () => false,
  );
  if (met) await skipEmperor(page);
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  const started = page.waitForResponse((r) => r.url().endsWith('/api/v1/battles'));
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Nombres relatifs' })
    .getByRole('button', { name: 'Combattre' })
    .click();
  return (await (await started).json()) as BattleView;
}

/** Lit les bulles une à une, au rythme d'un joueur : attend que le texte soit écrit, puis touche. */
async function readBubbles(page: Page, prefix: string): Promise<void> {
  const intro = page.getByTestId('battle-intro');
  const bubbles = intro.getByRole('status');
  for (let n = 1; n <= 4; n++) {
    await expect(bubbles).toHaveCount(n, { timeout: 12_000 });
    const last = bubbles.nth(n - 1);
    const full = ((await last.getAttribute('aria-label')) ?? '').split(' : ').slice(1).join(' : ');
    if (n === 1) await shot(page, `${prefix}-2-bulle-1-ecriture`, 350);
    await expect(last.locator('[data-typed]')).toHaveText(full, { timeout: 8000 });
    if (n === 2 || n === 4) await shot(page, `${prefix}-${n === 2 ? '3' : '4'}-bulles-${n}`, 100);
    await page.waitForTimeout(900);
    await intro.locator('[data-tap-zone]').click();
  }
}

test('préparation : compte, choix du héros à trois', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Demo${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Un garçon' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await page.getByRole('button', { name: 'Créer son profil et jouer' }).click();
  await page.getByRole('button', { name: /^C’est parti, .+\s!$/ }).click();
  const select = page.getByRole('dialog', { name: 'Choisis ton héros' });
  await expect(select.getByRole('radio')).toHaveCount(3);
  await shot(page, `${info.project.name}-choix-heros-alex`, 900);
  await select.getByRole('radio', { name: /Pixel/ }).click();
  await shot(page, `${info.project.name}-choix-heros-pixel`, 900);
  await select.getByRole('radio', { name: /Lina/ }).click();
  await shot(page, `${info.project.name}-choix-heros-lina`, 900);
  await select.getByRole('button', { name: 'Choisir' }).click();
  await expect(page).toHaveURL(/\/hub$/);
  await page.context().storageState({ path: STATE });
});

for (const hero of HEROES) {
  test.describe(`combat avec ${hero}`, () => {
    test.use({ storageState: dir ? STATE : undefined });

    test(`ouverture et échange : ${hero}`, async ({ page }, info) => {
      test.skip(!dir, 'captures à la demande');
      test.setTimeout(150_000);
      const prefix = `${info.project.name}-${hero}`;
      const origin = new URL(info.project.use.baseURL ?? 'http://localhost:3100').origin;
      await page.goto('/hub');
      const profiles = (await (await page.request.get('/api/v1/profiles')).json()) as { id: string }[];
      const id = (
        Array.isArray(profiles) ? profiles : ((profiles as { profiles?: { id: string }[] }).profiles ?? [])
      )[0]?.id;
      const patched = await page.request.patch(`/api/v1/profiles/${id}`, { headers: { origin }, data: { hero } });
      expect(patched.ok()).toBe(true);

      let view = await openBattle(page);
      await shot(page, `${prefix}-1-entree-en-scene`, 500);
      await readBubbles(page, prefix);
      // Fin du dialogue : le HUD glisse en place, « En garde ! » claque au centre.
      await shot(page, `${prefix}-5-hud-glisse`, 250);
      await expect(page.getByText('En garde !')).toBeVisible();
      await shot(page, `${prefix}-6-en-garde`, 150);
      await expect(page.getByRole('progressbar', { name: 'Mobs restants' })).toBeVisible();
      await page.waitForTimeout(1500);
      await shot(page, `${prefix}-7-question`);

      // Bonne réponse : tir, impact, touché.
      const good = answerBattle(page, view, true);
      await burst(page, `${prefix}-8-tir`, 9);
      view = await good;
      await page.waitForTimeout(2200);

      // Erreur : riposte (le héros est touché).
      const bad = answerBattle(page, view, false);
      await burst(page, `${prefix}-9-riposte`, 9);
      await bad;
      await shot(page, `${prefix}-10-explication`, 1200);
      await page.getByRole('button', { name: 'Continuer' }).click();
      await page.waitForTimeout(800);

      await page.close();
      await page.video()?.saveAs(`${dir}/${prefix}-ouverture-et-echange.webm`);
    });
  });
}

test.describe('combat jusqu’au K.O.', () => {
  test.use({ storageState: dir ? STATE : undefined });

  test('boss vaincu : K.O. et ralenti', async ({ page }, info) => {
    test.skip(!dir, 'captures à la demande');
    test.setTimeout(240_000);
    const origin = new URL(info.project.use.baseURL ?? 'http://localhost:3100').origin;
    await page.goto('/hub');
    const profiles = (await (await page.request.get('/api/v1/profiles')).json()) as { id: string }[];
    const id = (Array.isArray(profiles) ? profiles : ((profiles as { profiles?: { id: string }[] }).profiles ?? []))[0]
      ?.id;
    await page.request.patch(`/api/v1/profiles/${id}`, { headers: { origin }, data: { hero: 'alex' } });
    let view = await openBattle(page);
    await page.getByRole('button', { name: 'Passer' }).click({ delay: 700 });
    await expect(page.getByRole('progressbar', { name: 'Mobs restants' })).toBeVisible();
    let sawBoss = false;
    let sawRage = false;
    while (view.status === 'fighting') {
      if (view.bossLives === 1 && !sawRage) {
        const rage = page.getByRole('dialog', { name: /passe en rage/ });
        await expect(rage).toBeVisible();
        for (let k = 0; k < 3; k++) {
          await page.waitForTimeout(700);
          await rage.getByRole('button', { name: 'Passer' }).click();
        }
        sawRage = true;
      }
      if (view.mobsDefeated === 4 && !sawBoss) {
        const arrival = page.getByTestId('boss-arrival');
        await expect(arrival.getByRole('status')).toHaveCount(1, { timeout: 8000 });
        await shot(page, `${info.project.name}-arrivee-boss`, 800);
        await arrival.getByRole('button', { name: 'Passer' }).click();
        await expect(page.getByRole('progressbar', { name: /Vies de/ })).toBeVisible();
        sawBoss = true;
      }
      const last = view.bossLives === 1 && view.mobsDefeated >= 4;
      const step = answerBattle(page, view, true);
      if (last) await burst(page, `${info.project.name}-ko`, 14);
      view = await step;
    }
    await expect(page.getByTestId('end-value')).toBeVisible({ timeout: 15_000 });
  });
});
