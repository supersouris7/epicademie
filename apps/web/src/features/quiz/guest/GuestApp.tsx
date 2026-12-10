import { useEffect, useState, type ReactNode } from 'react';
import {
  GRADES,
  GUEST_AVATARS,
  GUEST_PSEUDOS,
  PSEUDO_MAX,
  PSEUDO_MIN,
  PseudoSchema,
  QUIZ_TEAM_INFO,
  ROOM_CODE_LENGTH,
  plainRich,
  type Grade,
  type QuizSeatView,
} from '@epicademie/shared';
import { ANSWER_STYLES, avatarSrc, gradeName, LETTERS, ordinal, SHAPES, turnText } from '../common.ts';
import { codeFromLink, cleanCode, useGuest, useSeatRemaining, type Guest } from './useGuest.ts';

/**
 * Page des invités du Quiz TV (`/rejoindre`, docs/adr/0067-quiz-tv.md) : un téléphone, sans compte. Page légère,
 * chargée à part du jeu : aucun lien vers l'inscription, aucun appel à un service extérieur.
 */

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)] as T;

const BUTTON =
  'font-display focus-visible:outline-gold w-full rounded-[20px] border-4 border-[#1d1238] text-[#1d1238] shadow-[0_6px_0_#000,inset_0_3px_0_#fff6] focus-visible:outline-4 focus-visible:outline-offset-2 enabled:active:translate-y-1 disabled:bg-[#6b5aa6] disabled:text-[#2a1d55]';

export function Primary({
  children,
  onClick,
  disabled,
}: {
  readonly children: ReactNode;
  readonly onClick: () => void;
  readonly disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${BUTTON} h-[66px] bg-gradient-to-b from-[var(--af-orange-400)] to-[var(--af-orange-500)] text-[26px]`}
    >
      {children}
    </button>
  );
}

export function Secondary({ children, onClick }: { readonly children: ReactNode; readonly onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${BUTTON} h-[54px] bg-[var(--af-violet-600)] text-[20px] text-white`}
    >
      {children}
    </button>
  );
}

function Portrait({ avatar, size }: { readonly avatar: string; readonly size: number }) {
  return (
    <img
      src={avatarSrc(avatar)}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className="shrink-0 rounded-full border-4 border-[#1d1238] bg-[var(--af-violet-900)] object-cover"
      style={{ width: size, height: size }}
    />
  );
}

function Screen({
  sub,
  me,
  children,
  footer,
}: {
  readonly sub?: string;
  readonly me?: { readonly name: string; readonly avatar: string } | null;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-var(--quiz-top,0px))] max-w-md flex-col">
      <header className="flex h-[62px] flex-none items-center gap-2 px-3.5 pt-2">
        <div className="font-display flex-1 text-[20px] leading-tight">
          Quiz TV
          {sub && <small className="block font-sans text-xs font-extrabold text-[var(--af-violet-300)]">{sub}</small>}
        </div>
        {me?.name && (
          <span className="font-display flex h-[38px] items-center gap-1.5 rounded-full border-[3px] border-[#1d1238] bg-[var(--af-violet-900)] pr-3 pl-1 text-base">
            <Portrait avatar={me.avatar} size={28} />
            {me.name}
          </span>
        )}
      </header>
      <main className="flex min-h-0 flex-1 flex-col px-4 pt-2.5">{children}</main>
      {footer && <div className="flex flex-none flex-col gap-2.5 px-4 pt-3 pb-5">{footer}</div>}
    </div>
  );
}

const Title = ({ children }: { readonly children: ReactNode }) => (
  <h1 className="font-display text-toon mt-1.5 mb-1 text-[30px] leading-[1.1]">{children}</h1>
);
const Hint = ({ children }: { readonly children: ReactNode }) => (
  <p className="mb-2.5 font-bold text-[var(--af-violet-100)]">{children}</p>
);

/** Centre l'écran sur un message (attente, résultat). */
const Middle = ({ children }: { readonly children: ReactNode }) => (
  <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">{children}</div>
);

function Message({ title, text, icon }: { readonly title: string; readonly text?: string; readonly icon: string }) {
  return (
    <Middle>
      <div className="text-[54px]" aria-hidden>
        {icon}
      </div>
      <h1 className="font-display text-toon text-[30px] leading-tight">{title}</h1>
      {text && <p className="font-bold text-[var(--af-violet-100)]">{text}</p>}
    </Middle>
  );
}

