import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test';
import { weekOf } from '../packages/engine/src/index.ts';
import type { Chest, Daily } from '../packages/shared/src/index.ts';
import { capture, captureFrame, expectSmoothFire, expectSmoothSprite } from './fireChecks.ts';
import { createFirstProfile, loginFamily, PASSWORD, signOut, signupFamily } from './family.ts';

/** Crée le 1er profil depuis l'écran de création qui suit l'inscription. */
async function createProfile(page: Page, name: string, birthDate = '2014-03-09') {
  await page.getByPlaceholder('Ex. Léa').fill(name);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill(birthDate);
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
}

test('Compte : déconnexion de l’appareil, reconnexion, profils et progrès retrouvés', async ({ page }) => {
  const email = await signupFamily(page);
  const name = `Cpt${Date.now() % 10000}`;
  await createProfile(page, name);
  await page.goto('/parametres');
  await signOut(page);
  await expect(page).toHaveURL(/\/connexion$/);
  await loginFamily(page, email);
  await expect(page.getByRole('button', { name: new RegExp(`^${name}`) })).toBeVisible();
});

test('Espace parent : enfant listé, accès à l’abonnement familial', async ({ page }) => {
  await signupFamily(page);
  const name = `Par${Date.now() % 10000}`;
  await createProfile(page, name);
  await page.goto('/parent');
  await expect(page.getByRole('heading', { name: 'Progrès de vos enfants' })).toBeVisible();
  await expect(page.getByRole('listitem', { name: `Progrès de ${name}` })).toBeVisible();
  await page.getByRole('link', { name: 'Abonnement', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Abonnement actif' })).toBeVisible();

  // Code PIN : choisi dans les Réglages parent (mot de passe du compte), puis l'Espace parent s'ouvre avec.
  await page.getByRole('link', { name: 'Réglages' }).click();
  await page.getByRole('button', { name: 'Choisir un code PIN' }).click();
  await page.getByLabel('Mot de passe du compte').fill(PASSWORD);
  await page.getByLabel(/Nouveau code PIN/).fill('2580');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Code PIN enregistré.')).toBeVisible();
  await page.getByRole('button', { name: 'Verrouiller' }).click();
  for (const k of ['2', '5', '8', '0']) await page.getByRole('button', { name: k, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Réglages' })).toBeVisible();
  await page.getByRole('link', { name: 'Progrès', exact: true }).click();
  await expect(page.getByRole('listitem', { name: `Progrès de ${name}` })).toBeVisible();
});

test('Espace parent : la semaine d’abord, puis les réponses « Je me sens capable ? »', async ({ page }) => {
  await signupFamily(page);
  const name = `Sem${Date.now() % 10000}`;
  await createProfile(page, name);
  // Une série terminée avec sa réponse, posée directement par l'API (le jeu est couvert par training.spec).
  const headers = { origin: new URL(page.url()).origin };
  const profiles = (await (await page.request.get('/api/v1/profiles')).json()) as { id: string; name: string }[];
  const profileId = profiles.find((p) => p.name === name)?.id;
  const created = await page.request.post('/api/v1/sessions', {
    headers,
    data: { profileId, mode: 'entrainement', subject: 'maths', chapterId: 'm5-calcul', skillId: 'm5-tables' },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()) as { id: string };
  expect((await page.request.post(`/api/v1/sessions/${id}/finish`, { headers })).status()).toBe(200);
  const rated = await page.request.post(`/api/v1/sessions/${id}/feeling`, { headers, data: { feeling: 3 } });
  expect(rated.status()).toBe(204);

  await page.goto('/parent');
  const card = page.getByRole('listitem', { name: `Progrès de ${name}` });
  await expect(card.getByRole('heading', { name: 'Efforts de la semaine' })).toBeVisible();
  await expect(card.getByText(/Conseil de la semaine/)).toBeVisible();
  await card.getByRole('link', { name: /Voir les progrès de/ }).click();
  await expect(page.getByRole('heading', { level: 2 }).first()).toHaveText('Efforts de la semaine');
  const feelings = page.getByRole('region', { name: '« Je me sens capable ? »' });
  await expect(feelings.getByRole('row', { name: /Oui/ }).getByRole('cell').first()).toHaveText('1');
  await expect(page.getByRole('heading', { name: 'Notions à renforcer' })).toBeVisible();
});

test('Adulte : parcours de remise à niveau en maths', async ({ page }) => {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Adu${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('1985-05-01');
  await expect(page.getByText('C’est un adulte ?')).toBeVisible();
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  await page.goto('/jouer/entrainement/maths');
  await expect(page.getByRole('group', { name: 'Classe' })).toContainText('Adulte');
  await expect(page.getByRole('button', { name: /Nombres entiers et décimaux/ }).last()).toBeVisible();
  await expect(page.getByRole('button', { name: /Pythagore/ }).last()).toBeVisible();
});

test('Anglais : chapitre du prétérit jouable', async ({ page }) => {
  await signupFamily(page);
  await createProfile(page, `Eng${Date.now() % 10000}`);
  await page.getByRole('button', { name: /Entraînement/ }).click();
  await page.getByRole('button', { name: 'Anglais', exact: true }).click();
  await page
    .getByRole('button', { name: /Le prétérit/ })
    .last()
    .click();
  // Première notion du chemin, puis sa fiche.
  await page.getByRole('list', { name: 'Chemin des notions' }).getByRole('button').first().click();
  await page.getByRole('button', { name: 'C’est parti' }).click();
  await expect(page.getByRole('progressbar', { name: 'Progression de la série' })).toBeVisible();
  // La question est tirée au hasard : on vérifie le chapitre joué, pas les mots de l’énoncé.
  await expect(page).toHaveURL(/\/partie\/entrainement\/a5-verbes-irreguliers\//);
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
});

/** Plus aucune coupe affichée dans l'Entraînement. */
const CUPS = 'img[src*="/rewards/cups/"]';

/** La médaille du palier est affichée et son image réellement chargée. */
async function expectMedal(image: Locator, tier: string): Promise<void> {
  await expect(image).toHaveAttribute('src', new RegExp(`/assets/rewards/medals/${tier}\\.webp`));
  await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
}

/** Captures de recette du ticket (hors CI : seulement si CAPTURES_186 désigne un dossier). */
async function shoot(page: Page, name: string, testInfo: TestInfo): Promise<void> {
  const dir = process.env.CAPTURES_186;
  await page.waitForTimeout(700);
  if (dir) await page.screenshot({ path: `${dir}/${name}-${testInfo.project.name}.png` });
}

test('Entraînement : coffres gagnés à récupérer au toucher, puis chemin de la matière', async ({ page }, testInfo) => {
  await signupFamily(page);
  await createProfile(page, `Cof${Date.now() % 10000}`);
  // Paliers fournis ici (leur attribution est testée côté serveur) : bronze et argent gagnés, à récupérer.
  let pending = true;
  const rewards = () =>
    ['bronze', 'argent'].map((tier) => ({
      kind: 'chapitre',
      target: 'm5-calcul',
      tier,
      chestPending: pending,
      titlePending: false,
    }));
  const chests = ['bronze', 'argent'].map((tier) => ({
    rarity: tier === 'bronze' ? 'commun' : 'rare',
    medal: tier,
    grand: false,
    from: 'Calcul mental',
    items: {},
    coins: 40,
    diamonds: 0,
    hero: null,
  }));
  let collected = 0;
  await page.route('**/api/v1/profiles/*/mastery-rewards', (route) => route.fulfill({ json: rewards() }));
  await page.route('**/api/v1/profiles/*/mastery-rewards/collect', async (route) => {
    collected += 1;
    const first = pending;
    pending = false;
    await route.fulfill({
      json: first
        ? { rewards: rewards().map(({ kind, target, tier }) => ({ kind, target, tier })), chests }
        : { rewards: [], chests: [] },
    });
  });

  await page.goto('/jouer/entrainement/maths/m5-calcul');
  const notions = page.getByRole('list', { name: 'Chemin des notions' });
  // Plus de tuile « médaille du chapitre » ; notions sans médaille : un creux enfoncé.
  await expect(notions).not.toContainText('Médaille du chapitre');
  await expect(notions.getByTestId('medal-hollow').first()).toBeVisible();
  const tile = notions.getByTestId('chest-reward');
  await expect(tile).toHaveAttribute('data-state', 'ready');
  await expect(tile).toContainText('Touche pour récupérer');
  expect(collected).toBe(0);
  await tile.scrollIntoViewIfNeeded();
  await shoot(page, 'chapitre-a-recuperer', testInfo);
  await tile.click();
  for (const name of ['Coffre de bronze', 'Coffre d’argent']) {
    await page.getByRole('button', { name: 'Ouvrir le coffre' }).click();
    await page.getByRole('dialog', { name }).getByRole('button', { name: 'Continuer' }).click();
  }
  await page.getByRole('button', { name: 'Récupéré' }).click();
  expect(collected).toBe(1);
  await expect(page).toHaveURL(/m5-calcul$/);
  await expect(notions.getByTestId('chest-reward')).toHaveAttribute('data-state', 'locked');
  await expect(notions).toContainText('Coffre d’or');
  await expect(notions).not.toContainText(/\d+\/\d+ en or/);
  await expect(page.getByText(/À gagner|médaille visée|prochaine médaille/i)).toHaveCount(0);
  await shoot(page, 'chapitre-recupere', testInfo);

  await page.goto('/jouer/entrainement/maths?classe=5e');
  const chapters = page.getByRole('list', { name: 'Chemin des chapitres' });
  await expect(chapters).toContainText('Médaille d’argent');
  await expect(chapters).toContainText('2 coffres de bronze');
  await expect(chapters).not.toContainText('Trophée de la matière');
  await expectMedal(chapters.getByRole('button', { name: /Calcul mental/ }).locator('img'), 'argent');
  await expect(chapters.getByTestId('medal-hollow').first()).toBeVisible();
  // Le titre de la matière, après les coffres : la relique de la matière (grisée tant qu'il n'est pas gagné).
  await expect(page.locator(CUPS)).toHaveCount(0);
  await expect(chapters.getByTestId('title-reward')).toHaveAttribute('data-state', 'locked');
  await expect(
    chapters
      .getByRole('listitem')
      .last()
      .getByRole('img', { name: /boss vaincus sur \d+ en Maths/ }),
  ).toBeVisible();
  await shoot(page, 'matiere-grisee', testInfo);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test('Entraînement : titre de matière à récupérer, écran de fête avec confettis', async ({ page }, testInfo) => {
  await signupFamily(page);
  await createProfile(page, `Fet${Date.now() % 10000}`);
  const reward = { kind: 'matiere', target: 'maths:5e', tier: 'or' };
  await page.route('**/api/v1/profiles/*/mastery-rewards', (route) =>
    route.fulfill({ json: [{ ...reward, chestPending: false, titlePending: true }] }),
  );
  await page.route('**/api/v1/profiles/*/mastery-rewards/collect', (route) =>
    route.fulfill({ json: { rewards: [reward], chests: [] } }),
  );
  await page.goto('/jouer/entrainement/maths?classe=5e');
  const tile = page.getByTestId('title-reward');
  await expect(tile).toHaveAttribute('data-state', 'ready');
  await expect(tile).toContainText('Touche pour récupérer ton titre');
  await tile.scrollIntoViewIfNeeded();
  await shoot(page, 'titre-a-recuperer', testInfo);
  await tile.click();
  const party = page.getByRole('dialog', { name: 'Félicitations' });
  await expect(party).toContainText(/Tu es deven(?:u|ue) Virtuose en Maths · 5e/);
  await expect(party.locator(CUPS)).toHaveCount(0);
  await expect(party.getByRole('img', { name: /boss vaincus sur \d+ en Maths/ })).toBeVisible();
  await shoot(page, 'titre-fete', testInfo);
  await party.getByRole('button', { name: 'Super !' }).click();
  await expect(party).toHaveCount(0);
});

test('Entraînement : parcours des matières avec reliques, 3 coffres et titre de classe', async ({ page }, testInfo) => {
  await signupFamily(page);
  await createProfile(page, `Cla${Date.now() % 10000}`);
  // Paliers fournis ici (leur attribution est testée côté serveur) ; le titre de classe est à récupérer.
  const rewards = [
    { kind: 'matiere', target: 'maths:5e', tier: 'argent', chestPending: false, titlePending: false },
    { kind: 'classe', target: '5e', tier: 'bronze', chestPending: false, titlePending: true },
  ];
  await page.route('**/api/v1/profiles/*/mastery-rewards', (route) => route.fulfill({ json: rewards }));
  await page.route('**/api/v1/profiles/*/mastery-rewards/collect', (route) => {
    rewards[1]!.titlePending = false;
    return route.fulfill({ json: { rewards: [{ kind: 'classe', target: '5e', tier: 'bronze' }], chests: [] } });
  });
  await page.goto('/jouer/entrainement');
  const subjects = page.getByRole('list', { name: 'Chemin des matières' });
  const path = page.getByRole('list', { name: 'Récompenses' });
  const mathsTile = subjects.getByRole('button', { name: 'Maths', exact: true });
  await expect(mathsTile).toHaveAccessibleDescription(/Éclats de la relique : 0\//);
  // Trophée de chaque matière sur sa tuile : coupe d’argent pour Maths (palier fourni), grisée sinon (« pas encore »).
  await expect(mathsTile).toHaveAccessibleDescription(/Trophée d’argent/);
  await expect(mathsTile.locator('img[src*="/rewards/cups/argent.webp"]:not(.grayscale)')).toHaveCount(1);
  const anglaisTile = subjects.getByRole('button', { name: 'Anglais', exact: true });
  await expect(anglaisTile).toHaveAccessibleDescription(/Pas encore de trophée/);
  await expect(anglaisTile.locator('img[src*="/rewards/cups/bronze.webp"].grayscale')).toHaveCount(1);
  await shoot(page, 'parcours-trophees', testInfo);
  await expect(path).toContainText('3 coffres d’argent');
  // Titre de classe à récupérer : tuile « à récupérer » puis fête ; ensuite seulement le prochain titre.
  const toCollect = path.getByTestId('title-reward');
  await expect(toCollect).toHaveAttribute('data-state', 'ready');
  await toCollect.scrollIntoViewIfNeeded();
  await shoot(page, 'classe-a-recuperer', testInfo);
  await toCollect.click();
  const party = page.getByRole('dialog', { name: 'Félicitations' });
  await expect(party).toContainText(/Tu es deven(?:u|ue) Coach de 5e/);
  // Annonce de gain : la ceinture du titre de classe, avec son emblème dans l'emplacement rond.
  await expect(party.locator('img[data-belt="bronze"]')).toBeVisible();
  await expect(party.locator('img[data-slot="embleme-bronze"]')).toBeVisible();
  await shoot(page, 'classe-fete', testInfo);
  await party.getByRole('button', { name: 'Super !' }).click();
  await expect(path.getByRole('listitem').last()).toContainText('Prochain titre : Champion de 5e');
  await path.getByRole('button', { name: /Voir tous les titres/ }).scrollIntoViewIfNeeded();
  await shoot(page, 'classe-prochain-titre', testInfo);
  await expect(
    subjects.getByRole('button', { name: 'Maths', exact: true }).getByRole('img', { name: /boss vaincus sur/ }),
  ).toBeVisible();
  const frame = path.locator('img[data-frame="argent"]');
  await expect(frame).toHaveAttribute('src', /frames\/argent\.webp/);
  await expect.poll(() => frame.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  // Au toucher : la fenêtre « Mes titres » (modale, focus sur la fenêtre), grille des cinq ceintures
  // avec l'emblème du titre dans l'emplacement rond, halo doré sur le titre porté, cadenas sur les
  // non gagnés, condition seulement sur le prochain.
  const tileButton = path.getByRole('button', { name: /Voir tous les titres/ });
  await tileButton.click();
  const titles = page.getByRole('dialog', { name: 'Mes titres' });
  await expect(titles.getByRole('listitem')).toHaveCount(5);
  await expect(titles).toBeFocused();
  await expect(titles.locator('img[data-belt="bronze"]')).toBeVisible();
  await expect(titles.locator('img[data-slot="embleme-bronze"]')).toBeVisible();
  await expect(titles.locator('[aria-current="true"]')).toContainText('Coach');
  const locked = titles.getByRole('listitem').nth(2);
  await expect(locked).toContainText('Champion');
  await expect(locked).toContainText('verrouillé');
  await expect(locked).toContainText('40 % des notions médaillées');
  await expect(titles.getByRole('listitem').nth(3)).not.toContainText('notions médaillées');
  await expect(titles.getByRole('button', { name: 'Fermer' })).toBeVisible();
  if (process.env.CAPTURES_DIR)
    await page.screenshot({ path: `${process.env.CAPTURES_DIR}/mes-titres-${testInfo.project.name}.png` });
  await titles.getByRole('button', { name: 'Fermer' }).click();
  await expect(titles).toHaveCount(0);
  await expect(tileButton).toBeFocused();
  // Fenêtre fermée : les seules coupes restantes sont les trophées des 6 matières disponibles (Français verrouillé).
  await expect(subjects.locator(CUPS)).toHaveCount(6);
  await expect(page.locator(CUPS)).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  await page.goto('/progres');
  const mine = page.getByRole('region', { name: 'Mon titre' });
  // Sans choix enregistré : ceinture de base et aucun insigne.
  await expect(mine.locator('img[data-belt="base"]')).toBeVisible();
  await expect(mine).toContainText('Aucun titre pour l’instant');
  // Le choix est enregistré côté serveur (réponse simulée ici ; le contrôle « titre non gagné » est
  // testé côté API) : ceinture et insigne choisis dans l'en-tête. L'enregistrement invalide le cache :
  // les lectures du profil renvoient donc aussi le choix enregistré.
  const me = ((await (await page.request.get('/api/v1/profiles')).json()) as { id: string }[])[0]!;
  let choice: unknown = null;
  const withChoice = (body: unknown) => {
    if (Array.isArray(body)) {
      return (body as { id: string }[]).map((p) => (p.id === me.id ? { ...p, titleChoice: choice } : p));
    }
    return { ...(body as Record<string, unknown>), titleChoice: choice };
  };
  await page.route('**/api/v1/profiles/*/title-choice', (route) => {
    choice = route.request().postDataJSON();
    return route.fulfill({ json: { ...me, titleChoice: choice } });
  });
  for (const pattern of ['**/api/v1/profiles', '**/api/v1/profiles/*']) {
    await page.route(pattern, async (route) => {
      if (route.request().method() !== 'GET') return route.continue();
      const resp = await route.fetch();
      return route.fulfill({ json: withChoice(await resp.json()) });
    });
  }
  await mine.getByRole('button', { name: 'Changer de titre' }).click();
  const picker = page.getByRole('dialog', { name: 'Changer de titre' });
  await expect(picker.getByRole('button', { name: 'Ceinture de base' })).toBeVisible();
  await picker.getByRole('button', { name: 'Coach de 5e' }).click();
  // La ceinture portée dans l'en-tête (la fenêtre en montre une autre dans ses choix).
  await expect(mine.locator(':scope > div > img[data-belt="bronze"]')).toBeVisible();
  await expect(mine).toContainText('Coach de 5e');
  await picker.getByRole('button', { name: /Spécialiste en Maths/ }).click();
  await expect(mine).toContainText('Coach de 5e · Spécialiste en Maths · 5e');
  await expect(mine.locator('img[data-slot="insigne-maths-argent"]')).toBeVisible();
  await picker.getByRole('button', { name: 'Fermer' }).click();
  await expect(picker).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
});

test('Smartphone 360 px : le titre de matière le plus long passe à la ligne sans déborder', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'smartphone', 'largeur de téléphone');
  await page.setViewportSize({ width: 360, height: 740 });
  await signupFamily(page);
  await createProfile(page, `Tit${Date.now() % 10000}`);
  const rewards = [
    { kind: 'matiere', target: 'sciences:6e', tier: 'argent', chestPending: false, titlePending: false },
  ];
  await page.route('**/api/v1/profiles/*/mastery-rewards', (route) => route.fulfill({ json: rewards }));
  const title = 'Spécialiste en Sciences et technologie · 6e';
  const places = [['/jouer/entrainement/sciences?classe=6e', page.getByRole('region', { name: 'Mon titre' })]] as const;
  for (const [url, place] of places) {
    await page.goto(url);
    const shown = place.getByText(title);
    await expect(shown).toBeVisible();
    // Ni la page ni le titre ne dépassent l'écran, et aucun texte n'est coupé.
    const box = (await shown.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(360);
    expect(await shown.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  }
});

test('Efforts de la semaine sur la page Missions (sans « Pourquoi apprendre ça ? »)', async ({ page }) => {
  await signupFamily(page);
  await createProfile(page, `Sen${Date.now() % 10000}`);
  await page.goto('/jouer/entrainement/maths/m6-numeration');
  await expect(page.getByRole('list', { name: 'Chemin des notions' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Pourquoi apprendre ça ?' })).toHaveCount(0);
  await page.goto('/progres');
  await expect(page.getByRole('region', { name: 'Tes efforts de la semaine' })).toHaveCount(0);
  await page.goto('/jour');
  await expect(page.getByRole('region', { name: 'Tes efforts de la semaine' })).toContainText('Une première série');
});

test('Mise en page : aucun défilement horizontal sur les écrans principaux', async ({ page }) => {
  await signupFamily(page);
  await createProfile(page, `Lay${Date.now() % 10000}`);
  for (const path of [
    '/hub',
    '/progres',
    '/jour',
    '/jouer/entrainement/maths',
    '/parent/abonnement',
    '/parent',
    '/parent/profils',
    '/parent/reglages',
    '/tv/arene',
  ]) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(1);
  }
});

test('Vocabulaire : le dictionnaire explique « quotient » avec la division posée et le partage', async ({ page }) => {
  await signupFamily(page);
  await createProfile(page, `Voc${Date.now() % 10000}`);
  // Le dictionnaire n'est plus dans le menu ; la page reste accessible par son adresse.
  await page.goto('/dictionnaire');
  await page.getByRole('button', { name: 'quotient', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Le mot « quotient »' });
  await expect(dialog.getByLabel('Division de 23 par 5 expliquée en image')).toBeVisible();
  await expect(dialog.getByText('4 paquets', { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'J’ai compris' }).click();
  await page.getByRole('button', { name: /cm² \(centimètre carré\)/ }).click();
  await expect(page.getByRole('dialog').getByLabel(/le lien entre cm, cm² et cm³/)).toBeVisible();
});

const fireFrame = (page: Page) => page.getByRole('region', { name: 'Série quotidienne' });
const questsFrame = (page: Page) => page.getByRole('region', { name: /^Missions du jour/ });

/**
 * Accueil : l'encadré du jour (flammes et quêtes) à la place de l'ancien héros — sur tablette et PC à gauche
 * des deux grands modes et à leur hauteur, sur un téléphone tenu droit au-dessus de tous les modes, qui sont
 * alors un par ligne sur toute la largeur, illustration à gauche du nom.
 */
async function expectHomeLayout(page: Page): Promise<void> {
  const main = (await page.getByRole('main').boundingBox())!;
  const modes = page.locator('ul[aria-label="Jouer"] button, section[aria-labelledby^="groupe-"] ul button');
  await expect(modes).toHaveCount(7);
  // Quiz TV : tuile présente mais verrouillée « à venir » (chaque mode garde son icône de la planche).
  await expect(page.getByRole('button', { name: 'Quiz TV, à venir' })).toHaveAttribute('aria-disabled', 'true');
  // Encadré du jour présent sur l'accueil.
  const fire = fireFrame(page);
  const quests = questsFrame(page);
  await expect(fire).toBeVisible();
  await expect(quests).toBeVisible();
  await expect(async () => {
    const view = page.viewportSize()!;
    const phone = view.width <= 640 && view.height > view.width;
    const fireBox = (await fire.boundingBox())!;
    const firstMode = (await page.locator('ul[aria-label="Jouer"] button').first().boundingBox())!;
    if (phone) {
      // Téléphone : l'encadré du jour au-dessus de tous les modes.
      expect(fireBox.y + fireBox.height).toBeLessThanOrEqual(firstMode.y + 1);
    } else {
      // Tablette et PC : même ligne, l'encadré à gauche du premier grand mode, à la même hauteur.
      expect(Math.abs(fireBox.y - firstMode.y)).toBeLessThanOrEqual(1);
      expect(fireBox.x + fireBox.width).toBeLessThanOrEqual(firstMode.x + 1);
    }
    if (!phone) return;
    let bottom = 0;
    for (const mode of await modes.all()) {
      const box = (await mode.boundingBox())!;
      expect(Math.abs(box.width - main.width)).toBeLessThanOrEqual(1);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.y).toBeGreaterThanOrEqual(bottom);
      bottom = box.y + box.height;
      const icon = (await mode.locator('img, svg').first().boundingBox())!;
      const name = (await mode.locator('.font-display').first().boundingBox())!;
      expect(icon.x + icon.width).toBeLessThanOrEqual(name.x);
      expect(name.y).toBeLessThan(icon.y + icon.height);
    }
  }).toPass();
}

test('Accueil : coffre du jour fermé, ouvrable puis ouvert', async ({ page }, testInfo) => {
  await signupFamily(page);
  await createProfile(page, `Cof${Date.now() % 10000}`);
  await expectHomeLayout(page);
  // La série et les missions sont dans l'onglet « Aujourd'hui ».
  await page.goto('/jour');
  const fire = fireFrame(page);
  const quests = questsFrame(page);
  // Deux encadrés séparés, empilés sur tous les écrans (smartphone, tablette, PC) : les missions sous la série.
  await expect(async () => {
    const fireBox = (await fire.boundingBox())!;
    const questsBox = (await quests.boundingBox())!;
    expect(questsBox.y).toBeGreaterThanOrEqual(fireBox.y + fireBox.height - 1);
    expect(Math.abs(questsBox.x - fireBox.x)).toBeLessThanOrEqual(1);
  }).toPass();
  // La capture montre les deux encadrés : leur conteneur commun.
  const capture = async (name: string) =>
    testInfo.attach(name, {
      body: await fire.locator('..').screenshot({ animations: 'disabled' }),
      contentType: 'image/png',
    });
  await expect(quests).toContainText('Missions du jour · 0/3');
  await expect(quests.getByTestId('mini-coffre')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Ouvrir/ })).toHaveCount(0);
  await expectStreakBar(page);
  await capture('coffres-fermes');

  // Quêtes faites : les règles sont couvertes par les tests du serveur ; ici ses réponses sont
  // simulées à partir de la vraie.
  const real = await readDaily(page);
  let daily: Daily = {
    ...real,
    quests: real.quests.map((q) => ({ ...q, count: q.target, done: true })),
    chest: { ready: true, opened: false },
  };
  const chest = { items: { indice: 1 }, coins: 20, diamonds: 0, hero: null };
  await page.route('**/api/v1/profiles/*/daily', (route) => route.fulfill({ json: daily }));
  await page.route('**/api/v1/profiles/*/daily/chest', (route) => {
    daily = { ...daily, chest: { ready: true, opened: true } };
    return route.fulfill({ json: { chest: { ...chest, rarity: 'rare' }, daily } });
  });
  await page.reload();
  // Toutes les missions faites : le bouton « Ouvrir le coffre du jour » apparaît sous la liste.
  await expect(quests).toContainText('Missions du jour · 3/3');
  await expect(quests.getByRole('button', { name: 'Ouvrir le coffre du jour' })).toBeVisible();
  await expect(quests.getByTestId('coffre-du-jour')).toHaveCount(0);
  await capture('coffres-a-ouvrir');

  await quests.getByRole('button', { name: 'Ouvrir le coffre du jour' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Ouvrir le coffre/ })
    .click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.reload();
  await expect(quests).toContainText('Missions du jour · 3/3');
  await expect(quests.getByTestId('coffre-ouvert')).toContainText('Coffre ouvert');
  await expect(page.getByRole('button', { name: /^Ouvrir/ })).toHaveCount(0);
  await capture('coffres-ouverts');
});

/** Encadré du jour du premier profil, tel que le serveur le rend. */
async function readDaily(page: Page): Promise<Daily> {
  const headers = { origin: new URL(page.url()).origin };
  const profiles = (await (await page.request.get('/api/v1/profiles', { headers })).json()) as { id: string }[];
  return (await (await page.request.get(`/api/v1/profiles/${profiles[0]?.id}/daily`)).json()) as Daily;
}

test('Accueil : feu de la semaine à 0, 2, 3, 4 et 7 jours joués ; coffre montré d’office', async ({
  page,
}, testInfo) => {
  // Le plus étroit des téléphones visés.
  if (testInfo.project.name === 'smartphone') await page.setViewportSize({ width: 360, height: 780 });
  await signupFamily(page);
  await createProfile(page, `Ser${Date.now() % 10000}`);
  // Plusieurs jours joués ne tiennent pas dans un parcours : les réponses du serveur sont simulées.
  const real = await readDaily(page);
  // L'ouverture du jour (écran plein) a ses propres tests : ici elle est déjà passée.
  await page.addInitScript((day) => {
    const get = Storage.prototype.getItem.bind(localStorage);
    Storage.prototype.getItem = function (key: string) {
      return key.startsWith('epicademie.flamme.') ? day : get(key);
    };
  }, real.day);
  // Jours joués servis par le calendrier des activités (la semaine peut chevaucher deux mois).
  const week = weekOf(real.day);
  let played: string[] = [];
  await page.route('**/api/v1/profiles/*/daily/calendar/*', (route) => {
    const month = route.request().url().split('/calendar/')[1] ?? '';
    return route.fulfill({ json: { today: real.day, month, days: played.filter((d) => d.startsWith(month)) } });
  });
  let days = 0;
  await page.route('**/api/v1/profiles/*/daily', (route) => {
    const chests = ([4, 7] as const).map((rank) => ({ days: rank, granted: days >= rank, opened: days >= rank }));
    return route.fulfill({ json: { ...real, streak: { days, chests } } satisfies Daily });
  });
  await page.goto('/jour');
  // Barre remplie selon les jours joués cette semaine (lundi + jeudi pour 2), pas selon le jour de la semaine.
  for (const count of [0, 2, 3, 4, 7]) {
    days = count;
    played = count === 2 ? [week[0]!, week[3]!] : week.slice(0, count);
    await page.reload();
    const label = `${count} ${count > 1 ? 'jours' : 'jour'} cette semaine`;
    await expect(fireFrame(page).getByRole('list', { name: `Série quotidienne : ${label}` })).toBeVisible();
    await expectStreakBar(page);
    await expect(async () => {
      const reached = await fireFrame(page).locator('[data-testid="fire-pill"][data-reached="true"]').count();
      expect(reached).toBe(count);
    }).toPass();
    // Pièces du 2e jour gagnées dès 2 jours joués cette semaine.
    await expect(fireFrame(page).locator('[data-testid="streak-prize"][data-day="2"]')).toHaveAttribute(
      'data-won',
      String(count >= 2),
    );
    await testInfo.attach(`serie-${count}-jours`, {
      body: await page.screenshot({ animations: 'disabled' }),
      contentType: 'image/png',
    });
    await captureFrame(fireFrame(page), testInfo, `ma-serie-${count}-jours`);
  }

  const won = { rarity: 'epique', startRarity: 'epique', from: 'Série quotidienne', items: { indice: 1 }, coins: 40 };
  await page.route('**/api/v1/profiles/*/daily/streak/catch-up', (route) =>
    route.fulfill({
      json: { chests: [{ ...won, diamonds: 0, hero: null }], keys: [{ cycle: real.day, days: 7 }] },
    }),
  );
  await page.reload();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Ouvrir le coffre/ })
    .click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(fireFrame(page)).toContainText('Coffre d’or');
});

/**
 * Barre du feu de la semaine, sur toute la largeur de l'encadré : trait parfaitement centré sur les
 * pastilles ; un feu continu brûle dans le gris de la partie parcourue, selon le nombre de jours joués
 * cette semaine ; les coffres (4e et 7e) sont posés sur leur pastille, au moins aussi grands ; la
 * récompense en pièces du 2e jour est centrée au-dessus de la pastille 2 ; aucune lettre de jour
 * dessous, et « N jours cette semaine » en petit sous la barre (absent sur un téléphone tenu droit,
 * comme tout texte).
 */
async function expectStreakBar(page: Page): Promise<void> {
  const card = fireFrame(page);
  const view = page.viewportSize()!;
  const phone = view.width <= 640 && view.height > view.width;
  await expect(card.getByText(/jours? cette semaine$/)).toBeVisible({ visible: !phone });
  await expect(async () => {
    const boxes = await card.evaluate((root) => {
      const box = (e: Element) => {
        const r = e.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2, width: r.width, height: r.height };
      };
      const list = root.querySelector('ol[aria-label^="Série quotidienne"]')!;
      const trail = root.querySelector('[data-testid="fire-trail"]');
      const letters = [...list.querySelectorAll('li > span')].filter((s) => /^[LMMJVSD]$/.test(s.textContent));
      return {
        inner: root.querySelector('h2')!.getBoundingClientRect().width,
        list: list.getBoundingClientRect().width,
        rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
        // Diamètre d’une pastille, contour compris (bordure 30 unités de 1/16 rem = 1,875 rem).
        pill: 1.875 * parseFloat(getComputedStyle(document.documentElement).fontSize),
        barTop: list.parentElement!.getBoundingClientRect().top,
        lines: [...list.parentElement!.querySelectorAll(':scope > span')].map((e) => box(e).y),
        trail: trail && { ...box(trail), days: Number(trail.getAttribute('data-days')) },
        letters: letters.map((s) => s.textContent),
        steps: [...list.children].map((step) => ({
          ...box(step),
          reached: !step.getAttribute('aria-label')!.includes('pas encore'),
          pills: step.querySelectorAll('[data-testid="fire-pill"]').length,
          chests: [...step.querySelectorAll('[data-testid="streak-chest"]')].map(box),
          prizes: [...step.querySelectorAll('[data-testid="streak-prize"]')].map(box),
        })),
      };
    });
    // La barre s'arrête un peu avant le bord droit (le dernier coffre, plus gros, dépasse de sa pastille).
    expect(Math.abs(boxes.list + 0.4375 * boxes.rem - boxes.inner)).toBeLessThanOrEqual(1);
    expect(boxes.steps).toHaveLength(7);
    // Le trait (contour, gris) est centré verticalement sur les pastilles.
    for (const y of [...boxes.lines, ...boxes.steps.map((s) => s.y)]) {
      expect(Math.abs(y - boxes.steps[0]!.y)).toBeLessThanOrEqual(1);
    }
    // Une pastille par case ; toutes les pastilles gardent leur bordure et leur disque.
    expect(boxes.steps.map((s) => s.pills)).toEqual(Array(7).fill(1));
    const reached = boxes.steps.filter((s) => s.reached);
    // Le feu continu remplit le gris jusqu'à la pastille du nombre de jours joués cette semaine.
    expect(boxes.trail?.days ?? 0).toBe(reached.length);
    // Le canvas du feu couvre les pastilles atteintes, avec la place des cendres au-dessus.
    if (boxes.trail) {
      const { x, y, width, height } = boxes.trail;
      expect(x - width / 2).toBeLessThanOrEqual(reached[0]!.x - boxes.pill / 2);
      expect(x + width / 2).toBeGreaterThanOrEqual(reached.at(-1)!.x + boxes.pill / 2);
      expect(y + height / 2).toBeGreaterThanOrEqual(reached[0]!.y + boxes.pill / 2);
      // Seules les cendres montent au-dessus des pastilles.
      expect(y - height / 2).toBeLessThan(reached[0]!.y - boxes.pill / 2);
      // Le canvas tient dans la marge haute de l'encadré.
      expect(y - height / 2).toBeGreaterThanOrEqual(boxes.barTop - 0.25 * boxes.rem - 1);
    }
    // Coffres posés sur leur pastille (4e et 7e) : centrés, au moins aussi grands que la pastille.
    for (const step of boxes.steps) {
      for (const chest of step.chests) {
        expect(Math.abs(chest.x - step.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(chest.y - step.y)).toBeLessThanOrEqual(1);
        expect(Math.min(chest.width, chest.height)).toBeGreaterThanOrEqual(boxes.pill);
      }
    }
    // Une seule récompense au-dessus des pastilles : les pièces du 2e jour, centrées sur la pastille 2.
    const prizes = boxes.steps.flatMap((s, i) => s.prizes.map((p) => ({ step: i + 1, ...p })));
    expect(prizes.map((p) => p.step)).toEqual([2]);
    for (const prize of prizes) {
      expect(Math.abs(prize.x - boxes.steps[prize.step - 1]!.x)).toBeLessThanOrEqual(1);
    }
    // Aucune lettre de jour sous les pastilles (elles ne correspondent plus aux jours de la semaine).
    expect(boxes.letters).toEqual([]);
  }).toPass();
}

/** Réponses du jour simulées : `days` jours d'affilée, et les coffres de la série encore à ouvrir. */
async function mockStreak(page: Page, days: number, chests: Chest[] = []) {
  const real = await readDaily(page);
  await page.route('**/api/v1/profiles/*/daily', (route) => {
    const granted = ([4, 7] as const).map((rank) => ({ days: rank, granted: days >= rank, opened: days >= rank }));
    return route.fulfill({ json: { ...real, streak: { days, chests: granted } } satisfies Daily });
  });
  // Une fois montrés (et signalés vus), les coffres rattrapés ne reviennent plus, comme avec le serveur.
  let served = false;
  await page.route('**/api/v1/profiles/*/daily/streak/catch-up', (route) => {
    const now = served ? [] : chests;
    served = true;
    return route.fulfill({ json: { chests: now, keys: now.map(() => ({ cycle: real.day, days: 4 })) } });
  });
  await page.route('**/api/v1/profiles/*/daily/streak/seen', (route) => route.fulfill({ status: 204 }));
  await page.evaluate(() => {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith('epicademie.flamme.')) localStorage.removeItem(key);
    }
  });
}

test('Accueil : ouverture du jour, une fois par jour, sans récompense', async ({ page }, info) => {
  await signupFamily(page);
  await createProfile(page, `Ouv${Date.now() % 10000}`);
  await mockStreak(page, 5);
  const opening = page.getByTestId('daily-opening');
  await page.reload();
  await expect(opening).toContainText('5');
  await expect(opening).toContainText('jours d’affilée !');
  await expect(opening).toContainText('Touche l’écran pour jouer');
  await expect(opening).not.toContainText(/coffre/i);
  // Pas de barre de la série dans l'ouverture (décision du 01/12) : elle reste sur l'accueil.
  await expect(opening.getByRole('list')).toHaveCount(0);
  await expect(opening.getByTestId('fire-trail')).toHaveCount(0);
  await page.waitForTimeout(2800);
  await capture(page, info, 'ouverture');
  // La grande flamme en sprites (8 images/s) tourne sans gel.
  await expectSmoothSprite(page, info, opening.getByTestId('opening-flame'), 'ouverture');
  await opening.click();
  await expect(opening).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('list', { name: 'Jouer' })).toBeVisible();
  await expect(opening).toHaveCount(0);
  await page
    .getByRole('navigation', { name: 'Menu principal' })
    .getByRole('button', { name: 'Missions', exact: true })
    .click();
  await expect(fireFrame(page)).toBeVisible();
});

test('Accueil : ouverture du 4e jour, coffre ouvert puis retour au jeu', async ({ page }, info) => {
  await signupFamily(page);
  await createProfile(page, `Cof${Date.now() % 10000}`);
  const won = {
    rarity: 'rare',
    from: 'Série quotidienne',
    items: { indice: 1 },
    coins: 20,
    diamonds: 0,
    hero: null,
  } as const;
  await mockStreak(page, 4, [won]);
  const opening = page.getByTestId('daily-opening');
  await page.reload();
  await expect(opening).toContainText('Touche pour récupérer ta récompense');
  // Pas de barre de la série dans l'ouverture : seul le message de récompense apparaît.
  await expect(opening.getByRole('list')).toHaveCount(0);
  await page.waitForTimeout(2800);
  await capture(page, info, 'ouverture-recompense');
  await opening.click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Ouvrir le coffre/ })
    .click();
  await expect(page.getByText('+20 pièces')).toBeVisible();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(opening).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page
    .getByRole('navigation', { name: 'Menu principal' })
    .getByRole('button', { name: 'Missions', exact: true })
    .click();
  await expect(fireFrame(page)).toBeVisible();
  // Le coffre n'est pas montré une seconde fois sur la barre.
  await expect(page.getByRole('button', { name: 'Ouvrir le coffre', exact: true })).toHaveCount(0);
});

test('Accueil : missions et série de feu ; après une série, jour joué côté parent', async ({ page }, info) => {
  await signupFamily(page);
  const name = `Jou${Date.now() % 10000}`;
  await createProfile(page, name);
  await expectHomeLayout(page);
  await page.goto('/jour');

  const card = fireFrame(page);
  const missions = questsFrame(page).getByRole('list', { name: 'Missions' }).getByRole('listitem');
  await expect(missions).toHaveCount(3);
  // Lignes à toucher du doigt : 44 px au moins (mesurées une fois l'entrée de l'écran terminée).
  for (const row of await missions.all()) {
    await expect.poll(async () => (await row.boundingBox())!.height).toBeGreaterThanOrEqual(43.9);
  }
  await expect(card.getByRole('list', { name: 'Série quotidienne : 0 jour cette semaine' })).toBeVisible();

  // Une série d'une réponse, posée directement par l'API (le jeu est couvert par training.spec).
  const headers = { origin: new URL(page.url()).origin };
  const profiles = (await (await page.request.get('/api/v1/profiles')).json()) as { id: string; name: string }[];
  const profileId = profiles.find((p) => p.name === name)?.id;
  const created = await page.request.post('/api/v1/sessions', {
    headers,
    data: { profileId, mode: 'entrainement', subject: 'maths', chapterId: 'm5-calcul', skillId: 'm5-tables' },
  });
  const { id } = (await created.json()) as { id: string };
  const answered = await page.request.post(`/api/v1/sessions/${id}/answers`, {
    headers,
    data: {
      skillId: 'm5-tables',
      level: 1,
      seed: 1,
      variant: false,
      response: { kind: 'number', text: '1' },
      durationMs: 4000,
      attempt: 1,
    },
  });
  expect(answered.status()).toBe(200);
  expect((await page.request.post(`/api/v1/sessions/${id}/finish`, { headers })).status()).toBe(200);

  await page.reload();
  await expect(card.getByRole('list', { name: 'Série quotidienne : 1 jour cette semaine' })).toBeVisible();
  await expectStreakBar(page);
  await expectSmoothFire(page, info, fireFrame(page).getByTestId('fire-trail'), 'accueil');
  await page.goto('/parent');
  await page.getByRole('link', { name: /Voir les progrès de/ }).click();
  await expect(page.getByRole('region', { name: 'Jours joués' })).toContainText('Cette semaine : 1 jour joué');
});
