import { expect, type Browser, type Page } from '@playwright/test';
import { createFirstProfile, loginFamily, signupFamily } from './family.ts';
import { chooseHero } from './heroSelect.ts';

/** Un appareil de la famille : le 1er crée le compte, les suivants s'y connectent. */
export async function newPlayer(browser: Browser, name: string, family: { email?: string }): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  const first = !family.email;
  if (family.email) {
    await loginFamily(page, family.email);
    await page.getByRole('button', { name: /Nouveau joueur/ }).click();
  } else family.email = await signupFamily(page);
  await page.getByPlaceholder('Ex. Léa').fill(name);
  await page.getByRole('button', { name: 'Une fille' }).click();
  await page.getByLabel('Date de naissance').fill('2014-03-09');
  await page.getByRole('button', { name: 'Oui', exact: true }).click();
  if (first) await createFirstProfile(page);
  else {
    await page.getByRole('button', { name: /C’est parti/ }).click();
    await chooseHero(page);
    await expect(page).toHaveURL(/hub/);
  }
  return page;
}
