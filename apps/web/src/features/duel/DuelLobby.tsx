import { DUEL_CHAT_MESSAGES, duelChatText, type DuelView } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { PlayerPortrait } from '../realtime/index.ts';
import { useDuel } from './store.ts';

/**
 * Salon d'avant-partie : les deux joueurs, un bouton « Prêt » chacun (la partie démarre quand les deux le
 * sont) et une discussion limitée à des messages et émojis prédéfinis (aucun texte libre, docs/adr/0060).
 */
export function DuelLobby({ view }: { readonly view: DuelView }) {
  const leave = useDuel((s) => s.leave);
  const ready = useDuel((s) => s.ready);
  const ready_ = view.ready ?? { you: false, opponent: false };
  return (
    <PageShell title="Duel · salon" back="/arene">
      <div className="mx-auto flex min-h-[calc(100dvh-9rem)] w-full max-w-xl flex-col gap-3 sm:min-h-0">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <Seat name="Toi" id={view.you.id} hero={view.you.hero} ready={ready_.you} />
          <span className="font-display text-toon text-2xl tracking-wide" aria-hidden>
            VS
          </span>
          <Seat
            name={view.opponent.name}
            id={view.opponent.id}
            hero={view.opponent.hero}
            ready={ready_.opponent}
            away={view.opponent.away}
          />
        </div>
        <p className="text-muted text-center text-sm font-bold">Duel 1 contre 1 : vous répondez à la même question.</p>
        <Chat />
        <div className="mt-auto flex flex-col items-center gap-1 pb-2">
          <p role="status" className="text-center font-bold">
            {statusText(view, ready_)}
          </p>
          <GameButton
            size="lg"
            variant={ready_.you ? 'surface' : 'success'}
            icon={ready_.you ? 'icons-navigation-close' : 'icons-navigation-play'}
            className="w-full max-w-sm"
            onClick={() => ready(!ready_.you)}
          >
            {ready_.you ? 'Je ne suis plus prêt' : 'Prêt !'}
          </GameButton>
          <button
            type="button"
            onClick={leave}
            className="text-muted min-h-11 px-4 font-bold underline underline-offset-4"
          >
            {view.host ? 'Annuler la partie' : 'Quitter le salon'}
          </button>
        </div>
      </div>
    </PageShell>
  );
}

function statusText(view: DuelView, ready: { you: boolean; opponent: boolean }): string {
  const { name } = view.opponent;
  if (ready.you && ready.opponent) return 'On y va !';
  if (ready.you) return `Tu es prêt. On attend ${name}…`;
  if (ready.opponent) return `${name} est prêt : à toi !`;
  return 'La partie démarre quand vous êtes prêts tous les deux.';
}

function Seat({
  id,
  hero,
  name,
  ready,
  away,
}: {
  readonly id: string;
  readonly hero: DuelView['you']['hero'];
  readonly name: string;
  readonly ready: boolean;
  readonly away?: boolean;
}) {
  return (
    <div
      className={`cartoon flex min-w-0 flex-col items-center gap-1 p-2 text-center ${ready ? 'bg-surface ring-4 ring-[var(--gold)]' : 'bg-surface'}`}
    >
      <PlayerPortrait id={id} hero={hero} expression={ready ? 'joie' : 'determine'} size={88} />
      <p className="font-display w-full truncate text-lg leading-tight tracking-wide">{name}</p>
      <p
        className={`rounded-full px-3 py-0.5 text-sm font-bold ${
          ready ? 'bg-success text-white' : 'bg-surface-2 text-muted'
        }`}
      >
        {away ? 'Déconnecté…' : ready ? '✔ Prêt' : 'En attente'}
      </p>
    </div>
  );
}

/** Messages reçus, et la liste fermée des messages et émojis qu'on peut envoyer. */
function Chat() {
  const chat = useDuel((s) => s.chat);
  const say = useDuel((s) => s.say);
  const opponent = useDuel((s) => s.view?.opponent.name ?? '');
  return (
    <section className="cartoon bg-surface flex flex-col gap-2 p-3" aria-label="Discussion du salon">
      <h2 className="text-muted text-sm font-bold">Dis-lui un mot</h2>
      <div className="flex items-start gap-2">
        <Questy mood="wink" size={48} />
        <ul className="flex min-h-12 min-w-0 flex-1 list-none flex-col gap-1" aria-label="Messages" aria-live="polite">
          {chat.length === 0 && (
            <li className="text-muted text-sm font-bold">Dis bonjour avec un message ci-dessous.</li>
          )}
          {chat.slice(-4).map((line) => (
            <li
              key={line.n}
              className={`rounded-xl px-2.5 py-1 text-sm font-bold ${
                line.from === 'you' ? 'bg-surface-2 self-end' : 'bg-gold text-on-light self-start'
              }`}
            >
              <span className="sr-only">{line.from === 'you' ? 'Toi : ' : `${opponent} : `}</span>
              {duelChatText(line.message)}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Messages à envoyer">
        {DUEL_CHAT_MESSAGES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => say(m.id)}
            className="bg-surface-2 min-h-11 min-w-11 rounded-full border-2 border-white/15 px-3 text-base font-bold active:brightness-90"
          >
            {m.text}
          </button>
        ))}
      </div>
    </section>
  );
}
