import { expect, test, type Page } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Captures du ticket 154 (téléphone, barre d'outils en bas) : `CAPTURES_154=<dossier>` les écrit ;
 * sans cette variable (CI), le test est ignoré. « Avant/après » : au repos (énoncé au maximum,
 * réponse saisie repliée dans la barre) puis ouverte (pavé, puis calculatrice), et un QCM dont
 * les choix restent affichés.
 */
const dir = process.env.CAPTURES_154;

test.beforeEach(({ viewport }, info) => {
  test.skip(!dir || info.project.name !== 'smartphone' || !viewport, 'captures à la demande, smartphone');
});

async function newPlayer(page: Page): Promise<void> {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Cap${Date.now() % 100000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
}

test('captures : barre en bas, réponse repliée au repos puis ouverte, QCM affiché', async ({ page }) => {
  test.setTimeout(120_000);
  const shot = async (file: string) => {
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${dir}/${file}.png` });
  };
  await newPlayer(page);

  // Réponse au pavé : au repos, énoncé au maximum + champ replié + barre fine en bas.
  await page.goto('/partie/entrainement/m5-espace/m5-disque');
  const tab = (name: string) => page.getByRole('tab', { name });
  await expect(page.getByRole('button', { name: '7', exact: true })).toBeHidden();
  await shot('154-1-repos');
  // Le champ de réponse (ou l'icône Réponse) ouvre le pavé.
  await page.getByRole('button', { name: 'Ta réponse' }).click();
  await expect(page.getByRole('button', { name: '7', exact: true })).toBeVisible();
  await shot('154-2-reponse-ouverte');
  // Un seul outil à la fois : la calculatrice prend la place, l'énoncé se réduit mais reste visible.
  await tab('Calculatrice').click();
  await expect(page.getByRole('tab', { selected: true })).toHaveAccessibleName('Calculatrice');
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
  await shot('154-3-calculatrice');
  await tab('Calculatrice').click();
  await expect(page.getByRole('tab', { selected: true })).toHaveCount(0);

  // QCM : les choix restent toujours affichés, pas d'icône Réponse.
  await page.goto('/partie/entrainement/m5-angles/m5-angles-paralleles');
  await expect(page.getByRole('tab')).toHaveCount(0);
  await expect(
    page
      .getByRole('tabpanel')
      .getByRole('button', { name: /alternes|correspondants|opposés/ })
      .first(),
  ).toBeVisible();
  await shot('154-4-qcm');
});
