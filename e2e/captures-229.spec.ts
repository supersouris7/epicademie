import { expect, test, type Page } from '@playwright/test';
import type { BattleView } from '../packages/shared/src/index.ts';
import { openAnswer } from './answer.ts';
import { answerBattle } from './battle.ts';
import { skipDialogue } from './dialogues.ts';
import { createFirstProfile, signupFamily } from './family.ts';
import { quitFromPause } from './hudChecks.ts';
import { skipEmperor } from './heroSelect.ts';
import { mockMedals } from './medals.ts';

/**
 * Captures des écrans de fin de partie (écran unique par mode) : `CAPTURES_229=<dossier>` les écrit ;
 * sans cette variable (CI), les tests sont ignorés. Le bilan de l'Entraînement et des Défis est ici
 * forcé (réponse du serveur à la fin de séance) pour montrer chaque cas ; le combat est joué pour de bon.
 */
const dir = process.env.CAPTURES_229;

const shot = async (page: Page, file: string, wait = 1300) => {
  await page.waitForTimeout(wait);
  await page.screenshot({ path: `${dir}/${file}.png` });
};

async function newGame(page: Page, prefix: string, boy = false): Promise<void> {
  await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(`${prefix}${Date.now() % 10000}`);
  await page.getByRole('button', { name: boy ? 'Un garçon' : 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
}

const skill = (bestBefore: number, bestAfter: number) => ({
  skillId: 'm5-tables',
  answered: 5,
  correct: 5,
  stageBefore: 3,
  stageAfter: 3,
  bestBefore,
  bestAfter,
  due: null,
});

const base = {
  variants: { answered: 0, correct: 0 },
  levelBefore: 1,
  levelAfter: 1,
  chest: null,
  chests: [],
};

/** Les cas de l'Entraînement : le bilan renvoyé par le serveur à la fin de la série. */
const CASES: Record<string, Record<string, unknown>> = {
  reussite: {
    ...base,
    regular: { answered: 5, correct: 4 },
    scoreOn20: 16,
    xpGained: 30,
    coinsGained: 5,
    perfect: false,
    skills: [skill(3, 4)],
  },
  parfait: {
    ...base,
    regular: { answered: 5, correct: 5 },
    scoreOn20: 20,
    xpGained: 45,
    coinsGained: 0,
    perfect: true,
    levelAfter: 2,
    skills: [skill(5, 5)],
    chests: [{ rarity: 'rare', items: { bouclier: 1 }, coins: 10, diamonds: 0, hero: null }],
  },
  defaite: {
    ...base,
    regular: { answered: 5, correct: 1 },
    scoreOn20: 4,
    xpGained: 8,
    coinsGained: 0,
    perfect: false,
    skills: [],
  },
};

/** Joue une série de tables en répondant faux, puis remplace le bilan par celui du cas. */
async function trainingEnd(page: Page, prefix: string, summary: Record<string, unknown>): Promise<void> {
  await newGame(page, prefix);
  await createFirstProfile(page);
  await page.getByRole('button', { name: /Entraînement/ }).click();
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  await page
    .getByRole('list', { name: 'Chemin des chapitres' })
    .getByRole('button', { name: /Calcul mental/ })
    .first()
    .click();
  await page.getByRole('button', { name: /Tables de multiplication/ }).click();
  await page.getByRole('button', { name: 'C’est parti' }).click();
  await page.route('**/api/v1/sessions/*/finish', async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, json: summary });
  });
  const ok = page.getByRole('button', { name: /^(OK|Ta réponse.*)$/ });
  const next = page.getByRole('button', { name: /^Suivant|^Continuer$|^Oui, j’essaie$/ });
  const end = page.getByTestId('end-value');
  for (let i = 0; i < 80; i++) {
    await expect(ok.or(next).or(end).first()).toBeVisible();
    if (await end.isVisible()) break;
    if (await ok.isVisible()) {
      await openAnswer(page);
      await page.getByRole('button', { name: 'Moins' }).click();
      await page.getByRole('button', { name: '1', exact: true }).click();
      await page.getByRole('button', { name: 'OK' }).click();
      await expect(next.or(page.getByText(/Essaie encore !/))).toBeVisible();
      const close = page.getByRole('button', { name: 'Fermer', exact: true });
      if (await close.isVisible()) await close.click();
      continue;
    }
    const last = /Continuer|essaie/.test((await next.textContent()) ?? '');
    await next.click();
    if (last) await expect(next).toBeHidden();
  }
  await expect(end).toBeVisible();
}

