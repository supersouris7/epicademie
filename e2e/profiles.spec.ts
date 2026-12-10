import { expect, test, type Locator, type Page } from '@playwright/test';
import { openAnswer } from './answer.ts';
import { createFirstProfile, PASSWORD, signupFamily } from './family.ts';
import { quitFromPause } from './hudChecks.ts';
import { mockMedals, unmockMedals } from './medals.ts';

/**
 * Disposition de la barre du joueur : pièces et diamants à droite sur la ligne du prénom ; barre d'XP large,
 * dessous sur téléphone, sur la même ligne ailleurs.
 */
async function expectPlayerBar(page: Page, phone: boolean) {
  const player = page.getByRole('group', { name: 'Mon joueur' });
  const box = async (target: Locator) => (await target.boundingBox())!;
  const group = await box(player);
  const avatar = await box(player.getByRole('button', { name: 'Changer de joueur' }));
  const coins = await box(player.getByLabel(/ pièces$/));
  const diamonds = await box(player.getByLabel(/ diamants?$/));
  const xp = await box(player.getByRole('progressbar'));
  const middle = (b: { y: number; height: number }) => b.y + b.height / 2;
  for (const amount of [coins, diamonds]) expect(Math.abs(middle(amount) - middle(avatar))).toBeLessThan(4);
  expect(diamonds.x).toBeGreaterThan(coins.x + coins.width - 1);
  if (phone) {
    expect(group.x + group.width - (diamonds.x + diamonds.width)).toBeLessThan(2);
    expect(xp.y).toBeGreaterThanOrEqual(avatar.y + avatar.height);
    expect(xp.width).toBeGreaterThan(group.width * 0.75);
  } else {
    expect(Math.abs(middle(xp) - middle(avatar))).toBeLessThan(4);
    expect(xp.width).toBeGreaterThan(180);
  }
  expect(avatar.width).toBeGreaterThanOrEqual(44);
  expect(avatar.height).toBeGreaterThanOrEqual(44);
}

