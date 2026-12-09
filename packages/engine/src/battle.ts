import {
  BATTLE_MOBS,
  BOSS_LIVES,
  HERO_HEARTS,
  ITEM_INFO,
  MAX_ITEMS_PER_BATTLE,
  shuffleWith,
  type BattleOutcome,
  type BattleQuestion,
  type BattleStage,
  type BattleStatus,
  type ItemId,
  type Level,
  type Strike,
} from '@epicademie/shared';

/**
 * Combat de boss (docs/SPEC.md §6.2 bis) : 4 mobs (questions du chapitre, niveau 1 puis 2), puis le boss
 * à 3 vies : 2 problèmes en contexte puis 1 question piège. Le héros a 3 cœurs.
 * Fonctions pures : le serveur garde l'état et fait foi.
 */

/** Générateurs disponibles pour un chapitre. */
export interface BattlePools {
  readonly mobs: readonly string[];
  readonly problems: readonly string[];
  readonly traps: readonly string[];
  /** Énoncé d'une question (pour éviter les doublons) ; absent : pas de contrôle. */
  readonly prompt?: (skillId: string, level: Level, seed: number) => string;
}

export interface BattleState {
  readonly status: BattleStatus;
  readonly hearts: number;
  readonly maxHearts: number;
  readonly bossLives: number;
  readonly mobsDefeated: number;
  /** Nombre de questions déjà posées. */
  readonly turn: number;
  /** Ordre de passage des notions pour les mobs (mélangé une fois). */
  readonly order: readonly string[];
  readonly shield: boolean;
  /** 1er objet Indice utilisé sur la question en cours. */
  readonly hintShown: boolean;
  /** 2e objet Indice : indice renforcé affiché pour la question en cours. */
  readonly strongHint: boolean;
  readonly itemsUsed: number;
  /** Bonnes réponses d'affilée (0 après une erreur, même arrêtée par le bouclier). */
  readonly combo: number;
  readonly maxCombo: number;
  readonly criticals: number;
  /** Dégâts infligés : c'est aussi l'XP du combat. */
  readonly damage: number;
  /** Objets équipés encore disponibles (pris dans l'équipement du joueur au début du combat). */
  readonly equipped: readonly ItemId[];
  readonly question: BattleQuestion | null;
  readonly answered: number;
  readonly correct: number;
  /** Notions à renforcer, dans l'ordre (pour proposer l'entraînement après une défaite). */
  readonly misses: readonly string[];
  /** Énoncés déjà posés (dans ce combat et les précédents) : jamais deux fois le même. */
  readonly seen: readonly string[];
}

/** Énoncés retenus au plus (les plus récents). */
const SEEN_MAX = 300;

/** Graine dont l'énoncé n'a pas encore été vu (sinon la dernière essayée, si la notion en propose peu). */
function freshSeed(pools: BattlePools, skillId: string, level: Level, dice: BattleDice, seen: readonly string[]) {
  let seed = dice.seed();
  const { prompt } = pools;
  if (!prompt) return seed;
  for (let i = 0; i < 40 && seen.includes(prompt(skillId, level, seed)); i++) seed = dice.seed();
  return seed;
}

const remember = (pools: BattlePools, seen: readonly string[], q: BattleQuestion | null) =>
  q && pools.prompt ? [...seen, pools.prompt(q.skillId, q.level, q.seed)].slice(-SEEN_MAX) : seen;

/** Tirage : `random` ∈ [0, 1) ; `seed` donne la graine du générateur de question. */
export interface BattleDice {
  readonly random: () => number;
  readonly seed: () => number;
}

/** Niveau des mobs : les 3 premiers au niveau 1, les suivants au niveau 2. */
export const mobLevel = (index: number): 1 | 2 => (index < 2 ? 1 : 2);

/** Étape du boss selon ses vies restantes : 2 problèmes, puis le piège pour la dernière vie. */
export const bossStage = (lives: number): BattleStage => (lives <= 1 ? 'piege' : 'probleme');

