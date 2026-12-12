import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config.ts';

const [server] = [base.webServer].flat();

/** Mesure de fluidité (`pnpm perf`) : build de production, smartphone, réseau 4G et processeur ralenti. */
export default defineConfig({
  ...base,
  testDir: 'perf',
  reporter: 'list',
  timeout: 300_000,
  use: { baseURL: 'http://localhost:3100', trace: 'off' },
  // Build de production réel (le serveur de test impose NODE_ENV=test, qui embarquerait React en mode développement).
  webServer: {
    ...server,
    command: 'NODE_ENV=production pnpm build && node apps/server/dist/main.js',
  },
  projects: [{ name: 'smartphone', use: { ...devices['Pixel 7'] } }],
});