test('création d’un profil, hub, thème sombre puis suppression', async ({ page }, info) => {
  const name = `E2E${Date.now() % 100000}`;
  // Le parent crée le compte familial, puis le 1er profil enfant.
  await signupFamily(page);
  await page.getByRole('button', { name: /C’est parti|Créer son profil/ }).click();
  await expect(page.getByRole('alert')).toHaveText('Le prénom est obligatoire');
  await page.getByPlaceholder('Ex. Léa').fill('X');
  await page.getByRole('button', { name: /C’est parti|Créer son profil/ }).click();
  await expect(page.getByRole('alert')).toHaveText('Choisissez fille ou garçon.');

  await page.getByPlaceholder('Ex. Léa').fill(name);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  // Classe déduite de l'âge : Questy demande de confirmer dans une fenêtre au premier plan ;
  // « Non » ouvre la liste (du CM1 à la 3e, et Adulte).
  const gradeDialog = page.getByRole('dialog', { name: 'Sa classe' });
  await expect(gradeDialog).toContainText('Votre enfant est en 5e ?');
  await gradeDialog.getByRole('button', { name: 'Non', exact: true }).click();
  await expect(gradeDialog).toHaveCount(0);
  await expect(page.getByRole('radio', { name: 'CM1', exact: true })).toBeVisible();
  await expect(page.getByRole('radio', { name: '3e', exact: true })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Adulte', exact: true })).toBeVisible();
  await page.getByRole('radio', { name: '5e', exact: true }).click();
  await page.getByRole('button', { name: 'Avatar 05' }).click();
  await expect(page.getByRole('button', { name: 'Avatar 05' })).toHaveAttribute('aria-pressed', 'true');
  // Le héros se choisit sur l'écran arcade, après le formulaire.
  await expect(page.getByRole('radiogroup', { name: 'Ton héros' })).toHaveCount(0);
  await createFirstProfile(page);

  // Barre du haut : le joueur en bref (prénom, niveau, pièces).
  await expect(page.getByRole('group', { name: 'Mon joueur' })).toContainText(name);
  await expect(page.getByRole('progressbar', { name: /^Niveau 1/ })).toBeVisible();
  await expectPlayerBar(page, info.project.name === 'smartphone');
  await expect(page.getByRole('button', { name: 'Plein écran' })).toHaveCount(0);
  // Drapeau de signalement du menu : pas sur téléphone.
  await expect(page.getByRole('button', { name: 'Signaler un problème sur cet écran' })).toHaveCount(
    info.project.name === 'smartphone' ? 0 : 1,
  );
  // Le héros n'est pas sur l'accueil (son choix se fait avec le profil).
  await expect(page.locator('main [data-sprite]')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /changer de héros/ })).toHaveCount(0);
  // Barre de navigation du bas sur les écrans principaux.
  const nav = page.getByRole('navigation', { name: 'Menu principal' });
  await nav.getByRole('button', { name: 'Progrès' }).click();
  // Résumé par matière, puis le détail des maths.
  await page.getByRole('button', { name: /^Maths : 0 notions médaillées sur 86/ }).click();
  await expect(page.getByText(/0 \/ 86 notions médaillées/)).toBeVisible();
  // Domaines repliés : un toucher ouvre le domaine et montre ses chapitres.
  const domain = page.getByRole('button', { name: /^Nombres et calculs/ });
  await expect(domain).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('heading', { name: 'Calcul mental' })).toBeHidden();
  await domain.click();
  await expect(page.getByRole('heading', { name: 'Calcul mental' })).toBeVisible();
  await nav.getByRole('button', { name: 'Accueil' }).click();

  // Modes : Entraînement, Mode Histoire et les défis (Contre-la-montre, Survie) sont jouables.
  await expect(page.getByRole('button', { name: /^Entraînement/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Histoire', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Duels/ })).toBeVisible();
  const arene = page.getByRole('button', { name: /^Arène d’évaluation/ });
  await expect(arene).toBeVisible();
  await expect(arene).not.toHaveAttribute('aria-disabled', 'true');
  await expect(page.getByRole('list', { name: 'Jouer' }).getByRole('button')).toHaveCount(2);
  await expect(page.locator('section[aria-labelledby^="groupe-"] ul button')).toHaveCount(5);
  // Quiz TV reste visible mais verrouillé « à venir » (tuile grisée, non cliquable).
  const quiz = page.getByRole('button', { name: 'Quiz TV, à venir' });
  await expect(quiz).toBeVisible();
  await expect(quiz).toHaveAttribute('aria-disabled', 'true');
  for (const gone of ['Révisions du jour', 'Atelier des erreurs', 'Défi du jour', 'Bilan']) {
    await expect(page.getByRole('button', { name: new RegExp(gone) })).toHaveCount(0);
  }
  // Les défis se débloquent avec des médailles : maths débloquées pour ce profil neuf.
  await mockMedals(page);
  await page.reload(); // la progression est gardée en cache
  await page.getByRole('button', { name: 'Survie', exact: true }).click();
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Règles' })).toContainText('3 cœurs');
  await page.getByRole('button', { name: /C’est parti|Créer son profil/ }).click();
  await expect(page.getByRole('img', { name: '3 cœurs sur 3' })).toBeVisible();
  await quitFromPause(page, 'Quitter le défi');
  await expect(page.getByTestId('end-value')).toBeVisible();

  // Contre-la-montre : tirage figé (toujours « Calcule 3 × 2. ») et horloge simulée pour ne pas attendre 60 s.
  await page.goto('/hub');
  await page.getByRole('button', { name: 'Contre-la-montre', exact: true }).click();
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Règles' })).toContainText('60 s');
  await page.evaluate(() => {
    Math.random = () => 0;
  });
  await page.clock.install();
  await page.getByRole('button', { name: /C’est parti|Créer son profil/ }).click();
  await expect(page.getByText('Calcule 3 × 2.')).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Temps restant' })).toBeVisible();
  const answer = async (digit: string) => {
    await openAnswer(page);
    await page.getByRole('button', { name: digit, exact: true }).click();
    await page.getByRole('button', { name: 'OK' }).click();
  };
  // Bonne réponse : des points et du temps gagné (selon la durée de référence de la question).
  await answer('6');
  await expect(page.getByText(/^\+\d+(,\d)? s$/)).toBeVisible();
  await expect(page.getByRole('status')).toContainText(/CRITIQUE ! \+\d+/);
  await expect(page.getByLabel(/^[1-9]\d* points$/)).toBeVisible();
  await expect(page.getByRole('timer')).toHaveText(/⏱ 6\d s/);
  await expect(page.getByRole('status')).toBeHidden();
  // Pas encore : −5 s, la série repart.
  await answer('1');
  await expect(page.getByText('−5 s', { exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Pas encore ! −5 s, la série repart');
  await expect(page.getByRole('timer')).toHaveText(/⏱ [56]\d s/);
  // Fin de partie : l'horloge saute au-delà du temps restant.
  await page.clock.fastForward(70_000);
  await expect(page.getByTestId('end-value')).toBeVisible();
  await page.getByRole('button', { name: /Questions à revoir \(1\)/ }).click();
  await expect(page.getByRole('list', { name: 'Questions à revoir' })).toContainText('Calcule 3 × 2.');
  await expect(page.getByRole('list', { name: 'Questions à revoir' })).toContainText('Bonne réponse : 6');
  await unmockMedals(page);
  await page.goto('/hub');
  // Mode d'abord, matière ensuite.
  await page.getByRole('button', { name: /^Entraînement/ }).click();
  // Matières : toutes jouables (maths, anglais, espagnol, sciences, géographie, histoire).
  await expect(page.getByRole('button', { name: 'Maths', exact: true })).toBeVisible();
  // Les matières avec contenu sont jouables ; le français (dossiers encore vides) est signalé « à venir ».
  for (const subject of ['Anglais', 'Espagnol', 'Sciences', 'Géographie', 'Histoire']) {
    await expect(page.getByRole('button', { name: subject, exact: true })).toBeVisible();
  }
  await expect(page.getByRole('button', { name: /à venir/ })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Français, à venir' })).toBeVisible();
  await page.getByRole('button', { name: 'Retour' }).click();
  // Plus d'onglet « Multi » : les modes multijoueur sont à l'accueil ; l'onglet « Aujourd'hui » a la série et les missions.
  await expect(nav.getByRole('button', { name: 'Multi' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Duels/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Quiz TV, à venir' })).toHaveAttribute('aria-disabled', 'true');
  await nav.getByRole('button', { name: 'Missions', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Feu de la semaine' })).toBeVisible();
  await expect(page.getByRole('region', { name: /^Missions du jour/ })).toBeVisible();

  await nav.getByRole('button', { name: 'Paramètres' }).click();
  await expect(page.getByRole('button', { name: 'Mon héros' })).toHaveCount(0); // le héros se choisit dans la modification du profil
  await expect(page.getByText('Plein écran')).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Sombre' })).toHaveCount(0); // thème sombre unique

  // Le profil survit à un rechargement.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Paramètres' })).toBeVisible();

  await page.getByRole('button', { name: 'Supprimer ce profil' }).click();
  await page.getByRole('button', { name: 'Oui, supprimer' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('button', { name: new RegExp(`^${name}`) })).toHaveCount(0);
});

test('ouverture sur le dernier joueur ; avatar : choix du joueur ; déconnexion avec le code parent', async ({
  page,
  browser,
}) => {
  const createPlayer = async (target: Page, name: string) => {
    await signupFamily(target, undefined, { premium: false });
    await target.getByPlaceholder('Ex. Léa').fill(name);
    await target.getByRole('button', { name: 'Une fille' }).click();
    await target.getByLabel('Date de naissance').fill('2014-03-09');
    await target.getByRole('button', { name: 'Oui', exact: true }).click();
    await createFirstProfile(target);
  };
  const name = `Der${Date.now() % 100000}`;
  await createPlayer(page, name);

  // Relance de l'application : droit à l'accueil du dernier joueur.
  await page.goto('/');
  await expect(page).toHaveURL(/\/hub$/);
  await expect(page.getByRole('group', { name: 'Mon joueur' })).toContainText(name);

  // L'avatar mène au choix du joueur, qui y reste.
  await page.getByRole('button', { name: 'Changer de joueur' }).click();
  await expect(page).toHaveURL(/\/$/);
  const player = page.getByRole('button', { name: new RegExp(`^${name}`) });
  await expect(player).toBeVisible();

  // Déconnexion refusée sans le code parent (ici le mot de passe du compte).
  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  const gate = page.getByRole('dialog', { name: 'Espace parent' });
  await gate.getByLabel('Mot de passe du compte familial').fill(`${PASSWORD} faux`);
  await gate.getByRole('button', { name: 'Ouvrir l’Espace parent' }).click();
  await expect(gate.getByRole('alert')).toBeVisible();
  await gate.getByRole('button', { name: 'Annuler' }).click();
  await expect(player).toBeVisible();
  await page.goto('/');
  await expect(page).toHaveURL(/\/hub$/);

  // Joueur retenu appartenant à une autre famille (ou supprimé) : choix du joueur.
  const other = await (await browser.newContext()).newPage();
  await createPlayer(other, 'Autre');
  const foreign = await other.evaluate(() => localStorage.getItem('epicademie.currentProfile'));
  await other.context().close();
  await page.evaluate((id) => localStorage.setItem('epicademie.currentProfile', id), foreign ?? '');
  await page.goto('/');
  await expect(player).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('epicademie.currentProfile'))).toBeNull();
});

test('sans compte, toute page mène à la connexion ; l’API reste en JSON', async ({ page, request }) => {
  await page.goto('/nimporte-quoi');
  await expect(page).toHaveURL(/\/connexion$/);
  const res = await request.get('/api/inconnu');
  expect(res.status()).toBe(404);
});
