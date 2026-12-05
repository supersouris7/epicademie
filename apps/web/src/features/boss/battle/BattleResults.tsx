import { useLocation, useNavigate } from 'react-router';
import { getSkill, type Chapter } from '@epicademie/content';
import { accord, BOSS_MEDAL_LABELS, type BattleSummary, type Profile } from '@epicademie/shared';
import type { CelebrationEffect } from '../../../shared/ui/Celebration.tsx';
import { ChestReveal } from '../../../shared/ui/game/ChestReveal.tsx';
import { EndFact, EndScreen } from '../../../shared/ui/game/EndScreen.tsx';
import { GameIcon } from '../../../shared/ui/game/GameIcon.tsx';
import { GameRecap } from '../../training/index.ts';
import { characterSrc } from '../../../design/assets.ts';
import { HeroFace } from '../../../shared/battle/HeroFace.tsx';
import { bossPoseId } from '../../../design/bosses.ts';
import { CharacterSprite } from '../../../shared/ui/game/CharacterSprite.tsx';
import { BOSS_MEDAL_ICONS, bossOf } from '../../../design/bosses.ts';
import { RELICS } from '../../../design/relics.ts';

import { FROM_BATTLE } from './constants.ts';

/** À partir de cette série, des éclairs s'ajoutent au feu d'artifice. */
const LIGHTNING_COMBO = 5;

