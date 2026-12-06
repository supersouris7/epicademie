import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { HERO_NAMES, type HeroId } from '@epicademie/shared';
import { BattleArena, type ArenaEnemy, type EnemyState } from '../../../shared/battle/BattleArena.tsx';
import { ComicBubble } from '../../../shared/battle/ComicBubble.tsx';
import { HeroFace } from '../../../shared/battle/HeroFace.tsx';
import { Shake } from '../../../shared/battle/BattleScenes.tsx';
import { QuestyPose } from '../../../shared/ui/mascot/QuestyPose.tsx';
import { PASS_DELAY_MS } from '../../../shared/ui/game/PassZone.tsx';
import type { ArrivalLines, IntroStage } from './state.ts';
import type { Exchange } from '../../../shared/lib/dialogue.ts';
import {
  assetSrc,
  PLACEHOLDER_SRC,
  type AnimationState,
  type BossExpression,
  type HeroExpression,
} from '../../../design/assets.ts';
import { BOSS_GESTURE, combatBossHead, HERO_GESTURE, type Gesture } from '../../../design/combat-sprites.ts';
import { bossHeadId, type bossOf } from '../../../design/bosses.ts';

/**
 * Cadence des bulles (ms) : la première une fois les personnages entrés ; ensuite une fois la précédente écrite
 * et lue (un toucher va plus vite).
 */
const FACE_OFF_AT_MS = { first: 1000, then: 1300 };
const ARRIVAL_AT_MS = { first: 1800, then: 1100 };

/** Une réplique de la bande dessinée. */
interface Reply {
  readonly who: 'hero' | 'boss' | 'questy';
  readonly name: string;
  readonly text: string;
  readonly face?: HeroExpression | BossExpression;
}

/**
 * Mise en scène en grand, plein écran, façon bande dessinée : face-à-face au début du combat (le boss provoque, le
 * héros répond, vannes aller-retour) ou arrivée du boss après le dernier mob (il se présente, le héros réagit, Questy
 * encourage). Les bulles jaillissent et le texte s'écrit ; un toucher (ou Entrée/Espace) finit d'écrire la bulle,
 * puis passe à la suivante, puis lance la suite. « Passer » (en bas) saute tout.
 */
