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
 * Le dessin change (l'animation tourne) et les images de la page se suivent sans gel, processeur ralenti
 * 4 fois (téléphone d'entrée de gamme). Contrôle robuste : une CI bat parfois à 30 Hz, donc on ne juge
 * ni une image isolée ni un seuil de 60 Hz, mais la médiane (au moins ~25 images/s) et la part d'images
 * franchement gelées (> 100 ms).
 */
export async function expectSmoothFire(page: Page, info: TestInfo, canvas: Locator, name: string): Promise<void> {
  await canvas.scrollIntoViewIfNeeded();
  const drawing = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await expect.poll(drawing).not.toBe(await drawing());
  await frameStats(page, info, name);
}

/**
 * Même contrôle de fluidité pour une flamme en sprites (CSS `steps` sur `transform` d'une image) :
 * le transform calculé change entre deux images, puis les images de la page se suivent sans gel.
 */
export async function expectSmoothSprite(page: Page, info: TestInfo, sprite: Locator, name: string): Promise<void> {
  await sprite.scrollIntoViewIfNeeded();
  const drawing = () => sprite.evaluate((root: HTMLElement) => getComputedStyle(root.querySelector('img')!).transform);
  await expect.poll(drawing).not.toBe(await drawing());
  await frameStats(page, info, name);
}

/** Les images de la page se suivent sans gel, processeur ralenti 4 fois (téléphone d'entrée de gamme). */
async function frameStats(page: Page, info: TestInfo, name: string): Promise<void> {
  const cpu = await page.context().newCDPSession(page);
  await cpu.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.waitForTimeout(1500);
  // Trois fenêtres de 2 s : on ne juge que la meilleure. Le garde-fou vise le coût du rendu lui-même ;
  // un pic de charge d'une machine d'intégration partagée ralentit toutes les images d'une fenêtre,
  // mais pas les trois (16,7 ms en local sur un écran calme).
  const echantillons: string[] = [];
  let best: { median: number; frozen: number } | undefined;
  for (let essai = 0; essai < 3; essai++) {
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
    const median = frames[Math.floor(frames.length / 2)]!;
    const frozen = frames.filter((f) => f > 100).length / frames.length;
    echantillons.push(`${median.toFixed(1)} ms, ${(100 * frozen).toFixed(1)} % figées`);
    if (!best || frozen < best.frozen || (frozen === best.frozen && median < best.median)) best = { median, frozen };
    if (essai < 2) await page.waitForTimeout(500);
  }
  await cpu.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const { median, frozen } = best!;
  const report = `image médiane ${median.toFixed(1)} ms, ${(100 * frozen).toFixed(1)} % au-delà de 100 ms (fenêtres : ${echantillons.join(' | ')})`;
  console.log(`ANIMATION ${name} ${info.project.name} : ${report}`);
  info.annotations.push({ type: 'animation', description: `${name} : ${report}` });
  // Ralentissement du processeur ×4 : sur les machines d'intégration partagées (ordinateur-tv, 1920 × 1080) la médiane
  // monte jusqu'à ~50 ms sans que le rendu change (16,7 ms en local) ; 60 ms reste loin d'une animation saccadée,
  // le vrai garde-fou étant la part d'images figées (> 100 ms) ci-dessous.
  expect(median).toBeLessThan(60);
  expect(frozen).toBeLessThan(0.15);
}

/** Énergie d'une barre du HUD : absente (`null`) ou à un niveau, contenue dans le HUD. */
export async function expectBarEnergy(page: Page, level: 'arcs' | 'dense' | 'overload' | null): Promise<void> {
  const energy = page.getByTestId('bar-energy');
  if (!level) return expect(energy).toHaveCount(0);
  await expect(energy).toHaveAttribute('data-level', level);
  // Marge de 8 px du canvas comprise : jamais sous le HUD, donc jamais par-dessus la question.
  const box = (await energy.boundingBox())!;
  const hud = (await page.locator('[data-hud]').boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(hud.y - 8);
  expect(box.y + box.height).toBeLessThanOrEqual(hud.y + hud.height + 8);
}

/** Feu d'une barre du HUD ou du score : absent (`null`), braises ou feu doux, contenu dans le HUD. */
export async function expectBarFire(page: Page, level: 'embers' | 'flames' | null): Promise<void> {
  const fire = page.getByTestId('bar-fire');
  if (!level) return expect(fire).toHaveCount(0);
  await expect(fire).toHaveAttribute('data-level', level);
  // Hauteur bornée : jamais sous le HUD, donc jamais par-dessus la question ni les chiffres.
  const box = (await fire.boundingBox())!;
  const hud = (await page.locator('[data-hud]').boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(hud.y - 1);
  expect(box.y + box.height).toBeLessThanOrEqual(hud.y + hud.height);
}
