import { expect, test, type Page } from '@playwright/test';
import { fmt, generate } from '../packages/content/src/index.ts';
import type { DuelView } from '../packages/shared/src/index.ts';
import { openAnswer } from './answer.ts';
import { capture, expectBarFire } from './fireChecks.ts';
import { expectHud, expectLastLife, hiddenStatement, quitFromPause } from './hudChecks.ts';
import { newPlayer } from './players.ts';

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

/** Écran unique du Duel : toucher l'adversaire, puis « Défier ». */
async function challenge(page: Page, opponent: string): Promise<void> {
  await page.goto('/arene');
  await expect(page.getByRole('heading', { name: 'Duel', exact: true })).toBeVisible();
  await page
    .getByRole('list', { name: 'Joueurs à défier' })
    .getByRole('button', { name: new RegExp(opponent) })
    .click();
  await page.getByRole('button', { name: `Défier ${opponent}` }).click();
}

const duelOf = async (page: Page) =>
  (await page.evaluate(() => (window as unknown as { __duel?: DuelView }).__duel)) ?? null;

test('Duel complet : défi, partie, bilan, revanche', async ({ browser }, info) => {
  test.setTimeout(180_000);
  const suffix = Date.now() % 10000;
  const names = { lea: `Léa${suffix}`, tom: `Tom${suffix}` };
  const family: { email?: string } = {};
  const lea = await newPlayer(browser, names.lea, family);
  const tom = await newPlayer(browser, names.tom, family);
  await earnMedals(lea, names.lea);
  await earnMedals(tom, names.tom);

  // Léa défie Tom : un seul écran, elle touche son adversaire puis « Défier » (matières cochées : toutes par défaut).
  await challenge(lea, names.tom);
  await expect(lea.getByText(`Invitation envoyée à ${names.tom}`)).toBeVisible();
  await tom.getByRole('alert').getByRole('button', { name: 'J’accepte le duel' }).click();
  await expect(tom).toHaveURL(/\/arene$/);
  for (const page of [lea, tom]) await expect(page.getByText('Manche 1', { exact: true })).toBeVisible();
  await expectHud(lea);
  await expect.poll(() => hiddenStatement(tom)).toBe('');

  // Léa répond juste à chaque question, deux manches de suite ; Tom regarde.
  let sawLastLife = false;
  for (let i = 0; i < 30; i++) {
    await expect
      .poll(
        async () => {
          const v = await duelOf(lea);
          return v?.phase === 'over' || (v?.phase === 'playing' && v.question !== null);
        },
        { timeout: 15_000 },
      )
      .toBe(true);
    const view = await duelOf(lea);
    const q = view?.question;
    if (!q) break;
    // Tom n'a plus qu'une vie : son portrait pulse.
    if (!sawLastLife && view.opponent.lives === 1) {
      await expectLastLife(lea, 1);
      sawLastLife = true;
    }
    await openAnswer(lea);
    await lea.keyboard.type(typedAnswer(q.skillId, q.level, q.seed));
    await lea.keyboard.press('Enter');
    await expect.poll(async () => (await duelOf(lea))?.question?.seq ?? null).not.toBe(q.seq);
    // Feu sur la barre de Léa seule : braises à 2 d'affilée, feu doux à 3.
    if (i < 3) {
      const level = ([null, 'embers', 'flames'] as const)[i]!;
      await expectBarFire(lea, level);
      await expectBarFire(tom, null);
      await capture(lea, info, `duel-${i + 1}-${['sans-serie', 'braises', 'feu'][i]}`);
    }
  }

  expect(sawLastLife).toBe(true);
  // Bilan personnel de chacun, ton « pas encore ».
  await expect(lea.getByRole('heading', { name: 'Victoire !' })).toBeVisible();
  await expect(tom.getByRole('heading', { name: 'Pas encore !' })).toBeVisible();
  for (const page of [lea, tom]) {
    await expect(page.getByLabel('Ton bilan')).toContainText('Tirs réussis');
    await expect(page.locator('body')).not.toContainText(/perdu|défaite/i);
  }

  // Revanche : elle démarre quand les deux l'ont acceptée.
  await lea.getByRole('button', { name: 'Revanche ?' }).click();
  await expect(tom.getByText(`${names.lea} veut sa revanche !`)).toBeVisible();
  await tom.getByRole('button', { name: 'Revanche ?' }).click();
  for (const page of [lea, tom]) await expect(page.getByText('Manche 1', { exact: true })).toBeVisible();

  // Départ volontaire : fin propre pour l'autre, sans vainqueur.
  await quitFromPause(lea, 'Quitter le duel');
  await expect(tom.getByRole('heading', { name: `${names.lea} a quitté le duel` })).toBeVisible();
});

test('invitation reçue pendant une série d’Entraînement : elle attend le bilan', async ({ browser }) => {
  test.setTimeout(150_000);
  const suffix = Date.now() % 10000;
  const names = { lea: `Zoé${suffix}`, tom: `Max${suffix}` };
  const family: { email?: string } = {};
  const lea = await newPlayer(browser, names.lea, family);
  const tom = await newPlayer(browser, names.tom, family);
  await earnMedals(lea, names.lea);
  await earnMedals(tom, names.tom);

  // La dernière réponse envoyée par Tom désigne la question affichée.
  let sent: { skillId: string; level: Parameters<typeof generate>[1]; seed: number } | null = null;
  tom.on('request', (r) => {
    if (r.method() === 'POST' && r.url().endsWith('/answers')) sent = r.postDataJSON() as typeof sent;
  });
  await tom.goto('/partie/entrainement/m5-calcul/m5-tables');
  await expect(tom.getByRole('progressbar', { name: 'Progression de la série' })).toBeVisible();

  await challenge(lea, names.tom);
  await expect(lea.getByText(`Invitation envoyée à ${names.tom}`)).toBeVisible();
  const invitation = tom.getByText(/te propose un duel en direct/);

  // Une erreur puis la bonne réponse à chaque question ; rien ne couvre la série.
  const ok = tom.getByRole('button', { name: /^(OK|Ta réponse.*)$/ });
  // Bilan : son bouton « Suite », ou le coffre (tirage aléatoire) qui s'ouvre par-dessus.
  const end = tom
    .getByRole('button', { name: 'Suite', exact: true })
    .or(tom.getByRole('dialog', { name: /coffre/i }))
    .first();
  const type = async (text: string) => {
    await openAnswer(tom);
    await tom.keyboard.type(text);
    await tom.keyboard.press('Enter');
  };
  for (let i = 0; i < 12; i++) {
    await expect(ok.or(end).first()).toBeVisible();
    if (await end.isVisible()) break;
    await expect(invitation).toHaveCount(0);
    const before = sent;
    await type('-1');
    await expect.poll(() => sent !== before).toBe(true);
    await expect(tom.getByText(/Essaie encore !/)).toBeVisible();
    const close = tom.getByRole('button', { name: 'Fermer', exact: true });
    if (await close.isVisible()) await close.click();
    const { skillId, level, seed } = sent!;
    await type(typedAnswer(skillId, level, seed));
    await expect(tom.getByText('Bien rattrapé !')).toBeVisible();
    await expect(tom.getByText('Bien rattrapé !')).toBeHidden();
  }

  // Au bilan, l'invitation encore valable apparaît.
  await expect(end).toBeVisible();
  await expect(invitation).toBeVisible();
});
