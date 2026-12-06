import type { CampusNotebookEntry, Profile } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { ScreenSkeleton } from '../../shared/ui/Skeleton.tsx';
import { useNavigate } from 'react-router';
import { useNotebook } from './api.ts';
import { CampusShell } from './CampusShell.tsx';

/** Entrées visibles par niveau ; les plus anciennes sont repliées. */
const VISIBLE = 3;

const dateOf = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

function Entry({ entry }: { readonly entry: CampusNotebookEntry }) {
  return (
    <li className="cartoon text-on-light bg-[var(--af-cream-100)] p-3 text-sm leading-snug">
      <p className="font-bold">
        {dateOf(entry.createdAt)} · {entry.project} · {entry.stage}
      </p>
      <p>
        <strong>J’ai décidé : </strong>
        {entry.decision}
      </p>
      <p>
        <strong>Je me suis appuyé sur : </strong>
        {entry.basis}
      </p>
    </li>
  );
}

/** Carnet (E7) : lecture seule, la plus récente en haut, regroupé par niveau (3 entrées visibles, le reste replié). */
export function CampusNotebook({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const { data, error } = useNotebook(profile.id);
  if (error)
    return (
      <CampusShell title="Carnet" back="/campus">
        {error.message}
      </CampusShell>
    );
  if (!data) return <ScreenSkeleton />;
  // Niveaux dans l'ordre de leur entrée la plus récente (le serveur trie du plus récent au plus ancien).
  const groups = [...new Set(data.map((e) => e.node))].map((node) => ({
    node,
    entries: data.filter((e) => e.node === node),
  }));
  return (
    <CampusShell
      title="Carnet"
      back="/campus"
      scroll
      footer={
        <GameButton size="lg" variant="success" className="w-full" onClick={() => void navigate('/campus')}>
          Retour au campus
        </GameButton>
      }
    >
      <p className="font-display text-toon text-2xl tracking-wide">Carnet</p>
      {data.length === 0 && (
        <p className="cartoon bg-surface-2 p-3 text-base font-bold">
          Ton carnet se remplira après ta première recherche.
        </p>
      )}
      {groups.map(({ node, entries }) => (
        <section key={node} aria-label={`Niveau ${entries[0]?.stage ?? node}`} className="flex flex-col gap-2">
          <h2 className="font-display text-xl">{entries[0]?.stage}</h2>
          <ul className="flex flex-col gap-2">
            {entries.slice(0, VISIBLE).map((e) => (
              <Entry key={e.id} entry={e} />
            ))}
          </ul>
          {entries.length > VISIBLE && (
            <details>
              <summary className="flex min-h-11 cursor-pointer items-center text-sm font-bold">
                Voir les {entries.length - VISIBLE} autres
              </summary>
              <ul className="flex flex-col gap-2">
                {entries.slice(VISIBLE).map((e) => (
                  <Entry key={e.id} entry={e} />
                ))}
              </ul>
            </details>
          )}
        </section>
      ))}
    </CampusShell>
  );
}
