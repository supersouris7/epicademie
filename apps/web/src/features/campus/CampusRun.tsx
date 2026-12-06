import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import {
  CampusLevelIdSchema,
  type CampusCard,
  type CampusDone,
  type CampusLevelId,
  type Profile,
} from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { ScreenSkeleton } from '../../shared/ui/Skeleton.tsx';
import { answerCard, campusKey, startRun, useCampus } from './api.ts';
import { CampusMap, type CampusHighlight } from './CampusMap.tsx';
import { CampusShell } from './CampusShell.tsx';

/**
 * Campagne de recherche (E5), « ce qui se passe » après une erreur (E5b) et résultat (E6). Le serveur tire le scénario et
 * garde la carte en cours ; ici, on affiche la carte et on envoie le choix. Quitter ne perd rien : la campagne reprendra au début.
 */
export function CampusRun({ profile }: { readonly profile: Profile }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const parsed = CampusLevelIdSchema.safeParse(useParams().nodeId);
  const nodeId = parsed.success ? parsed.data : null;
  const [card, setCard] = useState<CampusCard | null>(null);
  const [consequence, setConsequence] = useState<string | null>(null);
  const [done, setDone] = useState<CampusDone | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!nodeId) return;
    let stale = false;
    startRun(profile.id, nodeId).then(
      (run) => !stale && setCard(run.card),
      (error: unknown) => !stale && setProblem(error instanceof Error ? error.message : 'Problème de connexion'),
    );
    return () => {
      stale = true;
    };
  }, [profile.id, nodeId]);

  async function choose(choice: string) {
    if (!card || busy) return;
    setBusy(true);
    try {
      const result = await answerCard(profile.id, card.id, choice);
      if (result.done) {
        setDone(result.done);
        setCard(null);
        await qc.invalidateQueries({ queryKey: campusKey(profile.id) });
      } else {
        setCard(result.card);
        setConsequence(result.correct ? null : result.consequence);
      }
    } catch (error: unknown) {
      setProblem(error instanceof Error ? error.message : 'Problème de connexion');
    } finally {
      setBusy(false);
    }
  }

  const back = () => void navigate('/campus');
  if (!nodeId || problem)
    return (
      <CampusShell
        title="Recherche"
        back="/campus"
        footer={
          <GameButton size="lg" className="w-full" onClick={back}>
            Retour au campus
          </GameButton>
        }
      >
        <p role="alert" className="cartoon bg-surface-2 p-3 text-lg font-bold">
          {problem ?? 'Cette recherche n’existe pas.'}
        </p>
      </CampusShell>
    );
  if (done) return <Result profile={profile} done={done} />;
  if (!card) return <ScreenSkeleton />;
  return (
    <CampusShell
      title={`Recherche : ${card.stage}`}
      back="/campus"
      footer={
        consequence === null ? (
          <Choices card={card} disabled={busy} onChoose={(id) => void choose(id)} />
        ) : (
          <GameButton
            size="lg"
            variant="primary"
            className="w-full"
            icon="icons-navigation-retry"
            onClick={() => setConsequence(null)}
          >
            Réessayer
          </GameButton>
        )
      }
    >
      <div className="flex items-center gap-3">
        <p className="font-display text-toon text-2xl tracking-wide">{card.stage}</p>
        <ol aria-hidden className="flex flex-1 items-center justify-end gap-1.5">
          {Array.from({ length: card.total }, (_, i) => (
            <li
              key={i}
              className={`border-outline h-3 w-3 rounded-full border-2 ${i < card.position ? 'bg-gold' : 'bg-track'}`}
            />
          ))}
        </ol>
        <p className="sr-only">
          Carte {card.position} sur {card.total}
        </p>
      </div>
      {card.intro && <p className="text-sm leading-snug font-bold">{card.intro}</p>}
      {card.table && <Statement table={card.table} />}
      <p className="font-display text-xl leading-snug">{card.prompt}</p>
      {consequence !== null && (
        <section
          role="status"
          aria-label="Ce qui se passe"
          className="cartoon text-on-light bg-[var(--af-cream-100)] flex items-start gap-2 p-3"
        >
          <GameIcon id="icons-status-alert" size={32} />
          <p className="text-base leading-snug font-bold">
            <span className="font-display block text-lg">Ce qui se passe</span>
            {consequence}
          </p>
        </section>
      )}
      {card.terms.length > 0 && consequence === null && (
        <details className="text-sm leading-snug">
          <summary className="flex min-h-11 cursor-pointer items-center font-bold">Mots à connaître</summary>
          <dl className="flex flex-col gap-1">
            {card.terms.map((t) => (
              <div key={t.word}>
                <dt className="inline font-bold">{t.word} : </dt>
                <dd className="inline">{t.definition}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </CampusShell>
  );
}

/** Relevé : un vrai tableau, lisible par un lecteur d'écran (en-têtes de colonnes et de lignes). */
function Statement({ table }: { readonly table: NonNullable<CampusCard['table']> }) {
  return (
    <table className="cartoon bg-surface-2 w-full text-left text-sm">
      <caption className="sr-only">{table.caption}</caption>
      <thead>
        <tr>
          {table.headers.map((h) => (
            <th key={h} scope="col" className="px-3 py-1 font-bold">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row) => (
          <tr key={row[0]}>
            {row.map((cell, i) =>
              i === 0 ? (
                <th key={i} scope="row" className="px-3 py-0.5 font-bold">
                  {cell}
                </th>
              ) : (
                <td key={i} className="px-3 py-0.5">
                  {cell}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Choix en gros boutons empilés en bas de l'écran ; un choix déjà essayé est grisé et barré. */
function Choices({
  card,
  disabled,
  onChoose,
}: {
  readonly card: CampusCard;
  readonly disabled: boolean;
  readonly onChoose: (id: string) => void;
}) {
  return (
    <div role="group" aria-label="Ta réponse" className="flex flex-col gap-2">
      {card.choices.map((choice) => {
        const tried = card.tried.includes(choice.id);
        return (
          <button
            key={choice.id}
            type="button"
            disabled={tried || disabled}
            aria-label={tried ? `${choice.label}, déjà essayé` : undefined}
            onClick={() => onChoose(choice.id)}
            className={`cartoon cartoon-press font-display focus-visible:outline-gold min-h-12 w-full px-4 py-1.5 text-left text-lg leading-tight focus-visible:outline-4 focus-visible:outline-offset-2 ${
              tried ? 'bg-locked text-locked-text line-through opacity-70' : 'bg-accent text-white'
            }`}
          >
            {choice.label}
          </button>
        );
      })}
    </div>
  );
}

const ELEMENT_OF = { n1: 'cabane', n2: 'poste', n3: 'panneau' } as const satisfies Record<CampusLevelId, string>;

/** Résultat (E6) : le campus avec le changement, la décision du carnet, puis le projet suivant, son prix et son solde. */
function Result({ profile, done }: { readonly profile: Profile; readonly done: CampusDone }) {
  const navigate = useNavigate();
  const { data, isFetching } = useCampus(profile.id);
  if (!data || isFetching) return <ScreenSkeleton />;
  const element = ELEMENT_OF[done.node];
  const place = data.places.find((p) => p.elements.includes(element));
  const highlight: CampusHighlight | undefined = done.first && place ? { place: place.id, element } : undefined;
  const next = data.nodes[data.nodes.findIndex((n) => n.id === done.node) + 1];
  return (
    <CampusShell
      title="Résultat de la recherche"
      back="/campus"
      coins={data.coins}
      diamonds={data.diamonds}
      footer={
        <GameButton size="lg" variant="success" className="w-full" onClick={() => void navigate('/campus')}>
          Retour au campus
        </GameButton>
      }
    >
      <CampusMap places={data.places} highlight={highlight} compact />
      <section
        aria-label="Ta décision"
        className="cartoon bg-[var(--af-cream-100)] text-on-light p-3 text-sm leading-snug"
      >
        <h2 className="font-display text-base">Ta décision</h2>
        <p>
          <strong>J’ai décidé : </strong>
          {done.decision}
        </p>
        <p>
          <strong>Je me suis appuyé sur : </strong>
          {done.basis}
        </p>
      </section>
      {next && (
        <section aria-label="Et ensuite" className="cartoon bg-surface-2 p-2.5 text-sm leading-snug">
          <h2 className="font-display text-base">Et ensuite</h2>
          <p>
            <strong>{next.title}</strong> · {next.price.amount} {next.price.kind === 'coins' ? 'pièces' : 'diamants'}
            {next.state === 'soon' ? ' (bientôt)' : ''}. Ton solde : {data.coins} pièces.
          </p>
          <p>{next.unlocks}</p>
        </section>
      )}
    </CampusShell>
  );
}
