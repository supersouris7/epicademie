import { StatementPanel } from '../../shared/question/StatementPanel.tsx';
import { RecapScreen } from '../training/index.ts';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { generate, getAnySkill, getChapter, type Question } from '@epicademie/content';
import { overTitle } from './arenaText.ts';
import { ArenaEventBanner } from './ArenaEventBanner.tsx';
import { ARENA_HEARTS, ARENA_MAX_PLAYERS, type ArenaView, type Profile } from '@epicademie/shared';
import { HeroFace } from '../../shared/battle/HeroFace.tsx';
import { HeroSays } from '../../shared/battle/BattleScenes.tsx';
import { Confetti } from '../../shared/ui/Confetti.tsx';
import { ListenButton } from '../../shared/question/ListenButton.tsx';
import { Figure } from '../../shared/question/figures/Figure.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { QuestionTools } from '../../shared/question/QuestionTools.tsx';
import { SpeechBubble } from '../../shared/ui/SpeechBubble.tsx';
import { heroSays } from '../../shared/lib/dialogue.ts';
import { dockSize, statementSize } from '../../shared/question/tools.ts';
import { AlertSymbol } from '../../shared/ui/game/AlertSymbol.tsx';
import { DangerHalo, LastLifeAnnouncer } from '../../shared/ui/game/Hud.tsx';
import { GameHud } from '../../shared/ui/game/GameHud.tsx';
import { PauseMenu } from '../../shared/ui/game/PauseMenu.tsx';
import { ReportButton } from '../../shared/question/ReportButton.tsx';
import { playSound, setSoundEnabled } from '../../shared/lib/sound.ts';
import { PlayerPortrait, useRealtime } from '../realtime/index.ts';
import { ArenaRewardNote } from './ArenaReward.tsx';
import { ChapterChoice } from './ChapterChoice.tsx';

/**
 * Arène : 2 à 4 joueurs connectés, chacun sur son appareil. À son tour, on répond à une question du
 * chapitre : juste = on attaque l'adversaire le plus en forme ; faux ou trop lent = on perd un cœur.
 * Le dernier debout gagne. L'état de la partie vit sur le serveur.
 */
export function Arena({ profile }: { readonly profile: Profile }) {
  const arena = useRealtime((s) => s.arena);
  if (!arena) return <ArenaSetup profile={profile} />;
  if (arena.phase === 'lobby') return <ArenaLobby profile={profile} arena={arena} />;
  return <ArenaGame profile={profile} arena={arena} />;
}

