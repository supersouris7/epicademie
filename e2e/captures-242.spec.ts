import { expect, test, type Page } from '@playwright/test';
import { campusQuestions } from '../packages/content/src/index.ts';
import type { CampusEquipmentId } from '../packages/shared/src/index.ts';
import { stubCampus } from './campusStub.ts';
import { newPlayer } from './players.ts';

/**
 * Captures du Campus « Université » : `CAPTURES_242=<dossier>` les écrit ; sans cette variable (CI), le test est ignoré.
 * Les réponses du Campus viennent du faux serveur de campusStub.ts (mêmes règles et questions que le serveur).
 */
const dir = process.env.CAPTURES_242;

test('captures : vue, arbre, détail, financement, campagne, carnet', async ({ browser }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(180_000);
  const page: Page = await newPlayer(browser, `Cap${Date.now() % 100000}`, {});
  await stubCampus(page, { coins: 700 });
  const name = info.project.name;
  let seq = 0;
  const shot = async (label: string, fullPage = true) => {
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${dir}/${name}-${String(++seq).padStart(2, '0')}-${label}.png`, fullPage });
  };
  const tree = page.getByRole('region', { name: 'Arbre de recherche' });
  const node = (n: string) => tree.getByRole('button', { name: new RegExp(`^${n}`) });
  const campaign = async (id: CampusEquipmentId, level: number, label: string, wrongFirst = false) => {
    const questions = campusQuestions(id, level, { seed: null, offset: 0, ph: false });
    const dialog = page.getByRole('dialog');
    for (const [i, q] of questions.entries()) {
      if (i === 0) await shot(`${label}-question`, false);
      const wrong = wrongFirst && i === 0;
      await dialog.getByRole('button', { name: q.answer !== wrong ? 'Vrai' : 'Faux' }).click();
      await expect(dialog.getByText(/^(Bonne réponse|Réponse attendue)/)).toBeVisible();
      if (i === 0) await shot(`${label}-explication`, false);
      await dialog
        .getByRole('button', { name: i === questions.length - 1 ? 'Enregistrer la campagne' : 'Question suivante' })
        .click();
    }
    await expect(dialog).toHaveCount(0);
  };

  await page.goto('/hub');
  await expect(page.getByRole('region', { name: 'Campus' })).toBeVisible();
  await shot('accueil-bande-campus', false);
  await page.goto('/campus');
  await expect(page.getByRole('heading', { name: 'Université' })).toBeVisible();
  await shot('vue-et-arbre');
  await node('Station de la mare').click();
  await shot('detail-station-verrouillee');
  await node('Jardin expérimental').click();
  await page.getByRole('button', { name: 'Lancer la campagne de validation' }).click();
  await campaign('jardin', 1, 'jardin', true);
  await shot('campagne-enregistree');
  await node('Station de la mare').click();
  await shot('detail-station-a-financer');
  await page.getByRole('button', { name: 'Financer · 110 pièces' }).click();
  await expect(page.getByText('Équipement prêt pour une campagne.')).toBeVisible();
  await shot('financement-station');
  await page.getByRole('button', { name: 'Lancer la campagne de validation' }).click();
  await campaign('mare', 1, 'station');
  await page.getByRole('button', { name: 'Installer un capteur de pH · 3 diamants' }).click();
  await shot('capteur-ph');
  await node('Observatoire').click();
  await page.getByRole('button', { name: 'Financer · 125 pièces' }).click();
  await node('Serre écologique').click();
  await page.getByRole('button', { name: 'Financer · 150 pièces' }).click();
  await shot('campus-complet');
  await page.getByRole('tab', { name: /^Carnet/ }).click();
  await shot('carnet');
});
