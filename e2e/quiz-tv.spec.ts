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

  // Accueil : la tuile Quiz TV est visible mais verrouillée « à venir » ; l'écran de jeu reste joignable par son adresse.
  const tile = tv.getByRole('button', { name: 'Quiz TV, à venir' });
  await expect(tile).toBeVisible();
  await expect(tile).toHaveAttribute('aria-disabled', 'true');
  await tv.goto('/quiz-tv');
  await expect(tv).toHaveURL(/\/quiz-tv$/);
  // Entrée : l'écran de cet appareil (l'autre choix est la télé appairée, testé plus bas).
  await tv.getByRole('button', { name: 'Utiliser cet écran' }).click();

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
    // La question propose 2 à 4 réponses (la manette joue sur ses premiers boutons).
    const reponses = tv.getByRole('listitem').filter({ hasText: /^[▲◆●■]/ });
    await expect.poll(async () => await reponses.count()).toBeGreaterThanOrEqual(2);
    expect(await reponses.count()).toBeLessThanOrEqual(4);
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

/** Captures facultatives (variable `QUIZTV_CAPTURES` : dossier de sortie), pour la recette visuelle. */
async function shot(page: Page, name: string) {
  const dir = process.env.QUIZTV_CAPTURES;
  if (dir) await page.screenshot({ path: `${dir}/${name}.png` });
}

test('Quiz TV appairé : /tv affiche un code, le téléphone de l’hôte devient la télécommande et joue aussi', async ({
  browser,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'ordinateur-tv', 'écran de télé seulement');
  test.setTimeout(240_000);
  const name = `Léa${Date.now() % 10000}`;

  // La télé : un navigateur sans compte sur /tv, un code court, rien à taper.
  const tvContext = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const tv = await tvContext.newPage();
  await tv.goto('/tv');
  const pairing = tv.getByRole('status', { name: /^Code [A-Z0-9 ]+$/ });
  await expect(pairing).toBeVisible();
  const tvCode = ((await pairing.getAttribute('aria-label')) ?? '').replace('Code ', '').replace(/ /g, '');
  expect(tvCode).toMatch(/^[ACDEFGHJKMNPQRTUVWXY3469]{4}$/);
  await expect(tv.getByText('Afficher sur la TV')).toBeVisible();
  await shot(tv, 'tv-code');

  // Le téléphone de l'hôte (compte famille) : Quiz TV, puis « Afficher sur la TV » et le code.
  const host = await newPlayer(browser, name, {});
  await host.setViewportSize({ width: 390, height: 844 });
  // Tuile « à venir » à l'accueil : l'entrée du Quiz TV se teste par son adresse directe.
  await host.goto('/quiz-tv');
  await expect(host.getByRole('button', { name: 'Utiliser cet écran' })).toBeVisible();
  await shot(host, 'tel-choix');
  await host.getByRole('button', { name: 'Afficher sur la TV' }).click();
  await host.getByLabel('Code de la télé').fill('aaaa');
  await host.getByRole('button', { name: 'Afficher sur la TV' }).click();
  await expect(host.getByRole('alert')).toContainText('Ce code ne marche pas');
  await host.getByLabel('Code de la télé').fill(tvCode.toLowerCase());
  await shot(host, 'tel-saisie');
  await host.getByRole('button', { name: 'Afficher sur la TV' }).click();
  await expect(host.getByRole('heading', { name: /Télécommande/ })).toBeVisible();

  // La télé affiche le salon, en lecture seule, avec qui l'a appairée et le code des invités.
  await expect(tv.getByText(`Partie de la famille ${name}`)).toBeVisible();
  await expect(tv.getByRole('img', { name: /QR code/ })).toBeVisible();
  await expect(tv.getByRole('button', { name: /Lancer la partie/ })).toHaveCount(0);
  const codeLabel = tv.getByLabel(/^Code [A-Z ]+$/);
  const code = ((await codeLabel.getAttribute('aria-label')) ?? '').replace('Code ', '').replace(/ /g, '');
  expect(code).toMatch(/^[BCDFGHJKMNPQRSTVWXZ]{5}$/);

  // Règles depuis le téléphone ; la télé suit.
  await host.getByRole('button', { name: '5', exact: true }).click();
  await host.getByRole('button', { name: 'Calme' }).click();
  await expect(tv.getByText(/Niveaux|2 joueurs|5 questions/).first()).toBeVisible();
  await shot(host, 'tel-telecommande');

  // « Je joue aussi » : pseudo = prénom du profil, niveau, puis la manette est dans la même page.
  await host.getByRole('button', { name: 'Je joue aussi' }).click();
  await expect(host.getByLabel('Ton pseudo')).toHaveValue(name);
  await shot(host, 'tel-je-joue-aussi');
  await host.getByRole('button', { name: 'Continuer' }).click();
  await host.getByRole('button', { name: 'CM2', exact: true }).click();
  await expect(host.getByRole('heading', { name: 'Tu es dans la partie !' })).toBeVisible();

  // Un invité rejoint avec le code de la salle.
  const guestContext = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const guest = await guestContext.newPage();
  await guest.goto(`/rejoindre#${code}`);
  await guest.getByRole('button', { name: 'Rejoindre', exact: true }).click();
  await guest.getByLabel('Ton pseudo').fill('Capitaine Pop');
  await guest.getByRole('button', { name: 'Continuer' }).click();
  await guest.getByRole('button', { name: 'Adulte', exact: true }).click();
  await expect(guest.getByRole('heading', { name: 'Tu es dans la partie !' })).toBeVisible();
  await expect(tv.getByRole('region', { name: 'Joueurs' })).toContainText('Capitaine Pop');
  await expect(tv.getByRole('region', { name: 'Joueurs' })).toContainText(name);
  await shot(tv, 'tv-salon');

  // Lancement depuis la télécommande, puis la manette du téléphone : réponses jusqu'au podium.
  await host.getByRole('button', { name: 'Télécommande' }).click();
  await host.getByRole('button', { name: 'Lancer la partie' }).click();
  await expect(tv.getByRole('heading', { name: 'Aux CM2 de jouer !' })).toBeVisible();
  await host.getByRole('button', { name: 'Ma manette' }).click();
  for (let question = 1; question <= 6; question++) {
    await tv.getByRole('timer').waitFor({ timeout: 40_000 });
    for (const phone of [host, guest]) {
      const button = phone.getByRole('button', { name: /^Réponse A/ });
      if (await button.isVisible()) await button.click();
    }
    await tv.getByText(/^Réponse [ABCD] !$/).waitFor({ timeout: 30_000 });
    // La télé ne commande rien : pas de pause ni de sortie.
    await expect(tv.getByRole('button', { name: /Pause|Quitter/ })).toHaveCount(0);
  }
  await expect(tv.getByRole('heading', { name: /^Bravo / })).toBeVisible({ timeout: 40_000 });
  await expect(tv.getByRole('button', { name: /Rejouer|Terminer/ })).toHaveCount(0);

  // Fin depuis la télécommande : la télé repart d'un nouveau code.
  await host.getByRole('button', { name: 'Télécommande' }).click();
  await host.getByRole('button', { name: 'Terminer' }).click();
  await expect(tv.getByRole('status', { name: /^Code / })).toBeVisible();
  await expect(tv.getByRole('img', { name: /QR code/ })).toHaveCount(0);
});