/** Bilan de combat : dégâts infligés, coups critiques et plus longue série. */
export function BattleStats({ summary }: { readonly summary: BattleSummary }) {
  const stats = [
    { label: 'Dégâts', value: String(summary.damage) },
    { label: '★ Critiques', value: String(summary.criticals) },
    { label: '🔥 Combo max', value: summary.maxCombo > 0 ? `×${summary.maxCombo}` : '—' },
  ];
  return (
    <dl aria-label="Bilan du combat" className="cartoon bg-surface grid grid-cols-3 gap-2 p-3 text-center">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col-reverse justify-end">
          <dt className="text-muted text-sm font-bold sm:text-base">{s.label}</dt>
          <dd className="font-display text-3xl tabular-nums sm:text-4xl">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Coffre d'une médaille nouvelle ou meilleure (de sa rareté) ; victoire sans mieux : un mot positif. */
function BattleChest({ summary }: { readonly summary: BattleSummary }) {
  if (summary.chest) return <ChestReveal chest={summary.chest} />;
  if (!summary.won) return null;
  return (
    <p className="cartoon bg-surface-2 p-3 text-center font-bold">
      Déjà maîtrisé ! Défie un autre boss pour gagner un coffre.
    </p>
  );
}

/** Fête du combat : feu d'artifice pour un boss vaincu (et éclairs pour une belle série), rien après une défaite. */
function effectsOf(summary: BattleSummary): readonly CelebrationEffect[] {
  if (!summary.won) return [];
  return summary.maxCombo >= LIGHTNING_COMBO ? ['fireworks', 'lightning'] : ['fireworks'];
}

/** Médaille du combat, XP, et niveau ou pièces. */
function BattleFacts({ summary }: { readonly summary: BattleSummary }) {
  const { medal, newBest, xpGained, coinsGained, levelAfter, levelBefore } = summary;
  return (
    <>
      {medal && (
        <EndFact
          icon={BOSS_MEDAL_ICONS[medal]}
          big={BOSS_MEDAL_LABELS[medal]}
          text={newBest ? 'nouveau record !' : 'ton record reste le même'}
        />
      )}
      <EndFact icon="icons-resources-xp" big={`+${xpGained}`} text="XP" />
      {levelAfter > levelBefore ? (
        <EndFact accent big={`Niveau ${levelAfter}`} text="atteint !" />
      ) : (
        coinsGained > 0 && <EndFact icon="icons-resources-coin" big={`+${coinsGained}`} text="pièces" />
      )}
    </>
  );
}

/** Butin du combat : éclat de relique de la 1re victoire et coffre de la médaille. */
function BattleLoot({ summary, chapter }: { readonly summary: BattleSummary; readonly chapter: Chapter }) {
  const relic = RELICS[chapter.subject];
  return (
    <>
      {summary.firstWin && (
        <section className="cartoon bevel bg-accent flex flex-col items-center gap-3 p-4 text-center">
          <GameIcon id={relic.icon} size={80} />
          <h3 className="font-display text-toon text-2xl">1re victoire : un éclat de relique !</h3>
          <p className="font-bold text-white">Tu gagnes un éclat du {relic.name} : retrouve-le dans Mes progrès.</p>
        </section>
      )}
      <BattleChest summary={summary} />
    </>
  );
}

/** Bilan du combat : UN écran (boss vaincu ou pas, dégâts, médaille, gains) ; butin et récap à la demande. */
export function BattleResults({
  profileId,
  summary,
  chapter,
  gender,
  hero,
  onExit,
}: {
  readonly profileId: string;
  readonly summary: BattleSummary;
  readonly chapter: Chapter;
  readonly gender: Profile['gender'];
  readonly hero: Profile['hero'];
  readonly onExit: (to: string, state?: unknown) => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const boss = bossOf(chapter);
  const weak = summary.weakSkill ? getSkill(summary.weakSkill) : undefined;
  const bossPose = characterSrc(bossPoseId(boss.id, summary.won ? 'defeat' : 'victory'));
  const trainTo = weak
    ? `/partie/entrainement/${chapter.id}/${weak.id}`
    : `/jouer/entrainement/${chapter.subject}/${chapter.id}`;
  const hasLoot = summary.chest !== null || summary.firstWin;
  return (
    <EndScreen
      effects={effectsOf(summary)}
      title={summary.won ? `${boss.name} est vaincu !` : `${boss.name} n’est pas encore vaincu`}
      caption={
        summary.won
          ? summary.hearts === 3
            ? `Sans perdre un cœur, ${accord(gender, 'champion', 'championne')} !`
            : `Il te restait ${summary.hearts} cœur${summary.hearts > 1 ? 's' : ''}.`
          : 'On s’entraîne un peu, et on revient !'
      }
      hero={
        <div className="flex items-end gap-1">
          {/* Le héros en entier : victoire, ou la tête basse après une défaite ; le boss KO ou derrière son bouclier. */}
          {summary.won ? (
            <CharacterSprite hero={hero} state="victory" height={100} />
          ) : (
            <HeroFace hero={hero} expression="determine" size={80} />
          )}
          {bossPose && <img src={bossPose} alt="" aria-hidden className="h-[90px] w-[90px] object-contain" />}
        </div>
      }
      value={String(summary.damage)}
      unit="dégâts infligés"
      facts={<BattleFacts summary={summary} />}
      reward={
        hasLoot
          ? {
              label: summary.chest ? 'Un coffre à ouvrir' : 'Éclat de relique',
              content: <BattleLoot summary={summary} chapter={chapter} />,
            }
          : undefined
      }
      details={{
        label: 'Voir mon récap',
        content: (
          <>
            {!hasLoot && <BattleChest summary={summary} />}
            <BattleStats summary={summary} />
            <GameRecap profileId={profileId} rows={summary.skills} />
          </>
        ),
      }}
      primary={
        summary.won
          ? {
              label: 'Autres boss',
              icon: 'icons-navigation-next',
              onClick: () => onExit(`/jouer/boss/${chapter.subject}?classe=${chapter.grade}`, FROM_BATTLE),
            }
          : {
              label: weak ? `On s’entraîne : ${weak.title}` : 'On s’entraîne',
              icon: 'icons-navigation-lesson',
              variant: 'success',
              onClick: () => onExit(trainTo),
            }
      }
      secondary={{
        label: 'Rejouer',
        icon: 'icons-navigation-retry',
        onClick: () => void navigate(location.pathname, { replace: true, state: { replay: Date.now() } }),
      }}
    />
  );
}
