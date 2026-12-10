import { useState, type ReactNode } from 'react';
import {
  QUIZ_COUNTS,
  QUIZ_TEAM_COUNTS,
  QUIZ_TEAM_INFO,
  ROOM_MAX_SEATS,
  TV_CODE_LENGTH,
  cleanTvCode,
  type QuizHostView,
  type SubjectId,
} from '@epicademie/shared';
import { gradeName } from '../common.ts';
import { GuestApp, Primary, Secondary } from '../guest/GuestApp.tsx';
import { launchProblem, MAX_SUBJECTS, OPEN_SUBJECTS, PACES } from './rules.ts';
import { useQuizHost, type QuizHost } from './useQuizHost.ts';

function Chip({
  on,
  onClick,
  children,
}: {
  readonly on: boolean;
  readonly onClick: () => void;
  readonly children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`font-display focus-visible:outline-gold h-11 rounded-full border-[3px] border-[#1d1238] px-3.5 text-base shadow-[0_4px_0_#000] focus-visible:outline-4 ${
        on ? 'bg-gold text-[#1d1238]' : 'bg-[var(--af-violet-600)] text-white'
      }`}
    >
      {children}
    </button>
  );
}

function Group({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <div className="mb-3">
      <h3 className="font-display mb-1.5 text-sm tracking-wider text-[var(--af-violet-100)] uppercase">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Settings({ host, view }: { readonly host: QuizHost; readonly view: QuizHostView }) {
  const { config } = view;
  const { configure } = host.send;
  const toggle = (id: SubjectId) => {
    const on = config.subjects.includes(id);
    if (on && config.subjects.length > 1) configure({ subjects: config.subjects.filter((s) => s !== id) });
    else if (!on && config.subjects.length < MAX_SUBJECTS) configure({ subjects: [...config.subjects, id] });
  };
  return (
    <section aria-label="Réglages" className="rounded-3xl border-4 border-[#1d1238] bg-[var(--af-violet-800)] p-4">
      <Group title="Matières">
        {OPEN_SUBJECTS.map((s) => (
          <Chip key={s.id} on={config.subjects.includes(s.id)} onClick={() => toggle(s.id)}>
            {s.name}
          </Chip>
        ))}
        <Chip
          on={config.subjects.length === OPEN_SUBJECTS.length}
          onClick={() => configure({ subjects: OPEN_SUBJECTS.map((s) => s.id) })}
        >
          Toutes
        </Chip>
      </Group>
      <Group title="Questions">
        {QUIZ_COUNTS.map((n) => (
          <Chip key={n} on={config.questions === n} onClick={() => configure({ questions: n })}>
            {n}
          </Chip>
        ))}
      </Group>
      <Group title="Rythme">
        {PACES.map((p) => (
          <Chip key={p.id} on={config.pace === p.id} onClick={() => configure({ pace: p.id })}>
            {p.name}
          </Chip>
        ))}
      </Group>
      <Group title="Mode">
        <Chip on={config.mode === 'solo'} onClick={() => configure({ mode: 'solo' })}>
          Chacun pour soi
        </Chip>
        <Chip on={config.mode === 'teams'} onClick={() => configure({ mode: 'teams' })}>
          Équipes
        </Chip>
      </Group>
      {config.mode === 'teams' && (
        <>
          <Group title="Nombre d’équipes">
            {QUIZ_TEAM_COUNTS.map((n) => (
              <Chip key={n} on={config.teams === n} onClick={() => configure({ teams: n })}>
                {n}
              </Chip>
            ))}
          </Group>
          <Group title="Répartition">
            <Chip on={config.split === 'auto'} onClick={() => configure({ split: 'auto' })}>
              Auto
            </Chip>
            <Chip on={config.split === 'choice'} onClick={() => configure({ split: 'choice' })}>
              Au choix
            </Chip>
          </Group>
        </>
      )}
    </section>
  );
}

function PlayerList({ host, view }: { readonly host: QuizHost; readonly view: QuizHostView }) {
  const teams = view.config.mode === 'teams';
  return (
    <section aria-label="Joueurs" className="rounded-3xl border-4 border-[#1d1238] bg-[var(--af-violet-800)] p-4">
      <h2 className="font-display mb-2 flex justify-between text-xl">
        Joueurs
        <span aria-live="polite">
          {view.seats} / {ROOM_MAX_SEATS}
        </span>
      </h2>
      {view.players.length === 0 ? (
        <p className="font-bold text-[var(--af-violet-100)]">Ils arrivent : ils scannent le QR code de la télé.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {view.players.map((p) => {
            const team = p.team ? QUIZ_TEAM_INFO[p.team] : null;
            return (
              <li
                key={p.seatId}
                className="font-display flex min-h-12 items-center gap-2 rounded-2xl border-[3px] border-[#1d1238] bg-[var(--af-violet-700)] pr-1.5 pl-3"
              >
                <span className="min-w-0 flex-1 truncate">{p.name}</span>
                {p.grade && <span className="text-sm text-[var(--af-violet-100)]">{gradeName(p.grade)}</span>}
                {teams && (
                  <button
                    type="button"
                    onClick={() => host.send.move(p.seatId)}
                    aria-label={`Changer ${p.name} d’équipe`}
                    className="h-10 rounded-xl px-2.5 text-sm text-[#1d1238]"
                    style={{ background: team?.color ?? '#fff' }}
                  >
                    {team ? `${team.emoji} ${team.name}` : 'Équipe ?'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => host.send.kick(p.seatId)}
                  aria-label={`Retirer ${p.name}`}
                  className="h-10 w-10 rounded-xl bg-black/25 text-lg"
                >
                  ✕
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

const PHASES: Record<QuizHostView['phase'], string> = {
  lobby: 'Salon',
  announce: 'Annonce',
  question: 'Question',
  reveal: 'Résultat',
  ranking: 'Classement',
  over: 'Fin de partie',
};

/** Télécommande : règles, joueurs, lancement, pause et fin. La partie s'affiche sur la télé. */
function Controls({
  host,
  view,
  onPlay,
}: {
  readonly host: QuizHost;
  readonly view: QuizHostView;
  readonly onPlay?: () => void;
}) {
  const [confirmQuit, setConfirmQuit] = useState(false);
  const problem = launchProblem(view);
  const status = host.message ?? problem;
  const lobby = view.phase === 'lobby';
  const running = view.phase !== 'lobby' && view.phase !== 'over';
  return (
    <>
      <main className="flex flex-1 flex-col gap-3 px-4 pt-2 pb-4">
        <h1 className="font-display text-toon text-[26px] leading-tight">
          Télécommande
          <small className="block font-sans text-sm font-extrabold text-[var(--af-violet-300)]">
            Télé connectée · salle {view.code}
          </small>
        </h1>
        {lobby ? (
          <>
            <Settings host={host} view={view} />
            <PlayerList host={host} view={view} />
          </>
        ) : (
          <section aria-label="Partie" className="rounded-3xl border-4 border-[#1d1238] bg-[var(--af-violet-800)] p-4">
            <p className="font-display text-2xl">{PHASES[view.phase]}</p>
            {view.clock && (
              <p className="font-bold text-[var(--af-violet-100)]">
                Question {view.clock.index} / {view.clock.total}
              </p>
            )}
            {view.paused && <p className="font-display text-gold mt-1 text-xl">Pause</p>}
            <p className="mt-2 font-bold text-[var(--af-violet-100)]">Regarde la télé : tout s’y passe.</p>
          </section>
        )}
      </main>
      <div className="sticky bottom-0 flex flex-col gap-2.5 bg-[var(--af-violet-950)]/95 px-4 pt-3 pb-5">
        {status && (
          <p role="status" className={`font-bold ${host.message ? 'text-[#ffb3bd]' : 'text-[var(--af-violet-100)]'}`}>
            {status}
          </p>
        )}
        {lobby && (
          <>
            {onPlay && <Secondary onClick={onPlay}>Je joue aussi</Secondary>}
            <Primary onClick={host.send.start} disabled={problem !== null}>
              Lancer la partie
            </Primary>
          </>
        )}
        {running && (
          <>
            <Primary onClick={() => host.send.pause(!view.paused)}>{view.paused ? 'Reprendre' : 'Pause'}</Primary>
            {confirmQuit ? (
              <Secondary onClick={host.send.close}>Oui, arrêter la partie</Secondary>
            ) : (
              <Secondary onClick={() => setConfirmQuit(true)}>Quitter la partie</Secondary>
            )}
          </>
        )}
        {view.phase === 'over' && (
          <>
            <Primary onClick={host.send.replay}>Rejouer</Primary>
            <Secondary onClick={host.send.close}>Terminer</Secondary>
          </>
        )}
      </div>
    </>
  );
}

function TvCodeStep({
  host,
  label,
  back,
}: {
  readonly host: QuizHost;
  readonly label: string;
  readonly back: () => void;
}) {
  const [code, setCode] = useState('');
  const submit = () => code.length === TV_CODE_LENGTH && host.send.pair(code, label);
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pt-6 pb-5">
      <h1 className="font-display text-toon mb-1 text-[30px] leading-[1.1]">Quel est le code de la télé ?</h1>
      <p className="mb-3 font-bold text-[var(--af-violet-100)]">
        Sur la télé, ouvre le navigateur et va sur <b className="text-gold">{window.location.host}/tv</b> : un code de{' '}
        {TV_CODE_LENGTH} caractères s’affiche.
      </p>
      <div className="rounded-3xl border-4 border-[#1d1238] bg-[var(--af-cream-50)] p-4 text-[#1d1238] shadow-[0_5px_0_#000]">
        <label htmlFor="tv-code" className="font-display text-lg">
          Code de la télé
        </label>
        <input
          id="tv-code"
          value={code}
          onChange={(e) => setCode(cleanTvCode(e.target.value))}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={TV_CODE_LENGTH + 2}
          placeholder="K4PM"
          className="font-display mt-1 h-16 w-full rounded-2xl border-4 border-[#1d1238] bg-white px-3.5 text-center text-[36px] tracking-[0.3em] text-[#1d1238] uppercase"
        />
        <p role="alert" className="mt-1.5 min-h-[22px] font-extrabold text-[#c4122a]">
          {host.message}
        </p>
      </div>
      <div className="flex-1" />
      <div className="mt-4 flex flex-col gap-2.5">
        <Primary onClick={submit} disabled={code.length !== TV_CODE_LENGTH}>
          Afficher sur la TV
        </Primary>
        <Secondary onClick={back}>Retour</Secondary>
      </div>
    </div>
  );
}

/**
 * Téléphone de l'hôte devenu télécommande (docs/adr/0067-quiz-tv.md) : il saisit le code de la télé, règle et lance la
 * partie ; « Je joue aussi » ajoute l'hôte comme joueur (même page, bascule simple télécommande / manette).
 */
export function Remote({ label, back }: { readonly label: string; readonly back: () => void }) {
  const host = useQuizHost({ screen: false });
  const { view } = host;
  const [playing, setPlaying] = useState(false);
  const [tab, setTab] = useState<'remote' | 'pad'>('remote');
  if (host.closed && host.closed !== 'kicked') {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-3 px-4 text-center">
        <h1 className="font-display text-toon text-[30px]">Partie terminée</h1>
        <p className="font-bold text-[var(--af-violet-100)]">
          La salle est fermée : pseudos et scores sont effacés, rien n’a été enregistré.
        </p>
        <Primary
          onClick={() => {
            setPlaying(false);
            host.send.reopen();
          }}
        >
          Nouvelle partie
        </Primary>
        <Secondary onClick={back}>Retour</Secondary>
      </div>
    );
  }
  if (!view) {
    return (
      <p role="status" className="grid min-h-dvh place-items-center font-bold">
        {host.message ?? 'Ouverture de la salle…'}
      </p>
    );
  }
  if (host.screens === 0) return <TvCodeStep host={host} label={label} back={back} />;
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col [--quiz-top:52px]">
      {playing && (
        <nav aria-label="Télécommande ou manette" className="flex h-[52px] gap-2 px-4 pt-2">
          <Chip on={tab === 'remote'} onClick={() => setTab('remote')}>
            Télécommande
          </Chip>
          <Chip on={tab === 'pad'} onClick={() => setTab('pad')}>
            Ma manette
          </Chip>
        </nav>
      )}
      <div hidden={playing && tab !== 'remote'} className="flex flex-1 flex-col">
        <Controls
          host={host}
          view={view}
          onPlay={
            playing
              ? undefined
              : () => {
                  host.send.plays();
                  setPlaying(true);
                  setTab('pad');
                }
          }
        />
      </div>
      {playing && (
        <div hidden={tab !== 'pad'}>
          <GuestApp
            code={view.code}
            pseudo={label}
            onQuit={() => {
              setPlaying(false);
              setTab('remote');
            }}
          />
        </div>
      )}
    </div>
  );
}
