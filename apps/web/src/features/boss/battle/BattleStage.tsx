import { BATTLE_MOBS, BOSS_LIVES, type HeroId } from '@epicademie/shared';
import { BattleArena } from '../../../shared/battle/BattleArena.tsx';
import { BattleBar } from '../../../shared/battle/BattleBar.tsx';
import { QuipRow } from '../../../shared/battle/BattleScenes.tsx';
import { StrikeOverlay } from '../../../shared/battle/Strike.tsx';
import { GameButton } from '../../../shared/ui/game/GameButton.tsx';
import { Questy } from '../../../shared/ui/mascot/Questy.tsx';
import type { BossIdentity } from '../../../design/bosses.ts';
import { currentEnemy, enemyHead, summonedEnemy } from './enemy.ts';
import { HIT_MS } from './constants.ts';
import { onBoss, type BattleError, type BattleScreen } from './state.ts';

/** Morceaux d'affichage de l'écran de combat (sans état propre). */

export interface StageProps {
  readonly screen: BattleScreen;
  readonly hero: HeroId;
  readonly boss: BossIdentity;
}

/** HUD de combat : portraits, barres de vie, VS et manches. */
export function BattleHud({ screen: s, hero, boss }: StageProps) {
  const battle = s.battle;
  const enemy = currentEnemy(boss, battle);
  const mobsDefeated = Math.min(battle?.mobsDefeated ?? 0, BATTLE_MOBS);
  return (
    <BattleBar
      hero={hero}
      face={s.heroFace}
      hearts={battle?.hearts ?? 3}
      maxHearts={battle?.maxHearts ?? 3}
      shield={battle?.shield ?? false}
      enemyName={enemy?.name ?? boss.name}
      enemyImage={enemyHead(boss, battle, enemy, { boss: s.bossFace, mob: s.mobFace })}
      enemyFilter={enemy?.filter}
      enemyKey={enemy?.key ?? 'boss'}
      bossLives={battle && onBoss(battle) ? battle.bossLives : null}
      bossMax={BOSS_LIVES}
      mobsLeft={BATTLE_MOBS - mobsDefeated}
      mobsMax={BATTLE_MOBS}
      // Une erreur éteint le feu tout de suite, avant que le serveur fasse avancer le combat.
      streak={s.missed ? 0 : (battle?.combo ?? 0)}
      shot={s.shot}
      riposte={s.riposte}
    />
  );
}

/**
 * Les coups se jouent en grand, personnages entiers, à la place de l'énoncé et de la zone de
 * réponse, le temps de l'animation : jamais par-dessus le HUD, aucune saisie possible. Les
 * répliques ne s'affichent qu'ici : elles ne recouvrent jamais un énoncé.
 */
export function ActionScene({ screen: s, hero, boss }: StageProps) {
  return (
    <div data-testid="battle-scene" className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden pb-2">
      <QuipRow hero={s.heroQuip} enemy={s.enemyQuip} />
      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0">
          <BattleArena
            hero={hero}
            heroState={s.heroState}
            enemy={s.summoning ? null : currentEnemy(boss, s.battle)}
            summon={s.summoning ? summonedEnemy(boss, s) : null}
            enemyState={s.enemyState}
            // Seul le dernier coup se rejoue (sinon l'ancien tir repart avec la riposte).
            shot={s.lastHit === 'shot' ? s.shot : 0}
            riposte={s.lastHit === 'riposte' ? s.riposte : 0}
            shield={s.battle?.shield ?? false}
            entrance={false}
            hitSeconds={HIT_MS / 1000}
            finalBlow={s.finalBlow}
          />
          {s.strike && <StrikeOverlay key={s.shot} strike={s.strike} delay={HIT_MS / 1000} />}
        </div>
      </div>
    </div>
  );
}

/** Attente : le boss arrive (avant la 1re question) ou le combat se termine. */
export function BattleWaiting({ started, bossName }: { readonly started: boolean; readonly bossName: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3">
      <Questy mood={started ? 'wow' : 'angry'} size={100} />
      <p className="font-display text-2xl">{started ? 'Fin du combat…' : `${bossName} arrive…`}</p>
    </div>
  );
}

/** Erreur bloquante ; un combat expiré (mise à jour du jeu) peut être relancé. */
export function BattleFailure({
  error,
  onReplay,
  onLeave,
}: {
  readonly error: BattleError;
  readonly onReplay: () => void;
  readonly onLeave: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 p-8 text-center">
      <Questy mood="sad" size={120} />
      <p className="text-xl font-bold">{error.message}</p>
      {error.canReplay && <GameButton onClick={onReplay}>Relancer le combat</GameButton>}
      <GameButton variant={error.canReplay ? 'surface' : 'primary'} onClick={onLeave}>
        Retour aux boss
      </GameButton>
    </div>
  );
}
