import { expect, test, type Page } from '@playwright/test';
import { chaptersOf, fmt, generate, isFreeChapter } from '../packages/content/src/index.ts';
import { DEFI_MIN_MEDALS } from '../packages/engine/src/index.ts';
import type { DuelView } from '../packages/shared/src/index.ts';
import { openAnswer } from './answer.ts';
import { capture, expectBarEnergy, expectBarFire } from './fireChecks.ts';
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

/** La bonne réponse à poster à l'API, construite depuis la question générée (nombre ou QCM). */
function apiResponse(skillId: string, level: Parameters<typeof generate>[1], seed: number) {
  const { answer } = generate(skillId, level, seed);
  if (answer.kind === 'number') return { kind: 'number', text: typedAnswer(skillId, level, seed) };
  if (answer.kind === 'choice') return { kind: 'choice', index: answer.correct };
  throw new Error(`réponse ${answer.kind} non gérée`);
}

/** Vraies médailles (le serveur les lit en base) : une série réussie par notion, via l'API. */
async function earnMedals(
  page: Page,
  name: string,
  subject = 'maths',
  chapterId = 'm5-calcul',
  skills: readonly string[] = SKILLS,
): Promise<void> {
  const headers = { origin: new URL(page.url()).origin };
  const profiles = (await (await page.request.get('/api/v1/profiles')).json()) as { id: string; name: string }[];
  const profileId = profiles.find((p) => p.name === name)?.id;
  for (const skillId of skills) {
    const created = await page.request.post('/api/v1/sessions', {
      headers,
      data: { profileId, mode: 'entrainement', subject, chapterId, skillId },
    });
    expect(created.status()).toBe(201);
    const { id } = (await created.json()) as { id: string };
    // Notion à 5 niveaux : le Bronze demande une série montée au niveau 2 (1, 1, puis 2).
    for (let seed = 1; seed <= 5; seed++) {
      const level = seed <= 2 ? 1 : 2;
      const response = apiResponse(skillId, level, seed);
      const answered = await page.request.post(`/api/v1/sessions/${id}/answers`, {
        headers,
        data: { skillId, level, seed, variant: false, response, durationMs: 2000, attempt: 1 },
      });
      expect(answered.status()).toBe(200);
    }
    expect((await page.request.post(`/api/v1/sessions/${id}/finish`, { headers })).status()).toBe(200);
  }
}

/** Écran du Duel : on choisit la matière (étape 1), puis « Crée une partie » ; les joueurs liés la voient. */
async function openGame(page: Page, subject = 'Maths'): Promise<void> {
  await page.goto('/arene');
  await expect(page.getByRole('heading', { name: 'Duel', exact: true })).toBeVisible();
  await page.getByRole('button', { name: subject, exact: true }).click();
  await page.getByRole('button', { name: 'Crée une partie' }).click();
  await expect(page.getByText('Ta partie est ouverte')).toBeVisible();
}

/** Rejoint la partie d'un joueur depuis la liste des parties en attente. */
async function joinGame(page: Page, host: string): Promise<void> {
  await page.goto('/arene');
  await page.getByRole('button', { name: `Rejoindre ${host}` }).click();
  await expect(page.getByRole('heading', { name: 'Duel · salon' })).toBeVisible();
}

const duelOf = async (page: Page) =>
  (await page.evaluate(() => (window as unknown as { __duel?: DuelView }).__duel)) ?? null;

/** Répond juste à la question du duel dans l'interface (bouton du QCM, ou pavé au clavier). */
async function answerDuel(page: Page, q: NonNullable<DuelView['question']>): Promise<void> {
  const { answer } = generate(q.skillId, q.level, q.seed);
  const main = page.locator('main');
  if (answer.kind === 'choice') {
    await main.getByRole('button', { name: answer.options[answer.correct], exact: true }).click();
  } else if (answer.kind === 'number') {
    await openAnswer(page);
    await page.keyboard.type(fmt(answer.value).replace('−', '-').replace(/\s/g, ''));
    await page.keyboard.press('Enter');
  } else {
    throw new Error(`réponse ${answer.kind} non gérée`);
  }
}

