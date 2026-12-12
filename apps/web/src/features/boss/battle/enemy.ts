import type { BattleView } from '@epicademie/shared';
import type { ArenaEnemy } from '../../../shared/battle/BattleArena.tsx';
import { assetSrc, type BossExpression, type HeroExpression, type PiBotHead } from '../../../design/assets.ts';
import { bossHeadId, bossPoseId, mobHeadId, mobName, mobOf, type BossIdentity } from '../../../design/bosses.ts';
import { combatHead, hasCombatPoses } from '../../../design/combat-poses.ts';
import { onBoss, type BattleScreen } from './state.ts';

/** Adversaires affichés pendant un combat de boss (fonctions pures, sans état). */

/** Le boss en personne (entrée en scène). */
export const bossEnemy = (boss: BossIdentity): ArenaEnemy => ({
  key: 'boss',
  name: boss.name,
  boss: true,
  actor: hasCombatPoses(boss.id) ? boss.id : undefined,
  image: bossPoseId(boss.id, 'idle'),
  poses: {
    idle: bossPoseId(boss.id, 'idle'),
    attack: bossPoseId(boss.id, 'attack'),
    hurt: bossPoseId(boss.id, 'hurt'),
    ko: bossPoseId(boss.id, 'defeat'),
    shield: bossPoseId(boss.id, 'shield'),
  },
});

/** Adversaire du moment : le mob de la question, puis le boss (toujours en pose tournée vers le héros). */
export function currentEnemy(boss: BossIdentity, battle: BattleView | null): ArenaEnemy | null {
  if (!battle) return null;
  if (onBoss(battle)) {
    return bossEnemy(boss);
  }
  return mobEnemy(boss, battle);
}

/** Le mob du moment (sans condition sur l'état du combat). */
function mobEnemy(boss: BossIdentity, battle: BattleView | null): ArenaEnemy {
  const defeated = battle?.mobsDefeated ?? 0;
  const mob = mobOf(boss, defeated);
  return {
    key: `mob-${defeated}`,
    name: mobName(mob),
    boss: false,
    actor: hasCombatPoses(mob) ? mob : undefined,
    image: `bosses-minions-${mob}`,
  };
}

/** Visage de planche (`visages.png`) qui rend l'expression d'un boss ou d'un mob. */
const BOSS_HEAD: Record<BossExpression, HeroExpression> = {
  menace: 'determine',
  moqueur: 'clin-oeil',
  colere: 'colere',
  surprise: 'surprise',
  perplexe: 'reflexion',
  rire: 'rire',
  'clin-oeil': 'clin-oeil',
  amour: 'affection',
  triste: 'triste',
  inquiet: 'surprise',
  furieux: 'colere',
  concentre: 'determine',
  ko: 'etourdi',
};
const MOB_HEAD: Record<PiBotHead, HeroExpression> = {
  menace: 'colere',
  moqueur: 'clin-oeil',
  joie: 'joie',
  rire: 'rire',
  surprise: 'surprise',
  triste: 'triste',
  etourdi: 'etourdi',
  colere: 'colere',
  reflexion: 'reflexion',
  idee: 'enthousiaste',
  amour: 'affection',
  dort: 'triste',
};

/** Tête de l'adversaire dans le bandeau, avec son expression du moment. */
export function enemyHead(
  boss: BossIdentity,
  battle: BattleView | null,
  enemy: ArenaEnemy | null,
  faces: { readonly boss: BossExpression; readonly mob: PiBotHead },
): string {
  if (!enemy) return 'placeholder-boss';
  const mob = mobOf(boss, battle?.mobsDefeated ?? 0);
  const drawn = enemy.boss ? bossHeadId(boss.id, faces.boss) : mobHeadId(mob, faces.mob);
  if (assetSrc(drawn)) return drawn;
  // Personnage livré par planches (poses de combat) : son visage de planche.
  const face = enemy.boss ? combatHead(boss.id, BOSS_HEAD[faces.boss]) : combatHead(mob, MOB_HEAD[faces.mob]);
  return face ?? drawn;
}

/**
 * Adversaire des scènes en grand : le boss au face-à-face ; il disparaît (« exit »), puis le 1er
 * mob entre ; plus tard, le boss qui arrive après le dernier mob.
 */
export function stagedEnemy(boss: BossIdentity, s: BattleScreen): ArenaEnemy | null {
  if (s.arrival || s.introStage === 'mob') return currentEnemy(boss, s.battle);
  return s.introStage === 'boss' || s.introStage === 'summon' ? bossEnemy(boss) : null;
}

/** Mob en cours d'invocation (matérialisé à côté du boss, ou à la place du mob vaincu) ; null sinon. */
export function summonedEnemy(boss: BossIdentity, s: BattleScreen): ArenaEnemy | null {
  const summoning = s.introStage === 'summon' || s.introStage === 'exit' || (s.summoning && !s.arrival);
  return summoning ? mobEnemy(boss, s.battle) : null;
}