for (const [name, summary] of Object.entries(CASES)) {
  test(`captures : fin d’entraînement, ${name}`, async ({ page }, info) => {
    test.skip(!dir, 'captures à la demande');
    test.setTimeout(120_000);
    await trainingEnd(page, `Fin${name.slice(0, 3)}`, summary);
    const file = `${info.project.name}-entrainement-${name}`;
    await shot(page, file);
    // Pas de défilement : la page tient dans la fenêtre.
    const scrolls = await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight + 1);
    expect(scrolls).toBe(false);
    if (name === 'defaite') {
      await page.getByRole('button', { name: 'Voir mon récap' }).click();
      await shot(page, `${file}-recap`, 500);
    }
    if (name === 'parfait') {
      await page.getByRole('button', { name: 'Un coffre à ouvrir' }).click();
      await shot(page, `${file}-coffre`, 800);
    }
  });
}

test('captures : fin de défi, record et défaite sobre', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  await newGame(page, 'FinDef');
  await mockMedals(page, 5);
  await createFirstProfile(page);
  const defi = { points: 42, previousBest: 30, record: true };
  await page.route('**/api/v1/sessions/*/finish', async (route) => {
    const res = await route.fetch();
    const json = (await res.json()) as Record<string, unknown>;
    await route.fulfill({
      response: res,
      json: { ...json, xpGained: 40, coinsGained: 6, chests: [], defi },
    });
  });
  await page.getByRole('button', { name: 'Survie', exact: true }).click();
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  await page.getByRole('button', { name: /C’est parti/ }).click();
  await expect(page.getByRole('img', { name: '3 cœurs sur 3' })).toBeVisible();
  await quitFromPause(page, 'Quitter le défi');
  await expect(page.getByTestId('end-value')).toBeVisible();
  await shot(page, `${info.project.name}-defi-record`);
});

test('captures : fin de combat, boss vaincu', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  await newGame(page, 'FinBoss', true);
  await createFirstProfile(page);
  await page.getByRole('button', { name: /^Mode Histoire/ }).click();
  await skipEmperor(page);
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  const closeUp = page.getByRole('dialog', { name: 'Sorcier π te provoque' });
  await expect(closeUp).toBeVisible();
  await page.waitForTimeout(700);
  await closeUp.getByRole('button', { name: 'Passer' }).click();
  const started = page.waitForResponse((r) => r.url().endsWith('/api/v1/battles'));
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Nombres relatifs' })
    .getByRole('button', { name: 'Combattre' })
    .click();
  let view = (await (await started).json()) as BattleView;
  await skipDialogue(page);
  let sawBoss = false;
  let sawRage = false;
  while (view.status === 'fighting') {
    if (view.bossLives === 1 && !sawRage) {
      const rage = page.getByRole('dialog', { name: /passe en rage/ });
      await expect(rage).toBeVisible();
      for (let k = 0; k < 3; k++) {
        await page.waitForTimeout(700);
        await rage.getByRole('button', { name: 'Passer' }).click();
      }
      await expect(rage).toHaveCount(0);
      sawRage = true;
    }
    if (view.mobsDefeated === 4 && !sawBoss) {
      const arrival = page.getByTestId('boss-arrival');
      await expect(arrival.getByRole('status')).toHaveCount(3, { timeout: 8000 });
      await arrival.getByRole('button', { name: 'Passer' }).click();
      await expect(page.getByRole('progressbar', { name: /Vies de/ })).toBeVisible();
      sawBoss = true;
    }
    view = await answerBattle(page, view, true);
  }
  await expect(page.getByTestId('end-value')).toBeVisible({ timeout: 15_000 });
  await shot(page, `${info.project.name}-boss-vaincu`);
});

test('captures : fin de combat, boss pas encore vaincu', async ({ page }, info) => {
  test.skip(!dir, 'captures à la demande');
  test.setTimeout(120_000);
  await newGame(page, 'FinPerd', true);
  await createFirstProfile(page);
  await page.getByRole('button', { name: /^Mode Histoire/ }).click();
  await skipEmperor(page);
  await page.getByRole('button', { name: 'Maths', exact: true }).click();
  const provoke = page.getByRole('dialog', { name: /te provoque/ });
  await expect(provoke).toBeVisible();
  await page.waitForTimeout(700);
  await provoke.getByRole('button', { name: 'Passer' }).click();
  const started = page.waitForResponse((r) => r.url().endsWith('/api/v1/battles'));
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Nombres relatifs' })
    .getByRole('button', { name: 'Combattre' })
    .click();
  let view = (await (await started).json()) as BattleView;
  await skipDialogue(page);
  while (view.status === 'fighting') {
    view = await answerBattle(page, view, false);
    await page.getByRole('button', { name: /^(Continuer|Voir le résultat)$/ }).click();
  }
  await expect(page.getByTestId('end-value')).toBeVisible({ timeout: 20_000 });
  await shot(page, `${info.project.name}-boss-defaite`);
});