test('Duel complet : partie ouverte, salon, partie, bilan, revanche', async ({ browser }, info) => {
  test.setTimeout(180_000);
  const suffix = Date.now() % 10000;
  const names = { lea: `Léa${suffix}`, tom: `Tom${suffix}` };
  const family: { email?: string } = {};
  const lea = await newPlayer(browser, names.lea, family);
  const tom = await newPlayer(browser, names.tom, family);
  await earnMedals(lea, names.lea);
  await earnMedals(tom, names.tom);

  // Léa ouvre une partie (matières cochées : toutes par défaut) ; Tom la rejoint depuis la liste : salon.
  await openGame(lea);
  await joinGame(tom, names.lea);
  await expect(lea.getByRole('heading', { name: 'Duel · salon' })).toBeVisible();
  // Discussion : messages prédéfinis seulement, reçus par l'autre.
  await expect(lea.getByRole('textbox')).toHaveCount(0);
  await lea.getByRole('button', { name: 'Bonne chance !' }).click();
  await expect(tom.getByRole('list', { name: 'Messages' })).toContainText('Bonne chance !');
  await tom.getByRole('button', { name: '🔥' }).click();
  await expect(lea.getByRole('list', { name: 'Messages' })).toContainText('🔥');
  // La partie démarre quand les deux sont prêts.
  await lea.getByRole('button', { name: 'Prêt !' }).click();
  await expect(tom.getByText(`${names.lea} est prêt : à toi !`)).toBeVisible();
  await expect(lea.getByText('Manche 1', { exact: true })).toBeHidden();
  await tom.getByRole('button', { name: 'Prêt !' }).click();
  for (const page of [lea, tom]) await expect(page.getByText('Manche 1', { exact: true })).toBeVisible();
  // Même question pour les deux joueurs.
  await expect.poll(async () => (await duelOf(lea))?.question?.seed ?? null).not.toBeNull();
  expect((await duelOf(tom))?.question).toEqual((await duelOf(lea))?.question);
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
      const level = ([null, 'arcs', 'dense'] as const)[i]!;
      const flame = ([null, 'embers', 'flames'] as const)[i]!;
      await expectBarEnergy(lea, level);
      await expectBarEnergy(tom, null);
      await expectBarFire(lea, flame);
      await expectBarFire(tom, null);
      await capture(lea, info, `duel-${i + 1}-${['sans-serie', 'braises', 'feu'][i]}`);
    }
  }

  expect(sawLastLife).toBe(true);
  // Bilan personnel de chacun, ton « pas encore ».
  await expect(lea.getByRole('heading', { name: 'Victoire !' })).toBeVisible();
  await expect(tom.getByRole('heading', { name: 'Pas encore !' })).toBeVisible();
  for (const page of [lea, tom]) {
    await expect(page.getByLabel('Ton bilan')).toContainText('tirs réussis');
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

test('Duel d’histoire de bout en bout : matière choisie, chapitres d’histoire affichés, salon, partie, bilan', async ({
  browser,
}, info) => {
  test.skip(info.project.name !== 'tablette', 'profil tablette');
  test.setTimeout(180_000);
  const suffix = Date.now() % 10000;
  const names = { lea: `Léa${suffix}`, tom: `Tom${suffix}` };
  const family: { email?: string } = {};
  const lea = await newPlayer(browser, names.lea, family);
  const tom = await newPlayer(browser, names.tom, family);
  // Médailles d'histoire pour les deux : le serveur débloque une matière en duel à partir de
  // DEFI_MIN_MEDALS notions médaillées (chapitres gratuits, sans abonnement).
  const freeChapters = chaptersOf('histoire').filter((c) => !c.retired && isFreeChapter(c.id));
  const worked: { chapterId: string; skills: readonly string[] }[] = [];
  let medalled = 0;
  for (const c of freeChapters) {
    if (medalled >= DEFI_MIN_MEDALS) break;
    worked.push({ chapterId: c.id, skills: c.skills.map((s) => s.id) });
    medalled += c.skills.length;
  }
  expect(medalled).toBeGreaterThanOrEqual(DEFI_MIN_MEDALS);
  for (const { chapterId, skills } of worked) {
    await earnMedals(lea, names.lea, 'histoire', chapterId, skills);
    await earnMedals(tom, names.tom, 'histoire', chapterId, skills);
  }

  // Étape 1 : la tuile Histoire ; étape 3 : ce sont des chapitres d'histoire qui s'affichent.
  await lea.goto('/arene');
  await expect(lea.getByRole('heading', { name: 'Duel', exact: true })).toBeVisible();
  await lea.getByRole('button', { name: 'Histoire', exact: true }).click();
  const historyTitles = new Set(chaptersOf('histoire').map((c) => c.title));
  const chapters = lea.getByRole('list', { name: /Chapitres de Histoire/ });
  const firstChapter = chapters.getByRole('listitem').first();
  await expect(firstChapter).toBeVisible();
  const firstTitle = await firstChapter.locator('span').first().textContent();
  expect(historyTitles.has(firstTitle ?? '')).toBe(true);
  await lea.getByRole('button', { name: 'Crée une partie' }).click();
  await expect(lea.getByText('Ta partie est ouverte')).toBeVisible();

  // Tom rejoint depuis la liste : salon, puis la partie démarre quand les deux sont prêts.
  await joinGame(tom, names.lea);
  await expect(lea.getByRole('heading', { name: 'Duel · salon' })).toBeVisible();
  await lea.getByRole('button', { name: 'Prêt !' }).click();
  await tom.getByRole('button', { name: 'Prêt !' }).click();
  for (const page of [lea, tom]) await expect(page.getByText('Manche 1', { exact: true })).toBeVisible();
  expect((await duelOf(lea))?.subjects).toEqual(['histoire']);

  // Léa répond juste à chaque question jusqu'au bout du duel.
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
    if (!q || view.phase === 'over') break;
    await answerDuel(lea, q);
    await expect.poll(async () => (await duelOf(lea))?.question?.seq ?? null).not.toBe(q.seq);
  }
  await expect(lea.getByRole('heading', { name: 'Victoire !' })).toBeVisible();
  await expect(tom.getByRole('heading', { name: 'Pas encore !' })).toBeVisible();
});

test('salon ouvert pendant une série d’Entraînement : le rappel attend le bilan', async ({ browser }) => {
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

  // Tom ouvre une partie puis part s'entraîner (navigation dans l'application : sa connexion reste ouverte) ;
  // Léa la rejoint : le rappel du salon attend le bilan de la série.
  await openGame(tom);
  await tom.evaluate((url) => {
    window.history.pushState({}, '', url);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, '/partie/entrainement/m5-calcul/m5-tables');
  await expect(tom.getByRole('progressbar', { name: 'Progression de la série' })).toBeVisible();
  await joinGame(lea, names.tom);
  const invitation = tom.getByText(/est dans ton salon de duel/);

  // Une erreur puis la bonne réponse à chaque question ; rien ne couvre la série.
  const ok = tom.getByRole('button', { name: /^(OK|Ta réponse.*)$/ });
  // Bilan : un seul écran (« Voir mon récap »).
  const end = tom
    .getByRole('button', { name: 'Voir mon récap' })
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

  // Au bilan, le rappel du salon apparaît.
  await expect(end).toBeVisible();
  await expect(invitation).toBeVisible();
});
