import { describe, expect, it } from 'vitest';
import { CHEST_RARITIES, ITEMS, QUEST_IDS, STREAK_CHEST_DAYS, STREAK_CYCLE, type Chest } from '@epicademie/shared';
import {
  cyclePosition,
  DAILY_QUESTS,
  dailyChest,
  drawQuests,
  dueStreakChests,
  questProgress,
  QUEST_TARGETS,
  STREAK_SINCE,
  streakChest,
  streakChestKey,
  streakOf,
  weekDays,
  weekOf,
} from './daily.ts';
import { ECONOMY } from './economy.ts';
import { addDays } from './srs.ts';

const all = { medalAvailable: true, newSkillAvailable: true, bossAvailable: true };

describe('quêtes du jour', () => {
  it('trois quêtes différentes, sans le bouche-trou quand il y a le choix', () => {
    for (const r of [0, 0.3, 0.6, 0.999]) {
      const quests = drawQuests(all, () => r);
      expect(quests).toHaveLength(DAILY_QUESTS);
      expect(new Set(quests).size).toBe(DAILY_QUESTS);
      expect(quests).not.toContain('serie');
    }
  });

  it('seules les quêtes faisables sont tirées', () => {
    const quests = drawQuests({ ...all, medalAvailable: false }, () => 0.5);
    expect(quests.toSorted()).toEqual(['boss', 'decouverte', 'seul']);
  });

  it('situation pauvre : « Termine une série » complète', () => {
    const none = { medalAvailable: false, newSkillAvailable: false, bossAvailable: true };
    expect(drawQuests(none, () => 0)).toEqual(['seul', 'boss', 'serie']);
  });

  it('aucune quête de durée : des actions comptées, de petits objectifs', () => {
    expect(QUEST_IDS).toEqual(['medaille', 'seul', 'boss', 'decouverte', 'serie']);
    expect(Math.max(...Object.values(QUEST_TARGETS))).toBe(5);
  });

  it('progression plafonnée à l’objectif', () => {
    expect(questProgress('seul', 3)).toEqual({ id: 'seul', count: 3, target: 5, done: false });
    expect(questProgress('seul', 9)).toEqual({ id: 'seul', count: 5, target: 5, done: true });
  });
});

describe('jours de la semaine', () => {
  it('la semaine va du lundi au dimanche, y compris autour d’un changement d’heure', () => {
    expect(weekOf('2026-11-30')[0]).toBe('2026-11-30'); // un lundi
    expect(weekOf('2026-11-29')).toEqual([
      '2026-11-23',
      '2026-11-24',
      '2026-11-25',
      '2026-11-26',
      '2026-11-27',
      '2026-11-28',
      '2026-11-29',
    ]);
    expect(weekOf('2027-03-28')[6]).toBe('2027-03-28');
    expect(weekDays(['2026-11-30', '2026-12-01'], new Set(['2026-12-01']))).toEqual([
      { day: '2026-11-30', played: false },
      { day: '2026-12-01', played: true },
    ]);
  });
});

/** `n` jours d'affilée à partir de `first`. */
const run = (first: string, n: number) => Array.from({ length: n }, (_, i) => addDays(first, i));

