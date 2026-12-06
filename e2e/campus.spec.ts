import { expect, test, type Page } from '@playwright/test';
import { campusLevel } from '../packages/content/src/index.ts';
import type { CampusLevelId } from '../packages/shared/src/index.ts';
import { newPlayer } from './players.ts';
import { stubCampus } from './campusStub.ts';

/**
 * Campus (parcours Écologie « Station de la mare ») sur les 3 profils. Un profil de test n'a pas de pièces : les réponses
 * du Campus viennent d'un faux serveur (voir campusStub.ts) qui reprend les vrais contenus ; la logique du serveur est
 * démontrée par ses tests.
 */
async function startCampus(page: Page, coins: number) {
  const stub = await stubCampus(page, { coins });
  await page.goto('/hub');
  return stub;
}

/** Les cartes du scénario par défaut (celui de la 1re partie), avec le libellé de la bonne réponse. */
const defaultCards = (level: CampusLevelId) =>
  campusLevel(level)
    .level.generate(null)
    .cards.map((card) => ({
      ...card,
      right: card.choices.find((c) => c.id === card.correct)?.label ?? '',
      wrong: card.choices.find((c) => c.id !== card.correct)?.label ?? '',
    }));

const choice = (page: Page, label: string) => page.getByRole('button', { name: label, exact: true });

/** Finance un niveau depuis le campus : arbre, fiche, « Financer ». */
async function fund(page: Page, title: string, price: number, built: string) {
  await page.getByRole('button', { name: 'Voir les projets' }).click();
  await page.getByRole('button', { name: new RegExp(`^${title}`) }).click();
  await page.getByRole('button', { name: `Financer · ${price} pièces` }).click();
  await expect(page.getByText(built)).toBeVisible();
}

/** Mène la campagne par défaut d'un niveau jusqu'au résultat ; `mistake` : une erreur d'abord à la 1re carte. */
async function research(page: Page, level: CampusLevelId, mistake = false) {
  const cards = defaultCards(level);
  await page.getByRole('button', { name: 'Lancer la recherche' }).click();
  for (const [i, card] of cards.entries()) {
    await expect(page.getByText(`Carte ${i + 1} sur ${cards.length}`)).toBeAttached();
    if (mistake && i === 0) {
      await choice(page, card.wrong).click();
      const panel = page.getByRole('status', { name: 'Ce qui se passe' });
      await expect(panel).toContainText(
        card.consequences[card.choices.find((c) => c.label === card.wrong)?.id ?? ''] ?? '',
      );
      await page.getByRole('button', { name: 'Réessayer' }).click();
      await expect(page.getByRole('button', { name: `${card.wrong}, déjà essayé` })).toBeDisabled();
    }
    await choice(page, card.right).click();
  }
  await expect(page.getByRole('region', { name: 'Ta décision' })).toBeVisible();
}

test('parcours complet : financer, rechercher et décider, trois fois ; le panneau reste posé', async ({ browser }) => {
  test.setTimeout(120_000);
  const page = await newPlayer(browser, `Camp${Date.now() % 100000}`, {});
  const stub = await startCampus(page, 470);

  // Accueil : la bande Campus et l'information « Nouveau projet », un toucher jusqu'au campus.
  const band = page.getByRole('region', { name: 'Campus' });
  await expect(band.getByText('Nouveau projet')).toBeVisible();
  await band.getByRole('button', { name: /Campus/ }).click();
  await expect(page).toHaveURL(/\/campus$/);
  await expect(page.getByRole('button', { name: 'Mare : libre' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Labo : verrouillé' })).toBeVisible();

  // N1 : 60 pièces, cabane, campagne avec une erreur puis le résultat.
  await fund(page, 'Construire la station de la mare', 60, 'Station construite !');
  await expect(page.getByRole('button', { name: 'Mare : station construite' })).toBeVisible();
  await expect(page.getByRole('status', { name: '410 pièces' })).toBeVisible();
  await research(page, 'n1', true);
  await expect(page.getByRole('region', { name: 'Ta décision' })).toContainText('comparer la mare au ruisseau');
  await expect(page.getByRole('region', { name: 'Et ensuite' })).toContainText('Ajouter un poste au ruisseau');
  await expect(page.getByRole('region', { name: 'Et ensuite' })).toContainText('150 pièces');
  await page.getByRole('button', { name: 'Retour au campus' }).click();

  // N2 : poste au ruisseau.
  await fund(page, 'Ajouter un poste au ruisseau', 150, 'Poste construit !');
  await expect(page.getByRole('button', { name: 'Ruisseau : poste construit' })).toBeVisible();
  await research(page, 'n2');
  await expect(page.getByRole('region', { name: 'Ta décision' })).toContainText('le ruisseau montre plus d’animaux');
  await page.getByRole('button', { name: 'Retour au campus' }).click();

  // N3 : le panneau est posé à l'emplacement recommandé.
  await fund(page, 'Installer le panneau d’observation', 250, 'Panneau financé');
  await research(page, 'n3', true);
  await expect(page.getByRole('region', { name: 'Ta décision' })).toContainText('installer le panneau au ruisseau');
  await expect(page.getByRole('region', { name: 'Et ensuite' })).toContainText('Capteur de pH');
  await page.getByRole('button', { name: 'Retour au campus' }).click();
  await expect(page.getByRole('button', { name: 'Ruisseau : panneau installé' })).toBeVisible();
  expect(stub.coins()).toBe(10);

  // Carnet : une entrée « J'ai décidé / Je me suis appuyé sur » par réussite.
  await page.getByRole('button', { name: 'Carnet' }).click();
  await expect(page.getByText('J’ai décidé :')).toHaveCount(3);
  await expect(page.getByText('Je me suis appuyé sur :')).toHaveCount(3);
});

/** Rien ne dépasse de l'écran, cibles d'au moins 44 px, textes d'au moins 14 px. */
async function expectFits(page: Page, where: string) {
  const problems = await page.evaluate(() => {
    const out: string[] = [];
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    if (document.documentElement.scrollHeight > vh + 1)
      out.push(`page : ${document.documentElement.scrollHeight} > ${vh}`);
    if (document.documentElement.scrollWidth > vw + 1) out.push('défilement horizontal');
    const main = document.querySelector('main');
    if (main && main.scrollHeight > main.clientHeight + 1)
      out.push(`contenu coupé : ${main.scrollHeight} > ${main.clientHeight}`);
    for (const el of document.querySelectorAll<HTMLElement>('button, summary')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.height < 43.5 || r.width < 43.5)
        out.push(
          `cible trop petite : « ${el.textContent.trim().slice(0, 25)} » ${Math.round(r.width)}×${Math.round(r.height)}`,
        );
      if (r.bottom > vh + 1 || r.right > vw + 1 || r.left < -1)
        out.push(`hors écran : « ${el.textContent.trim().slice(0, 25)} »`);
    }
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      const own = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim() !== '');
      const r = el.getBoundingClientRect();
      if (!own || r.width === 0 || r.height === 0) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 13.99) out.push(`texte trop petit (${size}px) : « ${el.textContent.trim().slice(0, 25)} »`);
    }
    return out;
  });
  expect(problems, where).toEqual([]);
}

