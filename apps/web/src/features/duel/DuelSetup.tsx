import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { DEFI_MIN_MEDALS } from '@epicademie/engine';
import { DUEL_INVITE_COOLDOWN_MS, type OnlinePlayer, type Profile } from '@epicademie/shared';
import { HeroFace } from '../../shared/battle/HeroFace.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { SpeechBubble } from '../../shared/ui/SpeechBubble.tsx';
import { useRealtime } from '../realtime/index.ts';
import { noticeText, subjectName } from './duelText.ts';
import { useDuel } from './store.ts';

/** Marge sur le délai entre deux défis (le serveur le compte à la réception). */
const COOLDOWN_MARGIN_MS = 300;

/** Préparation : choisir un joueur lié et connecté, puis une de ses matières débloquées. */
export function DuelSetup({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const online = useRealtime((s) => s.online);
  const others = online.filter((p) => p.id !== profile.id);
  const ask = useDuel((s) => s.askSubjects);
  const [targetId, setTargetId] = useState<string | null>(null);
  const target = others.find((p) => p.id === targetId) ?? null;
  return (
    <PageShell title="Duel en direct" back="/arene">
      <div className="flex items-center gap-3">
        <Questy mood="angry" size={80} />
        <SpeechBubble>
          Vous répondez en même temps : bonne réponse, tu tires ! 3 d’affilée : un bouclier. Il faut 2 manches.
        </SpeechBubble>
      </div>
      <DuelStatus />
      <section className="flex flex-col gap-2">
        <h2 className="font-display text-2xl tracking-wide">1. Qui défies-tu ?</h2>
        {others.length === 0 && (
          <p className="text-muted font-bold">Personne à défier pour l’instant : attends qu’un ami se connecte.</p>
        )}
        <ul className="flex flex-col gap-2" aria-label="Joueurs à défier">
          {others.map((p) => (
            <Opponent
              key={p.id}
              player={p}
              chosen={p.id === targetId}
              onChoose={() => {
                setTargetId(p.id);
                ask(p.id);
              }}
            />
          ))}
        </ul>
        <p className="text-muted text-sm font-bold">
          Seuls ta famille et tes amis validés par les parents apparaissent ici.
        </p>
        <GameButton variant="surface" icon="icons-navigation-team" onClick={() => void navigate('/amis')}>
          Mes amis
        </GameButton>
      </section>
      {target && <SubjectChoice target={target} />}
    </PageShell>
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
    <li className={`cartoon flex items-center gap-3 p-2.5 ${chosen ? 'bg-surface-2' : 'bg-surface'}`}>
      <HeroFace hero={player.hero} expression="determine" size={44} />
      <span className="font-display min-w-0 flex-1 text-xl tracking-wide">
        {player.name}
        {player.busy && <span className="text-muted block text-sm font-bold">en duel</span>}
      </span>
      <GameButton
        size="sm"
        variant="danger"
        disabled={player.busy}
        aria-pressed={chosen}
        aria-label={`Défier ${player.name}`}
        onClick={onChoose}
      >
        ⚡ Défier
      </GameButton>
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

/** Mes matières débloquées (celles de l'adversaire ne sont jamais montrées). */
function SubjectChoice({ target }: { readonly target: OnlinePlayer }) {
  const navigate = useNavigate();
  const offer = useDuel((s) => (s.subjects?.to === target.id ? s.subjects.subjects : null));
  const challenge = useDuel((s) => s.challenge);
  const cooling = useCooling(useDuel((s) => s.challengedAt));
  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-display text-2xl tracking-wide">2. Dans quelle matière ?</h2>
      {!offer && (
        <p role="status" className="text-muted font-bold">
          Tes matières arrivent…
        </p>
      )}
      {offer?.length === 0 && (
        <>
          <p className="font-bold">
            Pas encore ! Gagne {DEFI_MIN_MEDALS} médailles dans une matière à l’Entraînement pour débloquer le Duel.
          </p>
          <GameButton onClick={() => void navigate('/jouer/entrainement')}>M’entraîner</GameButton>
        </>
      )}
      {offer && offer.length > 0 && (
        <div className="flex flex-wrap gap-3" role="group" aria-label="Matières du duel">
          {offer.map((subject) => (
            <GameButton
              key={subject}
              size="lg"
              variant="accent"
              disabled={cooling || target.busy}
              onClick={() => challenge(target.id, subject)}
            >
              {subjectName(subject)}
            </GameButton>
          ))}
        </div>
      )}
      {cooling && <p className="text-muted font-bold">Un instant avant le prochain défi…</p>}
    </section>
  );
}
