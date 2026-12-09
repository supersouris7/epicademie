import { expect, test, type Page } from '@playwright/test';
import { fmt, generate } from '../packages/content/src/index.ts';
import { newPlayer } from './players.ts';

/**
 * Captures du Duel 1 contre 1 (écran unique, paramètres à cocher) : `CAPTURES_225=<dossier>` les écrit ;
 * sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_225;

/** Cinq notions de maths (5e) à réponse numérique : de quoi débloquer le Duel. */
const SKILLS = ['m5-tables', 'm5-euclide', 'm5-decomposer', 'm5-produits-decimaux', 'm5-fois-10'];

/** La bonne réponse, telle qu'on la tape au clavier. */
function typedAnswer(skillId: string, level: Parameters<typeof generate>[1], seed: number): string {
  const { answer } = generate(skillId, level, seed);
  if (answer.kind !== 'number') throw new Error(`réponse attendue : nombre (${answer.kind})`);
  return fmt(answer.value).replace('−', '-').replace(/\s/g, '');
}

/** Vraies médailles (le serveur les lit en base) : une série réussie par notion, via l'API. */
async function earnMedals(page: Page, name: string): Promise<void> {
  const headers = { origin: new URL(page.url()).origin };
  const profiles = (await (await page.request.get('/api/v1/profiles')).json()) as { id: string; name: string }[];
  const profileId = profiles.find((p) => p.name === name)?.id;
  for (const skillId of SKILLS) {
    const created = await page.request.post('/api/v1/sessions', {
      headers,
      data: { profileId, mode: 'entrainement', subject: 'maths', chapterId: 'm5-calcul', skillId },
    });
    expect(created.status()).toBe(201);
    const { id } = (await created.json()) as { id: string };
    for (let seed = 1; seed <= 5; seed++) {
      const response = { kind: 'number', text: typedAnswer(skillId, 1, seed) };
      const answered = await page.request.post(`/api/v1/sessions/${id}/answers`, {
        headers,
        data: { skillId, level: 1, seed, variant: false, response, durationMs: 2000, attempt: 1 },
      });
      expect(answered.status()).toBe(200);
    }
    expect((await page.request.post(`/api/v1/sessions/${id}/finish`, { headers })).status()).toBe(200);
  }
}

test('captures : Duel 1 contre 1 et ses paramètres', async ({ browser }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(180_000);
  const suffix = Date.now() % 10000;
  const names = { lea: `Léa${suffix}`, tom: `Tom${suffix}` };
  const family: { email?: string } = {};
  const lea = await newPlayer(browser, names.lea, family);
  await newPlayer(browser, names.tom, family);
  await earnMedals(lea, names.lea);
  const name = info.project.name;
  await lea.goto('/arene');
  await expect(lea.getByRole('button', { name: new RegExp(names.tom) })).toBeVisible();
  await lea.waitForTimeout(600);
  await lea.screenshot({ path: `${dir}/${name}-1-duel.png` });
  await lea.getByRole('button', { name: new RegExp(names.tom) }).click();
  await lea.waitForTimeout(300);
  await lea.screenshot({ path: `${dir}/${name}-2-adversaire.png` });
  await lea.getByRole('button', { name: 'Paramètres' }).click();
  await expect(lea.getByRole('list', { name: 'Matières du duel' })).toBeVisible();
  await lea.waitForTimeout(400);
  await lea.screenshot({ path: `${dir}/${name}-3-parametres.png`, fullPage: true });
  await lea.getByRole('button', { name: 'Tout désactiver' }).click();
  await lea.waitForTimeout(300);
  await lea.screenshot({ path: `${dir}/${name}-4-tout-desactive.png` });
  await lea.getByRole('button', { name: 'Tout activer' }).click();
  await lea.getByRole('button', { name: 'C’est réglé' }).click();
  await lea.waitForTimeout(400);
  await lea.screenshot({ path: `${dir}/${name}-5-retour.png` });
});
