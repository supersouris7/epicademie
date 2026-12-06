import { useEffect, useRef, useState } from 'react';
import type { CampusAnswerResult, CampusCard } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { answerCard } from './api.ts';
import { CardTable, CardVisualView, MiniScene } from './CardVisual.tsx';
import { Referent, Stars } from './Stars.tsx';

type Done = NonNullable<CampusAnswerResult['done']>;

/** Étiquettes à remettre dans l'ordre : on touche les étiquettes l'une après l'autre, puis on valide. */
function OrderInput({
  card,
  order,
  locked,
  onChange,
  onSend,
}: {
  readonly card: CampusCard;
  readonly order: readonly string[];
  readonly locked: boolean;
  readonly onChange: (order: string[]) => void;
  readonly onSend: (choice: string) => void;
}) {
  const labelOf = (id: string) => card.choices.find((ch) => ch.id === id)?.label ?? '';
  return (
    <div className="flex flex-col gap-2">
      <ol
        aria-label="Ta réponse, dans l’ordre"
        className="bg-surface-2 flex min-h-12 flex-col gap-1 rounded-xl p-2 text-sm font-bold"
      >
        {order.length === 0 && <li className="opacity-80">Touche les étiquettes dans l’ordre.</li>}
        {order.map((id, i) => (
          <li key={id}>
            {i + 1}. {labelOf(id)}
          </li>
        ))}
      </ol>
      <div className="grid gap-2">
        {card.choices
          .filter((ch) => !order.includes(ch.id))
          .map((ch) => (
            <GameButton
              key={ch.id}
              variant="surface"
              size="sm"
              disabled={locked}
              onClick={() => onChange([...order, ch.id])}
            >
              {ch.label}
            </GameButton>
          ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <GameButton variant="surface" size="sm" disabled={order.length === 0 || locked} onClick={() => onChange([])}>
          Effacer
        </GameButton>
        <GameButton
          variant="success"
          size="sm"
          disabled={order.length !== card.choices.length || locked}
          onClick={() => onSend(order.join(','))}
        >
          Valider l’ordre
        </GameButton>
      </div>
    </div>
  );
}

function Choices({
  card,
  locked,
  onSend,
}: {
  readonly card: CampusCard;
  readonly locked: boolean;
  readonly onSend: (choice: string) => void;
}) {
  return (
    <div className={`grid gap-2 ${card.choices.length === 2 ? 'grid-cols-2' : ''}`}>
      {card.choices.map((ch) => (
        <GameButton key={ch.id} variant="accent" size="sm" disabled={locked} onClick={() => onSend(ch.id)}>
          {ch.label}
        </GameButton>
      ))}
    </div>
  );
}

function CardBody({
  card,
  order,
  locked,
  onOrder,
  onSend,
}: {
  readonly card: CampusCard;
  readonly order: readonly string[];
  readonly locked: boolean;
  readonly onOrder: (order: string[]) => void;
  readonly onSend: (choice: string) => void;
}) {
  return (
    <>
      {card.intro && <p className="bg-surface-2 rounded-xl p-3 text-sm leading-snug font-bold">{card.intro}</p>}
      {card.table && <CardTable table={card.table} />}
      {card.visual && <CardVisualView visual={card.visual} />}
      <p className="text-lg leading-snug font-bold">{card.prompt}</p>
      {card.terms.length > 0 && (
        <dl className="text-sm leading-snug">
          {card.terms.map((t) => (
            <div key={t.word}>
              <dt className="inline font-bold">{t.word} :</dt> <dd className="inline">{t.definition}</dd>
            </div>
          ))}
        </dl>
      )}
      {card.kind === 'ordre' ? (
        <OrderInput card={card} order={order} locked={locked} onChange={onOrder} onSend={onSend} />
      ) : (
        <Choices card={card} locked={locked} onSend={onSend} />
      )}
    </>
  );
}

function Feedback({
  result,
  problem,
}: {
  readonly result: CampusAnswerResult | null;
  readonly problem: string | null;
}) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-2 leading-snug">
      {result && (
        <div className={`rounded-xl p-3 ${result.correct ? 'bg-success/25' : 'bg-danger/25'}`}>
          {result.scene && <MiniScene quarter={result.scene} />}
          <p className="font-bold">{result.message}</p>
        </div>
      )}
      {problem && <p className="font-bold">{problem}</p>}
    </div>
  );
}

/**
 * Campagne (fenêtre) : une carte de décision à la fois. Une erreur montre sa conséquence dans une mini-scène, la carte
 * reste là pour un nouvel essai (jamais bloqué, jamais payant). La fin donne les étoiles et la phrase du carnet. Le serveur
 * corrige et garde la carte en cours : on n'a jamais la réponse avant.
 */
export function CampaignDialog({
  profileId,
  first,
  onClose,
  onDone,
}: {
  readonly profileId: string;
  readonly first: CampusCard;
  readonly onClose: () => void;
  readonly onDone: (done: Done) => void;
}) {
  const [card, setCard] = useState(first);
  const [result, setResult] = useState<CampusAnswerResult | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => dialog.current?.focus(), []);
  // Échap ferme la campagne : écouteur sur la fenêtre elle-même (le focus y reste).
  useEffect(() => {
    const el = dialog.current;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    el?.addEventListener('keydown', onKey);
    return () => el?.removeEventListener('keydown', onKey);
  }, [onClose]);

  const wrong = result !== null && !result.correct;
  const solved = result?.correct === true;
  const done = result?.done ?? null;

  async function send(choice: string) {
    if (busy || solved) return;
    setBusy(true);
    setProblem(null);
    try {
      setResult(await answerCard(profileId, card.position, choice));
    } catch (error: unknown) {
      setProblem(error instanceof Error ? error.message : 'Problème de connexion');
    } finally {
      setBusy(false);
    }
  }

  function retry() {
    setResult(null);
    setOrder([]);
  }

  function next() {
    if (!result?.correct) return;
    if (result.next) {
      setCard(result.next);
      setResult(null);
      setOrder([]);
    } else if (result.done) onDone(result.done);
  }

  const showLevel = !card.topic.startsWith('Défi') && /^(eco|tech|info|maths)-/.test(card.targetId);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
      <div aria-hidden className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="campagne-titre"
        tabIndex={-1}
        className="cartoon bg-surface relative flex max-h-full w-full max-w-md flex-col gap-3 overflow-y-auto p-4 outline-none"
      >
        <div className="flex items-center gap-3">
          <Referent name={card.referent} quarter={card.quarter} mood={wrong ? 'wow' : solved ? 'proud' : 'happy'} />
          <div className="min-w-0 flex-1">
            <h2 id="campagne-titre" className="font-display text-toon text-xl leading-tight">
              {card.topic}
            </h2>
            <p className="text-sm font-bold">
              <span>
                Carte {card.position + 1} / {card.total}
              </span>
              {showLevel && <span> · niveau {card.level}</span>}
            </p>
          </div>
        </div>
        {done ? (
          <Summary done={done} />
        ) : (
          <CardBody
            card={card}
            order={order}
            locked={busy || solved || wrong}
            onOrder={setOrder}
            onSend={(c) => void send(c)}
          />
        )}
        <Feedback result={result} problem={problem} />
        {wrong && (
          <GameButton variant="primary" className="w-full" onClick={retry}>
            Réessayer
          </GameButton>
        )}
        {solved && (
          <GameButton variant="primary" className="w-full" onClick={next}>
            {done ? 'Continuer' : 'Carte suivante'}
          </GameButton>
        )}
        <GameButton variant="surface" size="sm" className="w-full" onClick={onClose}>
          Fermer la campagne
        </GameButton>
      </div>
    </div>
  );
}

function Summary({ done }: { readonly done: Done }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <p className="font-display text-toon text-2xl">Campagne réussie</p>
      <Stars count={done.stars} size={36} />
      <p className="font-bold">
        {done.score} carte{done.score > 1 ? 's' : ''} réussie{done.score > 1 ? 's' : ''} du premier coup sur{' '}
        {done.total}
      </p>
      <p className="bg-surface-2 w-full rounded-xl p-3 text-left text-sm leading-snug">
        <strong>Carnet.</strong> {done.journal.decided} {done.journal.basedOn}
      </p>
      {done.reward && <p className="font-bold">Décor gagné : {done.reward}.</p>}
      {done.event && (
        <p className="bg-surface-2 w-full rounded-xl p-3 text-left text-sm leading-snug font-bold">
          Événement : {done.event.name}. {done.event.intro}
        </p>
      )}
    </div>
  );
}
