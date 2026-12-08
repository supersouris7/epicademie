import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure', video: process.env.FEU_VIDEO ? 'on' : 'off' },
  projects: [
    { name: 'tablette', use: { ...devices['iPad (gen 7) landscape'], browserName: 'chromium' } },
    { name: 'smartphone', use: { ...devices['Pixel 7'] } },
    // Ordinateur et télévision (mode TV) : grand écran 1920 × 1080, écrans principaux.
    {
      name: 'ordinateur-tv',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } },
      testMatch: [
        'profiles.spec.ts',
        'journeys.spec.ts',
        'multi.spec.ts',
        'duel.spec.ts',
        'hud.spec.ts',
        'lisibilite.spec.ts',
        'defis.spec.ts',
        'usages.spec.ts',
        'heroSelect.spec.ts',
        'feu.spec.ts',
        'campus.spec.ts',
        'energie.spec.ts',
        'quiz-tv.spec.ts',
      ],
    },
  ],
  // Serveur de production (front buildé) avec une base PostgreSQL embarquée jetable (en mémoire).
  webServer: {
    command: 'pnpm build && node apps/server/dist/main.js',
    url: `http://localhost:${PORT}/api/ready`,
    reuseExistingServer: false,
    timeout: 120_000,
    // Build de production servi en mode « test » : le simulateur de paiement y est permis (il est
    // interdit en production). Limites de débit relevées : tous les tests viennent de la même IP.
    env: {
      NODE_ENV: 'test',
      // Plateforme de test : compte actif dès l'inscription, aucun e-mail (le parcours de production
      // avec lien reçu par e-mail est couvert par les tests du serveur et de l'interface).
      APP_ENV: 'recette',
      WEB_DIR: 'apps/web/dist',
      BILLING_PROVIDER: 'simulateur',
      PORT: String(PORT),
      DATABASE_URL: 'pglite://memory',
      RATE_LIMIT_MAX: '100000',
      AUTH_RATE_LIMIT_MAX: '1000',
      // Secret fictif de l'opérateur d'administration (e2e/admin.spec.ts envoie l'en-tête).
      ADMIN_OPERATOR_SECRET: 'secret-operateur-e2e-0123456789-abcdefghij',
    },
  },
});