export function BattleIntro({
  hero,
  heroState,
  enemy,
  enemyState,
  shield,
  boss,
  introStage,
  arrival,
  exchange,
  arrivalLines,
  onContinue,
}: {
  readonly hero: HeroId;
  readonly heroState: AnimationState;
  readonly enemy: ArenaEnemy | null;
  readonly enemyState: EnemyState;
  readonly shield: boolean;
  readonly boss: ReturnType<typeof bossOf>;
  readonly introStage: IntroStage;
  readonly arrival: boolean;
  readonly exchange: readonly Exchange[];
  readonly arrivalLines: ArrivalLines | null;
  readonly onContinue: () => void;
}) {
  const replies = buildReplies({ arrival, arrivalLines, exchange, bossName: boss.name, hero });
  const zone = useRef<HTMLButtonElement>(null);
  const flow = useBubbleFlow(replies.length, arrival ? ARRIVAL_AT_MS : FACE_OFF_AT_MS, onContinue, zone);
  const { shown, skip } = flow;

  // Celui qui parle fait un geste ; l'autre attend.
  const last = shown > 0 ? replies[shown - 1] : undefined;
  const heroGesture = gestureOf(last, 'hero');
  const enemyGesture = gestureOf(last, 'boss');
  const talking = introStage === 'boss' || arrival;
  return (
    <div className="relative min-h-0 flex-1" data-testid={arrival ? 'boss-arrival' : 'battle-intro'}>
      <Shake delay={arrival ? 0.9 : 0} key={arrival ? 'arrival' : 'intro'}>
        <BattleArena
          hero={hero}
          heroState={heroState}
          enemy={enemy}
          enemyState={enemyState}
          shot={0}
          riposte={0}
          shield={shield}
          heroEntrance={!arrival}
          entrance={arrival || introStage !== 'exit'}
          entranceSeconds={arrival ? 1.8 : 0.9}
          heroGesture={talking && heroState === 'idle' ? heroGesture : null}
          enemyGesture={talking && enemyState === 'idle' ? enemyGesture : null}
          ground="low"
        >
          {/* Bulles : la plus récente en bas, près des combattants ; les anciennes remontent, estompées, et sortent par le haut. */}
          <div
            className="pointer-events-none absolute inset-x-3 top-2 z-10 flex flex-col justify-end gap-5 overflow-hidden pb-9 sm:inset-x-8"
            style={{ bottom: 'calc(var(--ground) + var(--boss) * 1.05)' }}
          >
            {(talking ? replies.slice(0, shown) : []).map((r, i) => (
              <Bubble
                key={i}
                reply={r}
                hero={hero}
                boss={boss.id}
                old={i < shown - 1}
                skip={skip}
                onDone={() => flow.markTyped(i + 1)}
              />
            ))}
          </div>
        </BattleArena>
      </Shake>
      {talking && (
        <>
          {/* Zone de toucher : tout l'écran (le bouton « Passer » reste au-dessus). Entrée et Espace l'activent. */}
          <button
            ref={zone}
            type="button"
            aria-label="Bulle suivante"
            data-tap-zone
            onClick={flow.tap}
            className="absolute inset-0 z-10 cursor-pointer outline-none"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center">
            <button
              type="button"
              onClick={onContinue}
              className="font-display text-toon pointer-events-auto min-h-12 min-w-36 cursor-pointer rounded-2xl border-[3px] border-[var(--outline)] bg-black/55 px-6 text-xl tracking-wider text-white shadow-[0_4px_0_var(--outline)] active:translate-y-0.5"
            >
              Passer
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/** Geste de celui qui vient de parler (null pour l'autre) : sa pose suit l'expression de sa réplique. */
function gestureOf(last: Reply | undefined, who: 'hero' | 'boss'): Gesture | null {
  if (last?.who !== who || !last.face) return null;
  return who === 'hero' ? HERO_GESTURE[last.face as HeroExpression] : BOSS_GESTURE[last.face as BossExpression];
}

/** Les répliques du dialogue : arrivée du boss (il se présente, le héros réagit, Questy encourage) ou face-à-face. */
function buildReplies({
  arrival,
  arrivalLines,
  exchange,
  bossName,
  hero,
}: {
  readonly arrival: boolean;
  readonly arrivalLines: ArrivalLines | null;
  readonly exchange: readonly Exchange[];
  readonly bossName: string;
  readonly hero: HeroId;
}): Reply[] {
  if (!arrival)
    return exchange.map((e) => ({
      who: e.speaker,
      name: e.speaker === 'boss' ? bossName : HERO_NAMES[hero],
      text: e.line.text,
      face: e.line.face,
    }));
  if (!arrivalLines) return [];
  return [
    { who: 'boss', name: bossName, text: arrivalLines.boss.text, face: arrivalLines.boss.face },
    { who: 'hero', name: HERO_NAMES[hero], text: arrivalLines.hero.text, face: arrivalLines.hero.face },
    { who: 'questy', name: 'Questy', text: arrivalLines.questy },
  ];
}

/**
 * Déroulé des bulles : la suivante arrive toute seule (une fois la précédente écrite puis lue) ou à un toucher ; un
 * toucher pendant l'écriture finit d'écrire ; après la dernière, il lance la suite. Les touchers des premiers instants
 * sont ignorés (anti double-toucher).
 */
function useBubbleFlow(
  total: number,
  pace: { readonly first: number; readonly then: number },
  onContinue: () => void,
  zone: RefObject<HTMLButtonElement | null>,
) {
  const [shown, setShown] = useState(0);
  const [typed, setTyped] = useState(0);
  const [skip, setSkip] = useState(0);
  const showNext = useCallback(() => setShown((n) => n + 1), []);
  const markTyped = useCallback((n: number) => setTyped((t) => Math.max(t, n)), []);
  useEffect(() => {
    if (shown >= total || typed < shown) return;
    const t = window.setTimeout(showNext, shown === 0 ? pace.first : pace.then);
    return () => window.clearTimeout(t);
  }, [shown, typed, total, pace, showNext]);

  const ready = useRef(false);
  useEffect(() => {
    zone.current?.focus();
    ready.current = false;
    const t = window.setTimeout(() => {
      ready.current = true;
    }, PASS_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [zone]);
  const tap = () => {
    if (!ready.current) return;
    if (shown < total && typed >= shown) showNext();
    else if (typed < shown) setSkip((n) => n + 1);
    else onContinue();
  };
  return { shown, skip, tap, markTyped };
}

/** Bulle d'une réplique, avec la tête de celui qui parle. */
function Bubble({
  reply,
  hero,
  boss,
  old,
  skip,
  onDone,
}: {
  readonly reply: Reply;
  readonly hero: HeroId;
  readonly boss: string;
  readonly old: boolean;
  readonly skip: number;
  readonly onDone: () => void;
}) {
  if (reply.who === 'hero')
    return (
      <ComicBubble
        side="left"
        name={reply.name}
        text={reply.text}
        tone="hero"
        old={old}
        skip={skip}
        onDone={onDone}
        head={<HeroFace hero={hero} expression={(reply.face ?? 'determine') as HeroExpression} size={56} />}
      />
    );
  if (reply.who === 'boss') {
    const face = (reply.face ?? 'moqueur') as BossExpression;
    const src = combatBossHead(boss, face) ?? assetSrc(bossHeadId(boss, face)) ?? PLACEHOLDER_SRC;
    return (
      <ComicBubble
        side="right"
        name={reply.name}
        text={reply.text}
        tone="villain"
        old={old}
        skip={skip}
        onDone={onDone}
        head={<img src={src} alt="" draggable={false} className="h-14 w-14 object-contain" />}
      />
    );
  }
  return (
    <ComicBubble
      side="left"
      name={reply.name}
      text={reply.text}
      tone="friend"
      old={old}
      skip={skip}
      onDone={onDone}
      head={<QuestyPose pose="bravo" mood="proud" size={56} />}
    />
  );
}