describe('série de feu', () => {
  it('cycles de 7 jours, coffres au 4e et au 7e', () => {
    expect(STREAK_CYCLE).toBe(7);
    expect(STREAK_CHEST_DAYS).toEqual([4, 7]);
    expect([0, 1, 4, 7, 8, 11, 14, 15].map(cyclePosition)).toEqual([0, 1, 4, 7, 1, 4, 7, 1]);
  });

  it('compte les jours consécutifs, sans égard pour le lundi', () => {
    // Du vendredi 4 au mardi 8 décembre.
    const played = new Set(run('2026-12-04', 5));
    expect(streakOf('2026-12-08', played)).toEqual({ days: 5, cycle: '2026-12-04' });
  });

  it('tient jusqu’au soir du jour suivant ; un jour manqué la remet à zéro', () => {
    const played = new Set(run('2026-12-01', 3));
    expect(streakOf('2026-12-04', played).days).toBe(3);
    expect(streakOf('2026-12-05', played)).toEqual({ days: 0, cycle: null });
    expect(streakOf('2026-12-06', new Set([...played, '2026-12-06']))).toEqual({ days: 1, cycle: '2026-12-06' });
  });

  it('8e jour : nouveau cycle', () => {
    const played = new Set(run('2026-12-01', 8));
    expect(streakOf('2026-12-07', played)).toEqual({ days: 7, cycle: '2026-12-01' });
    expect(streakOf('2026-12-08', played)).toEqual({ days: 8, cycle: '2026-12-08' });
  });

  it('les jours d’avant son arrivée ne comptent pas', () => {
    expect(STREAK_SINCE).toBe('2026-11-30');
    const played = new Set(run('2026-11-23', 9));
    expect(streakOf('2026-12-01', played).days).toBe(2);
    expect(dueStreakChests('2026-12-01', played, new Set())).toEqual([]);
  });

  it('rien sous 4 jours, ni pour 4 jours non consécutifs', () => {
    expect(dueStreakChests('2026-12-03', new Set(run('2026-12-01', 3)), new Set())).toEqual([]);
    const gaps = new Set(['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-05']);
    expect(dueStreakChests('2026-12-05', gaps, new Set())).toEqual([]);
  });

  it('chaque cycle redonne les deux coffres, une seule fois chacun', () => {
    const played = new Set(run('2026-12-01', 11));
    const due = dueStreakChests('2026-12-11', played, new Set());
    expect(due).toEqual([
      { cycle: '2026-12-01', days: 4 },
      { cycle: '2026-12-01', days: 7 },
      { cycle: '2026-12-08', days: 4 },
    ]);
    expect(dueStreakChests('2026-12-11', played, new Set(due.map(streakChestKey)))).toEqual([]);
  });

  it('rattrapage : les coffres d’une série interrompue restent dus, sans compter les jours à venir', () => {
    const played = new Set([...run('2026-12-01', 4), ...run('2026-12-10', 7)]);
    expect(dueStreakChests('2026-12-13', played, new Set())).toEqual([
      { cycle: '2026-12-01', days: 4 },
      { cycle: '2026-12-10', days: 4 },
    ]);
  });
});

const rank = (r: Chest['rarity']) => CHEST_RARITIES.indexOf(r);
const itemCount = ({ items }: Chest) => ITEMS.reduce((n, i) => n + (items[i] ?? 0), 0);

describe('coffre du jour', () => {
  it('départ bronze, jamais en dessous ; contenu de la matière finale, avec un Indice en plus', () => {
    for (const r of [0, 0.4, 0.999]) {
      const chest = dailyChest(() => r);
      const content = ECONOMY.chest.content[chest.rarity];
      expect(chest.startRarity).toBe('commun');
      expect(chest.coins).toBe(content.coins);
      expect(chest.diamonds).toBe(content.diamonds);
      expect(chest.items.indice).toBeGreaterThanOrEqual(1);
      expect(itemCount(chest)).toBe(content.items + 1);
    }
    expect(dailyChest(() => 0.999).rarity).toBe('commun');
    expect(dailyChest(() => 0).rarity).toBe('legendaire');
  });
});

describe('coffres de la série', () => {
  it('4e jour : départ argent ; 7e jour : départ or ; chacun peut monter, sans jamais descendre', () => {
    for (const r of [0, 0.4, 0.999]) {
      const small = streakChest(4, () => r);
      const gold = streakChest(7, () => r);
      expect(small).toMatchObject({ startRarity: 'rare', from: 'Série quotidienne' });
      expect(gold).toMatchObject({ startRarity: 'epique', from: 'Série quotidienne' });
      expect(rank(small.rarity)).toBeGreaterThanOrEqual(1);
      expect(rank(gold.rarity)).toBeGreaterThanOrEqual(2);
      expect(small.items.indice).toBeGreaterThanOrEqual(1);
      expect(itemCount(small)).toBe(ECONOMY.chest.content[small.rarity].items + 1);
      expect(gold.coins).toBe(ECONOMY.chest.content[gold.rarity].coins);
    }
    expect(streakChest(4, () => 0.999).rarity).toBe('rare');
    expect(streakChest(7, () => 0.999).rarity).toBe('epique');
  });
});
