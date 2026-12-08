import { levelSchedule } from '@epicademie/engine';
import {
  QUIZ_COUNTS,
  QUIZ_TEAM_COUNTS,
  QUIZ_TEAM_INFO,
  QUIZ_TEAMS,
  ROOM_MAX_SEATS,
  SUBJECTS,
  type QuizConfig,
  type QuizHostView,
  type QuizPace,
  type QuizPlayer,
  type SubjectId,
} from '@epicademie/shared';
import { RELICS } from '../../../design/relics.ts';
import { GameIcon } from '../../../shared/ui/game/GameIcon.tsx';
import { gradeName } from '../common.ts';
import type { QuizHost } from './useQuizHost.ts';
import { Qr } from './Qr.tsx';
import { TvAvatar, TvButton, TvChip, TvPanel } from './tv.tsx';

const PACES: readonly { readonly id: QuizPace; readonly name: string }[] = [
  { id: 'calme', name: 'Calme' },
  { id: 'normal', name: 'Normal' },
  { id: 'rapide', name: 'Rapide' },
];
/** Matières proposées : celles qui sont ouvertes au jeu. */
const OPEN_SUBJECTS = SUBJECTS.filter((s) => s.available);
/** Trois matières au plus, ou toutes d'un coup. */
const MAX_SUBJECTS = 3;

/** Le lancement est-il possible ? Sinon, pourquoi (le serveur vérifie les mêmes règles). */
function launchProblem(view: QuizHostView): string | null {
  const { players, config } = view;
  if (players.length < 2) return 'Il faut au moins 2 joueurs pour lancer';
  if (config.mode === 'teams') {
    if (players.some((p) => p.team === null)) return 'Un joueur choisit encore son équipe…';
    const empty = QUIZ_TEAMS.slice(0, config.teams).find((t) => !players.some((p) => p.team === t));
    if (empty) return `L’équipe ${QUIZ_TEAM_INFO[empty].name} est vide`;
  }
  return null;
}

function Settings({ config, send }: { readonly config: QuizConfig; readonly send: QuizHost['send'] }) {
  const toggle = (id: SubjectId) => {
    const on = config.subjects.includes(id);
    if (on && config.subjects.length > 1) send.configure({ subjects: config.subjects.filter((s) => s !== id) });
    else if (!on && config.subjects.length < MAX_SUBJECTS) send.configure({ subjects: [...config.subjects, id] });
  };
  const all = config.subjects.length === OPEN_SUBJECTS.length;
  return (
    <TvPanel label="Réglages" className="overflow-hidden">
      <h2 className="font-display mb-4 text-[34px] [text-shadow:0_3px_0_#1d1238]">Réglages</h2>
      <Group title="Matières">
        {OPEN_SUBJECTS.map((s) => (
          <TvChip key={s.id} on={config.subjects.includes(s.id)} onClick={() => toggle(s.id)}>
            <GameIcon id={RELICS[s.id].icon} size={28} />
            {s.name}
          </TvChip>
        ))}
        <TvChip on={all} onClick={() => send.configure({ subjects: OPEN_SUBJECTS.map((s) => s.id) })}>
          Toutes
        </TvChip>
      </Group>
      <div className="grid grid-cols-[200px_1fr] gap-[18px]">
        <Group title="Questions">
          {QUIZ_COUNTS.map((n) => (
            <TvChip key={n} on={config.questions === n} onClick={() => send.configure({ questions: n })}>
              {n}
            </TvChip>
          ))}
        </Group>
        <Group title="Rythme">
          {PACES.map((p) => (
            <TvChip key={p.id} on={config.pace === p.id} onClick={() => send.configure({ pace: p.id })}>
              {p.name}
            </TvChip>
          ))}
        </Group>
      </div>
      <Group title="Mode">
        <TvChip big on={config.mode === 'solo'} onClick={() => send.configure({ mode: 'solo' })}>
          <GameIcon id="icons-navigation-target" size={32} />
          Chacun pour soi
        </TvChip>
        <TvChip big on={config.mode === 'teams'} onClick={() => send.configure({ mode: 'teams' })}>
          <GameIcon id="icons-navigation-team" size={32} />
          Équipes
        </TvChip>
      </Group>
      {config.mode === 'teams' ? (
        <div className="grid grid-cols-2 gap-[18px] rounded-[22px] border-4 border-[#1d1238] bg-[var(--af-violet-900)] px-[18px] pt-4 pb-1">
          <Group title="Équipes">
            {QUIZ_TEAM_COUNTS.map((n) => (
              <TvChip key={n} on={config.teams === n} onClick={() => send.configure({ teams: n })}>
                {n}
              </TvChip>
            ))}
          </Group>
          <Group title="Répartition">
            <TvChip on={config.split === 'auto'} onClick={() => send.configure({ split: 'auto' })}>
              Auto
            </TvChip>
            <TvChip on={config.split === 'choice'} onClick={() => send.configure({ split: 'choice' })}>
              Au choix
            </TvChip>
          </Group>
        </div>
      ) : (
        <p className="mt-1.5 text-[19px] leading-snug text-[var(--af-violet-100)]">
          Les joueurs n’ont <b className="text-gold">pas besoin de compte</b>. Chacun choisit son niveau en arrivant :
          les questions passent d’un niveau à l’autre. Les pseudos sont <b className="text-gold">effacés</b> à la fin.
        </p>
      )}
    </TvPanel>
  );
}