function ArenaSetup({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const online = useRealtime((s) => s.online);
  const others = online.filter((p) => p.id !== profile.id && !p.busy);
  const create = useRealtime((s) => s.createArena);
  const [chapterId, setChapterId] = useState<string | null>(null);
  const [invite, setInvite] = useState<readonly string[]>(() => {
    const id = params.get('invite');
    return id ? [id] : [];
  });
  const toggle = (id: string) =>
    setInvite((l) => (l.includes(id) ? l.filter((x) => x !== id) : l.length < ARENA_MAX_PLAYERS - 1 ? [...l, id] : l));
  return (
    <PageShell title="Duels" back="/multi">
      <div className="flex items-center gap-3">
        <Questy mood="angry" size={80} />
        <SpeechBubble>Chacun son tour : bonne réponse, tu attaques ! Le dernier debout gagne.</SpeechBubble>
      </div>
      <GameButton variant="accent" onClick={() => void navigate('/arene/duel')}>
        ⚡ Duel en direct : répondez en même temps
      </GameButton>
      <ChapterChoice profile={profile} onChange={setChapterId} />
      <section className="flex flex-col gap-2">
        <h2 className="font-display text-2xl tracking-wide">3. Tes adversaires (1 à 3)</h2>
        {others.length === 0 && (
          <p className="text-muted font-bold">Personne n’est disponible : attends qu’un ami se connecte.</p>
        )}
        <div className="flex flex-col gap-2" role="group" aria-label="Adversaires">
          {others.map((p) => (
            <label key={p.id} className="cartoon bg-surface flex cursor-pointer items-center gap-3 p-2.5">
              <input
                type="checkbox"
                checked={invite.includes(p.id)}
                onChange={() => toggle(p.id)}
                className="h-6 w-6 accent-[var(--accent)]"
              />
              <PlayerPortrait id={p.id} hero={p.hero} expression="determine" size={88} />
              <span className="font-display text-xl tracking-wide">{p.name}</span>
            </label>
          ))}
        </div>
      </section>
      <GameButton
        size="lg"
        variant="danger"
        icon="icons-navigation-play"
        disabled={!chapterId || invite.length === 0}
        onClick={() => chapterId && create(chapterId, invite)}
      >
        Envoyer les invitations
      </GameButton>
    </PageShell>
  );
}

export function PlayerChip({ arena, id, me }: { readonly arena: ArenaView; readonly id: string; readonly me: string }) {
  const p = arena.players.find((x) => x.id === id);
  if (!p) return null;
  const turn = arena.turnId === id;
  const out = arena.phase !== 'lobby' && p.hearts <= 0;
  const lastLife = arena.phase !== 'lobby' && p.hearts === 1;
  return (
    <div
      className={`cartoon flex min-w-0 flex-col items-center gap-0.5 p-2 transition-transform ${turn ? 'bg-accent scale-105 text-white' : 'bg-surface'} ${out ? 'opacity-40 grayscale' : ''}`}
    >
      <span className="relative flex">
        {/* Au salon : l'avatar et son contour ; en combat, le visage du héros qui réagit. */}
        {arena.phase === 'lobby' ? (
          <PlayerPortrait id={p.id} hero={p.hero} expression="confiant" size={96} />
        ) : (
          <HeroFace hero={p.hero} expression={out ? 'etourdi' : turn ? 'determine' : 'confiant'} size={48} />
        )}
        {lastLife && <DangerHalo />}
      </span>
      <LastLifeAnnouncer danger={lastLife} name={id === me ? undefined : p.name} />
      <span className="font-display max-w-full truncate text-base tracking-wide">
        {p.name}
        {id === me ? ' (toi)' : ''}
      </span>
      {p.away && (
        <span className="text-danger text-xs font-bold" role="status">
          Déconnecté…
        </span>
      )}
      {arena.phase === 'lobby' ? (
        <span className="text-xs font-bold">{p.ready ? 'Prêt !' : 'Invité…'}</span>
      ) : (
        <span className="flex" aria-label={`${p.hearts} cœurs`} role="img">
          {Array.from({ length: ARENA_HEARTS }, (_, i) => (
            <GameIcon key={i} id={i < p.hearts ? 'icons-resources-life' : 'icons-resources-life-empty'} size={18} />
          ))}
        </span>
      )}
    </div>
  );
}

function ArenaLobby({ profile, arena }: { readonly profile: Profile; readonly arena: ArenaView }) {
  const start = useRealtime((s) => s.startArena);
  const leave = useRealtime((s) => s.leaveArena);
  const host = arena.hostId === profile.id;
  const ready = arena.players.filter((p) => p.ready).length;
  return (
    <PageShell title="Duels · salon" back="/multi">
      <p className="font-display text-xl tracking-wide">{getChapter(arena.chapterId)?.title}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {arena.players.map((p) => (
          <PlayerChip key={p.id} arena={arena} id={p.id} me={profile.id} />
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Questy mood="wink" size={70} />
        <SpeechBubble>
          {host
            ? ready >= 2
              ? 'Tout le monde est là ? Lance le combat !'
              : 'On attend que tes amis acceptent l’invitation…'
            : 'Tu es prêt ! On attend que l’hôte lance la partie.'}
        </SpeechBubble>
      </div>
      <div className="flex flex-wrap gap-3">
        {host && (
          <GameButton size="lg" variant="danger" icon="icons-navigation-play" disabled={ready < 2} onClick={start}>
            Lancer le combat
          </GameButton>
        )}
        <GameButton size="lg" variant="surface" icon="icons-navigation-close" onClick={leave}>
          Quitter le salon
        </GameButton>
      </div>
    </PageShell>
  );
}

export function Countdown({ deadline }: { readonly deadline: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, []);
  const left = Math.max(0, Math.ceil((deadline - now) / 1000));
  return (
    <span
      role="timer"
      className={`font-display flex items-center gap-1 rounded-full px-3 py-1 text-lg ${left <= 10 ? 'bg-danger text-white' : 'bg-surface-2'}`}
    >
      {left <= 10 && <AlertSymbol />}⏱ {left} s
    </span>
  );
}

/** Un son à chaque vie perdue par le joueur (réglage « Effets sonores » respecté). */
function useLifeLossSound(hearts: number, soundOn: boolean) {
  const previous = useRef(hearts);
  useEffect(() => {
    setSoundEnabled(soundOn);
    if (hearts < previous.current) playSound('hurt');
    previous.current = hearts;
  }, [hearts, soundOn]);
}

/** Son d'un critique du joueur de cet appareil (réglage « Effets sonores » respecté). */
function useCriticalSound(arena: ArenaView, me: string, soundOn: boolean) {
  const critical = arena.last?.critical === true && arena.last.playerId === me;
  const { turn } = arena;
  const heard = useRef(turn);
  useEffect(() => {
    if (heard.current === turn) return;
    heard.current = turn;
    setSoundEnabled(soundOn);
    if (critical) playSound('combo');
  }, [turn, critical, soundOn]);
}

/** HUD du duel : les joueurs et leurs cœurs, signalement et Pause. */
function ArenaHud(p: {
  readonly arena: ArenaView;
  readonly me: string;
  readonly question: Question | null;
  readonly onPause: () => void;
}) {
  return (
    <GameHud
      onPause={p.onPause}
      report={p.question && <ReportButton question={p.question} notice="Le duel continue pendant que tu écris." />}
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {p.arena.players.map((player) => (
          <PlayerChip key={player.id} arena={p.arena} id={player.id} me={p.me} />
        ))}
      </div>
    </GameHud>
  );
}

/** Réplique de mon héros ; sur téléphone, à mon tour, la place revient à l'énoncé. */
function MyReply({
  hero,
  line,
  myTurn,
}: {
  readonly hero: Profile['hero'];
  readonly line: ReturnType<typeof heroSays>;
  readonly myTurn: boolean;
}) {
  return (
    <div className={myTurn ? 'phone:hidden' : ''}>
      <HeroSays hero={hero} face={line.face} text={line.text} delay={0.2} />
    </div>
  );
}

function ArenaGame({ profile, arena }: { readonly profile: Profile; readonly arena: ArenaView }) {
  const navigate = useNavigate();
  const answer = useRealtime((s) => s.answerArena);
  const tally = useRealtime((s) => s.tally);
  const createArena = useRealtime((s) => s.createArena);
  const leave = useRealtime((s) => s.leaveArena);
  const q = arena.question;
  const question = useMemo(() => (q ? generate(q.skillId, q.level, q.seed) : null), [q]);
  const [recap, setRecap] = useState(false);
  const [menu, setMenu] = useState(false);
  useLifeLossSound(arena.players.find((p) => p.id === profile.id)?.hearts ?? ARENA_HEARTS, profile.soundOn);
  useCriticalSound(arena, profile.id, profile.soundOn);
  const myTurn = arena.turnId === profile.id;
  const name = (id: string | null) => arena.players.find((p) => p.id === id)?.name ?? '?';
  const turnName = name(arena.turnId);
  const last = arena.last;
  // Réplique de mon héros quand c'est moi qui viens de jouer (ou qui suis attaqué).
  const myLine = useMemo(() => {
    if (!last) return null;
    if (last.playerId === profile.id) return heroSays(profile.hero, last.correct ? 'shoot' : 'hurt');
    if (last.targetId === profile.id) return heroSays(profile.hero, 'hurt');
    return null;
  }, [last, profile.id, profile.hero]);

  if (arena.phase === 'over') {
    const won = arena.winnerId === profile.id;
    // Égalité : ni réplique de victoire ni de défaite.
    const line = arena.winnerId === null ? null : heroSays(profile.hero, won ? 'victory' : 'defeat');
    if (recap) {
      return (
        <RecapScreen profileId={profile.id} rows={tally}>
          {/* Rejouer : les mêmes joueurs sont réinvités tout de suite (même chapitre). */}
          <GameButton
            icon="icons-navigation-retry"
            onClick={() =>
              createArena(
                arena.chapterId,
                arena.players.filter((p) => p.id !== profile.id).map((p) => p.id),
              )
            }
          >
            Rejouer
          </GameButton>
          <GameButton
            variant="surface"
            icon="icons-navigation-next"
            onClick={() => {
              leave();
              void navigate('/multi');
            }}
          >
            Retour
          </GameButton>
        </RecapScreen>
      );
    }
    return (
      <PageShell title="Duels" back="/multi">
        {won && <Confetti />}
        <div className="flex flex-col items-center gap-3 text-center">
          <h1 className="font-display text-toon text-4xl tracking-wide">{overTitle(arena, profile.id)}</h1>
          <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
            {arena.players.map((p) => (
              <PlayerChip key={p.id} arena={arena} id={p.id} me={profile.id} />
            ))}
          </div>
          <div className="w-full max-w-lg text-left">
            {line ? (
              <HeroSays hero={profile.hero} face={line.face} text={line.text} delay={0.3} />
            ) : (
              <SpeechBubble>Bien joué, personne ne lâche ! On remet ça ?</SpeechBubble>
            )}
          </div>
          <ArenaRewardNote arenaId={arena.id} />
          <GameButton size="lg" icon="icons-navigation-next" onClick={() => setRecap(true)}>
            Suite
          </GameButton>
        </div>
      </PageShell>
    );
  }

  return (
    <div className="mx-auto flex h-dvh max-w-6xl flex-col gap-3 px-3 pt-3 pb-3 sm:px-4">
      <ArenaHud arena={arena} me={profile.id} question={question} onPause={() => setMenu(true)} />
      <ArenaEventBanner arena={arena} />
      {myLine && <MyReply key={`l-${arena.turn}`} hero={profile.hero} line={myLine} myTurn={myTurn} />}
      <div className="flex items-center gap-2">
        <span className="font-display flex-1 text-xl tracking-wide">
          {arena.waitingFor
            ? `En attente de ${turnName} (déconnecté)…`
            : myTurn
              ? 'À toi de jouer !'
              : `Au tour de ${turnName}…`}
        </span>
        {arena.deadline && <Countdown deadline={arena.deadline} />}
      </div>
      {question && q && (
        <main className="side:grid side:grid-cols-[minmax(0,1fr)_minmax(300px,23.75rem)] xl:side:grid-cols-[minmax(0,1fr)_minmax(26.25rem,32.5rem)] flex min-h-0 flex-1 flex-col gap-3">
          <StatementPanel question={question} className={statementSize(question)}>
            <ListenButton question={question} />
            {question.figure && <Figure figure={question.figure} maxHeight="var(--figure-max)" />}
          </StatementPanel>
          {myTurn ? (
            <section
              className={`side:h-[min(100%,32.5rem)]! side:self-center flex ${dockSize()} min-h-0 min-w-0 flex-col`}
            >
              <QuestionTools
                key={`${q.seed}-${arena.turn}`}
                question={question}
                skill={getAnySkill(q.skillId)}
                picked={null}
                onSubmit={(r) => answer(r)}
              />
            </section>
          ) : (
            <div className="cartoon bg-surface-2 flex items-center gap-3 p-3">
              <Questy mood="wow" size={56} />
              <p className="font-bold">Cherche aussi dans ta tête : ce sera peut-être ton tour après !</p>
            </div>
          )}
        </main>
      )}
      {menu && (
        <PauseMenu
          message="Le duel continue pendant la pause. Si tu quittes, tu abandonnes la partie en cours."
          quit="Quitter le duel"
          onQuit={leave}
          onResume={() => setMenu(false)}
        />
      )}
    </div>
  );
}
