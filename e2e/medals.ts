import type { Page } from '@playwright/test';

/** Cinq notions de maths (5e) ; la 1re est tirée quand le hasard vaut 0 (« Calcule 3 × 2. »). */
const DEFI_SKILLS = ['m5-tables', 'm5-euclide', 'm5-decomposer', 'm5-produits-decimaux', 'm5-fois-10'];
const SKILLS_URL = '**/api/v1/profiles/*/skills';

/**
 * Les défis se débloquent avec des médailles : les `count` premières notions sont données « en
 * bronze » au profil du test (cinq : maths débloquées). Un nouvel appel remplace le précédent.
 */
export async function mockMedals(page: Page, count = DEFI_SKILLS.length): Promise<void> {
  await unmockMedals(page);
  await page.route(SKILLS_URL, (route) =>
    route.fulfill({
      json: DEFI_SKILLS.slice(0, count).map((skillId) => ({
        skillId,
        stage: 1,
        due: null,
        attempts: 5,
        correct: 3,
        recent: [true],
        maintained: 0,
        best: 3,
        lastPracticed: null,
      })),
    }),
  );
}

export const unmockMedals = (page: Page) => page.unroute(SKILLS_URL);
