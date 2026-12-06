import { expect, test, type Page } from '@playwright/test';
import { buildCampaign } from '../packages/content/src/index.ts';
import type { CampusTargetId } from '../packages/shared/src/index.ts';
import { stubCampus } from './campusStub.ts';
import { newPlayer } from './players.ts';

/**
 * Captures du Campus « L'université qui grandit » : `CAPTURES_242=<dossier>` les écrit ; sans cette variable (CI), le test
 * est ignoré. Les réponses du Campus viennent du faux serveur de campusStub.ts (mêmes règles et cartes que le serveur).
 */
const dir = process.env.CAPTURES_242;

test('captures : vue, quartiers, fiche, campagne, niveaux, nuit, arbre, carnet, album', async ({ browser }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(300_000);
  const page: Page = await newPlayer(browser, `Cap${Date.now() % 100000}`, {});
  await stubCampus(page, { coins: 3000 });
  const name = info.project.name;
  let seq = 0;
  const shot = async (label: string, fullPage = false) => {
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${dir}/${name}-${String(++seq).padStart(2, '0')}-${label}.png`, fullPage });
  };
  const scene = page.getByRole('group', { name: 'Vue du campus' });
  const building = (n: string) => scene.getByRole('button', { name: new RegExp(`^${n}`) });
  const quarter = (n: string) => page.getByRole('button', { name: new RegExp(`^Quartier ${n}`) });

  /** Mène la campagne par défaut d'un niveau ; `wrongFirst` : une erreur d'abord (conséquence et nouvel essai). */
  const campaign = async (target: CampusTargetId, level: number, launch: string, label: string, wrongFirst = false) => {
    await page.getByRole('button', { name: launch }).click();
    const { cards } = buildCampaign({ target, level, seed: null });
    const dialog = page.getByRole('dialog');
    for (const [i, card] of cards.entries()) {
      await expect(dialog.getByText(`Carte ${i + 1} / ${cards.length}`)).toBeVisible();
      if (i === 0) await shot(`${label}-carte`);
      if (i === 0 && wrongFirst && card.kind !== 'ordre') {
        const wrong = card.choices.find((c) => c.id !== card.correct);
        await dialog.getByRole('button', { name: wrong?.label ?? '', exact: true }).click();
        await expect(dialog.getByRole('button', { name: 'Réessayer' })).toBeVisible();
        await shot(`${label}-consequence`);
        await dialog.getByRole('button', { name: 'Réessayer' }).click();
      }
      if (card.kind === 'ordre') {
        for (const id of card.correct.split(','))
          await dialog
            .getByRole('button', { name: card.choices.find((c) => c.id === id)?.label ?? '', exact: true })
            .click();
        await dialog.getByRole('button', { name: 'Valider l’ordre' }).click();
      } else
        await dialog
          .getByRole('button', { name: card.choices.find((c) => c.id === card.correct)?.label ?? '', exact: true })
          .click();
      if (i === cards.length - 1) await shot(`${label}-resultat`);
      await dialog.getByRole('button', { name: i === cards.length - 1 ? 'Continuer' : 'Carte suivante' }).click();
    }
    await expect(page.getByRole('dialog')).toHaveCount(0);
  };

  /** Construit ou améliore un bâtiment depuis sa fiche (le niveau change, le chantier s'anime 1,5 s). */
  const fund = async (n: string, price: string) => {
    await building(n).click();
    await page.getByRole('dialog').getByRole('button', { name: price }).click();
    await page.getByRole('button', { name: 'Fermer' }).click();
  };

  await page.goto('/hub');
  await expect(page.getByRole('region', { name: 'Campus' })).toBeVisible();
  await shot('accueil-bande-campus');
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/campus');
  await expect(scene).toBeVisible();
  await shot('ecologie-depart');
  await building('Jardin expérimental').click();
  await shot('fiche-jardin');
  await page.getByRole('button', { name: 'Fermer' }).click();
  await campaign('eco-jardin', 1, 'Lancer : Jardin expérimental niv. 1', 'jardin', true);
  await shot('ecologie-apres-campagne');

  // Technologie : emplacements libres, bâché, puis l'Éolienne qui grandit.
  await quarter('Technologie').click();
  await shot('technologie-depart');
  await fund('Atelier de fabrication', 'Construire · 40 pièces');
  await shot('technologie-chantier');
  await campaign('tech-atelier', 1, 'Lancer : Atelier de fabrication niv. 1', 'atelier');
  await fund('Éolienne', 'Construire · 120 pièces');
  await campaign('tech-eolienne', 1, 'Lancer : Éolienne niv. 1', 'eolienne-n1');
  await shot('technologie-niveau-1');
  await fund('Éolienne', 'Améliorer · 90 pièces');
  await campaign('tech-eolienne', 2, 'Lancer : Éolienne niv. 2', 'eolienne-n2');
  await shot('technologie-niveau-2');
  await fund('Éolienne', 'Améliorer · 150 pièces');
  await campaign('tech-eolienne', 3, 'Lancer : Éolienne niv. 3', 'eolienne-n3');
  await shot('technologie-niveau-3');
  await page.getByRole('button', { name: 'Passer à la nuit' }).click();
  await shot('technologie-nuit');
  await page.getByRole('button', { name: 'Passer en plein jour' }).click();

  // Informatique et Maths appliquées.
  await quarter('Informatique').click();
  await fund('Salle des robots', 'Construire · 40 pièces');
  await campaign('info-robots', 1, 'Lancer : Salle des robots niv. 1', 'robots');
  await shot('informatique');
  await quarter('Maths').click();
  await fund('Bureau des plans', 'Construire · 40 pièces');
  await campaign('maths-plans', 1, 'Lancer : Bureau des plans niv. 1', 'plans');
  await shot('maths');
  await quarter('Langues').click();
  await shot('langues-bache');

  // Arbre, carnet, album.
  await quarter('Technologie').click();
  await page.getByRole('button', { name: 'Arbre' }).click();
  await shot('arbre-technologie');
  await page.getByRole('button', { name: 'Fermer' }).click();
  await page.getByRole('button', { name: /^Carnet/ }).click();
  await shot('carnet');
  await page.getByRole('button', { name: 'Fermer' }).click();
  await page.getByRole('button', { name: 'Album' }).click();
  await page.getByRole('button', { name: 'Acheter Lampadaire · 25 pièces' }).click();
  await page.getByRole('combobox', { name: 'Emplacement de Lampadaire' }).selectOption('tech-1');
  await shot('album');
  await page.getByRole('button', { name: 'Fermer' }).click();
  await shot('technologie-decor');

  // Tablette : plusieurs quartiers côte à côte.
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto('/campus');
  await expect(scene).toBeVisible();
  await shot('panorama-grand-ecran');
});
