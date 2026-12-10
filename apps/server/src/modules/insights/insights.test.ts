import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { chaptersOf } from '@epicademie/content';
import type {
  AdminBusiness,
  AdminTrends,
  WeakSkillStat,
  AdminError,
  AdminStats,
  Anomaly,
  OperatingCost,
  Profile,
} from '@epicademie/shared';
import { accounts, attempts, families, operatingCosts, profiles, sessions, subscriptions } from '../../db/schema.ts';
import { createTestApp, profileInput } from '../../testing/harness.ts';
import { ANOMALY_THRESHOLDS } from './insights.service.ts';
import { cleanMessage } from '../../core/observability/error-journal.ts';

let t: Awaited<ReturnType<typeof createTestApp>>;
let profile: Profile;
let admin: ReturnType<typeof t.as>;

beforeAll(async () => {
  t = await createTestApp({
    today: '2026-11-20',
    routes: (http) => {
      http.get('/api/v1/boom', () => {
        throw new Error('panne de test');
      });
    },
  });
});
afterAll(() => t.close());
beforeEach(async () => {
  await t.reset();
  profile = (await t.http.inject({ method: 'POST', url: '/api/v1/profiles', payload: profileInput() })).json<Profile>();
  admin = t.operator();
});

const answer = (sessionId: string, durationMs: number, correct = true, skillId = 'm5-tables') => ({
  sessionId,
  profileId: profile.id,
  skillId,
  level: 1,
  seed: 1,
  variant: false,
  response: { kind: 'number', value: '42' },
  correct,
  durationMs,
  xp: 10,
  createdAt: t.clock.now(),
});

const session = async (coins = 10) => {
  const [row] = await t.database.db
    .insert(sessions)
    .values({
      profileId: profile.id,
      mode: 'entrainement',
      subject: 'maths',
      chapterId: 'm5-calcul',
      startedAt: t.clock.now(),
      finishedAt: t.clock.now(),
      coins,
    })
    .returning({ id: sessions.id });
  return row?.id ?? '';
};

