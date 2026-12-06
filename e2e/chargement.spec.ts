import { gzipSync } from 'node:zlib';
import { expect, test, type Page } from '@playwright/test';
import { createFirstProfile, signupFamily } from './family.ts';

/**
 * Poids du JavaScript au premier affichage, mesuré sur le build servi (taille gzip). Les contenus
 * pédagogiques (plusieurs mégaoctets) et les écrans non visités ne doivent pas en faire partie.
 */
async function scriptWeight(page: Page, path: string, ready: () => Promise<void>): Promise<number> {
  const bodies: Promise<Buffer>[] = [];
  page.on('response', (r) => {
    if (r.url().endsWith('.js')) bodies.push(r.body());
  });
  await page.goto(path);
  await ready();
  await page.waitForLoadState('networkidle');
  return (await Promise.all(bodies)).reduce((sum, body) => sum + gzipSync(body).length, 0);
}

test('console d’administration : moins de 300 Ko de JavaScript', async ({ page }) => {
  const weight = await scriptWeight(page, '/admin', () =>
    expect(page.getByText('Administration accessible uniquement depuis la page de pilotage.')).toBeVisible(),
  );
  expect(weight).toBeGreaterThan(0);
  expect(weight).toBeLessThan(300_000);
});

test('entrée du jeu : au moins trois fois plus légère que le bundle unique (1,9 Mo)', async ({ page }) => {
  const weight = await scriptWeight(page, '/connexion', () =>
    expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible(),
  );
  expect(weight).toBeGreaterThan(0);
  expect(weight).toBeLessThan(1_900_000 / 3);
});

test('contenu à la demande : jouer aux maths ne télécharge aucune autre matière (ADR 0061)', async ({ page }) => {
  test.setTimeout(90_000);
  const chunks: string[] = [];
  page.on('request', (r) => {
    const match = /\/assets\/([a-z]+)-[\w-]{8,}\.js$/.exec(new URL(r.url()).pathname);
    if (match?.[1]) chunks.push(match[1]);
  });
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`Mat${Date.now() % 10000}`);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(page);
  await page.getByRole('button', { name: /^Entraînement/ }).click();
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  await page.getByRole('button', { name: /^Calcul mental \d/ }).click();
  await page.getByRole('button', { name: /Tables de multiplication/ }).click();
  await page.getByRole('button', { name: 'C’est parti' }).click();
  await expect(page.getByRole('progressbar', { name: 'Progression de la série' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(chunks).toContain('maths');
  const others = [
    'francais',
    'anglais',
    'espagnol',
    'histoire',
    'geographie',
    'emc',
    'physique',
    'st',
    'svt',
    'techno',
  ];
  expect(chunks.filter((c) => others.includes(c))).toEqual([]);
});
