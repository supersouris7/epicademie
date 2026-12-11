import Fastify from 'fastify';
import { describe, expect, it } from 'vitest';
import { registerSecurity } from './security.ts';

const build = async (trustProxy = false) => {
  const app = Fastify({ trustProxy });
  app.get('/', async () => ({ ok: true }));
  await registerSecurity(app, { rateLimitMax: 1000 });
  await app.ready();
  return app;
};

const connectSrcOf = (res: { headers: Record<string, unknown> }): string => {
  const csp = res.headers['content-security-policy'];
  if (typeof csp !== 'string') throw new Error('pas d’en-tête CSP');
  return /connect-src[^;]+/.exec(csp)?.[0] ?? '';
};

describe('en-têtes de sécurité', () => {
  it('connect-src : l’origine seule, jamais ws:/wss: vers tout hôte', async () => {
    const app = await build();
    const res = await app.inject({ url: '/', headers: { host: 'questeo.lan:8104' } });
    expect(res.statusCode).toBe(200);
    expect(connectSrcOf(res)).toBe("connect-src 'self' ws://questeo.lan:8104");
    expect(connectSrcOf(res)).not.toContain('wss:');
    expect(res.headers['content-security-policy']).toContain("script-src 'self'");
    expect(res.headers['content-security-policy']).toContain("frame-ancestors 'none'");
    await app.close();
  });

  it('derrière un proxy de confiance en HTTPS : wss:// de la même origine', async () => {
    const app = await build(true);
    const res = await app.inject({
      url: '/',
      headers: { host: 'exemple.fr', 'x-forwarded-proto': 'https' },
    });
    expect(connectSrcOf(res)).toBe("connect-src 'self' wss://exemple.fr");
    await app.close();
  });
});
