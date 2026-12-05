import { expect, test, type Page } from '@playwright/test';
import { openAnswer } from './answer.ts';
import { newPlayer } from './players.ts';

/**
 * Captures « barre de la série en cases » (Entraînement) : `CAPTURES_236=<dossier>` les écrit ;
 * sans cette variable (CI), le test est ignoré. Une partie avec une mauvaise puis une bonne réponse.
 */
const dir = process.env.CAPTURES_236;

const cases = (page: Page) => page.locator('[role=progressbar][aria-label="Progression de la série"] > [data-state]');

async function type(page: Page, text: string) {
  await openAnswer(page);
  for (const key of text) await page.getByRole('button', { name: key, exact: true }).click();
  await page.getByRole('button', { name: 'OK' }).click();
}

test('captures : barre de la série en cases', async ({ browser }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  const player = await newPlayer(browser, `Cas${Date.now() % 10000}`, {});
  const name = info.project.name;
  await player.goto('/partie/entrainement/m5-calcul/m5-tables');
  await player.getByRole('progressbar', { name: 'Progression de la série' }).waitFor();
  await expect(cases(player)).not.toHaveCount(0);
  await expect(cases(player).first()).toHaveAttribute('data-state', 'current');
  await player.waitForTimeout(500);
  await player.screenshot({ path: `${dir}/${name}-1-depart.png` });

  // Mauvaise réponse, deux fois (le 2e essai échoue aussi) : la case devient rouge.
  for (let i = 0; i < 2; i++) {
    await expect(player.getByRole('button', { name: /^(OK|Ta réponse.*)$/ })).toBeVisible();
    await openAnswer(player);
    await player.getByRole('button', { name: 'Moins' }).click();
    await player.getByRole('button', { name: '1', exact: true }).click();
    await player.getByRole('button', { name: 'OK' }).click();
    const close = player.getByRole('button', { name: 'Fermer', exact: true });
    if (await close.isVisible()) await close.click();
  }
  await expect(cases(player).first()).toHaveAttribute('data-state', 'wrong');
  await player.waitForTimeout(500);
  await player.screenshot({ path: `${dir}/${name}-2-fausse.png` });

  // Passer l'explication jusqu'à la question suivante.
  const more = player.getByRole('button', { name: /^Suivant|^Continuer$|^Oui, j’essaie$/ });
  for (let i = 0; i < 10 && (await more.isVisible()); i++) {
    await more.click({ force: true });
    await player.waitForTimeout(600);
  }
  await expect(player.getByRole('button', { name: /^(OK|Ta réponse.*)$/ })).toBeVisible();

  // Bonnes réponses (« a × b » lu dans l'énoncé) : la question similaire ne compte pas dans la barre,
  // la suivante oui.
  const right = player.locator('[role=progressbar] > [data-state="right"]');
  for (let i = 0; i < 4 && (await right.count()) === 0; i++) {
    await expect(player.getByRole('button', { name: /^(OK|Ta réponse.*)$/ })).toBeVisible();
    const text = (await player.getByRole('main').innerText()).replace(/\s+/g, ' ');
    const m = /(\d+) ?[×x] ?(\d+)/.exec(text);
    expect(m, text).not.toBeNull();
    await type(player, String(Number(m![1]) * Number(m![2])));
    // Bonne réponse : la question suivante arrive toute seule.
    await player.waitForTimeout(2500);
  }
  await expect(right.first()).toBeVisible();
  await player.waitForTimeout(500);
  await player.screenshot({ path: `${dir}/${name}-3-juste.png` });
});
