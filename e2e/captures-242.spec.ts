import { expect, test, type Page } from '@playwright/test';
import { choiceOrder, initialData, type CampusData } from '../packages/content/src/index.ts';
import { stubCampus } from './campusStub.ts';
import { newPlayer } from './players.ts';

/**
 * Captures du Campus v4 : `CAPTURES_242=<dossier>` les écrit ; sans cette variable (CI), le test est ignoré. Les réponses du
 * Campus viennent du faux serveur de campusStub.ts (mêmes règles et questions que le serveur).
 */
const dir = process.env.CAPTURES_242;

const base = initialData();
/** Quatre bâtiments à des étapes différentes : de quoi montrer tous les états d'un arbre. */
const data: CampusData = {
  ...base,
  buildings: {
    ...base.buildings,
    nature: { level: 3, lane: 'a', stars: [3, 3, 2], lanePaid: 230 },
    energie: { level: 1, lane: null, stars: [2, 0, 0], lanePaid: 0 },
    robots: { level: 2, lane: 'b', stars: [3, 2, 0], lanePaid: 80 },
    maths: { level: 0, lane: null, stars: [0, 0, 0], lanePaid: 0 },
  },
  collection: { 'nature-a': 8 },
};

test('captures : accueil, bâtiment, choix, chantier, recommencer, collection, badges du profil', async ({
  browser,
}, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(300_000);
  const page: Page = await newPlayer(browser, `Cap${Date.now() % 100000}`, {});
  const stub = await stubCampus(page, { coins: 400, data });
  const name = info.project.name;
  let seq = 0;
  const shot = async (label: string) => {
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${dir}/${name}-${String(++seq).padStart(2, '0')}-${label}.png` });
  };
  const normal = page.viewportSize();
  if (name === 'smartphone' && normal) {
    // Petit smartphone : tout tient sans défilement.
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/campus');
    await expect(page.getByRole('region', { name: /bâtiments du campus/ })).toBeVisible();
    await shot('accueil-360x640');
    await page.setViewportSize(normal);
  }
  await page.goto('/campus');
  await expect(page.getByRole('region', { name: /bâtiments du campus/ })).toBeVisible();
  await shot('accueil');

  // Centrale : étape 1 construite, deux voies à choisir.
  await page.getByRole('button', { name: /Énergie \(Centrale\)/ }).click();
  await shot('batiment-a-choisir');
  await page
    .getByRole('region', { name: /bâtiments du campus/ })
    .getByRole('button', { name: /Toit solaire/ })
    .click();
  await expect(page.getByText(/Si tu choisis/)).toBeVisible();
  await shot('si-tu-choisis');
  await page.getByRole('tab', { name: /Vent/ }).click();
  await shot('si-tu-choisis-vent');
  await page.getByRole('button', { name: /Je choisis Vent/ }).click();
  await shot('confirmation');
  await page.getByRole('button', { name: 'Oui, je choisis Vent' }).click();
  await expect(page.locator('.cp-ans')).toHaveCount(3);
  await shot('chantier');
  const site = stub.data().sites.energie;
  if (!site) throw new Error('aucun chantier');
  const right = choiceOrder(site.seed, site.position).indexOf(0);
  await page
    .locator('.cp-ans')
    .nth((right + 1) % 3)
    .click();
  await expect(page.getByText(/Pas tout à fait/)).toBeVisible();
  await shot('chantier-erreur');
  await page.locator('.cp-ans').nth(right).click();
  await shot('chantier-bonne-reponse');
  await page.getByRole('button', { name: 'Quitter le chantier (il restera ouvert)' }).click();
  await shot('bati-en-chantier');

  // Serre : arbre terminé, recommencer, collection.
  await page.getByRole('button', { name: /Nature \(Serre\)/ }).click();
  await shot('batiment-termine');
  await page.getByRole('button', { name: 'Recommencer l’arbre de Serre' }).click();
  await shot('recommencer');
  await page.getByRole('button', { name: 'Non, je garde ma voie' }).click();
  await page.getByRole('button', { name: /Collection/ }).click();
  await shot('collection');
  await page.getByRole('button', { name: 'Fermer' }).click();

  // Mes progrès : les badges gagnés au Campus apparaissent dans le bloc du titre.
  await page.goto('/progres');
  await expect(page.getByRole('region', { name: 'Mes badges' })).toBeVisible();
  await shot('badges-profil');
});
