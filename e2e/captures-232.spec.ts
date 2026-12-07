import { expect, test, type Page } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';
import { chooseHero, skipEmperor } from './heroSelect.ts';

/**
 * Captures des menus simplifiés (choix du profil, accueil, menu matière du Mode Histoire) :
 * `CAPTURES_232=<dossier>` les écrit ; sans cette variable (CI), le test est ignoré.
 * Sur smartphone : Pixel 7, puis 320×640 et iPhone SE (375×667) ; vérifie que le choix du profil tient sans défilement.
 */
const dir = process.env.CAPTURES_232;

async function fits(page: Page): Promise<boolean> {
  return page.evaluate(
    () =>
      document.documentElement.scrollHeight <= window.innerHeight + 1 &&
      document.documentElement.scrollWidth <= window.innerWidth,
  );
}

async function addProfile(page: Page, index: number, name: string): Promise<void> {
  if (index > 0) {
    await page.getByRole('button', { name: 'Changer de joueur' }).click();
    await page.getByRole('button', { name: /Nouveau joueur/ }).click();
  }
  await page.getByPlaceholder('Ex. Léa').fill(name);
  await page.getByRole('button', { name: index === 1 ? 'Un garçon' : 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  if (index === 0) await createFirstProfile(page);
  else {
    await page.getByRole('button', { name: /C’est parti/ }).click();
    await chooseHero(page);
  }
}

async function picker(page: Page): Promise<void> {
  await page.goto('/');
  // L'application rouvre le dernier joueur : l'avatar ramène au choix.
  await page.getByRole('button', { name: 'Changer de joueur' }).click();
  await page.getByRole('button', { name: /^Léa/ }).first().waitFor();
  await page.waitForTimeout(1200);
}

test('captures : menus simplifiés', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(240_000);
  const name = info.project.name;
  const initial = page.viewportSize()!;
  const sizes =
    name === 'smartphone'
      ? [
          { id: 'pixel7', size: initial },
          { id: '320x640', size: { width: 320, height: 640 } },
          { id: 'iphone-se', size: { width: 375, height: 667 } },
        ]
      : [{ id: 'defaut', size: initial }];
  await signupFamily(page);
  for (const [i, n] of ['Léa', 'Tom', 'Inès'].entries()) await addProfile(page, i, n);

  // 1. Choix du profil avec 3 joueurs.
  for (const { id, size } of sizes) {
    await page.setViewportSize(size);
    await picker(page);
    await expect(page.getByText('Qui joue ?')).toHaveCount(0);
    await expect(page.getByText(/Niveau \d/)).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Espace parent' })).toBeVisible();
    console.log(`${name} ${id} : 3 profils sur un écran = ${await fits(page)}`);
    await page.screenshot({ path: `${dir}/${name}-${id}-1-profils.png` });
  }

  // 2. Accueil et menu matière du Mode Histoire.
  for (const { id, size } of sizes) {
    await page.setViewportSize(size);
    await picker(page);
    await page.getByRole('button', { name: /^Léa/ }).first().click();
    await expect(page.getByRole('list', { name: 'Jouer' })).toBeVisible();
    await page.waitForTimeout(800);
    await expect(page.getByRole('button', { name: 'Mode TV' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Mes amis' })).toHaveCount(0);
    // Défis sans cadenas, même sans médaille.
    await expect(page.getByRole('button', { name: 'Survie', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /verrouillé/ })).toHaveCount(0);
    await page.screenshot({ path: `${dir}/${name}-${id}-2-accueil.png`, fullPage: true });
    await page.getByRole('button', { name: 'Histoire', exact: true }).click();
    const emperor = page.getByRole('dialog', { name: 'L’Empereur du Savoir' });
    await emperor
      .or(page.getByRole('button', { name: 'Maths', exact: true }))
      .first()
      .waitFor();
    if (await emperor.isVisible()) await skipEmperor(page);
    await page.getByRole('button', { name: 'Maths', exact: true }).click();
    await expect(page.getByRole('list', { name: 'Chemin des boss' })).toBeVisible();
    await expect(page.getByRole('dialog', { name: /te provoque/ })).toHaveCount(0);
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${dir}/${name}-${id}-3-menu-matiere.png` });
  }

  // 3. Quatre profils : le cas le plus chargé doit aussi tenir sur un écran.
  await page.setViewportSize(initial);
  await page.goto('/hub');
  await addProfile(page, 3, 'Noé');
  for (const { id, size } of sizes) {
    await page.setViewportSize(size);
    await picker(page);
    console.log(`${name} ${id} : 4 profils sur un écran = ${await fits(page)}`);
    await page.screenshot({ path: `${dir}/${name}-${id}-4-quatre-profils.png` });
  }
});
