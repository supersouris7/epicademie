import { writeFileSync } from 'node:fs';
import { expect, test, type CDPSession, type Page } from '@playwright/test';
import { createFirstProfile, signupFamily } from '../e2e/family.ts';
import { skipEmperor } from '../e2e/heroSelect.ts';
import { skipDialogue } from '../e2e/dialogues.ts';

/**
 * Mesure de fluidité sur le build de production (smartphone, 4G simulée, processeur ×4 plus lent) :
 * temps d'affichage des écrans clés, octets transférés par type, longues tâches et images par seconde.
 * Résultat : tableau JSON sur la sortie (préfixe PERF) et dans le fichier `PERF_OUT` s'il est défini.
 */
const CPU_SLOWDOWN = 4;
/** 4G courante : 9 Mbit/s en descente, 3 Mbit/s en montée, 100 ms de latence. */
const NETWORK = {
  offline: false,
  latency: 100,
  downloadThroughput: (9 * 1024 * 1024) / 8,
  uploadThroughput: (3 * 1024 * 1024) / 8,
};
const BASE_URL = 'http://localhost:3100';

declare global {
  interface Window {
    tappedAt?: number;
    perfLong?: { count: number; total: number; max: number };
  }
}

type Bytes = Record<string, number>;
interface Step {
  readonly step: string;
  readonly ms: number;
  readonly bytes: Bytes;
  readonly longTasks: { count: number; totalMs: number; maxMs: number };
}

class Meter {
  private types = new Map<string, string>();
  private total: Bytes = {};
  private lastBytes: Bytes = {};
  private lastLong = { count: 0, total: 0, max: 0 };
  readonly steps: Step[] = [];
  readonly fps: Record<string, { fps: number; busyPercent: number }> = {};

  constructor(
    private readonly page: Page,
    private readonly cdp: CDPSession,
  ) {
    cdp.on('Network.responseReceived', (e) => this.types.set(e.requestId, e.type));
    cdp.on('Network.loadingFinished', (e) => {
      const type = this.types.get(e.requestId) ?? 'Other';
      this.total[type] = (this.total[type] ?? 0) + e.encodedDataLength;
    });
  }

  async record(step: string, ms: number): Promise<void> {
    await this.page.waitForTimeout(300);
    const long = await this.page.evaluate(() => window.perfLong ?? { count: 0, total: 0, max: 0 });
    // Page rechargée (compteurs repartis de zéro) : on repart de zéro aussi.
    if (long.count < this.lastLong.count) this.lastLong = { count: 0, total: 0, max: 0 };
    const bytes: Bytes = {};
    for (const [type, n] of Object.entries(this.total)) bytes[type] = n - (this.lastBytes[type] ?? 0);
    this.lastBytes = { ...this.total };
    const longTasks = {
      count: long.count - this.lastLong.count,
      totalMs: Math.round(long.total - this.lastLong.total),
      maxMs: Math.round(long.max),
    };
    this.lastLong = long;
    this.steps.push({ step, ms: Math.round(ms), bytes, longTasks });
    console.log(
      `PERF ${step} : ${Math.round(ms)} ms · ${JSON.stringify(bytes)} · tâches longues ${JSON.stringify(longTasks)}`,
    );
  }

  /** Temps de calcul du fil principal (CDP), en secondes : tâches, scripts, styles, mise en page. */
  private async busySeconds(): Promise<number> {
    const { metrics } = await this.cdp.send('Performance.getMetrics');
    return metrics.find((m) => m.name === 'TaskDuration')?.value ?? 0;
  }

