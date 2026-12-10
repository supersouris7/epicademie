import { expect, test, type Page } from '@playwright/test';
import { fmt, generate } from '../packages/content/src/index.ts';
import type { DuelView } from '../packages/shared/src/index.ts';
import { newPlayer } from './players.ts';

/**
 * Captures du Duel en salon : liste des parties en attente, salon avec messages et « Prêt », question commune :
 * `CAPTURES_239=<dossier>` les écrit ; sans cette variable (CI), le test est ignoré.
 */
const dir = process.env.CAPTURES_239;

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

test('captures : liste des parties, salon, question commune', async ({ browser }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(180_000);
  const suffix = Date.now() % 10000;
  const names = { lea: `Léa${suffix}`, tom: `Tom${suffix}` };
  const family: { email?: string } = {};
  const lea = await newPlayer(browser, names.lea, family);
  const tom = await newPlayer(browser, names.tom, family);
  await earnMedals(lea, names.lea);
  await earnMedals(tom, names.tom);
  const name = info.project.name;

  // Léa ouvre une partie ; Tom la voit dans la liste.
  await lea.goto('/arene');
  await lea.getByRole('button', { name: 'Crée une partie' }).click();
  await expect(lea.getByText('Ta partie est ouverte')).toBeVisible();
  await tom.goto('/arene');
  await expect(tom.getByRole('button', { name: `Rejoindre ${names.lea}` })).toBeVisible();
  await tom.waitForTimeout(600);
  await tom.screenshot({ path: `${dir}/${name}-1-liste-des-parties.png` });

  // Salon : messages prédéfinis, puis « Prêt ».
  await tom.getByRole('button', { name: `Rejoindre ${names.lea}` }).click();
  await expect(lea.getByRole('heading', { name: 'Duel · salon' })).toBeVisible();
  await lea.getByRole('button', { name: 'Salut !' }).click();
  await tom.getByRole('button', { name: 'Bonne chance !' }).click();
  await tom.getByRole('button', { name: '🔥' }).click();
  await expect(lea.getByRole('list', { name: 'Messages' })).toContainText('Bonne chance !');
  await lea.getByRole('button', { name: 'Prêt !' }).click();
  await expect(tom.getByText(`${names.lea} est prêt : à toi !`)).toBeVisible();
  await tom.waitForTimeout(400);
  await tom.screenshot({ path: `${dir}/${name}-2-salon.png`, fullPage: true });

  // Question commune : les deux la voient en même temps.
  await tom.getByRole('button', { name: 'Prêt !' }).click();
  await expect.poll(async () => (await duelOf(tom))?.question?.seed ?? null).not.toBeNull();
  await tom.waitForTimeout(600);
  await tom.screenshot({ path: `${dir}/${name}-3-question-commune.png` });
  await lea.screenshot({ path: `${dir}/${name}-4-question-commune-lea.png` });
  expect((await duelOf(tom))?.question).toEqual((await duelOf(lea))?.question);
});

const duelOf = async (page: Page) =>
  (await page.evaluate(() => (window as unknown as { __duel?: DuelView }).__duel)) ?? null;
