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
      <div className="flex min-h-[calc(100dvh-9rem)] flex-col gap-3 sm:min-h-0">
        <div className="grid grid-cols-2 gap-2">
          <Seat name={`${view.you.name} (toi)`} id={view.you.id} hero={view.you.hero} ready={ready_.you} />
          <Seat
            name={view.opponent.name}
            id={view.opponent.id}
            hero={view.opponent.hero}
            ready={ready_.opponent}
            away={view.opponent.away}
          />
        </div>
        <Chat />
        <div className="mt-auto flex flex-col items-center gap-2 pb-2">
          <p role="status" className="text-center font-bold">
            {statusText(view, ready_)}
          </p>
          <GameButton
            size="lg"
            variant={ready_.you ? 'surface' : 'success'}
            icon={ready_.you ? 'icons-navigation-close' : 'icons-navigation-play'}
            onClick={() => ready(!ready_.you)}
          >
            {ready_.you ? 'Je ne suis plus prêt' : 'Prêt !'}
          </GameButton>
          <GameButton size="sm" variant="surface" onClick={leave}>
            {view.host ? 'Annuler la partie' : 'Quitter le salon'}
          </GameButton>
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
  return 'La partie démarre quand vous êtes prêts tous les deux. Échauffe tes neurones !';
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
    <div className="cartoon bg-surface flex flex-col items-center gap-1 p-2 text-center">
      <PlayerPortrait id={id} hero={hero} expression={ready ? 'joie' : 'determine'} size={110} />
      <p className="font-display text-lg leading-tight tracking-wide">{name}</p>
      <p className={`text-sm font-bold ${ready ? 'text-[var(--gold)]' : 'text-muted'}`}>
        {away ? 'Déconnecté…' : ready ? '✔ Prêt' : 'Pas encore prêt'}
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
            className="cartoon bg-surface-2 min-h-11 min-w-11 px-3 text-base font-bold"
          >
            {m.text}
          </button>
        ))}
      </div>
    </section>
  );
}
