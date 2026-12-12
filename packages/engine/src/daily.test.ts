import { describe, expect, it } from 'vitest';
import { CHEST_RARITIES, FIRE_STEP_DAYS, ITEMS, QUEST_IDS, type Chest } from '@epicademie/shared';
import {
  bonusItem,
  DAILY_QUESTS,
  dailyChest,
  drawQuests,
  dueFireSteps,
  fireChest,
  fireStepKey,
  fireStepReward,
  FIRE_GOAL,
  FIRE_SINCE,
  missedFireWeeks,
  questProgress,
  QUEST_TARGETS,
  weekDays,
  weekLogs,
  weekOf,
  weekStart,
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

describe('feu de la semaine', () => {
  it('étapes à 2, 4 et 7 jours joués ; le lundi désigne la semaine', () => {
    expect(FIRE_STEP_DAYS).toEqual([2, 4, 7]);
    expect(FIRE_GOAL).toBe(4);
    expect(weekStart('2026-12-10')).toBe('2026-12-07'); // jeudi → lundi
    expect(weekStart('2026-11-30')).toBe('2026-11-30'); // un lundi
    // Le 13 (dimanche) est dans la semaine du 7 ; le 14 (lundi suivant) non.
    expect(weekLogs('2026-12-07', new Set(['2026-12-07', '2026-12-09', '2026-12-13']))).toBe(3);
    expect(weekLogs('2026-12-07', new Set(['2026-12-07', '2026-12-09', '2026-12-14']))).toBe(2);
  });

  it('les jours joués comptent, même non consécutifs ; la semaine reprend à zéro le lundi', () => {
    // Semaine du lundi 7 au dimanche 13 décembre : 3 jours joués espacés.
    const played = new Set(['2026-12-07', '2026-12-09', '2026-12-12']);
    expect(weekLogs('2026-12-07', played)).toBe(3);
    expect(weekLogs('2026-12-14', played)).toBe(0);
    expect(dueFireSteps('2026-12-12', played, new Set())).toEqual([{ week: '2026-12-07', days: 2 }]);
  });

  it('chaque étape une seule fois par semaine, et seulement si atteinte', () => {
    const played = new Set(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11']);
    const due = dueFireSteps('2026-12-11', played, new Set());
    expect(due).toEqual([
      { week: '2026-12-07', days: 2 },
      { week: '2026-12-07', days: 4 },
    ]);
    expect(dueFireSteps('2026-12-11', played, new Set(due.map(fireStepKey)))).toEqual([]);
  });

  it('les 7 jours d’une semaine donnent les trois étapes ; la semaine suivante recommence', () => {
    const played = new Set(Array.from({ length: 7 }, (_, i) => addDays('2026-12-07', i)));
    expect(dueFireSteps('2026-12-13', played, new Set())).toEqual([
      { week: '2026-12-07', days: 2 },
      { week: '2026-12-07', days: 4 },
      { week: '2026-12-07', days: 7 },
    ]);
    const next = new Set([...played, ...Array.from({ length: 7 }, (_, i) => addDays('2026-12-14', i))]);
    expect(dueFireSteps('2026-12-20', next, new Set())).toEqual([
      { week: '2026-12-07', days: 2 },
      { week: '2026-12-07', days: 4 },
      { week: '2026-12-07', days: 7 },
      { week: '2026-12-14', days: 2 },
      { week: '2026-12-14', days: 4 },
      { week: '2026-12-14', days: 7 },
    ]);
  });

  it('rattrapage : les étapes des semaines passées restent dues, sans compter les jours à venir', () => {
    const played = new Set([...Array.from({ length: 4 }, (_, i) => addDays('2026-12-07', i))]);
    // Le joueur revient deux semaines plus tard.
    expect(dueFireSteps('2026-12-25', played, new Set())).toEqual([
      { week: '2026-12-07', days: 2 },
      { week: '2026-12-07', days: 4 },
    ]);
  });

  it('rien avant l’arrivée du feu (aucune attribution rétroactive)', () => {
    expect(FIRE_SINCE).toBe('2026-11-30');
    const played = new Set(Array.from({ length: 7 }, (_, i) => addDays('2026-11-23', i)));
    expect(dueFireSteps('2026-11-29', played, new Set())).toEqual([]);
    expect(missedFireWeeks('2026-11-29', played, new Set())).toEqual([]);
  });

  it('semaines passées au feu complet dont le coffre n’a pas été ouvert : à ouvrir d’office', () => {
    const played = new Set(Array.from({ length: 4 }, (_, i) => addDays('2026-12-07', i)));
    // Semaine en cours (le 10) : pas dans les rattrapées.
    expect(missedFireWeeks('2026-12-10', played, new Set())).toEqual([]);
    // Semaine du 7 complète, coffre pas ouvert : rattrapée ; ouverte : plus rien.
    expect(missedFireWeeks('2026-12-16', played, new Set())).toEqual(['2026-12-07']);
    expect(missedFireWeeks('2026-12-16', played, new Set(['2026-12-07']))).toEqual([]);
  });

  it('objet bonus : tiré parmi ceux qui ont une place au sac ; sac plein : null (à donner plus tard)', () => {
    const full = Object.fromEntries(ITEMS.map((i) => [i, 9])) as never;
    expect(bonusItem(full, () => 0)).toBeNull();
    expect(ITEMS).toContain(bonusItem({ indice: 9, soin: 2, bouclier: 0 }, () => 0.999));
  });

  it('récompenses des étapes : 10 pièces au 2e jour, un objet au 7e', () => {
    expect(fireStepReward(2, null)).toMatchObject({ coins: 10, items: {}, from: 'Feu de la semaine' });
    expect(fireStepReward(7, 'soin')).toMatchObject({ coins: 0, items: { soin: 1 } });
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

describe('coffre de flamme', () => {
  it('départ or (épique), peut monter au diamant, sans jamais descendre ; un Indice en plus', () => {
    for (const r of [0, 0.4, 0.999]) {
      const chest = fireChest(() => r);
      expect(chest).toMatchObject({ startRarity: 'epique', from: 'Feu de la semaine' });
      expect(rank(chest.rarity)).toBeGreaterThanOrEqual(2);
      expect(chest.items.indice).toBeGreaterThanOrEqual(1);
      expect(itemCount(chest)).toBe(ECONOMY.chest.content[chest.rarity].items + 1);
      expect(chest.coins).toBe(ECONOMY.chest.content[chest.rarity].coins);
    }
    expect(fireChest(() => 0.999).rarity).toBe('epique');
    expect(fireChest(() => 0).rarity).toBe('legendaire');
  });
});
