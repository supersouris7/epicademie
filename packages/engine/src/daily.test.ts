import { describe, expect, it } from 'vitest';
import { CHEST_RARITIES, ITEMS, QUEST_IDS, type Chest } from '@epicademie/shared';
import {
  DAILY_QUESTS,
  dailyChest,
  drawQuests,
  FIRE_CHEST_SINCE,
  fireChest,
  fireOf,
  missedFireWeeks,
  questProgress,
  QUEST_TARGETS,
  weekDays,
  weekOf,
} from './daily.ts';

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

describe('feu de la semaine', () => {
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
  });

  it('une bûche par jour joué ; complet à 4 ; rien n’est reporté au lundi', () => {
    const played = new Set(['2026-11-23', '2026-11-24', '2026-11-26', '2026-11-27']);
    const week = weekDays(weekOf('2026-11-29'), played);
    expect(week.find((d) => d.day === '2026-11-25')).toEqual({ day: '2026-11-25', played: false });
    expect(fireOf(week)).toEqual({ logs: 4, goal: 4, complete: true });
    expect(fireOf(weekDays(weekOf('2026-11-30'), played))).toEqual({ logs: 0, goal: 4, complete: false });
  });
});

describe('coffre du jour', () => {
  it('20 pièces, toujours au moins 1 Indice, et 1 objet au hasard', () => {
    for (const r of [0, 0.4, 0.999]) {
      const chest = dailyChest(() => r);
      expect(chest.coins).toBe(20);
      expect(chest.rubies).toBe(0);
      expect(chest.items.indice).toBeGreaterThanOrEqual(1);
      expect(ITEMS.reduce((n, i) => n + (chest.items[i] ?? 0), 0)).toBe(2);
    }
  });
});

describe('coffre de flamme', () => {
  const total = ({ items }: Chest) => ITEMS.reduce((n, i) => n + (items[i] ?? 0), 0);

  /** Générateur à graine (mulberry32) : des tirages variés et reproductibles. */
  function seeded(seed: number) {
    let state = seed;
    return () => {
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  it('jamais moins que le coffre du jour, sur de nombreux tirages indépendants', () => {
    const random = seeded(165);
    const draws = Array.from({ length: 5000 }, () => ({ fire: fireChest(random), daily: dailyChest(random) }));
    const mostDaily = Math.max(...draws.map((d) => total(d.daily)));
    for (const { fire, daily } of draws) {
      expect(CHEST_RARITIES.indexOf(fire.rarity)).toBeGreaterThan(CHEST_RARITIES.indexOf(daily.rarity));
      expect(fire.coins).toBe(2 * daily.coins);
      expect(fire.rubies).toBeGreaterThanOrEqual(daily.rubies);
      expect(fire.items.indice).toBeGreaterThanOrEqual(1);
      // Au moins un objet de plus que n'importe quel coffre du jour.
      expect(total(fire)).toBeGreaterThanOrEqual(mostDaily + 1);
    }
  });

  it('bornes du hasard : toujours 3 objets dont 1 Indice garanti', () => {
    for (const r of [0, 0.4, 0.999]) {
      const chest = fireChest(() => r);
      expect(chest.items.indice).toBeGreaterThanOrEqual(1);
      expect(total(chest)).toBe(3);
    }
  });

  /** Les `n` premiers jours de la semaine du lundi `monday`. */
  const first = (monday: string, n: number) => weekOf(monday).slice(0, n);

  it('rattrapage : chaque semaine passée au feu complet et non ouverte, dans l’ordre', () => {
    expect(FIRE_CHEST_SINCE).toBe(weekOf(FIRE_CHEST_SINCE)[0]);
    const played = new Set([
      ...first('2026-11-30', 4),
      ...first('2026-12-07', 3), // incomplète
      ...first('2026-12-14', 7),
      ...first('2026-12-21', 4), // semaine en cours
    ]);
    expect(missedFireWeeks('2026-12-24', played, new Set())).toEqual(['2026-11-30', '2026-12-14']);
    expect(missedFireWeeks('2026-12-24', played, new Set(['2026-11-30']))).toEqual(['2026-12-14']);
  });

  it('dimanche soir : le coffre attend encore ; le lundi il est rattrapé', () => {
    const played = new Set(first('2026-11-30', 4));
    expect(missedFireWeeks('2026-12-06', played, new Set())).toEqual([]);
    expect(missedFireWeeks('2026-12-07', played, new Set())).toEqual(['2026-11-30']);
  });

  it('rien avant l’arrivée du coffre de flamme', () => {
    expect(missedFireWeeks('2026-12-07', new Set(first('2026-11-23', 7)), new Set())).toEqual([]);
  });
});
