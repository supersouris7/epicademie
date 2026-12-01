import { expect, type Locator, type Page, type TestInfo } from '@playwright/test';

/**
 * Captures d'écran à la demande : `FEU_CAPTURES=<dossier>` les écrit, une par profil et par état ;
 * sans cette variable (CI), rien.
 */
export async function capture(page: Page, info: TestInfo, name: string): Promise<void> {
  const dir = process.env.FEU_CAPTURES;
  if (!dir) return;
  // Le temps que le feu monte et que les animations de l'écran se posent.
  await page.waitForTimeout(450);
  await page.screenshot({ path: `${dir}/${info.project.name}-${name}.png` });
}

/** Comme `capture`, sur un seul encadré. */
export async function captureFrame(frame: Locator, info: TestInfo, name: string): Promise<void> {
  const dir = process.env.FEU_CAPTURES;
  if (!dir) return;
  await frame.page().waitForTimeout(450);
  await frame.screenshot({ path: `${dir}/${info.project.name}-${name}.png` });
}

/**
 * Le feu brûle (le dessin change) et les images de la page se suivent sans gel, processeur ralenti
 * 4 fois (téléphone d'entrée de gamme).
 */
export async function expectSmoothFire(page: Page, info: TestInfo, canvas: Locator, name: string): Promise<void> {
  await canvas.scrollIntoViewIfNeeded();
  const drawing = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const first = await drawing();
  await expect.poll(drawing).not.toBe(first);
  const cpu = await page.context().newCDPSession(page);
  await cpu.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.waitForTimeout(1500);
  const frames = await page.evaluate(async () => {
    const frames: number[] = [];
    let last = performance.now();
    const end = last + 2000;
    while (last < end) {
      const now = await new Promise<number>((done) => requestAnimationFrame(done));
      frames.push(now - last);
      last = now;
    }
    return frames.sort((a, b) => a - b);
  });
  await cpu.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const median = frames[Math.floor(frames.length / 2)]!;
  const slow = frames.filter((f) => f > 50).length / frames.length;
  const report = `image médiane ${median.toFixed(1)} ms, ${(100 * slow).toFixed(1)} % au-delà de 50 ms`;
  console.log(`FEU ${name} ${info.project.name} : ${report}`);
  info.annotations.push({ type: 'feu', description: `${name} : ${report}` });
  expect(median).toBeLessThan(20);
}

/** Feu d'une barre du HUD : absent (`null`), braises ou feu doux, contenu dans le HUD. */
export async function expectBarFire(page: Page, level: 'embers' | 'flames' | null): Promise<void> {
  const fire = page.getByTestId('bar-fire');
  if (!level) return expect(fire).toHaveCount(0);
  await expect(fire).toHaveAttribute('data-level', level);
  // Hauteur bornée : jamais sous le HUD, donc jamais par-dessus la question.
  const box = (await fire.boundingBox())!;
  const hud = (await page.locator('[data-hud]').boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(hud.y - 8);
  expect(box.y + box.height).toBeLessThanOrEqual(hud.y + hud.height);
}
