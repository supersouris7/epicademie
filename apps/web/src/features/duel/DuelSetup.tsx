import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { DEFI_MIN_MEDALS } from '@epicademie/engine';
import { DUEL_OPEN_COOLDOWN_MS, type DuelOpenGame, type Profile } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { assetSrc } from '../../design/assets.ts';
import { ModeBanner } from '../../shared/ui/game/ModeBanner.tsx';
import { PlayerPortrait } from '../realtime/index.ts';
import { noticeText } from './duelText.ts';
import { useDuel } from './store.ts';
import { useSkills } from '../../shared/api/queries.ts';
import { activeSubjects, duelSubjects, useDuelSettings, type DuelSubject } from './duelSettings.ts';

/** Marge sur le délai entre deux parties ouvertes (le serveur le compte à la réception). */
const COOLDOWN_MARGIN_MS = 300;

/**
 * Duel 1 contre 1, sur un seul écran : bannière (retour incrusté), matières en jeu, parties en attente de ses amis
 * connectés (« Rejoindre »), puis une seule action principale en bas, à portée de pouce : « Crée une partie »
 * (ou « Annuler ma partie » quand la sienne est ouverte).
 */
export function DuelSetup({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const games = useDuel((s) => s.games);
  const others = games.filter((g) => !g.mine);
  const mine = games.find((g) => g.mine);
  const { data: states = [], isPending } = useSkills(profile.id);
  const subjects = duelSubjects(states, profile.grade);
  const [settings] = useDuelSettings(profile);
  const active = activeSubjects(subjects, settings);
  const create = useDuel((s) => s.create);
  const join = useDuel((s) => s.join);
  const leave = useDuel((s) => s.leave);
  const cooling = useCooling(useDuel((s) => s.createdAt));
  const bannerSrc = assetSrc('environments-entrainement-banniere');
  // Tant que les notions se chargent, on ne dit pas « pas encore » à tort.
  const locked = !isPending && active.length === 0;
  return (
    <PageShell title="Duel" hideTitle>
      <div className="mx-auto flex min-h-[calc(100dvh-5rem)] w-full max-w-xl flex-col gap-4 sm:min-h-0">
        {bannerSrc ? (
          <ModeBanner src={bannerSrc} onBack={() => void navigate('/hub')} tagline="Défie un ami en duel !" />
        ) : (
          <GameButton
            variant="accent"
            iconOnly
            icon="icons-navigation-back"
            onClick={() => void navigate('/hub')}
            aria-label="Retour"
          />
        )}
        <DuelStatus />
        {locked ? (
          <section className="cartoon bg-surface flex flex-col items-center gap-3 p-4 text-center">
            <Questy mood="wink" size={72} />
            <p className="font-bold">
              Pas encore ! Gagne {DEFI_MIN_MEDALS} médailles à l’Entraînement pour débloquer le Duel.
            </p>
            <GameButton
              variant="primary"
              icon="icons-navigation-play"
              onClick={() => void navigate('/jouer/entrainement')}
            >
              M’entraîner
            </GameButton>
          </section>
        ) : isPending ? null : (
          <SettingsSummary subjects={subjects} active={active} onEdit={() => void navigate('/arene/parametres')} />
        )}
        <section
          className={`flex flex-col gap-2 ${locked && others.length === 0 ? 'hidden' : ''}`}
          aria-labelledby="duel-parties"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id="duel-parties" className="font-display text-xl tracking-wide">
              Parties à rejoindre
            </h2>
            <GameButton size="sm" variant="surface" icon="icons-navigation-team" onClick={() => void navigate('/amis')}>
              Mes amis
            </GameButton>
          </div>
          {mine && (
            <div className="cartoon bg-gold text-on-light flex items-center gap-3 p-3">
              <Questy mood="wink" size={48} />
              <p role="status" className="min-w-0 flex-1 font-bold">
                Ta partie est ouverte : on attend un ami !
              </p>
            </div>
          )}
          {others.length === 0 && !mine && !locked && (
            <p className="cartoon bg-surface-2 text-muted p-4 text-center font-bold">
              Aucune partie pour l’instant. Crée la tienne : tes amis connectés la verront !
            </p>
          )}
          <ul className="flex list-none flex-col gap-2" aria-label="Parties en attente">
            {others.map((g) => (
              <Game key={g.id} game={g} disabled={locked} onJoin={() => join(g.id)} />
            ))}
          </ul>
        </section>
        {!locked && !isPending && (
          <div className="mt-auto flex justify-center pt-2 pb-2 sm:mt-2">
            {mine ? (
              <GameButton size="lg" variant="surface" className="w-full max-w-sm" onClick={leave}>
                Annuler ma partie
              </GameButton>
            ) : (
              <GameButton
                size="lg"
                variant="danger"
                icon="icons-navigation-play"
                className="w-full max-w-sm"
                disabled={cooling}
                onClick={() => create(active)}
              >
                Crée une partie
              </GameButton>
            )}
          </div>
        )}
      </div>
    </PageShell>
  );
}

/** Rappel des paramètres : matières en jeu, et le bouton pour les changer. */
function SettingsSummary({
  subjects,
  active,
  onEdit,
}: {
  readonly subjects: readonly DuelSubject[];
  readonly active: readonly string[];
  readonly onEdit: () => void;
}) {
  const names = subjects.filter((s) => active.includes(s.id)).map((s) => s.name);
  return (
    <section className="cartoon bg-surface flex items-center gap-3 p-3" aria-labelledby="duel-parametres">
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 id="duel-parametres" className="text-muted text-sm font-bold">
          Tes matières en duel
        </h2>
        <p className="font-display text-lg leading-tight tracking-wide">{names.join(' · ')}</p>
      </div>
      <GameButton
        size="sm"
        variant="accent"
        iconOnly
        icon="icons-navigation-settings"
        onClick={onEdit}
        aria-label="Changer mes matières"
      />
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
      <PlayerPortrait id={game.host.id} hero={game.host.hero} expression="determine" size={64} />
      <span className="font-display min-w-0 flex-1 text-xl leading-tight tracking-wide">
        <span className="block truncate">{game.host.name}</span>
        <span className="text-muted block text-sm font-bold">1 joueur sur 2</span>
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
