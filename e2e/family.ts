import { expect, type Page } from '@playwright/test';
import { chooseHero } from './heroSelect.ts';

/**
 * Compte familial des tests de bout en bout : chaque test crée sa propre famille (adresse
 * unique), comme un parent qui découvre l'application. Aucune donnée réelle.
 */
export const PASSWORD = 'mot de passe des tests e2e';

let n = 0;
export const uniqueEmail = () => `famille-${Date.now()}-${++n}@e2e.test`;

/**
 * Inscription sur la plateforme de test : le compte est actif et connecté aussitôt (aucun e-mail) et
 * arrive sur la création du 1er profil enfant. Par défaut, la famille prend l'abonnement via le
 * simulateur de paiement (tous les chapitres jouables) ; `premium: false` garde la version gratuite.
 */
export async function signupFamily(
  page: Page,
  email = uniqueEmail(),
  { premium = true }: { premium?: boolean } = {},
): Promise<string> {
  await page.goto('/inscription');
  await page.getByLabel('E-mail du parent').fill(email);
  await page.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Créer le compte' }).click();
  await expect(page).toHaveURL(/\/profils\/nouveau\?pour=enfant/);
  await expect(page.getByRole('region', { name: 'Compte créé' })).toBeVisible();
  if (premium) await subscribe(page);
  return email;
}

/** Envoi du 1er profil après l'inscription, puis passage de l'appareil à l'enfant et choix du héros : arrive au jeu. */
export async function createFirstProfile(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Créer son profil et jouer' }).click();
  await expect(page.getByRole('heading', { name: /^Le profil de .+ est prêt\s!$/ })).toBeVisible();
  const start = page.getByRole('button', { name: /^C’est parti, .+\s!$/ });
  await expect(start).toBeFocused();
  await start.click();
  await chooseHero(page);
  await expect(page).toHaveURL(/\/hub$/);
}

/** Paiement simulé de l'année scolaire (même session que la page, verrou parent ouvert). */
async function subscribe(page: Page): Promise<void> {
  const origin = new URL(page.url()).origin;
  const headers = { origin };
  const checkout = await page.request.post('/api/v1/billing/checkout', { headers });
  expect(checkout.status()).toBe(201);
  const { url } = (await checkout.json()) as { url: string };
  const id = new URL(url, origin).searchParams.get('paiement') ?? '';
  const paid = await page.request.post(`/api/v1/billing/simulate/${id}`, { headers, data: { outcome: 'succes' } });
  expect(paid.status()).toBe(200);
}

/** « Se déconnecter » (Paramètres) : le code parent (ici le mot de passe du compte) est redemandé. */
export async function signOut(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  const gate = page.getByRole('dialog', { name: 'Espace parent' });
  await gate.getByLabel('Mot de passe du compte familial').fill(PASSWORD);
  await gate.getByRole('button', { name: 'Ouvrir l’Espace parent' }).click();
}

/** Connexion d'un autre appareil au même compte : arrive sur le choix du joueur. */
export async function loginFamily(page: Page, email: string): Promise<void> {
  await page.goto('/connexion');
  await page.getByLabel('E-mail du parent').fill(email);
  await page.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page).toHaveURL(/\/$/);
}
