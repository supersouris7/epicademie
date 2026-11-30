import { expect, test } from '@playwright/test';
import { openAnswer } from './answer.ts';
import { createFirstProfile, signupFamily } from './family.ts';
import { quitFromPause } from './hudChecks.ts';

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
  // Le héros ne se choisit plus dans le profil : il a son propre menu.
  await expect(page.getByRole('radiogroup', { name: 'Ton héros' })).toHaveCount(0);
  await createFirstProfile(page);

  // Barre du haut : le joueur en bref (prénom, niveau, pièces).
  await expect(page.getByRole('group', { name: 'Mon joueur' })).toContainText(name);
  await expect(page.getByRole('progressbar', { name: /^Niveau 1/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Plein écran' })).toHaveCount(0);
  // Drapeau de signalement du menu : pas sur téléphone.
  await expect(page.getByRole('button', { name: 'Signaler un problème sur cet écran' })).toHaveCount(
    info.project.name === 'smartphone' ? 0 : 1,
  );
  // Une fille : Lina est proposée par défaut.
  await expect(page.getByRole('button', { name: /Lina.*changer de héros/ })).toBeVisible();
  // Menu « Mon héros » : Alex et Lina débloqués dès le début.
  await page.getByRole('button', { name: /Lina.*changer de héros/ }).click();
  await expect(page.getByRole('heading', { name: 'Mon héros' })).toBeVisible();
  await expect(page.getByRole('radio', { name: /Lina/ })).toBeChecked();
  await expect(page.getByRole('heading', { name: 'Choisis ton héros' })).toBeVisible();
  await page.getByRole('radio', { name: /Alex/ }).click();
  await expect(page.getByRole('radio', { name: /Alex/ })).toBeChecked();
  // Barre de navigation du bas sur les écrans principaux.
  const nav = page.getByRole('navigation', { name: 'Menu principal' });
  await nav.getByRole('button', { name: 'Progrès' }).click();
  // Résumé par matière, puis le détail des maths.
  await page.getByRole('button', { name: /^Maths : 0 notions médaillées sur 72/ }).click();
  await expect(page.getByText(/0 \/ 72 notions médaillées/)).toBeVisible();
  // Domaines repliés : un toucher ouvre le domaine et montre ses chapitres.
  const domain = page.getByRole('button', { name: /^Nombres et calculs/ });
  await expect(domain).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('heading', { name: 'Calcul mental' })).toBeHidden();
  await domain.click();
  await expect(page.getByRole('heading', { name: 'Calcul mental' })).toBeVisible();
  await nav.getByRole('button', { name: 'Accueil' }).click();

  // Modes : Entraînement, Mode Histoire et les défis (Contre-la-montre, Survie) sont jouables.
  await expect(page.getByRole('button', { name: /^Entraînement/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Mode Histoire/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Duels/ })).toBeVisible();
  const arene = page.getByRole('button', { name: /^Arène d’évaluation/ });
  await expect(arene).toBeVisible();
  await expect(arene).not.toHaveAttribute('aria-disabled', 'true');
  await expect(page.getByRole('list', { name: 'Jouer' }).getByRole('button')).toHaveCount(2);
  await expect(page.locator('section[aria-labelledby^="groupe-"] button')).toHaveCount(4);
  for (const gone of ['Révisions du jour', 'Atelier des erreurs', 'Défi du jour', 'Bilan']) {
    await expect(page.getByRole('button', { name: new RegExp(gone) })).toHaveCount(0);
  }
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
  await page.reload(); // la progression est gardée en cache
  await page.getByRole('button', { name: /^Survie/ }).click();
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  await expect(page.getByText(/Tu perds un cœur et la série repart/)).toBeVisible();
  await page.getByRole('button', { name: /C’est parti|Créer son profil/ }).click();
  await expect(page.getByRole('img', { name: '3 cœurs sur 3' })).toBeVisible();
  await quitFromPause(page, 'Quitter le défi');
  await expect(page.getByRole('heading', { name: /points/ })).toBeVisible();

  // Contre-la-montre : tirage figé (toujours « Calcule 3 × 2. ») et horloge simulée pour ne pas attendre 60 s.
  await page.goto('/hub');
  await page.getByRole('button', { name: /^Contre-la-montre/ }).click();
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  await expect(page.getByText(/chaque bonne réponse te rend du temps/)).toBeVisible();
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
  await expect(page.getByRole('status')).toContainText(/Bonne réponse ! \+\d+/);
  await expect(page.getByLabel(/^[1-9]\d* points$/)).toBeVisible();
  await expect(page.getByRole('timer')).toHaveText(/⏱ 6\d s/);
  await expect(page.getByRole('status')).toBeHidden();
  // Pas encore : −5 s, la série repart.
  await answer('1');
  await expect(page.getByText('−5 s', { exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Oups ! −5 s, la série repart');
  await expect(page.getByRole('timer')).toHaveText(/⏱ [56]\d s/);
  // Fin de partie : l'horloge saute au-delà du temps restant.
  await page.clock.fastForward(70_000);
  await expect(page.getByRole('heading', { name: /\d+ points/ })).toBeVisible();
  await page.getByRole('button', { name: /Questions à revoir \(1\)/ }).click();
  await expect(page.getByRole('list', { name: 'Questions à revoir' })).toContainText('Calcule 3 × 2.');
  await expect(page.getByRole('list', { name: 'Questions à revoir' })).toContainText('Bonne réponse : 6');
  await page.unroute('**/api/v1/profiles/*/skills');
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
  await nav.getByRole('button', { name: 'Multi' }).click();
  // Multi : seuls les Duels sont proposés.
  await expect(page.getByRole('button', { name: /Duels/ })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Modes multijoueur' }).getByRole('listitem')).toHaveCount(1);

  await nav.getByRole('button', { name: 'Paramètres' }).click();
  await expect(page.getByRole('button', { name: 'Mon héros' })).toHaveCount(0); // le héros se choisit dans l'onglet Héros
  await expect(page.getByText('Plein écran')).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Sombre' })).toHaveCount(0); // thème sombre unique

  // Le profil survit à un rechargement.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Paramètres' })).toBeVisible();

  await page.getByRole('button', { name: 'Supprimer ce profil' }).click();
  await page.getByRole('button', { name: 'Oui, supprimer' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('button', { name: new RegExp(name) })).toHaveCount(0);
});

test('sans compte, toute page mène à la connexion ; l’API reste en JSON', async ({ page, request }) => {
  await page.goto('/nimporte-quoi');
  await expect(page).toHaveURL(/\/connexion$/);
  const res = await request.get('/api/inconnu');
  expect(res.status()).toBe(404);
});
