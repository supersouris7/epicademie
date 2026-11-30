import { expect, test, type Page } from '@playwright/test';
import { generate } from '../packages/content/src/index.ts';
import type { BattleView } from '../packages/shared/src/index.ts';
import { openAnswer } from './answer.ts';
import { skipDialogue } from './dialogues.ts';
import { createFirstProfile, signupFamily } from './family.ts';
import { expectHud, expectSceneUnderHud, quitFromPause } from './hudChecks.ts';

/**
 * HUD sur tous les appareils : mêmes règles dans chaque mode (voir `hudChecks.ts`), menu
 * lisible, déconnexion refusée sans code parent. Le duel à plusieurs est contrôlé dans multi.spec.ts.
 */
async function newPlayer(page: Page): Promise<void> {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Hud${Date.now() % 100000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
}

test('HUD commun : entraînement, combat, défis, épreuve', async ({ page }) => {
  test.setTimeout(120_000);
  await newPlayer(page);

  await page.goto('/partie/entrainement/m5-calcul/m5-tables');
  // L'objet Indice du sac est dans les équipements du HUD.
  await expect(page.locator('[data-hud]').getByLabel('Objets équipés')).toBeVisible();
  await expectHud(page, { equipment: true });
  await quitFromPause(page, 'Quitter la série');
  await expect(page).toHaveURL(/\/hub$/);

  // Combat : aucune Pause pendant les dialogues avant combat, puis HUD complet avec la 1re question.
  const started = page.waitForResponse((r) => r.url().endsWith('/api/v1/battles'));
  await page.goto('/partie/boss/m5-relatifs');
  const pass = page.getByRole('button', { name: 'Passer' });
  await pass.waitFor({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Pause' })).toHaveCount(0);
  await skipDialogue(page);
  await expect(page.locator('main[data-turn]')).toBeVisible({ timeout: 10_000 });
  await expectHud(page, { equipment: true });
  // Pendant un coup (juste ou faux), la scène et ses répliques restent sous le HUD.
  const asked = ((await (await started).json()) as BattleView).question!;
  if (generate(asked.skillId, asked.level, asked.seed).answer.kind === 'choice') {
    await page.locator('main[data-turn]').getByRole('tabpanel').getByRole('button').first().click();
  } else {
    await openAnswer(page);
    await page.keyboard.type('987654');
    await page.keyboard.press('Enter');
  }
  await expectSceneUnderHud(page);

  // Les défis se jouent sur les notions réussies : les tables sont données « en or » à ce profil neuf.
  await page.route('**/api/v1/profiles/*/skills', (route) =>
    route.fulfill({
      json: [
        {
          skillId: 'm5-tables',
          stage: 1,
          due: null,
          attempts: 5,
          correct: 5,
          recent: [true],
          maintained: 0,
          best: 5,
          lastPracticed: null,
        },
      ],
    }),
  );
  for (const defi of ['survie', 'chrono']) {
    await page.goto(`/partie/defi/${defi}/maths`);
    await page.getByRole('button', { name: /C’est parti/ }).click();
    await expect(page.locator('main')).toBeVisible();
    await expectHud(page);
  }
  await quitFromPause(page, 'Quitter le défi');
  await expect(page.getByRole('heading', { name: /points/ })).toBeVisible();
  await page.unroute('**/api/v1/profiles/*/skills');

  await page.goto('/jouer/evaluation/maths');
  await page.getByRole('button', { name: 'Lancer l’Épreuve des Origines' }).click();
  await expect(page).toHaveURL(/\/partie\/evaluation\//);
  await expect(page.locator('main')).toBeVisible();
  await expectHud(page);
  await quitFromPause(page, 'Quitter l’épreuve');
  await expect(page).toHaveURL(/\/hub$/);
});

test('menu : icônes seules sur téléphone ; déconnexion refusée sans code parent', async ({ page }, testInfo) => {
  await newPlayer(page);
  const nav = page.getByRole('navigation', { name: 'Menu principal' });
  if (testInfo.project.name === 'smartphone') await expect(nav.getByText('Paramètres')).toBeHidden();
  await nav.getByRole('button', { name: 'Paramètres' }).click();

  // Sans code parent, le serveur refuse, même en appelant l'API directement.
  const headers = { origin: new URL(page.url()).origin };
  expect((await page.request.post('/api/v1/auth/parent/lock', { headers })).status()).toBe(200);
  expect((await page.request.post('/api/v1/auth/logout', { headers })).status()).toBe(403);

  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  const gate = page.getByRole('dialog', { name: 'Espace parent' });
  await gate.getByRole('button', { name: 'Annuler' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Paramètres' })).toBeVisible();
});