function pick<T>(items: readonly T[], random: () => number, avoid?: T): T {
  const pool = items.length > 1 && avoid !== undefined ? items.filter((x) => x !== avoid) : items;
  const chosen = pool[Math.floor(random() * pool.length)];
  if (chosen === undefined) throw new Error('Aucun générateur pour ce combat');
  return chosen;
}

function nextQuestion(
  s: Omit<BattleState, 'question'>,
  pools: BattlePools,
  dice: BattleDice,
  previous?: BattleQuestion,
) {
  if (s.mobsDefeated < BATTLE_MOBS) {
    const skillId = s.order[s.mobsDefeated % s.order.length] ?? '';
    const level = mobLevel(s.mobsDefeated);
    return {
      skillId,
      level,
      seed: freshSeed(pools, skillId, level, dice, s.seen),
      stage: 'mob',
    } satisfies BattleQuestion;
  }
  const stage = bossStage(s.bossLives);
  const pool = stage === 'piege' ? pools.traps : pools.problems;
  // Après une erreur contre le boss : une question de la même étape (autre générateur si possible).
  const skillId = pick(pool, dice.random, previous?.stage === stage ? previous.skillId : undefined);
  return { skillId, level: 2, seed: freshSeed(pools, skillId, 2, dice, s.seen), stage } satisfies BattleQuestion;
}

/** `recent` : énoncés des combats précédents, à éviter aussi. */
export function createBattle(
  pools: BattlePools,
  dice: BattleDice,
  recent: readonly string[] = [],
  equipped: readonly ItemId[] = [],
): BattleState {
  if (pools.mobs.length === 0 || pools.problems.length === 0 || pools.traps.length === 0) {
    throw new Error('Chapitre sans combat de boss');
  }
  const base = {
    status: 'fighting' as const,
    hearts: HERO_HEARTS,
    maxHearts: HERO_HEARTS,
    bossLives: BOSS_LIVES,
    mobsDefeated: 0,
    turn: 0,
    order: shuffleWith(pools.mobs, dice.random),
    shield: false,
    hintShown: false,
    strongHint: false,
    itemsUsed: 0,
    combo: 0,
    maxCombo: 0,
    criticals: 0,
    damage: 0,
    equipped: equipped.slice(0, MAX_ITEMS_PER_BATTLE),
    answered: 0,
    correct: 0,
    misses: [],
    seen: recent.slice(-SEEN_MAX),
  };
  const question = nextQuestion(base, pools, dice);
  return { ...base, seen: remember(pools, base.seen, question), question };
}

/** Barème du combat (docs/adr/0046) : dégâts d'un coup, égaux à son XP. */
export const HIT_DAMAGE = 10;
/** Coup critique : trouvé seul du premier coup, sans objet Indice sur la question. */
export const CRITICAL_DAMAGE = 15;
/** Supplément par coup à partir de la 3e bonne réponse d'affilée. */
export const COMBO_BONUS = 5;
export const COMBO_BONUS_FROM = 3;

/** Coup d'une bonne réponse, après `comboBefore` réussites d'affilée ; `hinted` : objet Indice utilisé. */
export function strikeFor(comboBefore: number, hinted: boolean): Strike {
  const combo = comboBefore + 1;
  const critical = !hinted;
  const damage = (critical ? CRITICAL_DAMAGE : HIT_DAMAGE) + (combo >= COMBO_BONUS_FROM ? COMBO_BONUS : 0);
  return { damage, critical, combo };
}

/** Compteurs du bilan après une réponse ; une erreur éteint la flamme (0 dégât). */
const tally = (s: BattleState, strike: Strike | null) => ({
  combo: strike?.combo ?? 0,
  maxCombo: Math.max(s.maxCombo, strike?.combo ?? 0),
  criticals: s.criticals + (strike?.critical ? 1 : 0),
  damage: s.damage + (strike?.damage ?? 0),
});

/**
 * Applique une réponse : bonne → tir (mob vaincu ou boss −1 vie) ; mauvaise → riposte (−1 cœur, ou
 * bouclier consommé). Après une erreur, l'adversaire reste : un mob pose une autre question de sa
 * notion, le boss une question d'un autre générateur de la même étape (si possible). À 0 cœur, le combat est perdu.
 */
