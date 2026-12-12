import { expect, test, type Page } from '@playwright/test';
import { generate } from '../packages/content/src/index.ts';
import type { BattleView } from '../packages/shared/src/index.ts';
import { openAnswer } from './answer.ts';
import { skipDialogue } from './dialogues.ts';
import { createFirstProfile, signupFamily } from './family.ts';
import { expectHud, expectSceneUnderHud, quitFromPause } from './hudChecks.ts';
import { mockMedals, unmockMedals } from './medals.ts';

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
  // Pas d'équipement à l'entraînement (l'indice est le quota de la série, affiché à part).
  await expect(page.getByLabel('Objets équipés')).toHaveCount(0);
  await expect(page.getByText('Indices : 3 restants')).toBeVisible();
  await expectHud(page);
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
  // L'indice gratuit du combat (3, ADR 0072) est dans l'équipement : onglet sac même au téléphone.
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

  // Les défis se débloquent avec des médailles : maths débloquées pour ce profil neuf.
  await mockMedals(page);
  for (const defi of ['survie', 'chrono']) {
    await page.goto(`/partie/defi/${defi}/maths`);
    await page.getByRole('button', { name: /C’est parti/ }).click();
    await expect(page.locator('main')).toBeVisible();
    await expectHud(page);
  }
  await quitFromPause(page, 'Quitter le défi');
  await expect(page.getByTestId('end-value')).toBeVisible();
  await unmockMedals(page);

  await page.goto('/jouer/evaluation/maths');
  await page.getByRole('button', { name: 'Lancer l’Épreuve des Origines' }).click();
  await expect(page).toHaveURL(/\/partie\/evaluation\//);
  await expect(page.locator('main')).toBeVisible();
  await expectHud(page);
  await quitFromPause(page, 'Quitter l’épreuve');
  await expect(page).toHaveURL(/\/hub$/);
});

test('smartphone couché (640 px, le plus étroit) : équipements du HUD sur une seule ligne, alignés, cibles ≥ 44 px', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'smartphone', 'profil smartphone uniquement');
  test.setTimeout(120_000);
  // Téléphone couché : la dernière ligne du HUD (équipements à gauche, Pause et drapeau à droite) est affichée.
  await page.setViewportSize({ width: 640, height: 320 });
  await newPlayer(page);
  // Trois objets équipés : la ligne du HUD est pleine.
  await page.route('**/api/v1/battles', async (route) => {
    const response = await route.fetch();
    const view = (await response.json()) as object;
    await route.fulfill({ response, json: { ...view, equipped: ['bouclier', 'soin', 'indice'] } });
  });
  await page.goto('/partie/boss/m5-relatifs');
  await skipDialogue(page);
  await expect(page.locator('main[data-turn]')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByLabel('Objets équipés').getByRole('button')).toHaveCount(3);
  // Sans débordement ni retour à la ligne, alignés (même taille, même ligne de base, espacement régulier,
  // cibles ≥ 44 px — voir expectAlignedItems à ≤ 640 px) ; Pause et drapeau restent à droite (expectHud).
  await expectHud(page, { equipment: true });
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
