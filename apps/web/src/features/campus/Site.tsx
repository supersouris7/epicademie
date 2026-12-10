import { useEffect, useRef, useState } from 'react';
import type { CampusAnswerResult, CampusBuilding, CampusQuestion, CampusSite } from '@epicademie/shared';
import { CAMPUS_QUESTIONS } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { ApiError } from '../../shared/api/client.ts';
import { answerQuestion } from './api.ts';
import { House } from './House.tsx';
import { lookAt } from './look.ts';
import { Stars } from './Stars.tsx';

type Done = NonNullable<CampusAnswerResult['done']>;
type Why = { readonly good: boolean; readonly text: string } | null;
const PAUSE_MS = 1100;

/** Progression d'un chantier : briques posées, question affichée, explication ; une réponse du serveur à la fois. */
function useSiteProgress(profileId: string, site: CampusSite) {
  const [question, setQuestion] = useState<CampusQuestion | null>(site.question);
  const [position, setPosition] = useState(site.position);
  const [marks, setMarks] = useState<Readonly<Record<string, 'ok' | 'ko'>>>({});
  const [why, setWhy] = useState<Why>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function pick(choice: 'a' | 'b' | 'c') {
    if (busy || !question) return;
    setBusy(true);
    setProblem('');
    try {
      const res = await answerQuestion(profileId, { building: site.building, position, choice });
      setMarks({ [choice]: res.correct ? 'ok' : 'ko' });
      setWhy({ good: res.correct, text: res.explanation });
      if (!res.correct) {
        setBusy(false);
        return;
      }
      setPosition(res.position);
      timer.current = window.setTimeout(() => {
        setMarks({});
        setWhy(null);
        if (res.done) setDone(res.done);
        else setQuestion(res.next);
        setBusy(false);
      }, PAUSE_MS);
    } catch (error) {
      // Débit de mauvaises réponses dépassé (429) : le message du serveur est affichable tel quel.
      setProblem(
        error instanceof ApiError && error.code === 'RATE_LIMITED'
          ? error.message
          : 'Ce chantier a changé : retourne au campus et reprends-le.',
      );
      setBusy(false);
    }
  }
  return { question, position, marks, why, done, busy, problem, pick };
}

function Result({
  done,
  stepName,
  onDone,
}: {
  readonly done: Done;
  readonly stepName: string;
  readonly onDone: () => void;
}) {
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus(), []);
  return (
    <>
      <div className="cp-result">
        <div aria-label={`${done.stars} étoiles sur 3`} role="img">
          <Stars count={done.stars} size={44} label={false} />
        </div>
        <h3>{stepName} : construit !</h3>
        <p className="cp-step">
          {done.errors === 0 ? 'Sans aucune erreur, bravo !' : 'Tu as corrigé tes erreurs : bien joué !'}
        </p>
        {done.badge && (
          <div className="cp-newbadge" role="status">
            🏅 Nouveau badge : « {done.badge} » ! Variante ajoutée à ta collection.
          </div>
        )}
      </div>
      <div className="cp-answers">
        <GameButton variant="success" size="lg" className="w-full" onClick={onDone} ref={first}>
          Voir mon campus
        </GameButton>
      </div>
    </>
  );
}

/**
 * Chantier : le bâtiment en échafaudage, trois briques, une question et trois grandes réponses en bas. Une bonne réponse pose
 * une brique ; une erreur montre l'explication et on réessaie, sans coût. Le serveur garde la progression : fermer puis
 * revenir reprend la même question, sans rien repayer.
 */
export function SiteView({
  profileId,
  b,
  site,
  onClose,
  onDone,
}: {
  readonly profileId: string;
  readonly b: CampusBuilding;
  readonly site: CampusSite;
  /** Quitter (le chantier reste ouvert). */
  readonly onClose: () => void;
  /** « Voir mon campus » après la dernière brique. */
  readonly onDone: (done: Done) => void;
}) {
  const { question, position, marks, why, done, busy, problem, pick } = useSiteProgress(profileId, site);
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus(), [question]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const lane = site.lane ?? b.lane;
  const laneDef = b.lanes.find((l) => l.id === lane);
  const stepName = site.step === 1 ? b.root.name : (laneDef?.nodes[site.step - 2]?.name ?? b.root.name);
  const from = lookAt(b, site.replay ? site.step : site.step - 1, lane);
  const to = lookAt(b, site.step, lane);
  return (
    <section
      className="cp-over"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cp-site-title"
      data-testid="campus-site"
    >
      <div className="cp-ov">
        <div className="cp-ovh">
          <button
            type="button"
            className="cp-sq"
            aria-label="Quitter le chantier (il restera ouvert)"
            onClick={onClose}
          >
            ✖️
          </button>
          <h2 id="cp-site-title" className="cp-disp">
            {site.replay ? 'Défi' : 'Chantier'} : {stepName}
          </h2>
        </div>
        <div className="cp-site" aria-hidden>
          <div className="cp-ground" />
          <div className="cp-stage">
            <div
              style={{ position: 'relative', transform: `scale(${1 + position * 0.12})`, transformOrigin: 'bottom' }}
            >
              <House look={done ? to : from} scaffold={!done} />
            </div>
            {!done && (
              <>
                <span className="cp-arrow">→</span>
                <div className="cp-ghost">
                  <House look={to} />
                </div>
              </>
            )}
          </div>
        </div>
        <div className="cp-bricks" aria-hidden>
          {Array.from({ length: CAMPUS_QUESTIONS }, (_, i) => (
            <span key={i} className={`cp-brick ${i < position || done ? 'on' : ''}`} />
          ))}
        </div>
        <p className="cp-step" role="status">
          {done
            ? 'Les 3 briques sont posées !'
            : `Chaque bonne réponse pose une brique (${position}/${CAMPUS_QUESTIONS})`}
        </p>
        {done ? (
          <Result done={done} stepName={stepName} onDone={() => onDone(done)} />
        ) : (
          question && (
            <>
              <div className="cp-qcard">
                <div className="who">
                  {b.theme}
                  {laneDef ? ` · ${laneDef.label}` : ''} · question {Math.min(position + 1, CAMPUS_QUESTIONS)} sur{' '}
                  {CAMPUS_QUESTIONS}
                </div>
                <div className="q" id="cp-question">
                  {question.prompt}
                </div>
                {why && (
                  <div className={`cp-why ${why.good ? 'good' : 'bad'}`} role="status">
                    {why.good ? '✓ ' : '✗ Pas tout à fait. '}
                    {why.text}
                    {why.good ? '' : ' Réessaie !'}
                  </div>
                )}
                {problem && <div className="cp-why bad">{problem}</div>}
              </div>
              <div className="cp-answers" role="group" aria-labelledby="cp-question">
                {question.choices.map((c, i) => (
                  <button
                    key={c.id}
                    ref={i === 0 ? first : undefined}
                    type="button"
                    className={`cp-ans ${marks[c.id] ?? ''}`}
                    disabled={busy && why?.good === true}
                    onClick={() => void pick(c.id)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </>
          )
        )}
      </div>
    </section>
  );
}