test('smartphone tenu droit (360 × 640) : campus, fiche, recherche, conséquence et résultat sans défilement', async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const page = await newPlayer(browser, `Cam${Date.now() % 100000}`, {});
  await startCampus(page, 470);
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/campus');
  await expect(page.getByRole('button', { name: 'Mare : libre' })).toBeVisible();
  await expectFits(page, 'E1 campus');
  await page.getByRole('button', { name: 'Voir les projets' }).click();
  await expectFits(page, 'E2 arbre');

  const levels = [
    { id: 'n1', title: 'Construire la station de la mare', price: 60 },
    { id: 'n2', title: 'Ajouter un poste au ruisseau', price: 150 },
    { id: 'n3', title: 'Installer le panneau d’observation', price: 250 },
  ] as const;
  for (const [i, level] of levels.entries()) {
    if (i > 0) await page.getByRole('button', { name: 'Voir les projets' }).click();
    await page.getByRole('button', { name: new RegExp(`^${level.title}`) }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectFits(page, `E3 fiche projet ${level.id}`);
    const sheetTop = await page.getByRole('dialog').evaluate((el) => el.getBoundingClientRect().top);
    expect(sheetTop, 'la fiche tient dans l’écran').toBeGreaterThanOrEqual(0);
    await page.getByRole('button', { name: `Financer · ${level.price} pièces` }).click();
    await expect(page.getByRole('status').filter({ hasText: /!$/ })).toBeVisible();
    await expectFits(page, `E4 construction ${level.id}`);

    await page.getByRole('button', { name: 'Lancer la recherche' }).click();
    const cards = defaultCards(level.id);
    await expect(page.getByRole('table')).toBeVisible();
    for (const [k, card] of cards.entries()) {
      await expect(page.getByText(`Carte ${k + 1} sur ${cards.length}`)).toBeAttached();
      await expectFits(page, `E5 ${level.id} carte ${k + 1}`);
      if (k === 0) {
        await choice(page, card.wrong).click();
        await expect(page.getByRole('status', { name: 'Ce qui se passe' })).toBeVisible();
        await expectFits(page, `E5b ${level.id} conséquence`);
        await page.getByRole('button', { name: 'Réessayer' }).click();
      }
      await choice(page, card.right).click();
    }
    await expect(page.getByRole('region', { name: 'Ta décision' })).toBeVisible();
    await expectFits(page, `E6 résultat ${level.id}`);
    await page.getByRole('button', { name: 'Retour au campus' }).click();
    await expectFits(page, `E1 campus après ${level.id}`);
  }
  await page.getByRole('button', { name: 'Carnet' }).click();
  await expect(page.getByText('J’ai décidé :')).toHaveCount(3);
});

test('clavier : l’ordre de focus suit la lecture et le bouton principal vient en dernier', async ({ browser }) => {
  const page = await newPlayer(browser, `Clav${Date.now() % 100000}`, {});
  await startCampus(page, 100);
  await page.goto('/campus');
  await expect(page.getByRole('button', { name: 'Mare : libre' })).toBeVisible();
  const order: string[] = [];
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press('Tab');
    order.push(
      await page.evaluate(
        () => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent.trim() ?? '',
      ),
    );
  }
  const names = [
    'Retour',
    'Mare : libre',
    'Ruisseau : libre',
    'Labo : verrouillé',
    'Serre : verrouillé',
    'Carnet',
    'Voir les projets',
  ];
  expect(order.slice(0, names.length)).toEqual(names);
  // Entrée sur le bouton principal : l'arbre s'ouvre.
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/campus\/projets$/);
});

test('animations réduites : l’élément construit apparaît figé', async ({ browser }) => {
  const page = await newPlayer(browser, `Red${Date.now() % 100000}`, {});
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await startCampus(page, 100);
  await page.goto('/campus/projets/n1');
  await page.getByRole('button', { name: 'Financer · 60 pièces' }).click();
  await expect(page.getByText('Station construite !')).toBeVisible();
  const opacity = await page
    .getByRole('button', { name: 'Mare : station construite' })
    .locator('svg [data-element="cabane"]')
    .evaluate((el) => getComputedStyle(el).opacity);
  expect(opacity).toBe('1');
});