// ——— Arrivée ———

function CodeStep({ guest }: { readonly guest: Guest }) {
  const [code, setCode] = useState(codeFromLink);
  // Un autre lien ouvert dans la même page (changement du fragment) remplace le code.
  useEffect(() => {
    const onHash = () => setCode(codeFromLink());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return (
    <Screen
      sub="Sans inscription"
      footer={
        <Primary onClick={() => guest.join(code)} disabled={code.length !== ROOM_CODE_LENGTH}>
          Rejoindre
        </Primary>
      }
    >
      <Title>Quel est le code ?</Title>
      <Hint>Les {ROOM_CODE_LENGTH} lettres affichées sur la télé.</Hint>
      <div className="rounded-3xl border-4 border-[#1d1238] bg-[var(--af-cream-50)] p-4 text-[#1d1238] shadow-[0_5px_0_#000]">
        <label htmlFor="code" className="font-display text-lg">
          Code de la salle
        </label>
        <input
          id="code"
          value={code}
          onChange={(e) => {
            setCode(cleanCode(e.target.value));
            guest.clearError();
          }}
          onKeyDown={(e) => e.key === 'Enter' && code.length === ROOM_CODE_LENGTH && guest.join(code)}
          inputMode="text"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={ROOM_CODE_LENGTH}
          placeholder="BCDFG"
          className="font-display mt-1 h-16 w-full rounded-2xl border-4 border-[#1d1238] bg-white px-3.5 text-center text-[36px] tracking-[0.3em] text-[#1d1238] uppercase"
        />
        <p role="alert" className="mt-1.5 min-h-[22px] font-extrabold text-[#c4122a]">
          {guest.error}
        </p>
      </div>
    </Screen>
  );
}

function PseudoStep({
  draft,
  setDraft,
  error,
  next,
}: {
  readonly draft: { readonly pseudo: string; readonly avatar: string };
  readonly setDraft: (draft: { pseudo: string; avatar: string }) => void;
  readonly error: string | null;
  readonly next: () => void;
}) {
  const valid = PseudoSchema.safeParse(draft.pseudo).success;
  return (
    <Screen
      sub="Sans inscription"
      footer={
        <Primary onClick={next} disabled={!valid}>
          Continuer
        </Primary>
      }
    >
      <Title>Choisis ton pseudo</Title>
      <Hint>Il s’affichera sur la télé.</Hint>
      <div className="rounded-3xl border-4 border-[#1d1238] bg-[var(--af-cream-50)] p-4 text-[#1d1238] shadow-[0_5px_0_#000]">
        <div className="mb-3.5 flex items-center gap-3.5">
          <Portrait avatar={draft.avatar} size={96} />
          <button
            type="button"
            onClick={() => setDraft({ ...draft, avatar: pick(GUEST_AVATARS) })}
            className="font-display focus-visible:outline-gold h-[46px] rounded-[14px] border-[3px] border-[#1d1238] bg-[var(--af-violet-600)] px-3.5 text-[17px] text-white shadow-[0_4px_0_#000] focus-visible:outline-4"
          >
            🎲 Autre portrait
          </button>
        </div>
        <label htmlFor="pseudo" className="font-display text-lg">
          Ton pseudo
        </label>
        <div className="flex gap-2">
          <input
            id="pseudo"
            value={draft.pseudo}
            onChange={(e) => setDraft({ ...draft, pseudo: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && valid && next()}
            maxLength={PSEUDO_MAX}
            minLength={PSEUDO_MIN}
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            aria-describedby="pseudo-help"
            className="font-display h-[58px] min-w-0 flex-1 rounded-2xl border-4 border-[#1d1238] bg-white px-3.5 text-2xl text-[#1d1238]"
          />
          <button
            type="button"
            aria-label="Proposer un autre pseudo"
            onClick={() => setDraft({ ...draft, pseudo: pick(GUEST_PSEUDOS) })}
            className="font-display focus-visible:outline-gold h-[58px] w-[58px] rounded-2xl border-[3px] border-[#1d1238] bg-[var(--af-violet-600)] text-[26px] shadow-[0_4px_0_#000] focus-visible:outline-4"
          >
            🎲
          </button>
        </div>
        <p id="pseudo-help" className="mt-2 text-sm font-bold text-[#5a4a7a]">
          Invente un surnom, <b>pas ton vrai nom</b>. Il sera effacé à la fin de la partie.
        </p>
        <p role="alert" className="mt-1.5 min-h-[22px] font-extrabold text-[#c4122a]">
          {error}
        </p>
      </div>
    </Screen>
  );
}

function LevelStep({
  pick: choose,
  back,
  error,
}: {
  readonly pick: (grade: Grade) => void;
  readonly back: () => void;
  readonly error: string | null;
}) {
  return (
    <Screen sub="Sans inscription" footer={<Secondary onClick={back}>Changer de pseudo</Secondary>}>
      <Title>Quelle est ta classe ?</Title>
      <Hint>Les questions passent d’un niveau à l’autre : tu joues quand c’est le tour de ton niveau.</Hint>
      <p role="alert" className="mb-2 min-h-6 rounded-xl bg-[#fff3dd] px-3 font-extrabold text-[#c4122a] empty:hidden">
        {error}
      </p>
      <div className="grid grid-cols-2 gap-3">
        {GRADES.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => choose(g)}
            className={`${BUTTON} font-display h-[84px] bg-gradient-to-b from-[var(--af-orange-400)] to-[var(--af-orange-500)] text-[30px] ${g === 'adulte' ? 'col-span-2' : ''}`}
          >
            {gradeName(g)}
          </button>
        ))}
      </div>
    </Screen>
  );
}

function TeamStep({
  view,
  guest,
  done,
}: {
  readonly view: QuizSeatView;
  readonly guest: Guest;
  readonly done: () => void;
}) {
  const [chosen, setChosen] = useState(view.me.team);
  return (
    <Screen
      sub={`Code ${view.code}`}
      me={view.me}
      footer={
        <Primary
          onClick={() => {
            if (chosen) guest.setup({ team: chosen });
            done();
          }}
          disabled={!chosen}
        >
          Rejoindre l’équipe
        </Primary>
      }
    >
      <Title>Choisis ton équipe</Title>
      <Hint>Les équipes restent équilibrées : une équipe trop pleine est grisée.</Hint>
      <div className="flex flex-col gap-3">
        {view.teamChoices?.map(({ team, members, full }) => {
          const info = QUIZ_TEAM_INFO[team];
          return (
            <button
              key={team}
              type="button"
              disabled={full}
              aria-pressed={chosen === team}
              onClick={() => setChosen(team)}
              className={`font-display focus-visible:outline-gold flex h-[84px] items-center gap-3 rounded-[22px] border-4 border-[#1d1238] px-4 text-left text-[26px] text-[#1d1238] shadow-[0_6px_0_#000] focus-visible:outline-4 disabled:opacity-50 disabled:grayscale ${chosen === team ? 'outline-[5px] outline-offset-[3px] outline-white' : ''}`}
              style={{ background: info.color }}
            >
              <span className="text-[40px]" aria-hidden>
                {info.emoji}
              </span>
              {info.name}
              <span className="ml-auto font-sans text-base font-extrabold">
                {members} joueur{members > 1 ? 's' : ''}
              </span>
            </button>
          );
        })}
      </div>
    </Screen>
  );
}

// ——— Partie ———

function Pad({
  view,
  guest,
  remaining,
}: {
  readonly view: QuizSeatView;
  readonly guest: Guest;
  readonly remaining: number;
}) {
  const ratio = view.clock && view.clock.duration > 0 ? remaining / view.clock.duration : 0;
  // Case cochée aussitôt, sans attendre la réponse du serveur.
  const [labels, setLabels] = useState(view.labels);
  return (
    <Screen sub={`Question ${view.clock?.index} / ${view.clock?.total}`} me={view.me}>
      <div
        className="mt-1 mb-0.5 h-4 overflow-hidden rounded-full border-[3px] border-[#1d1238] bg-[var(--af-violet-950)]"
        role="timer"
        aria-label={`${Math.ceil(remaining / 1000)} secondes`}
      >
        <i
          className="block h-full bg-gradient-to-r from-[var(--af-gold-400)] to-[var(--af-orange-500)]"
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
      <p className="text-center text-[13px] font-bold text-[var(--af-violet-300)]">
        La question est sur la télé — à toi de jouer !
      </p>
      <div
        className="grid min-h-[44dvh] flex-1 grid-cols-2 gap-3 pt-1.5 pb-2"
        style={{ gridTemplateRows: `repeat(${Math.max(1, Math.ceil(view.choices / 2))}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: Math.max(1, view.choices) }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Réponse ${LETTERS[i]}${view.options ? ` : ${plainRich(view.options[i] ?? '')}` : ''}`}
            onClick={() => guest.answer(i)}
            className={`font-display focus-visible:outline-gold flex flex-col items-center justify-center gap-1 rounded-[26px] border-[5px] border-[#1d1238] text-[54px] shadow-[0_8px_0_#000,inset_0_4px_0_#fff5] focus-visible:outline-4 active:translate-y-1 ${ANSWER_STYLES[i]}`}
          >
            <span className="text-[64px] leading-none" aria-hidden>
              {SHAPES[i]}
            </span>
            {LETTERS[i]}
            {view.options && (
              <span className="px-2 text-center font-sans text-[17px] leading-[1.15] font-black">
                {plainRich(view.options[i] ?? '')}
              </span>
            )}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2 pb-4 text-sm font-extrabold text-[var(--af-violet-100)]">
        <input
          type="checkbox"
          checked={labels}
          onChange={(e) => {
            setLabels(e.target.checked);
            guest.setup({ labels: e.target.checked });
          }}
          className="h-[22px] w-[22px] accent-[var(--af-gold-400)]"
        />
        Voir les réponses sur mon téléphone
      </label>
    </Screen>
  );
}

const rankLine = (view: QuizSeatView) =>
  [
    view.rank && `Tu es ${ordinal(view.rank.position)} sur ${view.rank.of}`,
    view.teamRank &&
      view.me.team &&
      `${QUIZ_TEAM_INFO[view.me.team].emoji} ${ordinal(view.teamRank.position, true)} équipe`,
  ]
    .filter(Boolean)
    .join(' · ');

function Rank({ view }: { readonly view: QuizSeatView }) {
  const line = rankLine(view);
  return line ? (
    <span className="font-display rounded-[18px] border-[3px] border-[#1d1238] bg-[var(--af-violet-950)] px-4 py-2 text-2xl">
      {line}
    </span>
  ) : null;
}

/** Ce n'est pas le tour de ce niveau : « C'est au tour des CM2 ! ». */
function TurnOf({ view, sub, rank }: { readonly view: QuizSeatView; readonly sub: string; readonly rank?: boolean }) {
  return (
    <Screen sub={sub} me={view.me}>
      {rank ? (
        <Middle>
          <div className="text-[54px]" aria-hidden>
            📺
          </div>
          <h1 className="font-display text-toon text-[30px]">
            {view.target ? turnText(view.target) : 'Regarde la télé'}
          </h1>
          <Rank view={view} />
        </Middle>
      ) : (
        <Message
          icon="📺"
          title={view.target ? turnText(view.target) : 'Regarde la télé'}
          text="Regarde la télé, ton tour viendra."
        />
      )}
    </Screen>
  );
}

/** Réponse envoyée : la forme et la lettre choisies, en attendant la révélation. */
function Sent({ view, choice, sub }: { readonly view: QuizSeatView; readonly choice: number; readonly sub: string }) {
  return (
    <Screen sub={sub} me={view.me}>
      <Middle>
        <div
          className={`font-display grid h-[150px] w-[150px] place-items-center rounded-full border-[6px] border-[#1d1238] text-[84px] shadow-[0_8px_0_#000] ${ANSWER_STYLES[choice]}`}
          aria-hidden
        >
          {SHAPES[choice]}
        </div>
        <h1 className="font-display text-toon text-[30px]">Réponse {LETTERS[choice]} envoyée</h1>
        <p className="font-bold text-[var(--af-violet-100)]">Suspense… regarde la télé !</p>
      </Middle>
    </Screen>
  );
}

/** Résultat de la question : bonne réponse et points, ou la bonne réponse (lettre et forme). */
function Result({
  view,
  result,
  sub,
}: {
  readonly view: QuizSeatView;
  readonly result: NonNullable<QuizSeatView['result']>;
  readonly sub: string;
}) {
  return (
    <Screen sub={sub} me={view.me}>
      <Middle>
        <div
          className={`font-display grid h-[150px] w-[150px] place-items-center rounded-full border-[6px] border-[#1d1238] text-[84px] shadow-[0_8px_0_#000] ${result.correct ? 'bg-success' : 'bg-danger text-white'}`}
          aria-hidden
        >
          {result.correct ? '✓' : '✗'}
        </div>
        <h1 className="font-display text-toon text-[30px]">
          {result.correct ? 'Bonne réponse !' : view.answer === null ? 'Trop tard…' : 'Pas cette fois…'}
        </h1>
        {result.correct ? (
          <p className="font-display text-gold text-[44px] [text-shadow:0_4px_0_#1d1238]">+{result.points}</p>
        ) : (
          <p className="font-bold text-[var(--af-violet-100)]">
            C’était{' '}
            <b>
              {LETTERS[result.right]} {SHAPES[result.right]}
            </b>
            . L’explication est sur la télé.
          </p>
        )}
        <Rank view={view} />
        {view.streak > 1 && (
          <p className="font-bold text-[var(--af-violet-100)]">🔥 {view.streak} bonnes réponses d’affilée</p>
        )}
      </Middle>
    </Screen>
  );
}

function Game({
  view,
  guest,
  remaining,
}: {
  readonly view: QuizSeatView;
  readonly guest: Guest;
  readonly remaining: number;
}) {
  const sub = `Question ${view.clock?.index ?? ''} / ${view.clock?.total ?? ''}`;
  if (view.phase === 'announce' && view.active) {
    return (
      <Screen sub={sub} me={view.me}>
        <Message icon="🎯" title="À ton niveau de jouer !" text="Prépare-toi : la manette s’active dans un instant." />
      </Screen>
    );
  }
  if (view.phase === 'question' && view.active) {
    return view.answer === null ? (
      <Pad view={view} guest={guest} remaining={remaining} />
    ) : (
      <Sent view={view} choice={view.answer} sub={sub} />
    );
  }
  if ((view.phase === 'reveal' || view.phase === 'ranking') && view.result) {
    return <Result view={view} result={view.result} sub={sub} />;
  }
  return <TurnOf view={view} sub={sub} rank={view.phase === 'reveal' || view.phase === 'ranking'} />;
}

function Over({ view }: { readonly view: QuizSeatView }) {
  const first = view.rank?.position === 1;
  return (
    <Screen sub="Fin de la partie" me={view.me}>
      <Middle>
        <div
          className="bg-gold grid h-[150px] w-[150px] place-items-center rounded-full border-[6px] border-[#1d1238] text-[84px] shadow-[0_8px_0_#000]"
          aria-hidden
        >
          {first ? '🏆' : '🎉'}
        </div>
        <h1 className="font-display text-toon text-[30px]">
          {first ? 'Champion !' : view.rank ? `${ordinal(view.rank.position, true)} place` : 'Bravo !'}
        </h1>
        <p className="font-display text-gold text-[44px] [text-shadow:0_4px_0_#1d1238]">{view.score} pts</p>
        <Rank view={view} />
        {view.awards.includes('fastest') && <p className="font-bold">⚡ La réponse la plus rapide, c’est toi !</p>}
        {view.awards.includes('streak') && <p className="font-bold">🔥 Ta plus longue série, c’est la meilleure !</p>}
        <p className="font-bold text-[var(--af-violet-100)]">Merci d’avoir joué ! Pour rejouer, regarde la télé.</p>
        <p className="text-[13px] font-bold text-[var(--af-violet-300)]">
          Ton pseudo sera effacé à la fermeture de la partie.
        </p>
      </Middle>
    </Screen>
  );
}

const ENDED: Record<string, string> = {
  host: 'La partie est terminée. Ton pseudo et ton score ont été effacés.',
  expired: 'La partie est terminée. Ton pseudo et ton score ont été effacés.',
  'host-left': 'L’écran de la partie s’est éteint. Ton pseudo a été effacé.',
  kicked: 'L’hôte t’a retiré de la partie. Ton pseudo est effacé.',
  left: 'Tu as quitté la partie. Ton pseudo est effacé.',
  disconnected: 'Tu as été déconnecté trop longtemps : ta place a été libérée.',
  replaced: 'Cette partie est ouverte sur un autre appareil.',
};

/** Page invité : arrivée (code, pseudo, niveau), attente, manette, résultats, fin. Rien n'est conservé. */
export function GuestApp({
  code,
  pseudo,
  onQuit,
}: {
  /** Hôte qui joue aussi : code de sa salle (aucune saisie). */
  readonly code?: string;
  /** Pseudo proposé d'avance (modifiable). */
  readonly pseudo?: string;
  /** Retour à la télécommande quand la place prend fin. */
  readonly onQuit?: () => void;
} = {}) {
  const guest = useGuest(code);
  const { view } = guest;
  const remaining = useSeatRemaining(view, guest.receivedAt);
  const [draft, setDraft] = useState<{ pseudo: string; avatar: string }>(() => ({
    pseudo: pseudo && PseudoSchema.safeParse(pseudo).success ? pseudo : pick(GUEST_PSEUDOS),
    avatar: pick(GUEST_AVATARS),
  }));
  const [step, setStep] = useState<'pseudo' | 'level'>('pseudo');
  const [changingTeam, setChangingTeam] = useState(false);

  if (guest.stage === 'ended') {
    return (
      <Screen
        footer={
          <Secondary onClick={onQuit ?? guest.again}>
            {onQuit ? 'Retour à la télécommande' : 'Rejoindre une autre partie'}
          </Secondary>
        }
      >
        <Message icon="👋" title="À bientôt !" text={ENDED[guest.ended ?? 'expired']} />
      </Screen>
    );
  }
  if (guest.stage === 'code') return <CodeStep guest={guest} />;
  if (!view) {
    return (
      <Screen>
        <Message icon="🔄" title="Connexion…" text="On te cherche une place." />
      </Screen>
    );
  }
  if (!view.joined) {
    if (view.phase !== 'lobby') {
      return (
        <Screen sub={`Code ${view.code}`}>
          <Message
            icon="📺"
            title="Partie en cours"
            text="Attends la prochaine : tu pourras entrer quand l’hôte la relancera."
          />
        </Screen>
      );
    }
    if (step === 'level') {
      return (
        <LevelStep
          error={guest.error}
          back={() => {
            guest.clearError();
            setStep('pseudo');
          }}
          pick={(grade) => guest.setup({ pseudo: draft.pseudo, avatar: draft.avatar, grade })}
        />
      );
    }
    return (
      <PseudoStep
        draft={draft}
        setDraft={(d) => {
          guest.clearError();
          setDraft(d);
        }}
        error={guest.error}
        next={() => {
          guest.clearError();
          setStep('level');
        }}
      />
    );
  }
  if (view.phase === 'lobby') {
    if (view.teamChoices && (!view.me.team || changingTeam)) {
      return <TeamStep view={view} guest={guest} done={() => setChangingTeam(false)} />;
    }
    const team = view.me.team ? QUIZ_TEAM_INFO[view.me.team] : null;
    return (
      <Screen
        sub={`Code ${view.code}`}
        me={view.me}
        footer={
          <>
            {view.teamChoices && <Secondary onClick={() => setChangingTeam(true)}>Changer d’équipe</Secondary>}
            <Secondary onClick={guest.leave}>Quitter la partie</Secondary>
          </>
        }
      >
        <Middle>
          <img
            src={avatarSrc(view.me.avatar)}
            alt=""
            width={140}
            height={140}
            className="h-[140px] w-[140px] rounded-full border-4 border-[#1d1238]"
          />
          <h1 className="font-display text-toon text-[30px]">Tu es dans la partie !</h1>
          <p className="flex flex-wrap justify-center gap-2">
            {view.me.grade && (
              <span className="font-display rounded-full border-[3px] border-[#1d1238] bg-white px-3.5 py-1 text-xl text-[#1d1238]">
                {gradeName(view.me.grade)}
              </span>
            )}
            {team && (
              <span
                className="font-display rounded-full border-[3px] border-[#1d1238] px-3.5 py-1 text-xl text-[#1d1238]"
                style={{ background: team.color }}
              >
                {team.emoji} Équipe {team.name}
              </span>
            )}
          </p>
          <p className="mt-3 font-bold text-[var(--af-violet-100)]">
            Regarde la télé : la partie commence quand l’hôte appuie sur « Lancer ».
          </p>
        </Middle>
      </Screen>
    );
  }
  if (view.phase === 'over') return <Over view={view} />;
  return <Game view={view} guest={guest} remaining={remaining} />;
}
