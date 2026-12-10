import { expect, test } from '@playwright/test';
import { openAnswer } from './answer.ts';
import { createFirstProfile, signupFamily } from './family.ts';
import { isPhonePortrait, openGameMenu, quitFromPause } from './hudChecks.ts';

test('Entraînement : série complète de tables, correction, leçon et résultats', async ({ page }) => {
  test.setTimeout(60_000); // série complète : 5 questions au total, variantes comprises
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Jeu${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);

  await page.getByRole('button', { name: /Entraînement/ }).click();
  // C'est ici qu'on gagne son équipement (dès le choix de la matière).
  await expect(page.getByText('Entraîne-toi, gagne des médailles et des coffres !')).toBeVisible();
  // Menu des modes : flèche de retour seule en haut, le titre reste lisible par les lecteurs d’écran (sr-only).
  await expect(page.getByRole('heading', { name: 'Entraînement : choisis ta matière' })).toHaveClass(/sr-only/);
  await expect(page.getByRole('button', { name: 'Retour' })).toBeVisible();
  await expect(page.getByRole('note')).toHaveCount(0);
  // Raccourcis au-dessus du choix manuel : « Surprends-moi » et « Révisions du jour » (profil neuf : aucune révision due).
  await expect(page.getByRole('button', { name: /^Surprends-moi/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Révisions du jour$/ })).toBeVisible();
  // Le choix manuel reste disponible.
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  await expect(page.getByRole('heading', { name: /Entraînement · Maths/ })).toBeVisible();
  // On peut s'entraîner sur le programme d'une autre classe ; la sienne (5e) est cochée par défaut.
  const grades = page.getByRole('group', { name: 'Classe' });
  await expect(grades).toContainText('5e');
  await grades.getByRole('button', { name: 'Classe précédente' }).click();
  await expect(grades).toContainText('6e');
  await expect(page.getByRole('button', { name: /Nombres entiers et décimaux/ }).last()).toBeVisible();
  await expect(page).toHaveURL(/classe=6e/);
  await grades.getByRole('button', { name: 'Classe suivante' }).click();
  // Le joueur choisit son chapitre sur le chemin (plus d'encadré « Je te propose »).
  await page
    .getByRole('list', { name: 'Chemin des chapitres' })
    .getByRole('button', { name: /Calcul mental/ })
    .first()
    .click();
  await page.getByRole('button', { name: /Tables de multiplication/ }).click();
  // La fiche « Le truc à retenir » et son exemple, passables d’un toucher.
  await expect(page.getByRole('region', { name: 'Un exemple' })).toBeVisible();
  await page.getByRole('button', { name: 'C’est parti' }).click();

  // 1re réponse fausse : Questy donne un indice et on réessaie la même question.
  await expect(page.getByRole('progressbar', { name: 'Progression de la série' })).toBeVisible();
  // Plus d'objet Indice à l'entraînement : l'aide vient de Questy après une erreur (ou un « OK » sans réponse).
  await expect(page.getByRole('button', { name: /Indice/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Explique-moi' })).toHaveCount(0);
  const wrong = async () => {
    await expect(page.getByRole('button', { name: /^(OK|Ta réponse.*)$/ })).toBeVisible();
    await openAnswer(page);
    await page.getByRole('button', { name: 'Moins' }).click();
    await page.getByRole('button', { name: '1', exact: true }).click();
    await page.getByRole('button', { name: 'OK' }).click();
  };
  await wrong();
  await expect(page.getByText(/Essaie encore !/)).toBeVisible();
  // La bulle de Questy couvre le pavé : un toucher la ferme.
  await page.getByRole('button', { name: 'Fermer', exact: true }).click();
  // 2e erreur : explication de Questy, bulle par bulle, et mémo à la demande.
  await wrong();
  const explanation = page.getByRole('region', { name: 'Explication de Questy' });
  await expect(explanation).toContainText('Tu as répondu −1');
  await expect(explanation).toContainText('La bonne réponse');
  // L'explication ne se passe pas : « Suivant » à chaque étape, puis une question du même type est proposée.
  await expect(page.getByRole('button', { name: 'Oui, j’essaie' })).toBeHidden();
  const more = page.getByRole('button', { name: /^Suivant/ });
  while (await more.isVisible()) await more.click();
  await page.getByRole('button', { name: 'Le truc à retenir' }).click();
  await expect(page.getByRole('dialog')).toContainText('Tables de multiplication');
  await page.getByRole('button', { name: /J’ai compris/ }).click();
  await page.getByRole('button', { name: 'Oui, j’essaie' }).click();
  await expect(page.getByText('Question similaire', { exact: true })).toBeVisible();

  // Le bilan reçoit un coffre (forcé ici, le tirage est aléatoire) : il s'ouvre tout seul en plein écran, avant le bilan.
  await page.route('**/api/v1/sessions/*/finish', async (route) => {
    const res = await route.fetch();
    const json = (await res.json()) as Record<string, unknown>;
    await route.fulfill({
      response: res,
      json: { ...json, chests: [{ rarity: 'rare', items: { bouclier: 1 }, coins: 10, diamonds: 0, hero: null }] },
    });
  });

  // On répond « −1 » (toujours faux) jusqu'à la fin de la série : 5 questions au total, variantes comprises.
  // Question en attente : la touche « OK », ou le champ de réponse replié (téléphone).
  const ok = page.getByRole('button', { name: /^(OK|Ta réponse.*)$/ });
  const next = page.getByRole('button', { name: /^Suivant|^Continuer$|^Oui, j’essaie$/ });
  const end = page.getByText(/On s’accroche/).or(page.getByRole('dialog', { name: /^Un coffre/ }));
  for (let i = 0; i < 80; i++) {
    await expect(ok.or(next).or(end).first()).toBeVisible();
    if (await end.isVisible()) break;
    if (await ok.isVisible()) {
      await wrong();
      await expect(next.or(page.getByText(/Essaie encore !/))).toBeVisible();
      const close = page.getByRole('button', { name: 'Fermer', exact: true });
      if (await close.isVisible()) await close.click();
      continue;
    }
    const last = /Continuer|essaie/.test((await next.textContent()) ?? '');
    await next.click();
    if (last) await expect(next).toBeHidden();
  }
  // Le coffre arrive tout seul, avant le bilan.
  const chest = page.getByRole('dialog', { name: 'Un coffre d’argent !' });
  await expect(chest).toBeVisible();
  await chest.getByRole('button', { name: 'Ouvrir le coffre' }).click();
  const opened = page.getByRole('dialog', { name: 'Coffre d’argent', exact: true });
  await expect(opened).toContainText('Bouclier +1');
  await expect(opened).toContainText('+10 pièces');
  await opened.getByRole('button', { name: 'Continuer' }).click();
  await expect(opened).toHaveCount(0);
  await expect(page.getByText(/On s’accroche/)).toBeVisible();
  // Le butin reste lisible dans une pastille ; le récap (erreurs avec la bonne réponse) s'ouvre à la demande.
  await expect(page.getByText('Bouclier +1')).toBeVisible();
  await page.getByRole('button', { name: 'Voir mon récap' }).click();
  await expect(page.getByText(/Pas encore réussies \(\d+\)/)).toBeVisible();
  await expect(page.getByText(/Bonne réponse :/).first()).toBeVisible();

  // De retour sur le chemin, la notion est évaluée.
  await page.getByRole('button', { name: 'Fermer', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Notion suivante' })).toBeVisible();
  await page.goto('/jouer/entrainement/maths/m5-calcul');
  await expect(page.getByRole('button', { name: /Tables de multiplication/ })).toContainText('À renforcer');
});

test('Entraînement : du menu à la série par le chemin, carte « Aujourd’hui » et médaille visée annoncée', async ({
  page,
}) => {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Trois${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  await page.getByRole('button', { name: /^Entraînement/ }).click();
  // En tête du mode : la carte « Aujourd’hui » (révisions, reprendre, surprends-moi).
  await expect(page.getByRole('heading', { name: 'Aujourd’hui' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Révisions du jour/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Surprends-moi/ })).toBeVisible();
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  await page.getByRole('button', { name: /^Calcul mental \d/ }).click();
  await page.getByRole('button', { name: /Tables de multiplication/ }).click();
  // « C’est parti » reste à l’écran sans défiler.
  const go = page.getByRole('button', { name: 'C’est parti' });
  await expect(go).toBeInViewport({ ratio: 1 });
  await go.click();
  await expect(page.getByRole('progressbar', { name: 'Progression de la série' })).toBeVisible();
  // La médaille visée est affichée (forme + nom) et annoncée aux lecteurs d’écran.
  const target = page.getByTestId('target-medal');
  await expect(target).toBeVisible();
  await expect(target).toHaveAttribute('aria-live', 'polite');
  await expect(target).toContainText('Médaille visée :');
  await expect(target).toContainText('Diamant');
});

test('Entraînement : une partie démarre en 3 touchers depuis l’accueil', async ({ page }) => {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Rapide${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  // 1er toucher : le mode Entraînement depuis l’accueil ; 2e : « Surprends-moi » ; la série démarre.
  let touchers = 0;
  await page.getByRole('button', { name: /^Entraînement/ }).click();
  touchers += 1;
  await expect(page.getByRole('heading', { name: 'Aujourd’hui' })).toBeVisible();
  await page.getByRole('button', { name: /^Surprends-moi/ }).click();
  touchers += 1;
  await expect(page).toHaveURL(/\/partie\/entrainement\//);
  await expect(page.getByRole('progressbar', { name: 'Progression de la série' })).toBeVisible();
  expect(touchers).toBeLessThanOrEqual(3);
  // La figure, s’il y en a une, tient à l’écran sans défiler la page (téléphone, tablette, TV).
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollTop)).toEqual(0);
  const figure = page.locator('[data-figure]');
  if (await figure.count()) await expect(figure.first()).toBeInViewport({ ratio: 1 });
});

test('outils : calculatrice, brouillon, tableau de conversion', async ({ page }) => {
  test.setTimeout(60_000); // inscription, profil et trois outils : dépassait 30 s sur machine chargée
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Outil${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Un garçon' }).click();
  await page.getByLabel('Date de naissance').fill('2013-05-20');
  await expect(page.getByText('Votre enfant est en 4e ?')).toBeVisible();
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  // Toutes les classes du CM1 à la 3e ont leur programme : plus de message « arrive bientôt ».
  await expect(page.getByText(/arrive bientôt/)).toHaveCount(0);

  // Aire du disque : la calculatrice (sans bulle de conseil) remplace le pavé dans la zone d'outils.
  await page.goto('/partie/entrainement/m5-espace/m5-disque');
  await expect(page.getByRole('tab', { name: 'Calculatrice' })).toBeVisible();
  await expect(page.getByText(/Tu peux t’aider|Je te conseille/)).toHaveCount(0);
  await page.getByRole('tab', { name: 'Calculatrice' }).click();
  const panel = page.getByRole('tabpanel');
  for (const k of ['Pi', '×', '2', '5', '=']) await panel.getByRole('button', { name: k, exact: true }).click();
  await expect(panel).toContainText('78,539816');
  await page.getByRole('button', { name: 'Envoyer 78,539816 dans ma réponse' }).click();
  // La réponse s'ouvre avec la valeur envoyée, OK prêt (tous les appareils).
  await expect(page.getByRole('tab', { name: 'Répondre' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByLabel('Ta réponse')).toHaveText('78,539816');
  await expect(page.getByRole('button', { name: 'OK' })).toBeVisible();

  // Brouillon : on dessine, on change d'onglet, le dessin est conservé.
  // Téléphone : toujours en pleine page (énoncé gardé en haut), dessin seulement ; ailleurs : feuille dans la zone d'outils.
  const phone = isPhonePortrait(page);
  const full = page.getByRole('dialog', { name: 'Brouillon pleine page' });
  await page.getByRole('tab', { name: 'Brouillon' }).click();
  if (phone) {
    await expect(full).toBeVisible();
    await expect(full.getByRole('button', { name: 'Texte au clavier' })).toHaveCount(0);
  }
  const canvas = page.getByRole('img', { name: /Zone de brouillon/ });
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 30);
  await page.mouse.down();
  await page.mouse.move(box.x + 120, box.y + 60, { steps: 10 });
  await page.mouse.up();
  await expect(page.getByRole('button', { name: 'Annuler' })).toBeEnabled();
  if (phone) {
    await expect(full).toContainText('arrondie au dixième');
    await full.getByRole('button', { name: 'Réduire' }).click();
    await expect(full).toBeHidden();
    await page.getByRole('tab', { name: 'Calculatrice' }).click();
    await page.getByRole('tab', { name: 'Brouillon' }).click();
    await expect(full.getByRole('button', { name: 'Annuler' })).toBeEnabled();
    await full.getByRole('button', { name: 'Réduire' }).click();
  } else {
    await page.getByRole('tab', { name: 'Calculatrice' }).click();
    await page.getByRole('tab', { name: 'Brouillon' }).click();
    await expect(page.getByRole('button', { name: 'Annuler' })).toBeEnabled();
    // Pleine page : l'énoncé reste en haut, le dessin est conservé.
    await page.getByRole('button', { name: 'Pleine page' }).click();
    await expect(full).toContainText('arrondie au dixième');
    await expect(full.getByRole('button', { name: 'Annuler' })).toBeEnabled();
    await full.getByRole('button', { name: 'Réduire' }).click();
  }
  await expect(full).toBeHidden();
  // La réponse envoyée depuis la calculatrice est toujours là (téléphone : la réponse se rouvre d'elle-même).
  if (!phone) await page.getByRole('tab', { name: 'Répondre' }).click();
  await expect(page.getByLabel('Ta réponse')).toHaveText('78,539816');

  // Tableau de conversion à remplir, unités de l'énoncé surlignées.
  await page.goto('/partie/entrainement/m5-espace/m5-conversions-volume');
  await page.getByRole('tab', { name: 'Conversion' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('dm');
  await page.getByRole('button', { name: 'Case 4' }).click();
  await page.getByRole('tabpanel').getByRole('button', { name: '2', exact: true }).click();
  await page.getByRole('button', { name: 'Virgule' }).click();
  await expect(page.getByRole('button', { name: 'Case 4' })).toHaveText('2');
  await page.getByRole('button', { name: 'Envoyer 2 dans ma réponse' }).click();
  await expect(page.getByLabel('Ta réponse')).toHaveText('2');
  await expect(page.getByRole('button', { name: 'OK', exact: true })).toBeEnabled();

  // Pause aux couleurs de l'appli.
  // Pause : même bouton qu'au combat, menu Reprendre / Quitter (confirmé).
  await openGameMenu(page);
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(page.getByRole('alertdialog', { name: 'Pause' })).toContainText('cette série ne sera pas comptée');
  await page.getByRole('button', { name: 'Reprendre' }).click();
  await quitFromPause(page, 'Quitter la série');
  await expect(page).toHaveURL(/\/hub$/);

  // Parcours dans l'appli : « précédent » pendant la série demande confirmation ;
  // après « Quitter », « précédent » ramène à la fiche de la notion, pas dans la partie.
  await page.getByRole('button', { name: /^Entraînement/ }).click();
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  await page.getByRole('button', { name: /^Multiplier et diviser des relatifs \d/ }).click();
  await page
    .getByRole('button', { name: /Produit de deux relatifs|Multiplier/ })
    .first()
    .click();
  await page.getByRole('button', { name: 'C’est parti' }).click();
  await expect(page.getByRole('progressbar', { name: 'Progression de la série' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('alertdialog', { name: 'Pause' })).toBeVisible();
  await page.getByRole('button', { name: 'Reprendre' }).click();
  await expect(page.getByRole('alertdialog', { name: 'Pause' })).toHaveCount(0);
  await quitFromPause(page, 'Quitter la série');
  await expect(page).toHaveURL(/\/hub$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/jouer\/entrainement\/maths\/m4-relatifs/, { timeout: 10_000 });
  await expect(page.getByRole('progressbar', { name: 'Progression de la série' })).toHaveCount(0);

  // Tables : brouillon disponible, pas de calculatrice.
  await page.goto('/partie/entrainement/m5-calcul/m5-tables');
  await expect(page.getByRole('tab', { name: 'Brouillon' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Calculatrice' })).toHaveCount(0);
  await expect(page.getByRole('note')).toHaveCount(0);

  // Puissances : le principe prime, petits nombres sans calculatrice au début (elle arrive au niveau 3).
  await page.goto('/partie/entrainement/m5-puissances/m5-puissances-expressions');
  await expect(page.getByRole('tab', { name: 'Brouillon' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Calculatrice' })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: 'Opération' })).toHaveCount(0);

  // Priorités opératoires : l’onglet du brouillon, sans bulle de conseil.
  await page.goto('/partie/entrainement/m5-operations/m5-priorites');
  await expect(page.getByRole('tab', { name: 'Brouillon' })).toBeVisible();
  await expect(page.getByText(/Tu peux t’aider|Je te conseille/)).toHaveCount(0);
});

test('Entraînement : l’ancienne adresse des révisions mène à l’Entraînement', async ({ page }) => {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Ancien${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  await expect(page.getByRole('button', { name: /^Entraînement/ })).toBeVisible();
  await page.goto('/partie/entrainement/revisions/toutes');
  // Menu des modes : flèche de retour seule en haut, le titre reste lisible par les lecteurs d’écran (sr-only).
  await expect(page.getByRole('heading', { name: 'Entraînement : choisis ta matière' })).toHaveClass(/sr-only/);
  await expect(page.getByRole('button', { name: 'Retour' })).toBeVisible();
  await expect(page).toHaveURL(/\/jouer\/entrainement$/);
  // L’ancien mode « Révisions » n’existe plus : seul le raccourci « Révisions du jour » est proposé.
  await expect(page.getByRole('button', { name: /^Révisions du jour/ })).toHaveCount(1);
  await expect(page.getByText(/à revoir/iu)).toHaveCount(0);
});

test('Entraînement : depuis l’accueil, une partie démarre en au plus 3 taps (« Surprends-moi »)', async ({ page }) => {
  test.setTimeout(60_000);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Rapide${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);

  // Tap 1 : le mode Entraînement depuis l’accueil.
  await page.getByRole('button', { name: /^Entraînement/ }).click();
  // Menu des modes : flèche de retour seule en haut, le titre reste lisible par les lecteurs d’écran (sr-only).
  await expect(page.getByRole('heading', { name: 'Entraînement : choisis ta matière' })).toHaveClass(/sr-only/);
  await expect(page.getByRole('button', { name: 'Retour' })).toBeVisible();
  // Tap 2 : « Surprends-moi » lance directement une partie (profil neuf : début du programme).
  await page.getByRole('button', { name: /^Surprends-moi/ }).click();
  await expect(page).toHaveURL(/\/partie\/entrainement\//);
  await expect(page.getByRole('progressbar', { name: 'Progression de la série' })).toBeVisible();
});
