import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { DEFI_MIN_MEDALS } from '@epicademie/engine';
import { DUEL_INVITE_COOLDOWN_MS, type OnlinePlayer, type Profile } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { PlayerPortrait, useRealtime } from '../realtime/index.ts';
import { noticeText } from './duelText.ts';
import { useDuel } from './store.ts';
import { useSkills } from '../../shared/api/queries.ts';
import { activeChapters, duelSubjects, useDuelSettings, type DuelSubject } from './duelSettings.ts';

/** Marge sur le délai entre deux défis (le serveur le compte à la réception). */
const COOLDOWN_MARGIN_MS = 300;

/**
 * Duel 1 contre 1, sur un seul écran : on choisit son adversaire parmi ses amis connectés, ses paramètres
 * (chapitres cochés) sont rappelés et modifiables, puis « Lancer le duel » (en bas, à portée de pouce).
 */
export function DuelSetup({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const online = useRealtime((s) => s.online);
  const others = online.filter((p) => p.id !== profile.id);
  const [targetId, setTargetId] = useState<string | null>(null);
  const target = others.find((p) => p.id === targetId) ?? null;
  const { data: states = [] } = useSkills(profile.id);
  const subjects = duelSubjects(states, profile.grade);
  const [settings] = useDuelSettings(profile.id);
  const active = activeChapters(subjects, settings);
  const challenge = useDuel((s) => s.challenge);
  const cooling = useCooling(useDuel((s) => s.challengedAt));
  const subject = subjects.find((s) => s.chapters.some((c) => active.includes(c.chapter.id)))?.id;
  return (
    <PageShell title="Duel" back="/hub">
      <div className="flex min-h-[calc(100dvh-9rem)] flex-col gap-4 sm:min-h-0">
        <DuelStatus />
        <section className="flex flex-col gap-2">
          <h2 className="font-display text-2xl tracking-wide">Qui défies-tu ?</h2>
          {others.length === 0 && (
            <p className="text-muted font-bold">Personne à défier pour l’instant : attends qu’un ami se connecte.</p>
          )}
          <ul className="flex list-none flex-col gap-2" aria-label="Joueurs à défier">
            {others.map((p) => (
              <Opponent key={p.id} player={p} chosen={p.id === targetId} onChoose={() => setTargetId(p.id)} />
            ))}
          </ul>
          <GameButton variant="surface" size="sm" icon="icons-navigation-team" onClick={() => void navigate('/amis')}>
            Mes amis
          </GameButton>
        </section>
        <SettingsSummary subjects={subjects} active={active} onEdit={() => void navigate('/arene/parametres')} />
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
          disabled={!target || target.busy || !subject || cooling}
          onClick={() => target && subject && challenge(target.id, subject)}
        >
          {target ? `Défier ${target.name}` : 'Choisis un adversaire'}
        </GameButton>
      </div>
    </PageShell>
  );
}

/** Rappel des paramètres : chapitres en jeu par matière, et le bouton pour les changer. */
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
    .map((s) => ({ name: s.name, n: s.chapters.filter((c) => active.includes(c.chapter.id)).length }))
    .filter((l) => l.n > 0);
  return (
    <section className="cartoon bg-surface flex items-center gap-3 p-3" aria-labelledby="duel-parametres">
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 id="duel-parametres" className="font-display text-xl tracking-wide">
          Tes chapitres
        </h2>
        <p className="text-muted text-sm font-bold">
          {lines.length === 0
            ? 'Aucun chapitre coché'
            : lines.map((l) => `${l.name} : ${l.n} chapitre${l.n > 1 ? 's' : ''}`).join(' · ')}
        </p>
      </div>
      <GameButton size="sm" variant="accent" icon="icons-navigation-settings" onClick={onEdit}>
        Paramètres
      </GameButton>
    </section>
  );
}

/** Messages en cours : connexion, refus, invitation acceptée. */
function DuelStatus() {
  const offline = useDuel((s) => s.offline);
  const refusal = useDuel((s) => s.refusal);
  const notice = useDuel((s) => s.notice);
  const accepted = useDuel((s) => s.accepted);
  const cancel = useDuel((s) => s.cancelAccepted);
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
      {accepted && (
        <div className="cartoon bg-surface flex flex-wrap items-center gap-3 p-3">
          <p role="status" className="flex-1 font-bold">
            On prépare ton duel avec {accepted.from.name}…
          </p>
          <GameButton size="sm" variant="surface" onClick={cancel}>
            Annuler
          </GameButton>
        </div>
      )}
    </>
  );
}

function Opponent({
  player,
  chosen,
  onChoose,
}: {
  readonly player: OnlinePlayer;
  readonly chosen: boolean;
  readonly onChoose: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        disabled={player.busy}
        aria-pressed={chosen}
        onClick={onChoose}
        className={`cartoon flex w-full items-center gap-3 p-2.5 text-left disabled:opacity-50 ${
          chosen ? 'bg-surface-2 ring-4 ring-[var(--gold)]' : 'bg-surface'
        }`}
      >
        <PlayerPortrait id={player.id} hero={player.hero} expression="determine" size={72} />
        <span className="font-display min-w-0 flex-1 text-xl tracking-wide">
          {player.name}
          {player.busy && <span className="text-muted block text-sm font-bold">en duel</span>}
        </span>
        {chosen && <span className="font-display text-lg text-[var(--gold)]">⚡ Choisi</span>}
      </button>
    </li>
  );
}

/** Vrai pendant le délai imposé après un défi. */
function useCooling(since: number | null) {
  const [over, setOver] = useState<number | null>(null);
  useEffect(() => {
    if (since === null) return;
    const left = since + DUEL_INVITE_COOLDOWN_MS + COOLDOWN_MARGIN_MS - Date.now();
    const t = window.setTimeout(() => setOver(since), Math.max(0, left));
    return () => window.clearTimeout(t);
  }, [since]);
  return since !== null && over !== since;
}