describe('pilotage (administration)', () => {
  it('réservé à l’administration', async () => {
    for (const url of [
      '/api/v1/admin/stats',
      '/api/v1/admin/trends',
      '/api/v1/admin/business',
      '/api/v1/admin/costs',
      '/api/v1/admin/errors',
      '/api/v1/admin/anomalies',
      '/api/v1/admin/weak-skills',
    ]) {
      expect((await t.http.inject(url)).statusCode).toBe(403);
    }
  });

  it('statistiques agrégées, sans donnée personnelle', async () => {
    const id = await session();
    await t.database.db.insert(attempts).values([answer(id, 8000), answer(id, 9000, false)]);
    const res = await admin.inject('/api/v1/admin/stats');
    expect(res.statusCode).toBe(200);
    const stats = res.json<AdminStats>();
    expect(stats).toMatchObject({
      day: '2026-11-20',
      families: 1,
      profiles: 1,
      activeProfiles7d: 1,
      finishedSeries7d: 1,
      answers7d: 2,
      autonomousRate7d: 0.5,
      answersBySubject7d: [{ subject: 'maths', answers: 2 }],
      premiumFamilies: 1,
      openReports: 0,
      reportCounts: { nouveau: 0, 'en-cours': 0, resolu: 0, rejete: 0 },
    });
    expect(res.body).not.toContain(profile.name);
    expect(res.body).not.toContain('@');
  });

  it('révisions toutes matières : chaque réponse compte pour la matière de sa notion', async () => {
    const [row] = await t.database.db
      .insert(sessions)
      .values({
        profileId: profile.id,
        mode: 'entrainement',
        subject: 'maths',
        chapterId: 'revisions',
        startedAt: t.clock.now(),
      })
      .returning({ id: sessions.id });
    const id = row?.id ?? '';
    const english = chaptersOf('anglais', '5e')[0]?.skills[0]?.id ?? '';
    await t.database.db
      .insert(attempts)
      .values([answer(id, 8000), answer(id, 9000, true, english), { ...answer(id, 9000, true, english), seed: 2 }]);
    const stats = (await admin.inject('/api/v1/admin/stats')).json<AdminStats>();
    expect(stats.answersBySubject7d).toEqual([
      { subject: 'anglais', answers: 2 },
      { subject: 'maths', answers: 1 },
    ]);
  });

  it('courbes sur 30 jours : comptes créés et abonnements actifs, agrégés', async () => {
    const db = t.database.db;
    await db.update(accounts).set({ createdAt: new Date('2026-11-18T10:00:00Z') });
    await db.delete(subscriptions);
    const [fam] = await db.select({ id: accounts.familyId }).from(accounts).limit(1);
    await db.insert(subscriptions).values({
      familyId: fam?.id ?? '',
      offer: 'famille-annee',
      status: 'payee',
      amountCents: 2499,
      currency: 'eur',
      periodEnd: '2026-11-19',
      provider: 'simulateur',
      paidAt: new Date('2026-11-17T09:00:00Z'),
    });
    const res = await admin.inject('/api/v1/admin/trends');
    expect(res.statusCode).toBe(200);
    const trends = res.json<AdminTrends>();
    expect(trends.day).toBe('2026-11-20');
    expect(trends.accountsByDay).toHaveLength(30);
    expect(trends.accountsByDay.at(-1)?.day).toBe('2026-11-20');
    expect(trends.accountsByDay[0]?.day).toBe('2026-10-22');
    const at = (rows: { day: string; count: number }[], day: string) => rows.find((r) => r.day === day)?.count;
    expect(at(trends.accountsByDay, '2026-11-18')).toBe(1);
    expect(at(trends.accountsByDay, '2026-11-19')).toBe(0);
    expect(at(trends.activeSubscriptionsByDay!, '2026-11-16')).toBe(0);
    expect(at(trends.activeSubscriptionsByDay!, '2026-11-18')).toBe(1);
    expect(at(trends.activeSubscriptionsByDay!, '2026-11-20')).toBe(0);
    expect(trends.activeByOffer).toEqual([{ offer: 'famille-annee', count: 0 }]);
    expect(trends.revenueCents).toBe(2499);
    expect(trends.paymentProviders).toEqual(['simulateur']);
    expect(res.body).not.toContain('@');
    expect(res.body).not.toContain(fam?.id ?? 'x');
  });

  /** Famille + compte + profil créés à une date donnée (cohortes d'activation/rétention). */
  const familyAt = async (createdAt: Date) => {
    const db = t.database.db;
    const [fam] = await db.insert(families).values({ createdAt }).returning({ id: families.id });
    await db.insert(accounts).values({ familyId: fam!.id, createdAt });
    const [prof] = await db
      .insert(profiles)
      .values({ familyId: fam!.id, name: 'Enfant Test', avatar: { style: 'portrait', seed: '01' }, createdAt })
      .returning({ id: profiles.id });
    return { familyId: fam!.id, profileId: prof!.id };
  };

  const sessionAt = async (profileId: string, startedAt: Date) => {
    await t.database.db.insert(sessions).values({
      profileId,
      mode: 'entrainement',
      subject: 'maths',
      chapterId: 'm5-calcul',
      startedAt,
      finishedAt: startedAt,
    });
  };

  it('tableau de bord commercial : inscriptions, activation 48 h, rétention 7 jours, conversion, revenus, coûts', async () => {
    const db = t.database.db;
    // Compte de la famille de test : créé il y a 10 jours (jour J = 2026-11-20, horloge fixée).
    await db.update(accounts).set({ createdAt: new Date('2026-11-10T12:00:00Z') });
    const [defaultAccount] = await db.select().from(accounts).limit(1);
    const [defaultProfile] = await db.select({ id: profiles.id }).from(profiles).limit(1);
    await familyAt(new Date('2026-11-19T13:00:00Z')); // 23 h : hors cohorte 48 h
    await familyAt(new Date('2026-11-20T11:00:00Z')); // 1 h : hors cohorte
    const d = await familyAt(new Date('2026-11-05T12:00:00Z')); // 15 jours : cohortes 48 h et 7 j
    // A a joué dans les 48 h (activation) et au jour 2 (rétention) ; D a joué aujourd'hui seulement.
    await sessionAt(defaultProfile!.id, new Date('2026-11-10T13:00:00Z'));
    await sessionAt(defaultProfile!.id, new Date('2026-11-12T13:00:00Z'));
    await sessionAt(d.profileId, new Date('2026-11-20T10:00:00Z'));
    await db.delete(subscriptions);
    const sub = (status: 'payee' | 'remboursee', amountCents: number, paidAt: string, periodEnd: string) => ({
      familyId: defaultAccount!.familyId,
      offer: 'famille-annee' as const,
      status,
      amountCents,
      currency: 'eur',
      periodEnd,
      provider: 'simulateur' as const,
      paidAt: new Date(paidAt),
    });
    await db.insert(subscriptions).values([
      sub('payee', 2499, '2026-11-15T10:00:00Z', '2027-08-31'),
      sub('payee', 2499, '2026-10-05T10:00:00Z', '2026-11-19'), // expiré : revenu, plus actif
      sub('remboursee', 2499, '2026-11-16T10:00:00Z', '2027-08-31'),
    ]);
    await db.insert(operatingCosts).values([
      { month: '2026-11', label: 'hébergement', amountCents: 4900 },
      { month: '2026-11', label: 'outils', amountCents: 1000 },
      { month: '2026-10', label: 'hébergement', amountCents: 4900 },
    ]);
    const res = await admin.inject('/api/v1/admin/business');
    expect(res.statusCode).toBe(200);
    const business = res.json<AdminBusiness>();
    expect(business).toMatchObject({
      day: '2026-11-20',
      accountsTotal: 4,
      accounts7d: 2,
      accounts30d: 4,
      activation: { measured: 2, activated: 1, rate: 0.5 },
      retention: { measured: 2, retained: 1, rate: 0.5 },
      conversion: { families: 4, paying: 1, rate: 0.25 },
      revenueCents: 4998,
      revenueMonthCents: 2499,
      refundedCents: 2499,
      costsMonthCents: 5900,
      costsTotalCents: 10800,
      costsByMonth: [
        { month: '2026-11', amountCents: 5900 },
        { month: '2026-10', amountCents: 4900 },
      ],
      marginCents: 4998 - 10800,
    });
    // Agrégats seulement : aucune donnée personnelle dans la réponse.
    expect(res.body).not.toContain('@');
    expect(res.body).not.toContain(defaultAccount!.id);
    expect(res.body).not.toContain('Enfant');
  });

  it('tableau de bord commercial : sans cohorte mesurable, les taux sont null', async () => {
    const business = (await admin.inject('/api/v1/admin/business')).json<AdminBusiness>();
    expect(business.accountsTotal).toBe(1);
    expect(business.activation).toEqual({ measured: 0, activated: 0, rate: null });
    expect(business.retention).toEqual({ measured: 0, retained: 0, rate: null });
    // La famille de test est abonnée (harnais) : conversion complète.
    expect(business.conversion).toEqual({ families: 1, paying: 1, rate: 1 });
  });

  it('coûts d’exploitation : saisie idempotente (mois + poste), liste du plus récent, corps validé', async () => {
    const post = (payload: object) => admin.inject({ method: 'POST', url: '/api/v1/admin/costs', payload });
    expect((await post({ month: '2026-13', label: 'x', amountCents: 100 })).statusCode).toBe(400);
    expect((await post({ month: '2026-11', label: 'x', amountCents: 0 })).statusCode).toBe(400);
    expect((await post({ month: '2026-11', label: '', amountCents: 100 })).statusCode).toBe(400);
    const first = await post({ month: '2026-11', label: 'hébergement', amountCents: 4900 });
    expect(first.statusCode).toBe(200);
    expect(first.json<OperatingCost>()).toMatchObject({ month: '2026-11', label: 'hébergement', amountCents: 4900 });
    // Même mois et même poste : le montant est mis à jour, pas dupliqué.
    const again = await post({ month: '2026-11', label: 'hébergement', amountCents: 5200 });
    expect(again.statusCode).toBe(200);
    expect(again.json<OperatingCost>().amountCents).toBe(5200);
    await post({ month: '2026-10', label: 'hébergement', amountCents: 4900 });
    const list = (await admin.inject('/api/v1/admin/costs')).json<OperatingCost[]>();
    expect(list.map((c) => [c.month, c.label, c.amountCents])).toEqual([
      ['2026-11', 'hébergement', 5200],
      ['2026-10', 'hébergement', 4900],
    ]);
    expect(list).toHaveLength(2);
  });

  it('anomalies : gain impossible, réponses éclair, solde hors norme ; une partie normale ne sort pas', async () => {
    await session(25);
    expect((await admin.inject('/api/v1/admin/anomalies')).json<Anomaly[]>()).toEqual([]);
    const id = await session(ANOMALY_THRESHOLDS.sessionCoins + 112);
    await t.database.db.insert(attempts).values(Array.from({ length: 20 }, () => answer(id, 300)));
    await t.database.db.update(profiles).set({ diamonds: 999 }).where(eq(profiles.id, profile.id));
    const rules = (await admin.inject('/api/v1/admin/anomalies')).json<Anomaly[]>();
    expect(rules.map((a) => a.rule).sort()).toEqual(['gain-de-serie', 'reponses-eclair', 'solde-hors-norme']);
    expect(rules.find((a) => a.rule === 'gain-de-serie')?.detail).toBe(
      '412 pièces en une partie ; maximum attendu 300',
    );
    expect(rules.every((a) => a.profileId === profile.id)).toBe(true);
  });

  it('points faibles anonymes : notions les plus ratées (au moins 10 réponses), sans nom d’enfant', async () => {
    const id = await session();
    await t.database.db
      .insert(attempts)
      .values([
        ...Array.from({ length: 10 }, (_, i) => answer(id, 8000, i < 3, 'm5-carres')),
        ...Array.from({ length: 10 }, (_, i) => answer(id, 8000, i < 8, 'm5-tables')),
        ...Array.from({ length: 4 }, () => answer(id, 8000, false, 'm5-priorites')),
      ]);
    const res = await admin.inject('/api/v1/admin/weak-skills');
    expect(res.json<WeakSkillStat[]>()).toEqual([
      { skillId: 'm5-carres', answers: 10, errors: 7, players: 1 },
      { skillId: 'm5-tables', answers: 10, errors: 2, players: 1 },
    ]);
    expect(res.body).not.toContain(profile.name);
  });

  it('erreurs récentes regroupées par message, avec leur nombre', async () => {
    await t.http.inject('/api/v1/boom');
    await t.http.inject('/api/v1/boom');
    const errors = (await admin.inject('/api/v1/admin/errors')).json<AdminError[]>();
    expect(errors).toContainEqual(expect.objectContaining({ source: 'server', message: 'panne de test', count: 2 }));
  });

  it('réponses envoyées une seule fois : aucune erreur après les courbes et les chiffres', async () => {
    for (const url of ['/api/v1/admin/trends', '/api/v1/admin/stats']) {
      expect((await admin.inject(url)).statusCode).toBe(200);
    }
    // Un second envoi aurait lieu juste après la réponse : on lui laisse le temps de se produire.
    await new Promise((resolve) => setTimeout(resolve, 100));
    const errors = (await admin.inject('/api/v1/admin/errors')).json<AdminError[]>();
    expect(errors.filter((e) => e.message.includes('headers'))).toEqual([]);
  });

  it('message nettoyé : jamais les paramètres d’une requête SQL', () => {
    expect(cleanMessage('Failed query: select 1 where name = $1\nparams: Léa')).toBe(
      'Failed query: select 1 where name = $1',
    );
  });
});
