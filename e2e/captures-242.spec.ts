import { expect, test, type Page } from '@playwright/test';
import { campusLevel } from '../packages/content/src/index.ts';
import type { CampusLevelId } from '../packages/shared/src/index.ts';
import { newPlayer } from './players.ts';
import { stubCampus } from './campusStub.ts';

/**
 * Captures du Campus : `CAPTURES_242=<dossier>` les écrit ; sans cette variable (CI), le test est ignoré. Les réponses du
 * Campus viennent du faux serveur de campusStub.ts (vrais contenus).
 */
const dir = process.env.CAPTURES_242;

const cardsOf = (level: CampusLevelId) =>
  campusLevel(level)
    .level.generate(null)
    .cards.map((card) => ({
      ...card,
      right: card.choices.find((c) => c.id === card.correct)?.label ?? '',
      wrong: card.choices.find((c) => c.id !== card.correct)?.label ?? '',
    }));

test('captures : campus vide, arbre, fiche, financement, niveaux, erreur, panneau, carnet', async ({
  browser,
}, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(180_000);
  const page: Page = await newPlayer(browser, `Cap${Date.now() % 100000}`, {});
  await stubCampus(page, { coins: 470 });
  const name = info.project.name;
  // Smartphone : la taille de référence des écrans du Campus (tenu droit, 360 × 640).
  if (name === 'smartphone') await page.setViewportSize({ width: 360, height: 640 });
  let seq = 0;
  const shot = async (label: string) => {
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${dir}/${name}-${String(++seq).padStart(2, '0')}-${label}.png` });
  };
  const pick = (label: string) => page.getByRole('button', { name: label, exact: true });

  await page.goto('/hub');
  await expect(page.getByRole('region', { name: 'Campus' })).toBeVisible();
  await shot('accueil-bande-campus');
  await page.goto('/campus');
  await expect(page.getByRole('button', { name: 'Mare : libre' })).toBeVisible();
  await shot('campus-vide');
  await page.getByRole('button', { name: 'Voir les projets' }).click();
  await expect(page.getByRole('list', { name: 'Projets de l’Écologie' })).toBeVisible();
  await shot('arbre');

  const levels: { id: CampusLevelId; title: string; price: number; built: string }[] = [
    { id: 'n1', title: 'Construire la station de la mare', price: 60, built: 'Station construite !' },
    { id: 'n2', title: 'Ajouter un poste au ruisseau', price: 150, built: 'Poste construit !' },
    { id: 'n3', title: 'Installer le panneau d’observation', price: 250, built: 'Panneau financé' },
  ];
  for (const [i, level] of levels.entries()) {
    const n = i + 1;
    if (i > 0) await page.getByRole('button', { name: 'Voir les projets' }).click();
    await page.getByRole('button', { name: new RegExp(`^${level.title}`) }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await shot(`fiche-projet-${level.id}`);
    await page.getByRole('button', { name: `Financer · ${level.price} pièces` }).click();
    await expect(page.getByText(level.built)).toBeVisible();
    await shot(`financement-${level.id}`);
    await page.getByRole('button', { name: 'Lancer la recherche' }).click();
    const cards = cardsOf(level.id);
    await expect(page.getByRole('table')).toBeVisible();
    await shot(`niveau-${n}-carte-1`);
    for (const [k, card] of cards.entries()) {
      if (k === 0) {
        // Une erreur : sa conséquence visible, puis « Réessayer » et le choix grisé.
        await pick(card.wrong).click();
        await expect(page.getByRole('status', { name: 'Ce qui se passe' })).toBeVisible();
        await shot(`niveau-${n}-erreur-et-consequence`);
        await page.getByRole('button', { name: 'Réessayer' }).click();
        await shot(`niveau-${n}-reessayer`);
      }
      if (k === cards.length - 2) await shot(`niveau-${n}-avant-derniere-carte`);
      await pick(card.right).click();
    }
    await expect(page.getByRole('region', { name: 'Ta décision' })).toBeVisible();
    await shot(`niveau-${n}-resultat`);
    await page.getByRole('button', { name: 'Retour au campus' }).click();
  }
  await expect(page.getByRole('button', { name: 'Ruisseau : panneau installé' })).toBeVisible();
  await shot('panneau-pose-sur-le-campus');
  await page.getByRole('button', { name: 'Carnet' }).click();
  await expect(page.getByText('J’ai décidé :').first()).toBeVisible();
  await shot('carnet');
});
