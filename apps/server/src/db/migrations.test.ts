import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { sql } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import { openDatabase, type Database } from './client.ts';
import { assertSchemaUpToDate, runMigrations, schemaStatus } from './migrations.ts';
import { MIGRATIONS_DIR } from '../testing/harness.ts';
import { profiles, sessions, skillStates } from './schema.ts';

let database: Database | null = null;
afterEach(async () => {
  await database?.close();
  database = null;
});

describe('migrations', () => {
  it('une base neuve n’est pas à jour : le serveur refuse de démarrer', async () => {
    database = await openDatabase('pglite://memory');
    const status = await schemaStatus(database, MIGRATIONS_DIR);
    expect(status).toMatchObject({ upToDate: false, applied: 0 });
    expect(status.expected).toBeGreaterThan(0);
    await expect(assertSchemaUpToDate(database, MIGRATIONS_DIR)).rejects.toThrow(/db:migrate/);
  });

  it('migre, puis la base est à jour ; relancer ne fait rien (idempotent)', async () => {
    database = await openDatabase('pglite://memory');
    await runMigrations(database, MIGRATIONS_DIR);
    const first = await schemaStatus(database, MIGRATIONS_DIR);
    expect(first.upToDate).toBe(true);
    expect(first.applied).toBe(first.expected);
    await runMigrations(database, MIGRATIONS_DIR);
    expect((await schemaStatus(database, MIGRATIONS_DIR)).applied).toBe(first.applied);
    await expect(assertSchemaUpToDate(database, MIGRATIONS_DIR)).resolves.toBeUndefined();
  });

  it('journal : dates strictement croissantes (sinon le migrateur saute une migration sans rien dire)', () => {
    const journal = JSON.parse(readFileSync(path.join(MIGRATIONS_DIR, 'meta', '_journal.json'), 'utf8')) as {
      entries: { tag: string; when: number }[];
    };
    for (let i = 1; i < journal.entries.length; i++) {
      const [prev, cur] = [journal.entries[i - 1], journal.entries[i]];
      expect(cur?.when, `${cur?.tag} après ${prev?.tag}`).toBeGreaterThan(prev?.when ?? 0);
    }
  });

  it('une migration sautée rend la base « pas à jour »', async () => {
    database = await openDatabase('pglite://memory');
    await runMigrations(database, MIGRATIONS_DIR);
    await database.db.execute(
      sql`delete from drizzle.__drizzle_migrations where id = (select min(id) from drizzle.__drizzle_migrations)`,
    );
    expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(false);
  });

  it('coffres : depuis une base en 0010, la colonne arrive et les séries terminées comptent un coffre', async () => {
    const dir = migrationsUpTo(11); // jusqu'à 0010
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        ('77777777-7777-4777-8777-777777777777', 'Léo', '{"style":"pixelbot","seed":"l"}', 'alex')`);
      await db.execute(sql`insert into sessions (profile_id, mode, subject, chapter_id, finished_at, answered) values
        ('77777777-7777-4777-8777-777777777777', 'entrainement', 'maths', 'm5-calcul', now(), 4),
        ('77777777-7777-4777-8777-777777777777', 'entrainement', 'maths', 'm5-calcul', null, 2),
        ('77777777-7777-4777-8777-777777777777', 'boss', 'maths', 'm5-relatifs', now(), 7)`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      const chests: unknown = await db.execute(sql`select mode, chest from sessions order by mode, chest`);
      expect(JSON.stringify(chests)).toContain('{"mode":"entrainement","chest":"commun"}');
      expect(JSON.stringify(chests).match(/"chest":"commun"/g)).toHaveLength(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('sciences : la matière physique devient sciences, notions et parties conservées', async () => {
    const dir = migrationsUpTo(23); // jusqu'à 0022
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        ('66666666-6666-4666-8666-666666666666', 'Zoé', '{"style":"portrait","seed":"03"}', 'alex')`);
      await db.execute(sql`insert into sessions (profile_id, mode, subject, chapter_id, answered, correct) values
        ('66666666-6666-4666-8666-666666666666', 'boss', 'physique', 'p4-mouvement', 9, 7),
        ('66666666-6666-4666-8666-666666666666', 'entrainement', 'maths', 'm5-calcul', 4, 4)`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      const result = await db.execute(
        sql`select subject, chapter_id, answered, correct from sessions order by chapter_id`,
      );
      expect(rows<{ subject: string; chapter_id: string; answered: number; correct: number }>(result)).toEqual([
        { subject: 'maths', chapter_id: 'm5-calcul', answered: 4, correct: 4 },
        { subject: 'sciences', chapter_id: 'p4-mouvement', answered: 9, correct: 7 },
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('avatars : les anciens avatars générés deviennent un des 25 portraits, toujours le même', async () => {
    const dir = migrationsUpTo(13); // jusqu'à 0012
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar) values
        ('88888888-8888-4888-8888-888888888888', 'Ana', '{"style":"fun-emoji","seed":"abc123"}'),
        ('99999999-9999-4999-8999-999999999999', 'Eli', '{"style":"portrait","seed":"12"}')`);
      await runMigrations(database, MIGRATIONS_DIR);
      const rows = await db
        .select({ name: profiles.name, avatar: profiles.avatar })
        .from(profiles)
        .orderBy(profiles.name);
      expect(rows[0]?.avatar.style).toBe('portrait');
      expect(rows[0]?.avatar.seed).toMatch(/^(0[1-9]|1\d|2[0-5])$/);
      expect(rows[1]?.avatar).toEqual({ style: 'portrait', seed: '12' });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('titres portés : depuis une base en 0043, profils intacts ; une ligne par profil ; retour arrière', async () => {
    const dir = migrationsUpTo(44); // jusqu'à 0043
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        ('ffffffff-1111-4111-8111-ffffffffffff', 'Léa', '{"style":"portrait","seed":"03"}', 'alex', 40)`);
      const upTo0044 = migrationsUpTo(45);
      await runMigrations(database, upTo0044);
      expect((await schemaStatus(database, upTo0044)).upToDate).toBe(true);
      rmSync(upTo0044, { recursive: true, force: true });
      const insert = sql`insert into title_choices (profile_id, belt_target, belt_tier)
        values ('ffffffff-1111-4111-8111-ffffffffffff', '5e', 'or')`;
      await db.execute(insert);
      await expect(db.execute(insert)).rejects.toThrow();
      // Une cible sans palier est refusée.
      await expect(db.execute(sql`update title_choices set insignia_target = 'maths:5e'`)).rejects.toThrow();
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0044_titres_portes.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5));
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(sql`select 1 from title_choices`)).rejects.toThrow();
      expect(rows(await db.execute(sql`select coins from profiles`))).toEqual([{ coins: 40 }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('retrait des titres portés : depuis une base en 0044, titres gagnés intacts ; retour arrière', async () => {
    const dir = migrationsUpTo(45); // jusqu'à 0044
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        ('ffffffff-2222-4222-8222-ffffffffffff', 'Léa', '{"style":"portrait","seed":"03"}', 'alex', 40)`);
      await db.execute(sql`insert into class_rewards (profile_id, grade, tier, chest)
        values ('ffffffff-2222-4222-8222-ffffffffffff', '5e', 'or', '{}')`);
      await db.execute(sql`insert into title_choices (profile_id, belt_target, belt_tier)
        values ('ffffffff-2222-4222-8222-ffffffffffff', '5e', 'or')`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      await expect(db.execute(sql`select 1 from title_choices`)).rejects.toThrow();
      expect(rows(await db.execute(sql`select tier from class_rewards`))).toEqual([{ tier: 'or' }]);
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0045_retrait_titres_portes.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5))
        .join('\n');
      await db.execute(sql.raw(rollback));
      expect(rows(await db.execute(sql`select * from title_choices`))).toEqual([]);
      expect(rows(await db.execute(sql`select coins from profiles`))).toEqual([{ coins: 40 }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('récompenses à récupérer : paliers existants récupérés, nouveaux à récupérer ; retour arrière', async () => {
    const dir = migrationsUpTo(46); // jusqu'à 0045
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        ('ffffffff-3333-4333-8333-ffffffffffff', 'Léa', '{"style":"portrait","seed":"03"}', 'alex', 40)`);
      await db.execute(sql`insert into mastery_rewards (profile_id, kind, target, tier, chest)
        values ('ffffffff-3333-4333-8333-ffffffffffff', 'chapitre', 'm5-calcul', 'or', '{}')`);
      await db.execute(sql`insert into class_rewards (profile_id, grade, tier, chest)
        values ('ffffffff-3333-4333-8333-ffffffffffff', '5e', 'or', '{}')`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      for (const table of ['mastery_rewards', 'class_rewards']) {
        const [row] = rows(
          await db.execute(
            sql.raw(`select (collected_at = obtained_at) as c, (title_at = obtained_at) as t from ${table}`),
          ),
        );
        expect(row).toEqual({ c: true, t: true });
      }
      await db.execute(sql`insert into mastery_rewards (profile_id, kind, target, tier, chest)
        values ('ffffffff-3333-4333-8333-ffffffffffff', 'chapitre', 'm5-calcul', 'bronze', '{}')`);
      expect(rows(await db.execute(sql`select collected_at from mastery_rewards where tier = 'bronze'`))).toEqual([
        { collected_at: null },
      ]);
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0046_recompenses_a_recuperer.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5));
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(sql`select collected_at from mastery_rewards`)).rejects.toThrow();
      expect(rows(await db.execute(sql`select tier from class_rewards`))).toEqual([{ tier: 'or' }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('monnaie rare renommée en diamant : solde conservé, retour arrière', async () => {
    const dir = migrationsUpTo(47); // jusqu'à 0046
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins, rubies) values
        ('ffffffff-4444-4444-8444-ffffffffffff', 'Léa', '{"style":"portrait","seed":"03"}', 'alex', 40, 7)`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      expect(rows(await db.execute(sql`select coins, diamonds from profiles`))).toEqual([{ coins: 40, diamonds: 7 }]);
      await expect(db.execute(sql`update profiles set diamonds = -1`)).rejects.toThrow();
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0047_renomme_rubis_diamant.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5));
      for (const statement of rollback) await db.execute(sql.raw(statement));
      expect(rows(await db.execute(sql`select rubies from profiles`))).toEqual([{ rubies: 7 }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('coffre de la série à ouvrir : coffres déjà accordés marqués ouverts, retour arrière', async () => {
    const dir = migrationsUpTo(48); // jusqu'à 0047
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        ('ffffffff-5555-4555-8555-ffffffffffff', 'Léa', '{"style":"portrait","seed":"03"}', 'alex')`);
      await db.execute(sql`insert into streak_chests (profile_id, cycle, days)
        values ('ffffffff-5555-4555-8555-ffffffffffff', '2026-11-30', 4)`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      expect(rows(await db.execute(sql`select (opened_at = granted_at) as o from streak_chests`))).toEqual([
        { o: true },
      ]);
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0048_coffre_serie_a_ouvrir.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5));
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(sql`select opened_at from streak_chests`)).rejects.toThrow();
      expect(rows(await db.execute(sql`select days from streak_chests`))).toEqual([{ days: 4 }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('élève autonome : depuis une base en 0015, comptes existants intacts (famille non autonome)', async () => {
    const dir = migrationsUpTo(16); // jusqu'à 0015
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into families (id) values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')`);
      await db.execute(sql`insert into accounts (family_id, email, password_hash) values
        ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'parent@exemple.fr', 'hash')`);
      await runMigrations(database, MIGRATIONS_DIR);
      const rows = JSON.stringify(
        await db.execute(
          sql`select f.autonomous, a.email, a.recovery_hash from accounts a join families f on f.id = a.family_id`,
        ),
      );
      expect(rows).toContain('"autonomous":false');
      expect(rows).toContain('"email":"parent@exemple.fr"');
      // Un compte sans e-mail ni mot de passe est désormais possible (élève autonome).
      await db.execute(
        sql`insert into families (id, autonomous) values ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', true)`,
      );
      await db.execute(
        sql`insert into accounts (family_id, recovery_hash) values ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'h')`,
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('suppression des recommandations : depuis une base en 0020, profils intacts ; le retour arrière recrée la table vide', async () => {
    const dir = migrationsUpTo(21); // jusqu'à 0020 : la table existe encore
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        ('aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa', 'Léa', '{"style":"pixelbot","seed":"l"}', 'alex')`);
      await db.execute(sql`insert into recommendations (profile_id, skill_id, note)
        values ('aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa', 'm5-tables', 'Courage !')`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      await expect(db.execute(sql`select 1 from recommendations`)).rejects.toThrow();
      expect(await db.select().from(profiles)).toHaveLength(1);
      // Retour arrière documenté dans la migration (lignes commentées « --   ») : table recréée, vide.
      const file = readFileSync(path.join(MIGRATIONS_DIR, '0021_suppression_recommandations.sql'), 'utf8');
      const rollback = file
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5))
        .join('\n');
      for (const statement of rollback.split(';').filter((q) => q.trim())) await db.execute(sql.raw(statement));
      expect(await db.execute(sql`select count(*)::int as n from recommendations`)).toMatchObject({
        rows: [{ n: 0 }],
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('sentiment de fin de séance : depuis une base en 0028, parties intactes ; bornes et retour arrière', async () => {
    const dir = migrationsUpTo(29); // jusqu'à 0028
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        ('aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa', 'Léa', '{"style":"pixelbot","seed":"l"}', 'alex')`);
      await db.execute(sql`insert into sessions (profile_id, mode, subject, chapter_id)
        values ('aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa', 'entrainement', 'maths', 'm5-calcul')`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      expect(await db.select({ feeling: sessions.feeling }).from(sessions)).toEqual([{ feeling: null }]);
      await db.execute(sql`update sessions set feeling = 3`);
      await expect(db.execute(sql`update sessions set feeling = 4`)).rejects.toThrow();
      const file = readFileSync(path.join(MIGRATIONS_DIR, '0029_sentiment_de_capacite.sql'), 'utf8');
      const rollback = file
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5))
        .join('\n');
      for (const statement of rollback.split(';').filter((q) => q.trim())) await db.execute(sql.raw(statement));
      expect(rows<{ n: number }>(await db.execute(sql`select count(*)::int as n from sessions`))).toEqual([{ n: 1 }]);
      await expect(db.execute(sql`select feeling from sessions`)).rejects.toThrow();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('records des défis : depuis une base en 0032, progression intacte ; retour arrière', async () => {
    const dir = migrationsUpTo(33); // jusqu'à 0032
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        ('cccccccc-1111-4111-8111-cccccccccccc', 'Léa', '{"style":"pixelbot","seed":"l"}', 'alex', 40)`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      await db.execute(sql`insert into defi_records (profile_id, mode, subject, grade, points)
        values ('cccccccc-1111-4111-8111-cccccccccccc', 'chrono', 'maths', '5e', 120)`);
      const file = readFileSync(path.join(MIGRATIONS_DIR, '0033_records_des_defis.sql'), 'utf8');
      const rollback = file
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5));
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(sql`select 1 from defi_records`)).rejects.toThrow();
      expect(rows(await db.execute(sql`select coins from profiles`))).toEqual([{ coins: 40 }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('choix du héros : profils existants considérés comme ayant choisi, pas les nouveaux ; retour arrière', async () => {
    const dir = migrationsUpTo(38); // jusqu'à 0037
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        ('dddddddd-1111-4111-8111-dddddddddddd', 'Ana', '{"style":"portrait","seed":"03"}', 'alex')`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        ('eeeeeeee-1111-4111-8111-eeeeeeeeeeee', 'Zoé', '{"style":"portrait","seed":"04"}', 'lina')`);
      const chosen = sql`select name, hero_chosen from profiles order by name`;
      expect(rows(await db.execute(chosen))).toEqual([
        { name: 'Ana', hero_chosen: true },
        { name: 'Zoé', hero_chosen: false },
      ]);
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0038_choix_heros.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5));
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(chosen)).rejects.toThrow();
      expect(rows(await db.execute(sql`select name from profiles`))).toHaveLength(2);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('connexion par le portail : depuis une base en 0029, comptes intacts ; retour arrière', async () => {
    const dir = migrationsUpTo(30); // jusqu'à 0029
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into families (id) values ('bbbbbbbb-1111-4111-8111-bbbbbbbbbbbb')`);
      await db.execute(sql`insert into accounts (family_id, email)
        values ('bbbbbbbb-1111-4111-8111-bbbbbbbbbbbb', 'parent@famille.test')`);
      await runMigrations(database, MIGRATIONS_DIR);
      const linked = sql`select email, portal_linked_at from accounts`;
      expect(rows(await db.execute(linked))).toEqual([{ email: 'parent@famille.test', portal_linked_at: null }]);
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0030_connexion_portail.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5));
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(linked)).rejects.toThrow();
      expect(rows(await db.execute(sql`select email from accounts`))).toEqual([{ email: 'parent@famille.test' }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('épreuve du chapitre : depuis une base en 0019, parties intactes ; une seule récompense ; retour arrière', async () => {
    const dir = migrationsUpTo(20); // jusqu'à 0019
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        ('aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa', 'Léa', '{"style":"pixelbot","seed":"l"}', 'alex')`);
      await db.execute(sql`insert into sessions (profile_id, mode, subject, chapter_id)
        values ('aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa', 'entrainement', 'maths', 'm5-calcul')`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      // Les parties existantes ne sont pas des épreuves.
      const rows = await db.select({ epreuve: sessions.epreuve }).from(sessions);
      expect(rows).toEqual([{ epreuve: false }]);
      await db.execute(sql`insert into chapter_rewards (profile_id, chapter_id)
        values ('aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa', 'm5-calcul')`);
      // Un chapitre ne se récompense qu'une fois par profil.
      await expect(
        db.execute(sql`insert into chapter_rewards (profile_id, chapter_id)
          values ('aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa', 'm5-calcul')`),
      ).rejects.toThrow();
      // Retour arrière documenté dans la migration : le reste des données est intact.
      await db.execute(sql`drop table "chapter_rewards"`);
      await db.execute(sql`alter table "sessions" drop column "epreuve"`);
      expect(await db.select().from(profiles)).toHaveLength(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('médailles déjà obtenues : inscrites sans coffre ; progression intacte ; retour arrière', async () => {
    const dir = migrationsUpTo(35); // jusqu'à 0034
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        ('dddddddd-1111-4111-8111-dddddddddddd', 'Léa', '{"style":"pixelbot","seed":"l"}', 'alex', 40)`);
      await db.execute(sql`insert into skill_states (profile_id, skill_id, recent, best_series) values
        ('dddddddd-1111-4111-8111-dddddddddddd', 'm5-tables', '[]', 5),
        ('dddddddd-1111-4111-8111-dddddddddddd', 'm5-disque', '[]', 2)`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      const paid = sql`select skill_id, medal from medal_rewards order by medal`;
      expect(rows(await db.execute(paid))).toEqual(
        ['argent', 'bronze', 'or'].map((medal) => ({ skill_id: 'm5-tables', medal })),
      );
      expect(rows(await db.execute(sql`select coins from profiles`))).toEqual([{ coins: 40 }]);
      await db.execute(sql`drop table "medal_rewards"`);
      await expect(db.execute(paid)).rejects.toThrow();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('maîtrise : depuis une base en 0038, progression intacte, un palier unique ; retour arrière', async () => {
    const dir = migrationsUpTo(39); // jusqu'à 0038
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        ('ffffffff-1111-4111-8111-ffffffffffff', 'Léa', '{"style":"pixelbot","seed":"l"}', 'alex', 40)`);
      await db.execute(sql`insert into skill_states (profile_id, skill_id, recent, best_series) values
        ('ffffffff-1111-4111-8111-ffffffffffff', 'm5-tables', '[]', 5)`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      expect(rows(await db.execute(sql`select coins from profiles`))).toEqual([{ coins: 40 }]);
      const won = sql`insert into mastery_rewards (profile_id, kind, target, tier, chest)
        values ('ffffffff-1111-4111-8111-ffffffffffff', 'chapitre', 'm5-calcul', 'bronze', '{}')`;
      await db.execute(won);
      await expect(db.execute(won)).rejects.toThrow();
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0039_coffres_de_maitrise.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5));
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(sql`select * from mastery_rewards`)).rejects.toThrow();
      expect(await db.select().from(skillStates)).toHaveLength(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('récompenses de classe : depuis une base en 0041, paliers intacts, un seul par classe ; retour arrière', async () => {
    const dir = migrationsUpTo(42); // jusqu'à 0041
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        ('ffffffff-2222-4222-8222-ffffffffffff', 'Léa', '{"style":"pixelbot","seed":"l"}', 'alex', 40)`);
      await db.execute(sql`insert into mastery_rewards (profile_id, kind, target, tier, chest)
        values ('ffffffff-2222-4222-8222-ffffffffffff', 'matiere', 'maths:5e', 'bronze', '{}')`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      const won = sql`insert into class_rewards (profile_id, grade, tier, chest)
        values ('ffffffff-2222-4222-8222-ffffffffffff', '5e', 'bronze', '{}')`;
      await db.execute(won);
      await expect(db.execute(won)).rejects.toThrow();
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0042_recompenses_de_classe.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5));
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(sql`select * from class_rewards`)).rejects.toThrow();
      expect(rows(await db.execute(sql`select tier from mastery_rewards`))).toEqual([{ tier: 'bronze' }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('usages : depuis une base en 0035, parties sans catégorie, familles acceptantes ; retour arrière', async () => {
    const dir = migrationsUpTo(36); // jusqu'à 0035
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into families (id) values ('eeeeeeee-1111-4111-8111-eeeeeeeeeeee')`);
      await db.execute(sql`insert into profiles (id, name, avatar, hero, family_id) values
        ('eeeeeeee-2222-4222-8222-eeeeeeeeeeee', 'Léa', '{"style":"pixelbot","seed":"l"}', 'alex',
         'eeeeeeee-1111-4111-8111-eeeeeeeeeeee')`);
      await db.execute(sql`insert into sessions (profile_id, mode, subject, chapter_id)
        values ('eeeeeeee-2222-4222-8222-eeeeeeeeeeee', 'entrainement', 'maths', 'm5-calcul')`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      const state = sql`select f.usage_stats, s.device_type, s.device_system, s.device_installed
        from sessions s join profiles p on p.id = s.profile_id join families f on f.id = p.family_id`;
      expect(rows(await db.execute(state))).toEqual([
        { usage_stats: true, device_type: null, device_system: null, device_installed: null },
      ]);
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0036_usages_appareil.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5));
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(state)).rejects.toThrow();
      expect(rows(await db.execute(sql`select count(*)::int as n from sessions`))).toEqual([{ n: 1 }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('rendez-vous du jour : depuis une base en 0036, rien de touché ; un tirage par jour, cascade, retour arrière', async () => {
    const dir = migrationsUpTo(37); // jusqu'à 0036
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        ('ffffffff-1111-4111-8111-ffffffffffff', 'Léa', '{"style":"pixelbot","seed":"l"}', 'alex', 40)`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      expect(rows(await db.execute(sql`select coins from profiles`))).toEqual([{ coins: 40 }]);
      const draw = sql`insert into daily_quests (profile_id, day, quests) values
        ('ffffffff-1111-4111-8111-ffffffffffff', '2026-11-30', '["seul"]')`;
      await db.execute(draw);
      await expect(db.execute(draw)).rejects.toThrow();
      await db.execute(sql`delete from profiles`);
      const count = sql`select count(*)::int as n from daily_quests`;
      expect(rows(await db.execute(count))).toEqual([{ n: 0 }]);
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0037_rendez_vous_du_jour.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5));
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(count)).rejects.toThrow();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('coffre de flamme : depuis une base en 0039, rien de touché ; un par semaine, cascade, retour arrière', async () => {
    const dir = migrationsUpTo(40); // jusqu'à 0039
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        ('abababab-1111-4111-8111-abababababab', 'Léa', '{"style":"pixelbot","seed":"l"}', 'alex', 40)`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      expect(rows(await db.execute(sql`select coins from profiles`))).toEqual([{ coins: 40 }]);
      const open = sql`insert into fire_chests (profile_id, week) values
        ('abababab-1111-4111-8111-abababababab', '2026-11-30')`;
      await db.execute(open);
      await expect(db.execute(open)).rejects.toThrow();
      await db.execute(sql`delete from profiles`);
      const count = sql`select count(*)::int as n from fire_chests`;
      expect(rows(await db.execute(count))).toEqual([{ n: 0 }]);
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0040_coffre_de_flamme.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5));
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(count)).rejects.toThrow();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('étapes du feu : depuis une base en 0040 ; une fois par semaine et étape, cascade et retour arrière', async () => {
    const dir = migrationsUpTo(41); // jusqu'à 0040
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        ('cdcdcdcd-1111-4111-8111-cdcdcdcdcdcd', 'Léa', '{"style":"pixelbot","seed":"l"}', 'alex', 40)`);
      await db.execute(sql`insert into fire_chests (profile_id, week) values
        ('cdcdcdcd-1111-4111-8111-cdcdcdcdcdcd', '2026-11-30')`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      expect(rows(await db.execute(sql`select coins from profiles`))).toEqual([{ coins: 40 }]);
      expect(rows(await db.execute(sql`select count(*)::int as n from fire_chests`))).toEqual([{ n: 1 }]);
      const grant = (days: number) =>
        db.execute(sql`insert into fire_steps (profile_id, week, days) values
          ('cdcdcdcd-1111-4111-8111-cdcdcdcdcdcd', '2026-11-30', ${days})`);
      await grant(2);
      await grant(7);
      await expect(grant(2)).rejects.toThrow();
      await db.execute(sql`delete from profiles`);
      const count = sql`select count(*)::int as n from fire_steps`;
      expect(rows(await db.execute(count))).toEqual([{ n: 0 }]);
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0041_etapes_du_feu.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5));
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(count)).rejects.toThrow();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('série de feu : depuis une base en 0042, l’ancien feu reste acquis ; un coffre par cycle et rang, retour arrière', async () => {
    const dir = migrationsUpTo(43); // jusqu'à 0042
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        ('efefefef-1111-4111-8111-efefefefefef', 'Léa', '{"style":"pixelbot","seed":"l"}', 'alex', 40)`);
      await db.execute(sql`insert into fire_chests (profile_id, week) values
        ('efefefef-1111-4111-8111-efefefefefef', '2026-11-30')`);
      await db.execute(sql`insert into fire_steps (profile_id, week, days) values
        ('efefefef-1111-4111-8111-efefefefefef', '2026-11-30', 2)`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      expect(rows(await db.execute(sql`select coins from profiles`))).toEqual([{ coins: 40 }]);
      for (const table of ['fire_chests', 'fire_steps']) {
        expect(rows(await db.execute(sql.raw(`select count(*)::int as n from ${table}`)))).toEqual([{ n: 1 }]);
      }
      const grant = (days: number) =>
        db.execute(sql`insert into streak_chests (profile_id, cycle, days) values
          ('efefefef-1111-4111-8111-efefefefefef', '2026-12-01', ${days})`);
      await grant(4);
      await grant(7);
      await expect(grant(4)).rejects.toThrow();
      await db.execute(sql`delete from profiles`);
      const count = sql`select count(*)::int as n from streak_chests`;
      expect(rows(await db.execute(count))).toEqual([{ n: 0 }]);
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0043_serie_de_feu.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5));
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(count)).rejects.toThrow();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('récompenses de duel : depuis une base en 0031 ; une ligne par jour, cascade et retour arrière', async () => {
    const dir = migrationsUpTo(32); // jusqu'à 0031
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        ('aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa', 'Léa', '{"style":"pixelbot","seed":"l"}', 'alex')`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      const claim = (day: string) =>
        db.execute(sql`insert into duel_daily_rewards (profile_id, day)
          values ('aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa', ${day})`);
      await claim('2026-11-30');
      await expect(claim('2026-11-30')).rejects.toThrow();
      await claim('2026-12-01');
      const first = await db.execute(sql`select min(rewarded)::int as r from duel_daily_rewards`);
      expect(JSON.stringify(first)).toContain('"r":1');
      await db.execute(sql`delete from profiles`);
      const left = await db.execute(sql`select count(*)::int as n from duel_daily_rewards`);
      expect(JSON.stringify(left)).toContain('"n":0');
      // Retour arrière documenté dans la migration.
      await db.execute(sql`drop table "duel_daily_rewards"`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('arène d’évaluation : depuis une base en 0021, rien n’est perdu ; contraintes, cascade et retour arrière', async () => {
    const dir = migrationsUpTo(22); // jusqu'à 0021
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      const leo = 'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa';
      const ana = 'bbbbbbbb-2222-4222-8222-bbbbbbbbbbbb';
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        (${leo}, 'Léo', '{"style":"pixelbot","seed":"l"}', 'alex'),
        (${ana}, 'Ana', '{"style":"pixelbot","seed":"a"}', 'lina')`);
      await db.execute(sql`insert into sessions (profile_id, mode, subject, chapter_id)
        values (${leo}, 'entrainement', 'maths', 'm5-calcul')`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      expect(await db.select().from(sessions)).toHaveLength(1);

      const session = async (profile: string) =>
        rows<{ id: string }>(
          await db.execute(sql`insert into sessions (profile_id, mode, subject, chapter_id)
            values (${profile}, 'evaluation', 'maths', 'ref-maths-5e') returning id`),
        )[0]?.id;
      const evaluation = async (profile: string, status = 'en-cours') => {
        const sessionId = await session(profile);
        return rows<{ id: string }>(
          await db.execute(sql`insert into evaluations
            (profile_id, session_id, subject, kind, profile_grade, referential_grade, referential_version, school_year, status)
            values (${profile}, ${sessionId}, 'maths', 'origines', '5e', '6e', 1, 2026, ${status}) returning id`),
        )[0]?.id;
      };
      const first = await evaluation(leo);
      // Une seule épreuve ouverte par profil et par matière ; une terminée ne bloque pas ; un autre profil non plus.
      await expect(evaluation(leo)).rejects.toThrow();
      await expect(evaluation(leo, 'terminee')).resolves.toBeTruthy();
      await expect(evaluation(ana)).resolves.toBeTruthy();
      // Bornes et vocabulaire refusés par la base.
      await expect(db.execute(sql`update evaluations set mastery = 101 where id = ${first}`)).rejects.toThrow();
      await expect(db.execute(sql`update evaluations set kind = 'autre' where id = ${first}`)).rejects.toThrow();
      await db.execute(sql`insert into evaluation_competences (evaluation_id, competence_id, role, domain, essential, state)
        values (${first}, 'm6-fractions', 'score', 'nombres', true, 'maitrisee')`);
      await expect(
        db.execute(sql`insert into evaluation_competences (evaluation_id, competence_id, role, domain, essential, state)
          values (${first}, 'm6-fractions', 'score', 'nombres', true, 'maitrisee')`),
      ).rejects.toThrow();
      await expect(
        db.execute(sql`insert into evaluation_competences (evaluation_id, competence_id, role, domain, essential, state)
          values (${first}, 'm6-calcul', 'score', 'nombres', true, 'inconnu')`),
      ).rejects.toThrow();
      await db.execute(sql`insert into studied_chapters (profile_id, school_year, chapter_id, status)
        values (${leo}, 2026, 'm5-calcul', 'vu')`);
      await expect(
        db.execute(sql`insert into studied_chapters (profile_id, school_year, chapter_id, status)
          values (${leo}, 2026, 'm5-calcul', 'pas-vu')`),
      ).rejects.toThrow();

      // L'effacement d'un profil emporte ses épreuves, résultats et déclarations.
      await db.execute(sql`delete from profiles where id = ${leo}`);
      const left = await db.execute(
        sql`select (select count(*)::int from evaluations) as e, (select count(*)::int from evaluation_competences) as c,
          (select count(*)::int from studied_chapters) as s`,
      );
      expect(left).toMatchObject({ rows: [{ e: 1, c: 0, s: 0 }] });

      // Retour arrière documenté dans l'en-tête de la migration : le reste des données est intact.
      const file = readFileSync(path.join(MIGRATIONS_DIR, '0022_arene_evaluation.sql'), 'utf8');
      const rollback = file
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5))
        .join('\n');
      for (const statement of rollback.split(';').filter((q) => q.trim())) await db.execute(sql.raw(statement));
      await expect(db.execute(sql`select 1 from evaluations`)).rejects.toThrow();
      expect(await db.select().from(profiles)).toHaveLength(1);
      expect(await db.select({ mode: sessions.mode }).from(sessions)).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('refuse une URL de base inconnue', async () => {
    await expect(openDatabase('mysql://x')).rejects.toThrow(/DATABASE_URL/);
  });

  it('mise à jour d’une base de la bêta : profils et progression conservés, sans famille', async () => {
    // Base telle qu'en production avant les comptes : seulement la 1re migration.
    const dir = migrationsUpTo(1);
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, coins, xp)
        values ('11111111-1111-4111-8111-111111111111', 'Léa', '{"style":"pixelbot","seed":"l"}', 120, 340)`);
      await db.execute(sql`insert into skill_states (profile_id, skill_id, stage, recent)
        values ('11111111-1111-4111-8111-111111111111', 'm5-tables', 2, '[true,true]')`);

      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      const rows = await db
        .select({ name: profiles.name, coins: profiles.coins, xp: profiles.xp, familyId: profiles.familyId })
        .from(profiles);
      expect(rows).toEqual([{ name: 'Léa', coins: 120, xp: 340, familyId: null }]);
      expect(await db.select().from(skillStates)).toHaveLength(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('suppression du QG : cosmétiques achetés remboursés (pièces et diamants), tables supprimées', async () => {
    const dir = migrationsUpTo(8); // jusqu'à 0007_qg
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, coins, rubies)
        values ('22222222-2222-4222-8222-222222222222', 'Tom', '{"style":"pixelbot","seed":"t"}', 100, 1)`);
      await db.execute(sql`insert into owned_cosmetics (profile_id, cosmetic) values
        ('22222222-2222-4222-8222-222222222222', 'fond-nuit'),
        ('22222222-2222-4222-8222-222222222222', 'cadre-feu')`);
      await db.execute(sql`insert into hq_layouts (profile_id, layout)
        values ('22222222-2222-4222-8222-222222222222', '{}')`);

      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      const [tom] = await db.select({ coins: profiles.coins, diamonds: profiles.diamonds }).from(profiles);
      // fond-nuit : 2 diamants ; cadre-feu : 300 pièces.
      expect(tom).toEqual({ coins: 400, diamonds: 3 });
      const tables: unknown = await db.execute(
        sql`select table_name from information_schema.tables where table_name in ('hq_layouts', 'owned_cosmetics')`,
      );
      expect(JSON.stringify(tables)).not.toMatch(/hq_layouts|owned_cosmetics/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('refonte des héros : Pixel, Tao, Ayla deviennent Alex ; collection nettoyée', async () => {
    const dir = migrationsUpTo(9); // jusqu'à 0008
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        ('33333333-3333-4333-8333-333333333333', 'Noé', '{"style":"pixelbot","seed":"n"}', 'pixel'),
        ('44444444-4444-4444-8444-444444444444', 'Ana', '{"style":"pixelbot","seed":"a"}', 'lina')`);
      await db.execute(sql`insert into owned_heroes (profile_id, hero, source) values
        ('33333333-3333-4333-8333-333333333333', 'pixel', 'depart'),
        ('33333333-3333-4333-8333-333333333333', 'lina', 'coffre'),
        ('44444444-4444-4444-8444-444444444444', 'lina', 'depart')`);

      const upTo0009 = migrationsUpTo(10);
      await runMigrations(database, upTo0009);
      rmSync(upTo0009, { recursive: true, force: true });
      const heroes = await db
        .select({ name: profiles.name, hero: profiles.hero })
        .from(profiles)
        .orderBy(profiles.name);
      expect(heroes).toEqual([
        { name: 'Ana', hero: 'lina' },
        { name: 'Noé', hero: 'alex' },
      ]);
      const owned: unknown = await db.execute(sql`select profile_id, hero from owned_heroes order by profile_id, hero`);
      expect(JSON.stringify(owned)).not.toContain('pixel');
      expect(JSON.stringify(owned).match(/"hero":"alex"/g)).toHaveLength(1);
      expect(JSON.stringify(owned).match(/"hero":"lina"/g)).toHaveLength(2);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('héros débloqués : chaque profil possède Alex et Lina, le héros porté ne change pas', async () => {
    const dir = migrationsUpTo(10); // jusqu'à 0009
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        ('55555555-5555-4555-8555-555555555555', 'Zoé', '{"style":"pixelbot","seed":"z"}', 'lina'),
        ('66666666-6666-4666-8666-666666666666', 'Tom', '{"style":"pixelbot","seed":"t"}', 'alex')`);
      await db.execute(sql`insert into owned_heroes (profile_id, hero, source) values
        ('55555555-5555-4555-8555-555555555555', 'lina', 'depart'),
        ('66666666-6666-4666-8666-666666666666', 'alex', 'depart'),
        ('66666666-6666-4666-8666-666666666666', 'lina', 'coffre')`);

      await runMigrations(database, MIGRATIONS_DIR);
      const owned: unknown = await db.execute(
        sql`select p.name, o.hero, o.source from owned_heroes o join profiles p on p.id = o.profile_id order by p.name, o.hero`,
      );
      const rows = JSON.stringify(owned);
      for (const expected of [
        '{"name":"Tom","hero":"alex","source":"depart"}',
        '{"name":"Tom","hero":"lina","source":"coffre"}',
        '{"name":"Zoé","hero":"alex","source":"depart"}',
        '{"name":"Zoé","hero":"lina","source":"depart"}',
      ])
        expect(rows).toContain(expected);
      const worn = await db.select({ name: profiles.name, hero: profiles.hero }).from(profiles).orderBy(profiles.name);
      expect(worn).toEqual([
        { name: 'Tom', hero: 'alex' },
        { name: 'Zoé', hero: 'lina' },
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
  it('niveaux 1 à 5 : depuis une base en 0025, réponses conservées ; 4 et 5 acceptés, 6 refusé ; retour arrière', async () => {
    const dir = migrationsUpTo(26); // jusqu'à 0025
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      const leo = 'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa';
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        (${leo}, 'Léo', '{"style":"pixelbot","seed":"l"}', 'alex')`);
      const session = rows<{ id: string }>(
        await db.execute(sql`insert into sessions (profile_id, mode, subject, chapter_id)
          values (${leo}, 'entrainement', 'maths', 'm5-calcul') returning id`),
      )[0]?.id;
      const attempt = (level: number) =>
        db.execute(sql`insert into attempts (session_id, profile_id, skill_id, level, seed, variant, response, correct, duration_ms, xp)
          values (${session}, ${leo}, 'm5-tables', ${level}, 1, false, '{}', true, 1000, 5)`);
      await attempt(3);
      await expect(attempt(4)).rejects.toThrow();
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      await attempt(4);
      await attempt(5);
      await expect(attempt(6)).rejects.toThrow();
      await db.execute(
        sql`insert into question_reports (kind, skill_id, level, reason) values ('question', 'm5-tables', 5, 'bug')`,
      );
      // Retour arrière documenté dans la migration, après avoir retiré les niveaux 4 et 5.
      const file = readFileSync(path.join(MIGRATIONS_DIR, '0026_niveaux_1_a_5.sql'), 'utf8');
      const rollback = file
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5))
        .join('\n');
      await db.execute(sql`delete from attempts where level > 3`);
      await db.execute(sql`delete from question_reports where level > 3`);
      for (const statement of rollback.split(';').filter((q) => q.trim())) await db.execute(sql.raw(statement));
      await expect(attempt(4)).rejects.toThrow();
      expect(await db.execute(sql`select count(*)::int as n from attempts`)).toMatchObject({ rows: [{ n: 1 }] });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('médaille de diamant (0028)', () => {
  it('les séries parfaites passent en diamant, 7 est refusé, le retour arrière les remet en or', async () => {
    const dir = migrationsUpTo(28); // jusqu'à 0027
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      const leo = 'bbbbbbbb-1111-4111-8111-bbbbbbbbbbbb';
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        (${leo}, 'Léo', '{"style":"pixelbot","seed":"l"}', 'alex')`);
      await db.execute(sql`insert into skill_states (profile_id, skill_id, recent, best_series) values
        (${leo}, 'a', '[]', 5), (${leo}, 'b', '[]', 4)`);
      const best = async () =>
        rows<{ best_series: number }>(
          await db.execute(sql`select best_series from skill_states order by skill_id`),
        ).map((r) => r.best_series);
      await runMigrations(database, MIGRATIONS_DIR);
      expect(await best()).toEqual([6, 4]);
      await expect(db.execute(sql`update skill_states set best_series = 7`)).rejects.toThrow();
      const file = readFileSync(path.join(MIGRATIONS_DIR, '0028_medaille_diamant.sql'), 'utf8');
      const rollback = file
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5))
        .join('\n');
      for (const statement of rollback.split(';').filter((q) => q.trim())) await db.execute(sql.raw(statement));
      expect(await best()).toEqual([5, 4]);
      await expect(db.execute(sql`update skill_states set best_series = 6`)).rejects.toThrow();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

/** Copie des `count` premières migrations (base d'une version antérieure). */
function migrationsUpTo(count: number): string {
  const dir = mkdtempSync(path.join(tmpdir(), 'epicademie-migrations-'));
  cpSync(MIGRATIONS_DIR, dir, { recursive: true });
  const journalPath = path.join(dir, 'meta', '_journal.json');
  const journal = JSON.parse(readFileSync(journalPath, 'utf8')) as { entries: unknown[] };
  writeFileSync(journalPath, JSON.stringify({ ...journal, entries: journal.entries.slice(0, count) }));
  return dir;
}

const rows = <T>(result: unknown): T[] => (result as { rows: T[] }).rows;

describe('rôles d’administration (0027)', () => {
  const tables = async (db: Database['db']) =>
    JSON.stringify(
      await db.execute(sql`select table_name, column_name from information_schema.columns
        where table_schema = 'public' and (table_name in ('admin_sessions', 'admin_access_events') or column_name = 'admin_sub')
        order by 1, 2`),
    );

  it('montée puis descente (retour arrière écrit dans le fichier) puis remontée, données conservées', async () => {
    const dir = migrationsUpTo(27); // jusqu'à 0026
    const after = migrationsUpTo(28); // jusqu'à 0027
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into admin_audit (operator, action, account_id)
        values ('Marie', 'consultation', '77777777-7777-4777-8777-777777777777')`);
      const before = await tables(db);
      await runMigrations(database, after);
      expect(await tables(db)).toContain('admin_sessions');
      const down = readFileSync(path.join(MIGRATIONS_DIR, '0027_administration_roles.sql'), 'utf8')
        .split('\n')
        .filter((line) => line.startsWith('--   '))
        .map((line) => line.slice(2));
      expect(down).toHaveLength(5);
      for (const statement of down) await db.execute(sql.raw(statement));
      expect(await tables(db)).toBe(before);
      expect((await schemaStatus(database, dir)).upToDate).toBe(true);
      await runMigrations(database, after);
      expect((await schemaStatus(database, after)).upToDate).toBe(true);
      expect(JSON.stringify(await db.execute(sql`select operator, admin_sub from admin_audit`))).toContain('Marie');
    } finally {
      rmSync(after, { recursive: true, force: true });
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('Pixel : depuis une base en 0049, chaque profil le possède, le héros porté ne change pas ; retour arrière', async () => {
    const dir = migrationsUpTo(50); // jusqu'à 0049
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        ('55555555-5555-4555-8555-555555555555', 'Jade', '{"style":"portrait","seed":"01"}', 'lina')`);
      await db.execute(sql`insert into owned_heroes (profile_id, hero, source) values
        ('55555555-5555-4555-8555-555555555555', 'lina', 'depart')`);
      await runMigrations(database, MIGRATIONS_DIR);
      const owned: unknown = await db.execute(sql`select hero, source from owned_heroes order by hero`);
      const rows = JSON.stringify(owned);
      expect(rows).toContain('{"hero":"lina","source":"depart"}');
      expect(rows).toContain('{"hero":"pixel","source":"depart"}');
      const [row] = await db.select({ hero: profiles.hero }).from(profiles);
      expect(row?.hero).toBe('lina');
      // Retour arrière (écrit dans le fichier) : seule la ligne ajoutée disparaît.
      await db.execute(sql`delete from owned_heroes where hero = 'pixel' and source = 'depart'`);
      expect(JSON.stringify(await db.execute(sql`select hero from owned_heroes`))).not.toContain('pixel');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('Campus v2 (0052)', () => {
  it('depuis une base en 0051 avec un Campus v1 : profils intacts, v1 abandonné ; un équipement par profil ; retour arrière', async () => {
    const dir = migrationsUpTo(52); // jusqu'à 0051
    const to52 = migrationsUpTo(53); // jusqu'à 0052 (la suite est testée à part)
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      const lea = 'ffffffff-4444-4444-8444-ffffffffffff';
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        (${lea}, 'Léa', '{"style":"portrait","seed":"03"}', 'alex', 40)`);
      await db.execute(sql`insert into campus_nodes (profile_id, node_id, state) values (${lea}, 'n1', 'funded')`);
      await db.execute(
        sql`insert into campus_notebook (profile_id, node_id, entry_values) values (${lea}, 'n1', '{"total":12}')`,
      );
      await db.execute(sql`insert into campus_runs (profile_id, node_id) values (${lea}, 'n1')`);
      await runMigrations(database, to52);
      expect((await schemaStatus(database, to52)).upToDate).toBe(true);
      expect(rows(await db.execute(sql`select coins from profiles`))).toEqual([{ coins: 40 }]);
      for (const table of ['campus_notebook', 'campus_runs'])
        expect(rows(await db.execute(sql.raw(`select 1 from ${table}`))), table).toEqual([]);
      await expect(db.execute(sql`select 1 from campus_nodes`)).rejects.toThrow();
      // Un équipement par profil ; niveau entre 1 et 3 ; supprimer le profil efface tout.
      const build = sql`insert into campus_equipment (profile_id, equipment_id, level) values (${lea}, 'mare', 1)`;
      await db.execute(build);
      await expect(db.execute(build)).rejects.toThrow();
      await expect(
        db.execute(sql`insert into campus_equipment (profile_id, equipment_id, level) values (${lea}, 'serre', 4)`),
      ).rejects.toThrow();
      await db.execute(
        sql`insert into campus_notebook (profile_id, equipment_id, level, score, total) values (${lea}, 'mare', 1, 2, 3)`,
      );
      await db.execute(sql`insert into campus_runs (profile_id, equipment_id, level) values (${lea}, 'mare', 1)`);
      await db.execute(sql`delete from profiles`);
      for (const table of ['campus_equipment', 'campus_notebook', 'campus_runs'])
        expect(rows(await db.execute(sql.raw(`select 1 from ${table}`))), table).toEqual([]);
      // Retour arrière écrit dans le fichier : les tables du v1 reviennent (vides), rien d'autre ne bouge.
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        ('ffffffff-6666-4666-8666-ffffffffffff', 'Tom', '{"style":"portrait","seed":"04"}', 'alex', 55)`);
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0052_campus_universite.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5))
        .join(' ')
        .split(';')
        .filter((statement) => statement.trim() !== '');
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(sql`select 1 from campus_equipment`)).rejects.toThrow();
      expect(rows(await db.execute(sql`select * from campus_nodes`))).toEqual([]);
      expect(rows(await db.execute(sql`select coins from profiles`))).toEqual([{ coins: 55 }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
      rmSync(to52, { recursive: true, force: true });
    }
  });
});

describe('Campus v3 (0053)', () => {
  it('depuis une base en 0052 avec un Campus v2 : niveaux gardés, Observatoire et campagnes supprimés, nouvelles tables, retour arrière', async () => {
    const dir = migrationsUpTo(53); // jusqu'à 0052
    const upTo53 = migrationsUpTo(54); // jusqu'à 0053 (la v4 vient après)
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      const lea = 'ffffffff-4444-4444-8444-ffffffffffff';
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        (${lea}, 'Léa', '{"style":"portrait","seed":"03"}', 'alex', 40)`);
      for (const [id, level, tested] of [
        ['jardin', 2, true],
        ['mare', 1, false],
        ['observatoire', 1, true],
        ['serre', 1, true],
      ] as const)
        await db.execute(
          sql`insert into campus_equipment (profile_id, equipment_id, level, tested) values (${lea}, ${id}, ${level}, ${tested})`,
        );
      await db.execute(sql`insert into campus_notebook (profile_id, equipment_id, level, score, total) values
        (${lea}, 'mare', 1, 4, 4), (${lea}, 'jardin', 1, 2, 3), (${lea}, 'observatoire', 1, 1, 3)`);
      await db.execute(
        sql`insert into campus_runs (profile_id, equipment_id, level, rotation) values (${lea}, 'mare', 1, 2)`,
      );
      await runMigrations(database, upTo53);
      expect((await schemaStatus(database, upTo53)).upToDate).toBe(true);
      expect(rows(await db.execute(sql`select coins from profiles`))).toEqual([{ coins: 40 }]);
      // v2 → v3 : jardin, mare, serre gardent leur niveau et leur état ; l'Observatoire et la campagne en cours disparaissent.
      expect(
        rows(
          await db.execute(sql`select equipment_id, level, tested, stars from campus_equipment order by equipment_id`),
        ),
      ).toEqual([
        { equipment_id: 'eco-jardin', level: 2, tested: true, stars: [0, 0, 0] },
        { equipment_id: 'eco-mare', level: 1, tested: false, stars: [0, 0, 0] },
        { equipment_id: 'eco-serre', level: 1, tested: true, stars: [0, 0, 0] },
      ]);
      expect(
        rows(await db.execute(sql`select target_id, stars, journal from campus_notebook order by target_id`)),
      ).toEqual([
        { target_id: 'eco-jardin', stars: 2, journal: null },
        { target_id: 'eco-mare', stars: 3, journal: null },
      ]);
      expect(rows(await db.execute(sql`select 1 from campus_runs`))).toEqual([]);
      // Nouvelles règles : un seul état par élément, un emplacement de décor ne porte qu'un décor, le compteur existe.
      const unlock = sql`insert into campus_unlocks (profile_id, unlock_id, kind, state) values (${lea}, 'panne-courant', 'evenement', 'open')`;
      await db.execute(unlock);
      await expect(db.execute(unlock)).rejects.toThrow();
      await expect(
        db.execute(
          sql`insert into campus_unlocks (profile_id, unlock_id, kind, state) values (${lea}, 'x', 'autre', 'open')`,
        ),
      ).rejects.toThrow();
      await db.execute(
        sql`insert into campus_decor (profile_id, decor_id, slot) values (${lea}, 'eco-arbre', 'eco-1')`,
      );
      await expect(
        db.execute(sql`insert into campus_decor (profile_id, decor_id, slot) values (${lea}, 'eco-buisson', 'eco-1')`),
      ).rejects.toThrow();
      await db.execute(
        sql`insert into campus_decor (profile_id, decor_id) values (${lea}, 'eco-buisson'), (${lea}, 'maths-banc')`,
      );
      await db.execute(sql`insert into campus_profile (profile_id, campaigns) values (${lea}, 3)`);
      await db.execute(
        sql`insert into campus_equipment (profile_id, equipment_id, level) values (${lea}, 'tech-atelier', 1)`,
      );
      await db.execute(sql`delete from profiles`);
      for (const table of ['campus_equipment', 'campus_notebook', 'campus_unlocks', 'campus_decor', 'campus_profile'])
        expect(rows(await db.execute(sql.raw(`select 1 from ${table}`))), table).toEqual([]);
      // Retour arrière écrit dans le fichier : les tables repartent au format v2 (identifiants sans préfixe), rien d'autre ne bouge.
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        (${lea}, 'Léa', '{"style":"portrait","seed":"03"}', 'alex', 55)`);
      await db.execute(
        sql`insert into campus_equipment (profile_id, equipment_id, level) values (${lea}, 'eco-mare', 2), (${lea}, 'tech-atelier', 1)`,
      );
      await db.execute(
        sql`insert into campus_unlocks (profile_id, unlock_id, kind, state) values (${lea}, 'panne-courant', 'evenement', 'open')`,
      );
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0053_campus_v3.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5))
        .join(' ')
        .split(';')
        .filter((statement) => statement.trim() !== '');
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(sql`select 1 from campus_unlocks`)).rejects.toThrow();
      expect(rows(await db.execute(sql`select equipment_id, level from campus_equipment`))).toEqual([
        { equipment_id: 'mare', level: 2 },
      ]);
      expect(rows(await db.execute(sql`select coins from profiles`))).toEqual([{ coins: 55 }]);
      await db.execute(
        sql`insert into campus_runs (profile_id, equipment_id, level, rotation) values (${lea}, 'mare', 1, 0)`,
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
      rmSync(upTo53, { recursive: true, force: true });
    }
  });
});

describe('Campus v4 (0054)', () => {
  const lea = 'ffffffff-4444-4444-8444-ffffffffffff';
  const theo = 'eeeeeeee-4444-4444-8444-eeeeeeeeeeee';

  it('depuis une base en 0053 avec un Campus v3 : niveaux, voies, étoiles, remboursement jamais négatif, archive, retour arrière', async () => {
    const dir = migrationsUpTo(54); // jusqu'à 0053
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins, diamonds) values
        (${lea}, 'Léa', '{"style":"portrait","seed":"03"}', 'alex', 100, 2),
        (${theo}, 'Théo', '{"style":"portrait","seed":"04"}', 'alex', 7, 1),
        ('dddddddd-4444-4444-8444-dddddddddddd', 'Sans campus', '{"style":"portrait","seed":"05"}', 'alex', 9, 1)`);
      await db.execute(sql`insert into campus_equipment (profile_id, equipment_id, level, stars, ph_sensor) values
        (${lea}, 'eco-jardin', 3, '{3,2,3}', false), (${lea}, 'eco-mare', 1, '{1,0,0}', true),
        (${lea}, 'tech-eolienne', 2, '{2,1,0}', false), (${lea}, 'tech-atelier', 1, '{3,0,0}', false),
        (${lea}, 'info-arrosage', 2, '{2,2,0}', false), (${lea}, 'maths-stade', 1, '{1,0,0}', false),
        (${theo}, 'eco-jardin', 1, '{2,0,0}', false)`);
      await db.execute(
        sql`insert into campus_unlocks (profile_id, unlock_id, kind, state, stars) values (${lea}, 'eco-biodome', 'monument', 'done', 2)`,
      );
      await db.execute(
        sql`insert into campus_decor (profile_id, decor_id, slot) values (${lea}, 'eco-arbre', 'eco-1'), (${lea}, 'gain-pont', null), (${lea}, 'maths-banc', null)`,
      );
      await db.execute(
        sql`insert into campus_notebook (profile_id, target_id, level, score, total) values (${lea}, 'eco-jardin', 1, 4, 4)`,
      );
      await db.execute(sql`insert into campus_profile (profile_id, campaigns) values (${lea}, 5)`);
      const before = rows(
        await db.execute(
          sql`select equipment_id, level, stars, ph_sensor from campus_equipment order by profile_id, equipment_id`,
        ),
      );

      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);

      // Niveau = meilleur niveau du quartier ; voie = celle de l'équipement le plus avancé (aucune voie à l'étape 1) ; étoiles gardées.
      expect(
        rows(
          await db.execute(
            sql`select building, level, lane, stars, lane_paid from campus_buildings where profile_id = ${lea} order by building`,
          ),
        ),
      ).toEqual([
        { building: 'energie', level: 2, lane: 'b', stars: [2, 1, 0], lane_paid: 80 },
        { building: 'maths', level: 1, lane: null, stars: [1, 0, 0], lane_paid: 0 },
        { building: 'nature', level: 3, lane: 'a', stars: [3, 2, 3], lane_paid: 230 },
        { building: 'robots', level: 2, lane: 'b', stars: [2, 2, 0], lane_paid: 80 },
      ]);
      expect(rows(await db.execute(sql`select variant_id, best_stars from campus_collection`))).toEqual([
        { variant_id: 'nature-a', best_stars: 8 },
      ]);
      // Pièces rendues : 1 000 (équipements) + 200 (monument) + 50 (décors payants) − 510 (étapes accordées) = 740 ; capteur : 3 diamants.
      expect(
        rows(
          await db.execute(
            sql`select refunded_coins, returned_diamonds from campus_migration where profile_id = ${lea}`,
          ),
        ),
      ).toEqual([{ refunded_coins: 740, returned_diamonds: 3 }]);
      expect(rows(await db.execute(sql`select coins, diamonds from profiles where id = ${lea}`))).toEqual([
        { coins: 840, diamonds: 5 },
      ]);
      // Jamais négatif : une seule étape gratuite accordée, rien à rendre, solde intact.
      expect(
        rows(await db.execute(sql`select refunded_coins from campus_migration where profile_id = ${theo}`)),
      ).toEqual([{ refunded_coins: 0 }]);
      expect(rows(await db.execute(sql`select coins from profiles where id = ${theo}`))).toEqual([{ coins: 7 }]);
      // Un profil sans Campus n'a ni trace ni archive.
      expect(rows(await db.execute(sql`select 1 from campus_migration`))).toHaveLength(2);
      expect(rows(await db.execute(sql`select 1 from campus_v3_archive`))).toHaveLength(2);
      for (const old of [
        'campus_equipment',
        'campus_notebook',
        'campus_runs',
        'campus_unlocks',
        'campus_decor',
        'campus_profile',
      ])
        await expect(db.execute(sql.raw(`select 1 from ${old}`)), old).rejects.toThrow();

      // Contraintes : une voie sans étape 1, un niveau hors bornes, une variante inconnue sont refusés.
      await expect(
        db.execute(
          sql`insert into campus_buildings (profile_id, building, level, lane) values (${theo}, 'robots', 0, 'a')`,
        ),
      ).rejects.toThrow();
      await expect(
        db.execute(sql`insert into campus_buildings (profile_id, building, level) values (${theo}, 'robots', 4)`),
      ).rejects.toThrow();
      await expect(
        db.execute(
          sql`insert into campus_collection (profile_id, variant_id, best_stars) values (${theo}, 'robots-c', 3)`,
        ),
      ).rejects.toThrow();
      await db.execute(
        sql`insert into campus_sites (profile_id, building, step, seed) values (${theo}, 'robots', 1, 5)`,
      );
      await expect(
        db.execute(sql`insert into campus_sites (profile_id, building, step, seed) values (${theo}, 'robots', 1, 6)`),
      ).rejects.toThrow();

      // Retour arrière écrit dans le fichier : tables v3 recréées depuis l'archive, pièces et diamants repris, tables v4 supprimées.
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0054_campus_v4.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5))
        .join(' ')
        .split(';')
        .filter((statement) => statement.trim() !== '');
      for (const statement of rollback) await db.execute(sql.raw(statement));
      expect(
        rows(
          await db.execute(
            sql`select equipment_id, level, stars, ph_sensor from campus_equipment order by profile_id, equipment_id`,
          ),
        ),
      ).toEqual(before);
      expect(rows(await db.execute(sql`select unlock_id, state from campus_unlocks`))).toEqual([
        { unlock_id: 'eco-biodome', state: 'done' },
      ]);
      expect(rows(await db.execute(sql`select count(*)::int as n from campus_decor`))).toEqual([{ n: 3 }]);
      expect(rows(await db.execute(sql`select campaigns from campus_profile`))).toEqual([{ campaigns: 5 }]);
      expect(rows(await db.execute(sql`select 1 from campus_notebook`))).toHaveLength(1);
      expect(rows(await db.execute(sql`select coins, diamonds from profiles where id = ${lea}`))).toEqual([
        { coins: 100, diamonds: 2 },
      ]);
      for (const created of [
        'campus_buildings',
        'campus_sites',
        'campus_collection',
        'campus_migration',
        'campus_v3_archive',
      ])
        await expect(db.execute(sql.raw(`select 1 from ${created}`)), created).rejects.toThrow();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('une base sans Campus v3 migre sans rien créer', async () => {
    database = await openDatabase('pglite://memory');
    await runMigrations(database, MIGRATIONS_DIR);
    expect(rows(await database.db.execute(sql`select 1 from campus_buildings`))).toEqual([]);
    expect(rows(await database.db.execute(sql`select 1 from campus_v3_archive`))).toEqual([]);
  });
});

describe('Médailles par difficulté (0055)', () => {
  const lea = 'ffffffff-5555-4555-8555-ffffffffffff';

  it('les médailles acquises sont intactes (ancien Diamant, Or, Bronze) ; le niveau réussi est inconnu (0) ; retour arrière', async () => {
    const dir = migrationsUpTo(55); // jusqu'à 0054
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(
        sql`insert into profiles (id, name, avatar, hero) values (${lea}, 'Léa', '{"style":"portrait","seed":"03"}', 'alex')`,
      );
      await db.execute(sql`insert into skill_states (profile_id, skill_id, stage, recent, best_series) values
        (${lea}, 'm5-tables', 3, '[true]', 6), (${lea}, 'm5-fractions', 2, '[true]', 5),
        (${lea}, 'm5-droites', 1, '[false]', 3), (${lea}, 'm5-angles', 0, '[]', 0)`);
      const read = async () =>
        rows(await db.execute(sql`select skill_id, best_series from skill_states order by skill_id`));
      const before = await read();

      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      expect(await read()).toEqual(before);
      expect(rows(await db.execute(sql`select distinct best_level from skill_states`))).toEqual([{ best_level: 0 }]);
      await expect(db.execute(sql`update skill_states set best_level = 6`)).rejects.toThrow();

      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0055_medailles_difficulte.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5))
        .join(' ')
        .split(';')
        .filter((statement) => statement.trim() !== '');
      for (const statement of rollback) await db.execute(sql.raw(statement));
      expect(await read()).toEqual(before);
      await expect(db.execute(sql`select best_level from skill_states`)).rejects.toThrow();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('relecture sécurité du Campus v4 (0057)', () => {
  const lea = 'ffffffff-6666-4666-8666-ffffffffffff';

  it('CHECK étape/voie sur campus_sites ; purge datée de l’archive v3 ; retour arrière', async () => {
    const dir = migrationsUpTo(57); // jusqu'à 0056
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero, coins) values
        (${lea}, 'Léa', '{"style":"portrait","seed":"03"}', 'alex', 40)`);
      // Un chantier v4 valide (étape 1 sans voie) et une archive v3 datée d'avant la purge.
      await db.execute(
        sql`insert into campus_sites (profile_id, building, step, lane, seed) values (${lea}, 'nature', 1, null, 7)`,
      );
      await db.execute(
        sql`insert into campus_v3_archive (profile_id, data) values (${lea}, '{"notebook":[{"id":"n1","score":5}]}')`,
      );

      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);

      // Purge datée : l'archive v3 est vide ; le reste est intact.
      expect(rows(await db.execute(sql`select 1 from campus_v3_archive`))).toEqual([]);
      expect(rows(await db.execute(sql`select coins from profiles where id = ${lea}`))).toEqual([{ coins: 40 }]);
      expect(rows(await db.execute(sql`select building, step, lane from campus_sites`))).toEqual([
        { building: 'nature', step: 1, lane: null },
      ]);

      // Cohérence étape/voie : étape 1 sans voie, étapes 2 et 3 avec une voie ; en insertion comme en mise à jour.
      await db.execute(
        sql`insert into campus_sites (profile_id, building, step, lane, seed) values (${lea}, 'energie', 2, 'a', 1)`,
      );
      await db.execute(
        sql`insert into campus_sites (profile_id, building, step, lane, seed) values (${lea}, 'robots', 3, 'b', 2)`,
      );
      await expect(
        db.execute(
          sql`insert into campus_sites (profile_id, building, step, lane, seed) values (${lea}, 'maths', 1, 'a', 3)`,
        ),
      ).rejects.toThrow();
      await expect(
        db.execute(
          sql`insert into campus_sites (profile_id, building, step, lane, seed) values (${lea}, 'langues', 2, null, 4)`,
        ),
      ).rejects.toThrow();
      await expect(db.execute(sql`update campus_sites set lane = 'b' where building = 'nature'`)).rejects.toThrow();
      await expect(db.execute(sql`update campus_sites set lane = null where building = 'energie'`)).rejects.toThrow();

      // Retour arrière écrit dans le fichier : la contrainte est retirée (la purge de l'archive est irréversible).
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0057_campus_securite.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5))
        .join(' ')
        .split(';')
        .filter((statement) => statement.trim() !== '');
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await db.execute(
        sql`insert into campus_sites (profile_id, building, step, lane, seed) values (${lea}, 'maths', 1, 'a', 5)`,
      );
      expect(rows(await db.execute(sql`select coins from profiles where id = ${lea}`))).toEqual([{ coins: 40 }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('Titres portés (0058)', () => {
  const lea = 'ffffffff-7777-4777-8777-ffffffffffff';

  it('colonne title_choice ajoutée, null par défaut ; retour arrière', async () => {
    const dir = migrationsUpTo(58); // jusqu'à 0057
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into profiles (id, name, avatar, hero) values
        (${lea}, 'Léa', '{"style":"portrait","seed":"03"}', 'alex')`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      // Colonne présente, null sans choix : ceinture de base, aucun insigne.
      expect(rows(await db.execute(sql`select title_choice from profiles where id = ${lea}`))).toEqual([
        { title_choice: null },
      ]);
      // Un choix enregistré est relu tel quel.
      await db.execute(
        sql`update profiles set title_choice = '{"belt":{"grade":"5e","tier":"or"},"insignia":{"target":"maths:5e","tier":"argent"}}' where id = ${lea}`,
      );
      expect(rows(await db.execute(sql`select title_choice from profiles where id = ${lea}`))[0]).toMatchObject({
        title_choice: { belt: { grade: '5e', tier: 'or' }, insignia: { target: 'maths:5e', tier: 'argent' } },
      });
      // Retour arrière écrit dans le fichier : la colonne est retirée, le profil est intact.
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0058_titres_portes.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5))
        .join(' ')
        .split(';')
        .filter((statement) => statement.trim() !== '');
      for (const statement of rollback) await db.execute(sql.raw(statement));
      expect(rows(await db.execute(sql`select name from profiles where id = ${lea}`))).toEqual([{ name: 'Léa' }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('Facturation de l’abonnement (0059)', () => {
  it('depuis une base en 0058 : colonnes nullable et compteur de factures ; paiement existant intact ; retour arrière', async () => {
    const dir = migrationsUpTo(58); // jusqu'à 0058
    try {
      database = await openDatabase('pglite://memory');
      await runMigrations(database, dir);
      const { db } = database;
      await db.execute(sql`insert into families (id) values ('aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa')`);
      await db.execute(sql`insert into subscriptions (id, family_id, offer, status, amount_cents, currency, period_end, provider, provider_ref, created_at)
        values ('bbbbbbbb-1111-4111-8111-bbbbbbbbbbbb', 'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa', 'famille-annee', 'payee', 2499, 'eur', '2027-08-31', 'stripe', 'cs_test_1', now())`);
      await runMigrations(database, MIGRATIONS_DIR);
      expect((await schemaStatus(database, MIGRATIONS_DIR)).upToDate).toBe(true);
      // Colonnes nullable : un paiement existant n’a ni facture ni remboursement ni PaymentIntent.
      expect(
        rows(
          await db.execute(
            sql`select payment_ref, invoice_number, refunded_at from subscriptions where id = 'bbbbbbbb-1111-4111-8111-bbbbbbbbbbbb'`,
          ),
        ),
      ).toEqual([{ payment_ref: null, invoice_number: null, refunded_at: null }]);
      // Compteur de factures : numéros séquentiels par année, sans trou.
      const next = async (year: string) =>
        rows<{ seq: number }>(
          await db.execute(
            sql.raw(
              `insert into invoice_counters (year, seq) values ('${year}', 1)
             on conflict (year) do update set seq = invoice_counters.seq + 1 returning seq`,
            ),
          ),
        )[0]?.seq;
      expect(await next('2026')).toBe(1);
      expect(await next('2026')).toBe(2);
      expect(await next('2027')).toBe(1);
      // Unicité : pas deux paiements avec le même PaymentIntent ni la même facture.
      await db.execute(
        sql`update subscriptions set payment_ref = 'pi_1', invoice_number = 'FAC-2026-0001' where id = 'bbbbbbbb-1111-4111-8111-bbbbbbbbbbbb'`,
      );
      // Unicité : pas deux paiements avec le même PaymentIntent…
      await expect(
        db.execute(sql`insert into subscriptions (id, family_id, offer, status, amount_cents, currency, period_end, provider, payment_ref, created_at)
          values ('dddddddd-1111-4111-8111-dddddddddddd', 'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa', 'famille-annee', 'en-attente', 2499, 'eur', '2027-08-31', 'stripe', 'pi_1', now())`),
      ).rejects.toThrow();
      await expect(
        db.execute(sql`insert into subscriptions (id, family_id, offer, status, amount_cents, currency, period_end, provider, invoice_number, created_at)
          values ('eeeeeeee-1111-4111-8111-eeeeeeeeeeee', 'aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa', 'famille-annee', 'payee', 2499, 'eur', '2027-08-31', 'simulateur', 'FAC-2026-0001', now())`),
      ).rejects.toThrow();
      // Retour arrière écrit dans le fichier : colonnes et table retirées, paiement intact.
      const rollback = readFileSync(path.join(MIGRATIONS_DIR, '0059_facturation_abonnement.sql'), 'utf8')
        .split('\n')
        .filter((l) => l.startsWith('--   '))
        .map((l) => l.slice(5))
        .join(' ')
        .split(';')
        .filter((s) => s.trim() !== '');
      for (const statement of rollback) await db.execute(sql.raw(statement));
      await expect(db.execute(sql`select invoice_number from subscriptions`)).rejects.toThrow();
      expect(
        rows(
          await db.execute(
            sql`select status, amount_cents from subscriptions where id = 'bbbbbbbb-1111-4111-8111-bbbbbbbbbbbb'`,
          ),
        ),
      ).toEqual([{ status: 'payee', amount_cents: 2499 }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