export function answerBattle(
  s: BattleState,
  pools: BattlePools,
  correct: boolean,
  dice: BattleDice,
): { state: BattleState; outcome: BattleOutcome; strike: Strike | null } {
  if (s.status !== 'fighting' || !s.question) throw new Error('Combat terminé');
  const q = s.question;
  const onMob = q.stage === 'mob';
  let hearts = s.hearts;
  let shield = s.shield;
  let outcome: BattleOutcome = 'hit';
  if (!correct) {
    if (shield) {
      shield = false;
      outcome = 'blocked';
    } else {
      hearts -= 1;
      outcome = 'riposte';
    }
  }
  const strike = correct ? strikeFor(s.combo, s.hintShown) : null;
  // Un mob ne tombe que sur une bonne réponse : après une erreur, il reste et pose une autre question.
  const mobsDefeated = onMob && correct ? s.mobsDefeated + 1 : s.mobsDefeated;
  const bossLives = !onMob && correct ? s.bossLives - 1 : s.bossLives;
  const status: BattleStatus = hearts <= 0 ? 'lost' : bossLives <= 0 ? 'won' : 'fighting';
  const next = {
    ...s,
    status,
    hearts,
    shield,
    mobsDefeated,
    bossLives,
    turn: s.turn + 1,
    hintShown: false,
    strongHint: false,
    answered: s.answered + 1,
    correct: s.correct + (correct ? 1 : 0),
    misses: correct ? s.misses : [...s.misses, q.skillId],
    ...tally(s, strike),
  };
  const question = status === 'fighting' ? nextQuestion(next, pools, dice, q) : null;
  return { state: { ...next, seen: remember(pools, next.seen, question), question }, outcome, strike };
}

/** Raison du refus d'un objet, ou null s'il peut servir maintenant. */
export function itemRefusal(
  s: Pick<BattleState, 'status' | 'equipped' | 'hearts' | 'maxHearts' | 'shield' | 'strongHint'>,
  item: ItemId,
): string | null {
  if (s.status !== 'fighting') return 'Le combat est terminé';
  if (!s.equipped.includes(item)) return `${ITEM_INFO[item].name} : pas équipé pour ce combat`;
  if (item === 'soin' && s.hearts >= s.maxHearts) return 'Tes cœurs sont déjà pleins';
  if (item === 'bouclier' && s.shield) return 'Ton bouclier est déjà levé';
  if (item === 'indice' && s.strongHint) return 'L’indice est déjà affiché';
  return null;
}

export function applyItem(s: BattleState, item: ItemId): BattleState {
  const refusal = itemRefusal(s, item);
  if (refusal) throw new Error(refusal);
  const slot = s.equipped.indexOf(item);
  const used = { ...s, itemsUsed: s.itemsUsed + 1, equipped: s.equipped.filter((_, i) => i !== slot) };
  if (item === 'soin') return { ...used, hearts: s.hearts + 1 };
  if (item === 'bouclier') return { ...used, shield: true };
  // Indice : le 1er montre l'indice, le 2e sur la même question le renforce.
  return { ...used, hintShown: true, strongHint: s.hintShown };
}

/** Notion la plus souvent à renforcer (la plus récente en cas d'égalité), parmi les notions d'entraînement. */
export function weakestSkill(s: BattleState, trainable: readonly string[]): string | null {
  const counts = new Map<string, number>();
  for (const id of s.misses) if (trainable.includes(id)) counts.set(id, (counts.get(id) ?? 0) + 1);
  let best: string | null = null;
  let max = 0;
  for (const id of [...s.misses].reverse()) {
    const n = counts.get(id) ?? 0;
    if (n > max) {
      max = n;
      best = id;
    }
  }
  return best;
}

export const BATTLE_FIRST_WIN_COINS = 50;

/**
 * XP d'un combat : les dégâts infligés, sans bonus de victoire ni de vitesse (docs/adr/0046 ; le total
 * d'une victoire reste proche de l'ancien barème, vérifié par simulation).
 */
export const battleXp = (s: Pick<BattleState, 'damage'>) => s.damage;
