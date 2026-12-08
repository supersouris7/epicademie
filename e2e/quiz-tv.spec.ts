import { expect, test, type Browser, type Page } from '@playwright/test';
import { newPlayer } from './players.ts';

/**
 * Quiz TV de bout en bout : un écran de télé (1920 × 1080) et trois téléphones sans compte, du code à saisir jusqu'au
 * podium. Une seule fois, sur l'écran de télé : le déroulé automatique dure plus d'une minute.
 */

/** Un téléphone invité : contexte à part (aucun cookie de la famille), écran de 390 × 844. */
async function phoneOf(browser: Browser): Promise<Page> {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  return context.newPage();
}

/** Les joueurs dont la manette est active répondent (la bonne réponse n'a pas d'importance ici). */
async function answerWherePossible(phones: readonly Page[]) {
  let i = 0;
  for (const phone of phones) {
    const button = phone.getByRole('button', { name: /^Réponse [ABCD]/ }).nth(i++ % 4);
    if (await button.count()) await button.click();
  }
}

test('Quiz TV : code, pseudo refusé puis accepté, niveaux, équipes, partie jusqu’au podium', async ({
  browser,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'ordinateur-tv', 'écran de télé seulement');
  test.setTimeout(240_000);
  // L'appareil de la famille : un compte, un profil, l'accueil ; l'écran de la télé fait 1920 × 1080.
  const tv = await newPlayer(browser, `Léa${Date.now() % 10000}`, {});
  await tv.setViewportSize({ width: 1920, height: 1080 });

  // Accueil : la tuile Quiz TV est ouverte (plus « À venir »).
  await expect(tv.getByRole('button', { name: 'Quiz TV, à venir' })).toHaveCount(0);
  await tv.getByRole('button', { name: /^Quiz TV/ }).click();
  await expect(tv).toHaveURL(/\/quiz-tv$/);

  // Salon : réglages, QR code, code de 5 lettres, joueurs, lancement : tout sur un écran, sans défiler.
  const codeLabel = tv.getByLabel(/^Code [A-Z ]+$/);
  await expect(codeLabel).toBeVisible();
  const code = ((await codeLabel.getAttribute('aria-label')) ?? '').replace('Code ', '').replace(/ /g, '');
  expect(code).toMatch(/^[BCDFGHJKMNPQRSTVWXZ]{5}$/);
  await expect(tv.getByRole('region', { name: 'Réglages' })).toBeVisible();
  await expect(tv.getByRole('img', { name: /QR code/ })).toBeVisible();
  await expect(tv.getByRole('region', { name: 'Joueurs' })).toBeVisible();
  await expect(tv.getByRole('button', { name: /Lancer la partie/ })).toBeDisabled();
  await expect(tv.getByRole('status')).toContainText('Il faut au moins 2 joueurs');
  expect(await tv.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)).toBe(true);

  // Premier téléphone : un code faux est refusé, un pseudo grossier aussi, puis tout passe.
  const a = await phoneOf(browser);
  await a.goto('/rejoindre');
  await a.getByLabel('Code de la salle').fill('zzzzz');
  await a.getByRole('button', { name: 'Rejoindre', exact: true }).click();
  await expect(a.getByRole('alert')).toContainText('Code inconnu');
  await a.goto(`/rejoindre#${code.toLowerCase()}`);
  await expect(a.getByLabel('Code de la salle')).toHaveValue(code);
  await a.getByRole('button', { name: 'Rejoindre', exact: true }).click();
  await a.getByLabel('Ton pseudo').fill('M3rde');
  await a.getByRole('button', { name: 'Continuer' }).click();
  await a.getByRole('button', { name: 'CM2', exact: true }).click();
  await expect(a.getByRole('alert')).toContainText('Ce pseudo n’est pas possible');
  await a.getByRole('button', { name: 'Changer de pseudo' }).click();
  await a.getByLabel('Ton pseudo').fill('Renard bleu');
  await a.getByRole('button', { name: 'Continuer' }).click();
  await a.getByRole('button', { name: 'CM2', exact: true }).click();
  await expect(a.getByRole('heading', { name: 'Tu es dans la partie !' })).toBeVisible();

  // Un pseudo déjà pris est refusé aussi ; deuxième téléphone, d'un autre niveau.
  const b = await phoneOf(browser);
  await b.goto(`/rejoindre#${code}`);
  await b.getByRole('button', { name: 'Rejoindre', exact: true }).click();
  await b.getByLabel('Ton pseudo').fill('renard BLEU');
  await b.getByRole('button', { name: 'Continuer' }).click();
  await b.getByRole('button', { name: 'Adulte', exact: true }).click();
  await expect(b.getByRole('alert')).toContainText('Ce pseudo n’est pas possible');
  await b.getByRole('button', { name: 'Changer de pseudo' }).click();
  await b.getByLabel('Ton pseudo').fill('Capitaine Pop');
  await b.getByRole('button', { name: 'Continuer' }).click();
  await b.getByRole('button', { name: 'Adulte', exact: true }).click();
  await expect(b.getByRole('heading', { name: 'Tu es dans la partie !' })).toBeVisible();

  // L'écran liste les arrivées avec leur niveau ; le total est arrondi pour que chaque niveau ait autant de questions.
  const players = tv.getByRole('region', { name: 'Joueurs' });
  await expect(players).toContainText('Renard bleu');
  await expect(players).toContainText('Capitaine Pop');
  await expect(tv.getByText(/Niveaux : CM2 · Adulte · 10 questions/)).toBeVisible();

  // Équipes : répartition automatique, le téléphone annonce l'équipe.
  await tv.getByRole('button', { name: 'Équipes', exact: true }).click();
  await expect(a.getByText(/Équipe (Dragons|Requins)/)).toBeVisible();
  await expect(b.getByText(/Équipe (Dragons|Requins)/)).toBeVisible();
  // « Au choix » : chacun choisit, le lancement attend.
  await tv.getByRole('button', { name: 'Au choix' }).click();
  await expect(a.getByRole('heading', { name: 'Choisis ton équipe' })).toBeVisible();
  await expect(tv.getByRole('button', { name: /Lancer la partie/ })).toBeDisabled();
  await a.getByRole('button', { name: /Dragons/ }).click();
  await a.getByRole('button', { name: 'Rejoindre l’équipe' }).click();
  await b.getByRole('button', { name: /Requins/ }).click();
  await b.getByRole('button', { name: 'Rejoindre l’équipe' }).click();
  await expect(tv.getByRole('button', { name: /Lancer la partie/ })).toBeEnabled();
  // Retour à « Chacun pour soi » et partie courte : 5 questions, rythme calme (le temps de contrôler le verrou).
  await tv.getByRole('button', { name: 'Chacun pour soi' }).click();
  await tv.getByRole('button', { name: '5', exact: true }).click();
  await tv.getByRole('button', { name: 'Calme' }).click();
  await expect(tv.getByText(/6 questions \(3 par niveau\)/)).toBeVisible();

  // Un 3e téléphone arrive trop tard : la salle est verrouillée dès le lancement.
  await tv.getByRole('button', { name: /Lancer la partie/ }).click();
  await expect(tv.getByRole('heading', { name: 'Aux CM2 de jouer !' })).toBeVisible();
  const late = await phoneOf(browser);
  await late.goto(`/rejoindre#${code}`);
  await late.getByRole('button', { name: 'Rejoindre', exact: true }).click();
  await expect(late.getByRole('alert')).toContainText('Partie en cours');

  // Niveaux à tour de rôle : le téléphone du niveau visé joue, l'autre regarde la télé.
  await expect(a.getByRole('button', { name: /^Réponse A/ })).toBeVisible();
  await expect(b.getByRole('heading', { name: 'C’est au tour des CM2 !' })).toBeVisible();
  // La 1re annonce est déjà passée (vérifiée plus haut) ; les suivantes sont relevées une à une.
  const turns = ['Aux CM2 de jouer !'];
  for (let question = 1; question <= 6; question++) {
    if (question > 1) {
      const announce = tv.getByRole('heading', { level: 1 }).filter({ hasText: 'de jouer !' });
      await announce.waitFor({ timeout: 30_000 });
      turns.push((await announce.textContent()) ?? '');
    }
    await tv.getByRole('timer').waitFor({ timeout: 15_000 });
    await answerWherePossible([a, b]);
    await tv.getByText(/^Réponse [ABCD] !$/).waitFor({ timeout: 30_000 });
    await expect(tv.getByRole('listitem').filter({ hasText: /^[▲◆●■]/ })).toHaveCount(4);
    if (question < 6) await expect(tv.getByRole('heading', { name: 'Classement' })).toBeVisible({ timeout: 20_000 });
  }
  expect(turns).toEqual([
    'Aux CM2 de jouer !',
    'Aux adultes de jouer !',
    'Aux CM2 de jouer !',
    'Aux adultes de jouer !',
    'Aux CM2 de jouer !',
    'Aux adultes de jouer !',
  ]);

  // Podium, mentions, puis chacun voit sa place.
  await expect(tv.getByRole('heading', { name: /^Bravo / })).toBeVisible({ timeout: 20_000 });
  await expect(tv.getByRole('button', { name: 'Rejouer' })).toBeVisible();
  await expect(a.getByText(/Merci d’avoir joué/)).toBeVisible();
  await expect(b.getByText(/Merci d’avoir joué/)).toBeVisible();
  await expect(a.getByText(/^\d+ pts$/)).toBeVisible();

  // Terminer : tout est effacé, les téléphones sont prévenus et le jeton ne sert plus.
  await tv.getByRole('button', { name: 'Terminer' }).click();
  await expect(tv.getByRole('heading', { name: 'Partie terminée' })).toBeVisible();
  await expect(a.getByRole('heading', { name: 'À bientôt !' })).toBeVisible();
  expect(await a.evaluate(() => sessionStorage.getItem('quiz.place'))).toBeNull();
  await a.getByRole('button', { name: 'Rejoindre une autre partie' }).click();
  await a.getByLabel('Code de la salle').fill(code);
  await a.getByRole('button', { name: 'Rejoindre', exact: true }).click();
  await expect(a.getByRole('alert')).toContainText('Code inconnu');
});

test('Quiz TV : sans compte famille, l’écran de jeu renvoie vers la connexion', async ({ page }) => {
  await page.goto('/quiz-tv');
  await expect(page).toHaveURL(/\/(connexion|bienvenue)/);
});
