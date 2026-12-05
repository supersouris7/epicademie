import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { DEFI_MIN_MEDALS } from '@epicademie/engine';
import { DUEL_OPEN_COOLDOWN_MS, type DuelOpenGame, type Profile } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { PlayerPortrait } from '../realtime/index.ts';
import { noticeText } from './duelText.ts';
import { useDuel } from './store.ts';
import { useSkills } from '../../shared/api/queries.ts';
import { activeSubjects, duelSubjects, trainedCount, useDuelSettings, type DuelSubject } from './duelSettings.ts';

/** Marge sur le délai entre deux parties ouvertes (le serveur le compte à la réception). */
const COOLDOWN_MARGIN_MS = 300;

/**
 * Duel 1 contre 1, sur un seul écran : la liste des parties en attente de ses amis connectés (« Rejoindre »),
 * ses paramètres (chapitres cochés) rappelés et modifiables, puis « Crée une partie » (en bas, à portée de pouce).
 */
export function DuelSetup({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const games = useDuel((s) => s.games);
  const others = games.filter((g) => !g.mine);
  const mine = games.find((g) => g.mine);
  const { data: states = [] } = useSkills(profile.id);
  const subjects = duelSubjects(states, profile.grade);
  const [settings] = useDuelSettings(profile);
  const active = activeSubjects(subjects, settings);
  const create = useDuel((s) => s.create);
  const join = useDuel((s) => s.join);
  const leave = useDuel((s) => s.leave);
  const cooling = useCooling(useDuel((s) => s.createdAt));
  return (
    <PageShell title="Duel" back="/hub">
      <div className="flex min-h-[calc(100dvh-9rem)] flex-col gap-4 sm:min-h-0">
        <DuelStatus />
        <SettingsSummary subjects={subjects} active={active} onEdit={() => void navigate('/arene/parametres')} />
        {mine && (
          <div className="cartoon bg-surface flex flex-wrap items-center gap-3 p-3">
            <p role="status" className="min-w-0 flex-1 font-bold">
              Ta partie est ouverte : tes amis connectés peuvent la rejoindre.
            </p>
            <GameButton size="sm" variant="surface" onClick={leave}>
              Annuler ma partie
            </GameButton>
          </div>
        )}
        <section className="flex flex-col gap-2">
          <h2 className="font-display text-2xl tracking-wide">Parties en attente</h2>
          {others.length === 0 && (
            <p className="text-muted font-bold">
              Aucune partie pour l’instant. Crée la tienne : tes amis connectés la verront !
            </p>
          )}
          <ul className="flex list-none flex-col gap-2" aria-label="Parties en attente">
            {others.map((g) => (
              <Game key={g.id} game={g} disabled={active.length === 0} onJoin={() => join(g.id, active)} />
            ))}
          </ul>
          <GameButton variant="surface" size="sm" icon="icons-navigation-team" onClick={() => void navigate('/amis')}>
            Mes amis
          </GameButton>
        </section>
        {active.length === 0 && (
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="font-bold">
              Pas encore ! Gagne {DEFI_MIN_MEDALS} médailles à l’Entraînement pour débloquer le Duel.
            </p>
            <GameButton variant="surface" onClick={() => void navigate('/jouer/entrainement')}>
              M’entraîner
            </GameButton>
          </div>
        )}
        <GameButton
          size="lg"
          variant="danger"
          icon="icons-navigation-play"
          className="mt-auto mb-2 self-center sm:mt-4"
          disabled={Boolean(mine) || active.length === 0 || cooling}
          onClick={() => create(active)}
        >
          Crée une partie
        </GameButton>
      </div>
    </PageShell>
  );
}

/** Rappel des paramètres : matières en jeu (et leurs chapitres entraînés), et le bouton pour les changer. */
function SettingsSummary({
  subjects,
  active,
  onEdit,
}: {
  readonly subjects: readonly DuelSubject[];
  readonly active: readonly string[];
  readonly onEdit: () => void;
}) {
  const lines = subjects
    .filter((s) => active.includes(s.id))
    .map((s) => `${s.name} : ${trainedCount(s)} chapitre${trainedCount(s) > 1 ? 's' : ''}`);
  return (
    <section className="cartoon bg-surface flex items-center gap-3 p-3" aria-labelledby="duel-parametres">
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 id="duel-parametres" className="font-display text-xl tracking-wide">
          Tes matières
        </h2>
        <p className="text-muted text-sm font-bold">
          {lines.length === 0 ? 'Aucune matière cochée' : lines.join(' · ')}
        </p>
      </div>
      <GameButton size="sm" variant="accent" icon="icons-navigation-settings" onClick={onEdit}>
        Paramètres
      </GameButton>
    </section>
  );
}

/** Messages en cours : connexion, refus, salon quitté. */
function DuelStatus() {
  const offline = useDuel((s) => s.offline);
  const refusal = useDuel((s) => s.refusal);
  const notice = useDuel((s) => s.notice);
  const message = refusal?.message ?? (notice && noticeText(notice));
  return (
    <>
      {offline && (
        <p role="status" className="cartoon bg-surface-2 p-3 font-bold">
          Connexion coupée… On te reconnecte.
        </p>
      )}
      {message && (
        <p role="status" className="cartoon bg-gold text-on-light p-3 font-bold">
          {message}
        </p>
      )}
    </>
  );
}

function Game({
  game,
  disabled,
  onJoin,
}: {
  readonly game: DuelOpenGame;
  readonly disabled: boolean;
  readonly onJoin: () => void;
}) {
  return (
    <li className="cartoon bg-surface flex items-center gap-3 p-2.5">
      <PlayerPortrait id={game.host.id} hero={game.host.hero} expression="determine" size={72} />
      <span className="font-display min-w-0 flex-1 text-xl tracking-wide">
        {game.host.name}
        <span className="text-muted block text-sm font-bold">attend un adversaire</span>
      </span>
      <GameButton
        size="sm"
        variant="success"
        disabled={disabled}
        onClick={onJoin}
        aria-label={`Rejoindre ${game.host.name}`}
      >
        Rejoindre
      </GameButton>
    </li>
  );
}

/** Vrai pendant le délai imposé après l'ouverture d'une partie. */
function useCooling(since: number | null) {
  const [over, setOver] = useState<number | null>(null);
  useEffect(() => {
    if (since === null) return;
    const left = since + DUEL_OPEN_COOLDOWN_MS + COOLDOWN_MARGIN_MS - Date.now();
    const t = window.setTimeout(() => setOver(since), Math.max(0, left));
    return () => window.clearTimeout(t);
  }, [since]);
  return since !== null && over !== since;
}