function Group({ title, children }: { readonly title: string; readonly children: React.ReactNode }) {
  return (
    <div className="mb-[18px]">
      <h3 className="font-display mb-2 text-[20px] tracking-wider text-[var(--af-violet-100)] uppercase">{title}</h3>
      <div className="flex flex-wrap gap-[9px]">{children}</div>
    </div>
  );
}

function Join({ code }: { readonly code: string }) {
  const address = `${window.location.host}/rejoindre`;
  return (
    <section
      aria-label="Rejoindre"
      className="rounded-[32px] border-[5px] border-[#1d1238] bg-[var(--af-cream-50)] px-4 py-6 text-center text-[#1d1238] shadow-[0_8px_0_#000,inset_0_3px_0_#ffffff22]"
    >
      <p className="font-display mb-3.5 text-[38px]">Scanne pour jouer !</p>
      <div className="mx-auto h-[300px] w-[300px] rounded-[22px] border-[5px] border-[#1d1238] bg-white p-3.5 shadow-[0_6px_0_#1d1238]">
        <Qr text={`${window.location.origin}/rejoindre#${code}`} label={`QR code pour rejoindre la partie ${code}`} />
      </div>
      <div aria-label={`Code ${code.split('').join(' ')}`} className="mt-5 mb-2.5 flex justify-center gap-2.5">
        {code.split('').map((letter, i) => (
          <span
            key={i}
            className="font-display text-toon grid h-[88px] w-[66px] place-items-center rounded-[18px] border-[5px] border-[#1d1238] bg-[var(--af-violet-700)] text-[60px] shadow-[0_6px_0_#000]"
          >
            {letter}
          </span>
        ))}
      </div>
      <p className="text-[24px] font-extrabold">
        ou va sur{' '}
        <b className="bg-[var(--af-gold-200)] rounded-[10px] border-[3px] border-[#1d1238] px-2.5">{address}</b>
      </p>
      <p className="font-display mt-5 flex items-center justify-center gap-2.5 text-[22px]">
        {['1 · Scanne', '2 · Pseudo', '3 · Joue !'].map((step) => (
          <span
            key={step}
            className="rounded-2xl border-4 border-[#1d1238] bg-white px-3 py-2 whitespace-nowrap shadow-[0_4px_0_#1d1238]"
          >
            {step}
          </span>
        ))}
      </p>
    </section>
  );
}

