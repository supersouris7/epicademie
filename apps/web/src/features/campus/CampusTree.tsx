import { useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router';
import type { CampusLevelId, CampusNode, CampusNodeState, CampusState, Profile } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { LockIcon } from '../../shared/ui/game/LockBadge.tsx';
import { ScreenSkeleton } from '../../shared/ui/Skeleton.tsx';
import { useCampus, useFund } from './api.ts';
import { CampusShell } from './CampusShell.tsx';

const STATE_LABEL: Record<CampusNodeState, string> = {
  locked: 'Verrouillé',
  fundable: 'Finançable',
  funded: 'Financé',
  done: 'Terminé',
  soon: 'Bientôt',
};

const priceIcon = (node: CampusNode) => (node.price.kind === 'coins' ? 'icons-resources-coin' : 'icons-resources-gem');
const priceUnit = (node: CampusNode, n = node.price.amount) =>
  node.price.kind === 'coins' ? `pièce${n > 1 ? 's' : ''}` : `diamant${n > 1 ? 's' : ''}`;

const isLevel = (n: CampusNode): n is CampusNode & { id: CampusLevelId } => n.id !== 'ph';

/** Arbre de la branche (E2) : un nœud par projet, avec son nom, son prix et son état écrit. La fiche (E3) s'ouvre par-dessus. */
export function CampusTree({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const { nodeId } = useParams();
  const { data, error } = useCampus(profile.id);
  if (error)
    return (
      <CampusShell title="Projets" back="/campus">
        {error.message}
      </CampusShell>
    );
  if (!data) return <ScreenSkeleton />;
  const open = data.nodes.findIndex((n) => n.id === nodeId);
  return (
    <CampusShell title="Projets de l’Écologie" back="/campus" coins={data.coins} diamonds={data.diamonds}>
      <p className="font-display text-toon text-2xl tracking-wide">Projets</p>
      <ol aria-label="Projets de l’Écologie" className="flex flex-col gap-2">
        {data.nodes.map((node) => (
          <li key={node.id}>
            <button
              type="button"
              onClick={() => void navigate(`/campus/projets/${node.id}`)}
              aria-label={`${node.title}, ${node.price.amount} ${priceUnit(node)}, ${STATE_LABEL[node.state].toLowerCase()}`}
              className="cartoon cartoon-press bg-surface-2 focus-visible:outline-gold flex min-h-16 w-full items-center gap-3 p-2.5 text-left text-white focus-visible:outline-4 focus-visible:outline-offset-2"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center">
                {node.state === 'locked' || node.state === 'soon' ? (
                  <LockIcon size={32} />
                ) : (
                  <GameIcon id={node.state === 'done' ? 'icons-navigation-check' : priceIcon(node)} size={32} />
                )}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-display text-base leading-tight">{node.title}</span>
                <span className="text-sm leading-tight font-bold">{STATE_LABEL[node.state]}</span>
              </span>
              <span className="font-display text-gold flex shrink-0 items-center gap-1 text-lg">
                {node.price.amount}
                <GameIcon id={priceIcon(node)} size={24} />
              </span>
            </button>
          </li>
        ))}
      </ol>
      {open >= 0 && <ProjectSheet profile={profile} state={data} index={open} />}
    </CampusShell>
  );
}

/** Fiche projet (E3), feuille du bas : le problème, le prix, ce que ça débloque et le solde. Ouverte, elle vaut confirmation. */
function ProjectSheet({
  profile,
  state,
  index,
}: {
  readonly profile: Profile;
  readonly state: CampusState;
  readonly index: number;
}) {
  const navigate = useNavigate();
  const fund = useFund(profile.id);
  const node = state.nodes[index];
  const dialog = useRef<HTMLDivElement>(null);
  const close = () => void navigate('/campus/projets');
  useEffect(() => dialog.current?.focus(), []);
  // Échap referme la fiche (clavier, télécommande).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && void navigate('/campus/projets');
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);
  if (!node) return null;
  const missing = node.price.amount - state.coins;
  const level = isLevel(node);
  const funding = fund.isPending;
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <div aria-hidden className="absolute inset-0 bg-black/55" onClick={close} />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="fiche-titre"
        tabIndex={-1}
        className="cartoon bg-surface relative flex w-full max-w-xl flex-col gap-2 rounded-b-none p-4 pb-5 outline-none"
      >
        <div className="flex items-start gap-2">
          <h2 id="fiche-titre" className="font-display text-toon flex-1 text-xl leading-tight">
            {node.title}
          </h2>
          <GameButton
            size="sm"
            variant="surface"
            iconOnly
            icon="icons-navigation-close"
            aria-label="Fermer"
            onClick={close}
          />
        </div>
        <p className="text-sm leading-snug">
          <strong>Problème : </strong>
          {state.problem}
        </p>
        <p className="text-sm leading-snug">
          <strong>Prix : </strong>
          {node.price.amount} {priceUnit(node)}
        </p>
        <p className="text-sm leading-snug">
          <strong>Ce que ça débloque : </strong>
          {node.unlocks}
        </p>
        <p className="text-sm leading-snug">
          <strong>Ton solde : </strong>
          {state.coins} pièces
        </p>
        {node.state === 'locked' && (
          <p className="text-sm font-bold">
            Termine d’abord : {state.nodes[index - 1]?.title ?? 'le projet précédent'}.
          </p>
        )}
        {node.state === 'soon' && <p className="text-sm font-bold">Bientôt : ce projet n’est pas encore en vente.</p>}
        {fund.error && (
          <p role="alert" className="text-sm font-bold text-[var(--af-red-300)]">
            {fund.error.message}
          </p>
        )}
        {node.state === 'fundable' && level && (
          <>
            <button
              type="button"
              disabled={missing > 0 || funding}
              aria-label={`Financer · ${node.price.amount} pièces`}
              onClick={() =>
                fund.mutate(node.id, {
                  onSuccess: () => void navigate('/campus', { state: { built: { node: node.id } } }),
                })
              }
              className="cartoon cartoon-press font-display flex min-h-14 w-full items-center justify-center gap-1.5 rounded-full bg-black/45 text-2xl text-[var(--gold)] disabled:cursor-not-allowed disabled:bg-transparent disabled:text-white/70"
            >
              Financer · {node.price.amount}
              <GameIcon id="icons-resources-coin" size={28} />
            </button>
            {missing > 0 && (
              <p className="text-center text-sm font-bold">
                Encore {missing} pièce{missing > 1 ? 's' : ''}. Tu les gagnes en jouant.
              </p>
            )}
          </>
        )}
        {(node.state === 'funded' || node.state === 'done') && level && (
          <GameButton
            size="lg"
            variant="success"
            className="w-full"
            onClick={() => void navigate(`/campus/recherche/${node.id}`)}
          >
            {node.state === 'funded' ? 'Lancer la recherche' : 'Rejouer la recherche'}
          </GameButton>
        )}
      </div>
    </div>
  );
}
