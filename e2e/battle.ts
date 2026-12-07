import { expect, type Page } from '@playwright/test';
import { fmt, generate, type Question } from '../packages/content/src/index.ts';
import type { BattleAnswerResult, BattleView } from '../packages/shared/src/index.ts';
import { openAnswer } from './answer.ts';

type Answer = { kind: 'choice'; index: number } | { kind: 'number'; text: string };

function response(q: Question, right: boolean): Answer {
  const a = q.answer;
  if (a.kind === 'choice') return { kind: 'choice', index: right ? a.correct : a.correct === 0 ? 1 : 0 };
  if (a.kind === 'number') return { kind: 'number', text: right ? fmt(a.value) : '987654' };
  throw new Error(`réponse ${a.kind} non gérée`);
}

/** Répond à la question d'un combat dans l'interface (pavé au clavier physique, ou bouton du QCM). */
export async function answerBattle(page: Page, view: BattleView, right: boolean): Promise<BattleView> {
  const q = view.question;
  if (!q) throw new Error('pas de question');
  const question = generate(q.skillId, q.level, q.seed);
  const main = page.locator(`main[data-turn="${view.turn}"]`);
  await expect(main).toBeVisible({ timeout: 10_000 });
  const sent = page.waitForResponse((r) => r.url().includes('/answers'));
  const r = response(question, right);
  if (r.kind === 'choice') {
    await main.getByRole('tabpanel').getByRole('button').nth(r.index).click();
  } else {
    await openAnswer(page);
    await page.keyboard.type(r.text.replace('−', '-'));
    await page.keyboard.press('Enter');
  }
  return ((await (await sent).json()) as BattleAnswerResult).battle;
}
