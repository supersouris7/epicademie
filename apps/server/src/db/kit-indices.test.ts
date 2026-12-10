import { readFileSync } from 'node:fs';
import path from 'node:path';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestApp, MIGRATIONS_DIR } from '../testing/harness.ts';
import { inventory, profiles } from './schema.ts';

/** Migration 0034 (kit de départ des profils existants), rejouée sur des données fictives. */
let t: Awaited<ReturnType<typeof createTestApp>>;
beforeAll(async () => {
  t = await createTestApp({ today: '2026-11-17' });
});
afterAll(() => t.close());

describe('migration du kit de départ', () => {
  it('ajoute 5 Indices à chaque profil existant, plafonnés à 9, sans toucher au reste', async () => {
    const { db } = t.database;
    const create = async (name: string) => {
      const [row] = await db
        .insert(profiles)
        .values({ name, avatar: { style: 'portrait', seed: '07' } })
        .returning({ id: profiles.id });
      return row!.id;
    };
    const [none, some, full] = [await create('Sans'), await create('Deux'), await create('Plein')];
    await db.insert(inventory).values([
      { profileId: some, item: 'indice', count: 2 },
      { profileId: some, item: 'soin', count: 1 },
      { profileId: full, item: 'indice', count: 7 },
    ]);
    await db.execute(sql.raw(readFileSync(path.join(MIGRATIONS_DIR, '0034_kit_indices.sql'), 'utf8')));
    const rows = await db.select().from(inventory);
    const stock = (id: string, item: string) => rows.find((r) => r.profileId === id && r.item === item)?.count;
    expect([stock(none, 'indice'), stock(some, 'indice'), stock(full, 'indice')]).toEqual([5, 7, 9]);
    expect(stock(some, 'soin')).toBe(1);
    expect(rows).toHaveLength(4);
  });
});