function PlayerRow({ player, onKick }: { readonly player: QuizPlayer; readonly onKick: () => void }) {
  return (
    <li className="font-display flex h-[60px] items-center gap-3 rounded-[18px] border-4 border-[#1d1238] bg-[var(--af-violet-700)] pr-2.5 pl-2 text-[28px] shadow-[0_4px_0_#000]">
      <TvAvatar avatar={player.avatar} size={46} />
      <span className="min-w-0 flex-1 truncate">{player.name}</span>
      {player.away && <span className="text-[18px] text-[var(--af-violet-100)]">déconnecté…</span>}
      {player.grade && (
        <span className="rounded-full bg-[var(--af-violet-950)] px-3 py-0.5 text-[20px]">
          {gradeName(player.grade)}
        </span>
      )}
      <button
        type="button"
        onClick={onKick}
        aria-label={`Retirer ${player.name}`}
        className="focus-visible:outline-gold grid h-10 w-10 place-items-center rounded-xl bg-black/20 text-[20px] hover:bg-danger focus-visible:outline-4"
      >
        ✕
      </button>
    </li>
  );
}

function Players({ view, send }: { readonly view: QuizHostView; readonly send: QuizHost['send'] }) {
  const { players, config } = view;
  const teams = QUIZ_TEAMS.slice(0, config.teams);
  return (
    <TvPanel label="Joueurs" className="overflow-hidden">
      <h2 className="font-display mb-4 text-[34px] [text-shadow:0_3px_0_#1d1238]">Joueurs</h2>
      <span
        className="font-display absolute top-6 right-6 rounded-full border-4 border-[#1d1238] bg-[var(--af-violet-950)] px-[18px] py-0.5 text-[34px]"
        aria-live="polite"
      >
        {view.seats} / {ROOM_MAX_SEATS}
      </span>
      {config.mode === 'teams' ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            {teams.map((team) => {
              const info = QUIZ_TEAM_INFO[team];
              const members = players.filter((p) => p.team === team);
              return (
                <div
                  key={team}
                  className="min-h-[150px] rounded-[20px] border-4 border-[#1d1238] bg-[var(--af-violet-900)] p-2.5"
                >
                  <div
                    className="font-display mb-2.5 flex items-center gap-2 rounded-[14px] border-4 border-[#1d1238] px-2.5 py-1 text-[25px] text-[#1d1238]"
                    style={{ background: info.color }}
                  >
                    <span aria-hidden>{info.emoji}</span> {info.name}
                    <span className="ml-auto text-[22px]">{members.length}</span>
                  </div>
                  <ul className="flex flex-col gap-2">
                    {members.map((p) => (
                      <li key={p.seatId}>
                        <button
                          type="button"
                          onClick={() => send.move(p.seatId)}
                          title="Changer d’équipe"
                          className="font-display focus-visible:outline-gold flex h-[64px] w-full items-center gap-2.5 rounded-[18px] border-4 border-[#1d1238] bg-[var(--af-violet-700)] px-2 text-left text-[22px] shadow-[0_4px_0_#000] focus-visible:outline-4"
                        >
                          <TvAvatar avatar={p.avatar} size={42} />
                          <span className="min-w-0 flex-1 leading-tight">
                            <span className="block truncate">{p.name}</span>
                            {p.grade && (
                              <span className="block font-sans text-[16px] font-extrabold text-[var(--af-violet-100)]">
                                {gradeName(p.grade)}
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          {players.some((p) => p.team === null) && (
            <p className="mt-2.5 text-[18px] text-[var(--af-violet-100)]">
              Choisit son équipe :{' '}
              {players
                .filter((p) => p.team === null)
                .map((p) => p.name)
                .join(', ')}
            </p>
          )}
          <p className="mt-2.5 text-[18px] text-[var(--af-violet-100)]">
            {config.split === 'auto'
              ? 'Répartition automatique et équilibrée. '
              : 'Chaque joueur choisit sur son téléphone. '}
            Clique un joueur pour le changer d’équipe.
          </p>
        </>
      ) : (
        <ul className="flex flex-col gap-1.5" aria-live="polite">
          {players.map((p) => (
            <PlayerRow key={p.seatId} player={p} onKick={() => send.kick(p.seatId)} />
          ))}
          {Array.from({ length: Math.max(0, ROOM_MAX_SEATS - players.length) }, (_, i) => (
            <li
              key={i}
              className="font-display grid h-[60px] place-items-center rounded-[18px] border-4 border-dashed border-white/20 text-[20px] text-white/35"
            >
              En attente…
            </li>
          ))}
        </ul>
      )}
    </TvPanel>
  );
}

/** Salon : réglages à gauche, QR et code au centre, joueurs qui arrivent à droite, lancement en bas. */
export function Lobby({ host, view }: { readonly host: QuizHost; readonly view: QuizHostView }) {
  const { send, message } = host;
  const problem = launchProblem(view);
  // Un refus du serveur prime sur le motif affiché d'avance.
  const status = message ?? problem;
  const schedule = levelSchedule(view.levels, view.config.questions);
  const levels = view.levels.map(gradeName).join(' · ');
  return (
    <div className="relative h-full">
      <header className="relative flex h-[118px] items-center gap-[22px] px-12">
        <div className="font-display flex items-center gap-3.5 text-[46px] [text-shadow:0_4px_0_#1d1238]">
          <GameIcon id="icons-modes-quiz" size={70} />
          <div className="leading-none">
            Quiz TV
            <small className="text-gold mt-1 block text-[26px]">Épicadémie</small>
          </div>
        </div>
        <div className="flex-1" />
        <TvButton
          onClick={() => {
            if (document.fullscreenEnabled) void document.documentElement.requestFullscreen().catch(() => undefined);
          }}
        >
          <GameIcon id="icons-navigation-fullscreen" size={32} />
          Plein écran
        </TvButton>
        <TvButton onClick={send.close}>
          <GameIcon id="icons-navigation-close" size={32} />
          Fermer
        </TvButton>
      </header>
      <div className="grid h-[792px] grid-cols-[660px_470px_minmax(0,1fr)] gap-[34px] px-12">
        <Settings config={view.config} send={send} />
        <Join code={view.code} />
        <Players view={view} send={send} />
      </div>
      <footer className="absolute right-12 bottom-[26px] left-12 flex h-[122px] items-center gap-[30px]">
        <div
          className="font-display text-[30px] text-[var(--af-violet-100)] [text-shadow:0_3px_0_#1d1238]"
          role="status"
        >
          {status ? (
            <span className={message ? 'text-[#ffb3bd]' : ''}>{status}</span>
          ) : (
            <>
              <b className="text-gold">{view.players.length} joueurs</b> prêts !
            </>
          )}
          <br />
          <span className="text-[22px] text-[var(--af-violet-300)]">
            {view.levels.length > 0
              ? `Niveaux : ${levels} · ${schedule.total} questions${schedule.total !== view.config.questions ? ` (${schedule.perLevel} par niveau)` : ''}`
              : `${ROOM_MAX_SEATS} joueurs maximum · la salle se ferme au lancement`}
          </span>
        </div>
        <div className="flex-1" />
        <button
          type="button"
          onClick={send.start}
          disabled={problem !== null}
          className="font-display focus-visible:outline-gold flex h-[116px] items-center gap-[18px] rounded-[30px] border-[6px] border-[#1d1238] bg-gradient-to-b from-[var(--af-orange-400)] to-[var(--af-orange-500)] px-[54px] text-[50px] text-[#1d1238] shadow-[0_9px_0_#000,inset_0_4px_0_#fff6] focus-visible:outline-4 focus-visible:outline-offset-4 enabled:active:translate-y-1.5 disabled:cursor-not-allowed disabled:bg-none disabled:bg-[#6b5aa6] disabled:text-[#2a1d55]"
        >
          Lancer la partie
          <GameIcon id="icons-navigation-play" size={56} />
        </button>
      </footer>
    </div>
  );
}
