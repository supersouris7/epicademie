import { expect, test, type Page } from '@playwright/test';
import { signupFamily } from './family.ts';
import { skipEmperor } from './heroSelect.ts';

/** Image de l'écran, seulement si un dossier de captures est demandé. */
async function capture(page: Page, name: string, project: string): Promise<void> {
  const dir = process.env.CAPTURES_DIR;
  if (!dir) return;
  await page.waitForTimeout(900); // fin des animations d'entrée
  await page.screenshot({ path: `${dir}/${project}-${name}.png`, fullPage: true });
}

test('héros : choisi à la création du profil, changé dans « Modifier » et dans le Mode Histoire (« Sélectionner un héros »)', async ({
  page,
}, info) => {
  const name = `Heros${Date.now() % 10000}`;
  const shot = (screen: string) => capture(page, screen, info.project.name);
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(name);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await page.getByRole('button', { name: 'Créer son profil et jouer' }).click();
  await page.getByRole('button', { name: /^C’est parti, .+\s!$/ }).click();

  // Création : l'écran arcade avant de jouer.
  const select = page.getByRole('dialog', { name: 'Choisis ton héros' });
  const lina = select.getByRole('radio', { name: /Lina/ });
  const alex = select.getByRole('radio', { name: /Alex/ });
  const pixel = select.getByRole('radio', { name: /Pixel/ });
  await expect(lina).toBeChecked();
  // Côte à côte, entiers à l’écran, et faciles à toucher.
  const view = page.viewportSize()!;
  const boxes = [];
  for (const hero of [alex, lina, pixel]) {
    await expect(hero.locator('[data-pose-figure]')).toBeInViewport({ ratio: 1 });
    const card = (await hero.boundingBox())!;
    const sprite = (await hero.locator('[data-pose-figure]').boundingBox())!;
    expect(card.height).toBeGreaterThanOrEqual(44);
    expect(sprite.x).toBeGreaterThanOrEqual(card.x);
    expect(sprite.x + sprite.width).toBeLessThanOrEqual(card.x + card.width + 1);
    boxes.push(card);
  }
  expect(boxes[0]!.x + boxes[0]!.width).toBeLessThanOrEqual(boxes[1]!.x);
  expect(boxes[1]!.x + boxes[1]!.width).toBeLessThanOrEqual(boxes[2]!.x);
  expect(boxes[2]!.x + boxes[2]!.width).toBeLessThanOrEqual(view.width);
  await alex.click();
  await expect(alex).toBeChecked();
  await shot('1-creation-heros');
  await select.getByRole('button', { name: 'Choisir' }).click();
  await expect(page).toHaveURL(/\/hub$/);

  // Choix du joueur : « Modifier » à côté du profil.
  await page.getByRole('button', { name: 'Changer de joueur' }).click();
  await expect(page).toHaveURL(/\/$/);
  const modify = page.getByRole('button', { name: `Modifier le profil de ${name}` });
  expect((await modify.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await shot('2-choix-du-joueur');
  await modify.click();
  await expect(page.getByRole('heading', { name: 'Modifier mon profil' })).toBeVisible();
  const hero = page.getByRole('group', { name: 'Ton héros' });
  await expect(hero).toContainText('Alex');
  await shot('3-modifier-mon-profil');
  await hero.getByRole('button', { name: 'Changer de héros' }).click();
  await expect(alex).toBeChecked();
  await lina.click();
  await shot('4-modifier-heros');
  await select.getByRole('button', { name: 'Choisir' }).click();
  await expect(hero).toContainText('Lina');
  // Le nouveau choix est gardé.
  await page.reload();
  await expect(hero).toContainText('Lina');
  // Le retour ramène à l'écran de choix du joueur, d'où l'on entre dans le jeu.
  await page.getByRole('button', { name: 'Retour' }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole('button', { name: new RegExp(`^${name}`) }).click();
  await expect(page).toHaveURL(/\/hub$/);

  // Mode Histoire (héros déjà choisi à la création) : la scène du méga boss, puis les matières avec « Sélectionner un héros ».
  await page.getByRole('button', { name: 'Histoire', exact: true }).click();
  await skipEmperor(page);
  await expect(page.getByRole('button', { name: 'Maths', exact: true })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const change = page.getByRole('button', { name: 'Sélectionner un héros' });
  expect((await change.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await change.click();
  await expect(select).toBeVisible();
  await expect(lina).toBeChecked(); // héros choisi dans « Modifier »
  await expect(select.getByRole('button', { name: 'Retour' })).toBeVisible();
  await shot('5-mode-histoire-choix');
  await alex.click();
  await select.getByRole('button', { name: 'Choisir' }).click();
  await expect(select).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Maths', exact: true })).toBeVisible();
  await shot('6-mode-histoire');
});

test('héros : premier lancement du Mode Histoire (profil ajouté par le parent, héros jamais choisi) — écran arcade, puis scène du méga boss, puis matières', async ({
  page,
}, info) => {
  const name = `Heros${Date.now() % 10000}`;
  const shot = (screen: string) => capture(page, screen, info.project.name);
  await signupFamily(page);

  // Le parent ajoute un enfant : pas d'écran arcade (le choix se fera au premier lancement du Mode Histoire).
  await page.goto('/parent/profils/nouveau');
  await page.getByPlaceholder('Ex. Léa').fill(name);
  await page.getByRole('button', { name: 'Un garçon' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await page.getByRole('button', { name: 'Ajouter cet enfant' }).click();
  await expect(page).toHaveURL(/\/parent\/profils$/);
  await expect(page.getByRole('dialog', { name: 'Choisis ton héros' })).toHaveCount(0);

  // L'enfant prend l'appareil et ouvre le Mode Histoire : écran arcade d'abord (pas de « Retour »), seul dialogue à l'écran.
  await page.getByRole('button', { name: 'Retour au jeu' }).click();
  await page.getByRole('button', { name: new RegExp(`^${name}`) }).click();
  await expect(page).toHaveURL(/\/hub$/);
  await page.getByRole('button', { name: 'Histoire', exact: true }).click();
  const select = page.getByRole('dialog', { name: 'Choisis ton héros' });
  await expect(select).toBeVisible();
  await expect(select.getByRole('button', { name: 'Retour' })).toHaveCount(0);
  await expect(page.getByRole('dialog', { name: 'L’Empereur du Savoir' })).toHaveCount(0);
  await shot('7-premier-lancement-choix');

  // Choisir : le héros est enregistré, puis la scène du méga boss (une fois par jour), puis les matières.
  await select.getByRole('radio', { name: /Lina/ }).click();
  await select.getByRole('button', { name: 'Choisir' }).click();
  await expect(select).toHaveCount(0);
  await skipEmperor(page);
  await expect(page.getByRole('button', { name: 'Maths', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sélectionner un héros' })).toBeVisible();
  await shot('8-premier-lancement-matieres');

  // Lancements suivants : directement les matières, sans écran de choix imposé.
  await page.goto('/hub');
  await page.getByRole('button', { name: 'Histoire', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Maths', exact: true })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Choisis ton héros' })).toHaveCount(0);
  await expect(page.getByRole('dialog', { name: 'L’Empereur du Savoir' })).toHaveCount(0);
});
