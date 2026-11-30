import { expect, type Page } from '@playwright/test';

/** Premier lancement du Mode Histoire : le joueur confirme le héros proposé sur l’écran arcade. */
export async function chooseHero(page: Page): Promise<void> {
  const select = page.getByRole('dialog', { name: 'Choisis ton héros' });
  await select.getByRole('button', { name: 'Choisir' }).click();
  await expect(select).toHaveCount(0);
}

/** L’Empereur du Savoir se présente (une fois par jour) à l’entrée du Mode Histoire : deux touchers. */
export async function skipEmperor(page: Page): Promise<void> {
  const emperor = page.getByRole('dialog', { name: 'L’Empereur du Savoir' });
  await expect(emperor).toBeVisible();
  for (let k = 0; k < 2 && (await emperor.isVisible()); k++) {
    await page.waitForTimeout(700); // anti double-toucher
    await emperor.getByRole('button', { name: 'Passer' }).click();
  }
  await expect(emperor).toHaveCount(0);
}

/** Héros marqué comme choisi par l’API, sans passer par l’écran (famille d’un seul joueur). */
export async function markHeroChosen(page: Page): Promise<void> {
  const origin = new URL(page.url()).origin;
  const list = await page.request.get('/api/v1/profiles');
  const [profile] = (await list.json()) as { id: string; hero: string }[];
  const patched = await page.request.patch(`/api/v1/profiles/${profile!.id}`, {
    headers: { origin },
    data: { hero: profile!.hero },
  });
  expect(patched.status()).toBe(200);
}
