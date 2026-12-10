import { describe, expect, it } from 'vitest';
import { ConfigError, loadConfig } from './config.ts';

const PROD = { NODE_ENV: 'production', BREVO_API_KEY: 'xkeysib-test-0000', MAIL_FROM: 'noreply@exemple.fr' };

describe('configuration', () => {
  it('valeurs par défaut de développement : base embarquée sur disque, documentation active', () => {
    const c = loadConfig({});
    expect(c.env).toBe('development');
    expect(c.port).toBe(3000);
    expect(c.databaseUrl).toMatch(/^pglite:\/\/.*data\/pglite$/);
    expect(c.apiDocs).toBe(true);
    expect(c.webDir).toBeNull();
    expect(c.corsOrigins).toBeNull();
  });

  it('production : base obligatoire, front servi, documentation coupée', () => {
    expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow(ConfigError);
    const c = loadConfig({ ...PROD, DATABASE_URL: 'postgres://u:p@h/db' });
    expect(c.webDir).toMatch(/web\/dist$/);
    expect(c.apiDocs).toBe(false);
  });

  it('ignore les variables vides et découpe les listes', () => {
    const c = loadConfig({ METRICS_TOKEN: '', PUBLIC_URL: '  ', CORS_ORIGINS: 'https://a.fr, https://b.fr' });
    expect(c.metricsToken).toBeNull();
    expect(c.publicUrl).toBeNull();
    expect(c.corsOrigins).toEqual(['https://a.fr', 'https://b.fr']);
  });

  it('refuse une valeur invalide avec un message clair', () => {
    expect(() => loadConfig({ PORT: 'abc' })).toThrow(/PORT/);
    expect(() => loadConfig({ METRICS_TOKEN: 'court' })).toThrow(/METRICS_TOKEN/);
  });

  it('e-mails : production sans clé Brevo refusée, recette (APP_ENV) en simulation', () => {
    const base = { NODE_ENV: 'production', DATABASE_URL: 'postgres://u:p@h/db' };
    expect(() => loadConfig(base)).toThrow(/BREVO_API_KEY/);
    expect(() => loadConfig({ ...base, BREVO_API_KEY: 'xkeysib-test-0000' })).toThrow(/MAIL_FROM/);
    expect(() => loadConfig({ ...base, APP_ENV: 'production' })).toThrow(/BREVO_API_KEY/);
    // Casse et espaces sans effet : « Production » reste la production.
    expect(() => loadConfig({ ...base, APP_ENV: ' Production ' })).toThrow(/BREVO_API_KEY/);
    const recette = loadConfig({ ...base, APP_ENV: 'recette' });
    expect(recette.mail).toMatchObject({ production: false, brevoApiKey: null });
    expect(loadConfig({ ...base, ...PROD }).mail).toMatchObject({ production: true, brevoApiKey: 'xkeysib-test-0000' });
    expect(loadConfig({}).mail.production).toBe(false);
  });

  it('plateforme de test et longueur du mot de passe : 12 par défaut, 8 en recette, réglable', () => {
    const base = { NODE_ENV: 'production', DATABASE_URL: 'postgres://u:p@h/db' };
    expect(loadConfig({ ...base, ...PROD })).toMatchObject({ recette: false, passwordMinLength: 12 });
    expect(loadConfig({ ...base, APP_ENV: 'recette' })).toMatchObject({ recette: true, passwordMinLength: 8 });
    expect(loadConfig({ ...base, APP_ENV: 'recette', PASSWORD_MIN_LENGTH: '10' }).passwordMinLength).toBe(10);
    expect(loadConfig({ ...base, ...PROD, PASSWORD_MIN_LENGTH: '8' }).passwordMinLength).toBe(8);
    expect(() => loadConfig({ PASSWORD_MIN_LENGTH: '2' })).toThrow(/PASSWORD_MIN_LENGTH/);
    // Portail de connexion devant la plateforme : facultatif, en HTTPS.
    expect(loadConfig({ ...base, ...PROD, PORTAL_LOGOUT_URL: '' }).portalLogoutUrl).toBeNull();
    const portal = 'https://portail.test/logout';
    expect(loadConfig({ ...base, ...PROD, PORTAL_LOGOUT_URL: portal }).portalLogoutUrl).toBe(portal);
    expect(() => loadConfig({ ...base, ...PROD, PORTAL_LOGOUT_URL: 'http://portail.test' })).toThrow(
      /PORTAL_LOGOUT_URL/,
    );
  });

  it('connexion par le portail : désactivée par défaut, recette derrière un proxy seulement', () => {
    const base = { NODE_ENV: 'production', DATABASE_URL: 'postgres://u:p@h/db' };
    const secret = 'secret-fictif-de-test-0123456789abcdef';
    const recette = { ...base, APP_ENV: 'recette', TRUST_PROXY: '1', PORTAL_PROXY_SECRET: secret };
    expect(loadConfig(recette).portalLogin).toBe(false);
    expect(loadConfig({ ...recette, PORTAL_LOGIN: '' }).portalLogin).toBe(false);
    expect(loadConfig({ ...recette, PORTAL_LOGIN: 'true' })).toMatchObject({
      portalLogin: true,
      portalProxySecret: secret,
    });
    // Secret du proxy obligatoire, 32 caractères au moins.
    for (const PORTAL_PROXY_SECRET of [undefined, '', secret.slice(0, 31)]) {
      expect(() => loadConfig({ ...recette, PORTAL_PROXY_SECRET, PORTAL_LOGIN: 'true' })).toThrow(
        /PORTAL_PROXY_SECRET/,
      );
    }
    // Production (explicite ou par défaut), développement ou sans proxy : démarrage refusé.
    for (const env of [
      { ...base, ...PROD, TRUST_PROXY: '1' },
      { ...base, ...PROD, TRUST_PROXY: '1', APP_ENV: 'production' },
      { TRUST_PROXY: '1' },
      { ...recette, TRUST_PROXY: '0' },
    ]) {
      expect(() => loadConfig({ ...env, PORTAL_LOGIN: 'true' })).toThrow(/PORTAL_LOGIN/);
    }
  });

  it('Stripe : mode de la clé contrôlé — test hors production, réelle (sk_live_) exigée en production', () => {
    const stripe = {
      BILLING_PROVIDER: 'stripe',
      STRIPE_WEBHOOK_SECRET: 'whsec_test',
      SELLER_NAME: 'Academy Fighters',
      SELLER_ADDRESS: '1 rue de Paris',
      SELLER_SIRET: '12345678901234',
    };
    // Hors production : clé de test acceptée, clé réelle refusée (aucun débit réel hors prod).
    expect(loadConfig({ ...stripe, STRIPE_SECRET_KEY: 'sk_test_abc' }).billing.stripeSecretKey).toBe('sk_test_abc');
    expect(() => loadConfig({ ...stripe, STRIPE_SECRET_KEY: 'sk_live_abc' })).toThrow(/sk_test_/);
    // Production : clé réelle exigée (vente réelle), identité légale exigée pour facturer.
    expect(() =>
      loadConfig({ ...PROD, DATABASE_URL: 'postgres://u:p@h/db', ...stripe, STRIPE_SECRET_KEY: 'sk_test_abc' }),
    ).toThrow(/sk_live_/);
    expect(() =>
      loadConfig({
        ...PROD,
        DATABASE_URL: 'postgres://u:p@h/db',
        ...stripe,
        STRIPE_SECRET_KEY: 'sk_live_abc',
        SELLER_SIRET: '',
      }),
    ).toThrow(/SELLER/);
    const prod = loadConfig({
      ...PROD,
      DATABASE_URL: 'postgres://u:p@h/db',
      ...stripe,
      STRIPE_SECRET_KEY: 'sk_live_abc',
    });
    expect(prod.billing).toMatchObject({ provider: 'stripe', vatRateBps: 2000, refundWindowDays: 14 });
    expect(prod.legal).toMatchObject({
      sellerName: 'Academy Fighters',
      sellerSiret: '12345678901234',
      supportEmail: null,
    });
  });

  it('TVA et fenêtre de remboursement réglables ; support et identité légale exposés', () => {
    const c = loadConfig({
      PREMIUM_VAT_BPS: '0',
      PREMIUM_REFUND_WINDOW_DAYS: '30',
      SUPPORT_EMAIL: 'support@epicademie.fr',
      SELLER_VAT_NUMBER: 'FR12345678901',
    });
    expect(c.billing).toMatchObject({ vatRateBps: 0, refundWindowDays: 30 });
    expect(c.legal).toMatchObject({
      sellerName: 'Épicadémie',
      sellerVatNumber: 'FR12345678901',
      supportEmail: 'support@epicademie.fr',
    });
    expect(() => loadConfig({ PREMIUM_VAT_BPS: '20000' })).toThrow(/PREMIUM_VAT_BPS/);
    expect(() => loadConfig({ SUPPORT_EMAIL: 'pas-un-email' })).toThrow();
  });

  it('Google : actif seulement avec identifiant ET secret ; retour par défaut sous PUBLIC_URL', () => {
    expect(loadConfig({ GOOGLE_CLIENT_ID: 'id-google' }).google).toBeNull();
    const g = loadConfig({
      GOOGLE_CLIENT_ID: 'id-google',
      GOOGLE_CLIENT_SECRET: 'secret-google',
      PUBLIC_URL: 'https://a.fr/',
    });
    expect(g.google).toEqual({
      clientId: 'id-google',
      clientSecret: 'secret-google',
      redirectUri: 'https://a.fr/api/v1/auth/google/callback',
    });
  });
});