  /**
   * Images par seconde (requestAnimationFrame) et occupation du fil principal pendant 3 s : l'écran est
   * laissé à ses animations, sans aucun toucher (processeur ralenti : l'occupation est celle d'un mobile modeste).
   */
  async measureFps(name: string): Promise<void> {
    const before = await this.busySeconds();
    const fps = await this.page.evaluate(
      () =>
        new Promise<{ fps: number; ms: number }>((resolve) => {
          let frames = 0;
          const start = performance.now();
          const tick = () => {
            frames++;
            const elapsed = performance.now() - start;
            if (elapsed >= 3000) resolve({ fps: Math.round((frames * 10000) / elapsed) / 10, ms: elapsed });
            else requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
    );
    const busyPercent = Math.round((((await this.busySeconds()) - before) / (fps.ms / 1000)) * 1000) / 10;
    this.fps[name] = { fps: fps.fps, busyPercent };
    console.log(`PERF images/s ${name} : ${fps.fps} · fil principal occupé ${busyPercent} %`);
  }
}

/** Chronomètre de l'appui jusqu'à l'affichage de tous les éléments attendus. */
async function tap(
  page: Page,
  press: () => Promise<void>,
  ready: readonly (readonly [selector: string, text?: string])[],
): Promise<number> {
  await page.evaluate(() => {
    window.tappedAt = undefined;
    addEventListener('click', () => (window.tappedAt = performance.now()), { capture: true, once: true });
  });
  await press();
  const done = await page.waitForFunction(
    (wanted) => {
      const shown = wanted.every(([selector, text]) =>
        [...document.querySelectorAll(selector)].some(
          (el) => el.getClientRects().length > 0 && (!text || el.textContent.includes(text)),
        ),
      );
      return shown && window.tappedAt !== undefined ? Math.round(performance.now() - window.tappedAt) : false;
    },
    ready,
    { polling: 'raf', timeout: 60_000 },
  );
  return (await done.jsonValue()) as number;
}

test('mesure de fluidité (smartphone, 4G, processeur ×4)', async ({ browser }) => {
  const device = test.info().project.use;
  // 1. Préparation sans ralentissement : compte, profil, abonnement.
  const setup = await browser.newContext({ ...device, baseURL: BASE_URL });
  const setupPage = await setup.newPage();
  await signupFamily(setupPage);
  const name = `Perf${Date.now() % 10000}`;
  await setupPage.getByPlaceholder('Ex. Léa').fill(name);
  await setupPage.getByRole('button', { name: 'Une fille' }).click();
  await setupPage.getByLabel('Date de naissance').fill('2014-03-09');
  await setupPage.getByRole('button', { name: 'Oui', exact: true }).click();
  await createFirstProfile(setupPage);
  const state = await setup.storageState();
  for (const origin of state.origins) {
    origin.localStorage = origin.localStorage.filter((i) => i.name !== 'epicademie.currentProfile');
  }
  await setup.close();

  // 2. Mesure à froid (cache vide), réseau et processeur ralentis.
  const context = await browser.newContext({ ...device, baseURL: BASE_URL, storageState: state });
  await context.addInitScript(() => {
    const stats = { count: 0, total: 0, max: 0 };
    window.perfLong = stats;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        stats.count++;
        stats.total += entry.duration;
        stats.max = Math.max(stats.max, entry.duration);
      }
    }).observe({ type: 'longtask', buffered: true });
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Performance.enable');
  await cdp.send('Network.emulateNetworkConditions', NETWORK);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU_SLOWDOWN });
  const meter = new Meter(page, cdp);
  const button = (label: string | RegExp, exact = true) => page.getByRole('button', { name: label, exact }).first();
  const player = page.getByRole('button', { name: new RegExp(`^${name}`) });

  await page.goto('/');
  await player.waitFor({ timeout: 60_000 });
  await meter.record('accueil (du chargement à l’affichage)', await page.evaluate(() => performance.now()));

  await meter.record(
    'hub (choix du joueur)',
    await tap(page, () => player.click(), [['ul[aria-label="Jouer"] button']]),
  );
  await meter.measureFps('hub');

  await meter.record(
    'menu Entraînement',
    await tap(page, () => button(/Entraînement/, false).click(), [
      ['h1', 'Entraînement'],
      ['button[aria-label="Maths"]'],
    ]),
  );
  await meter.measureFps('menu Entraînement');
  await meter.record(
    'Entraînement · Maths (chapitres)',
    await tap(page, () => button('Maths').click(), [
      ['h1', 'Entraînement · Maths'],
      ['main ol li button', 'acquise'],
    ]),
  );
  await button(/^Calcul mental \d/, false).click();
  await button(/Tables de multiplication/, false).click();
  await meter.record(
    'partie d’entraînement (1re question)',
    await tap(page, () => button('C’est parti').click(), [
      ['[role="progressbar"][aria-label="Progression de la série"]'],
    ]),
  );
  await meter.measureFps('question d’entraînement');
  await page.goto('/hub');
  await expect(page.locator('ul[aria-label="Jouer"]')).toBeVisible();

  await meter.record(
    'Mode Histoire',
    await tap(page, () => button(/Mode Histoire/, false).click(), [['h1', 'Mode Histoire']]),
  );
  await skipEmperor(page);
  await meter.measureFps('Mode Histoire');
  await meter.record(
    'Mode Histoire · Maths (chemin des boss)',
    await tap(page, () => button('Maths').click(), [['#equipement']]),
  );
  const relatifs = page.getByRole('listitem').filter({ hasText: 'Nombres relatifs' });
  await meter.record(
    'combat (entrée en scène)',
    await tap(page, () => relatifs.getByRole('button', { name: 'Combattre' }).click(), [
      ['[data-testid="battle-intro"]'],
    ]),
  );
  await meter.measureFps('introduction du combat');
  await skipDialogue(page);
  await expect(page.getByRole('progressbar', { name: 'Mobs restants' })).toBeVisible({ timeout: 20_000 });
  await meter.measureFps('combat (question posée)');

  const resources = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .map((r) => ({ name: new URL(r.name).pathname, size: (r as PerformanceResourceTiming).encodedBodySize })),
  );
  const biggest = resources.sort((a, b) => b.size - a.size).slice(0, 12);
  const report = { cpu: CPU_SLOWDOWN, network: '4G 9 Mbit/s, 100 ms', steps: meter.steps, fps: meter.fps, biggest };
  console.log(`PERF-JSON ${JSON.stringify(report)}`);
  if (process.env.PERF_OUT) writeFileSync(process.env.PERF_OUT, JSON.stringify(report, null, 2));
});
