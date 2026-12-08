import { Suspense } from 'react';
import { GameIcon } from '../../../shared/ui/game/GameIcon.tsx';
import { Lobby } from './Lobby.tsx';
import { Podium } from './Podium.tsx';
import { Announce, Question, Ranking } from './Play.tsx';
import { TvButton, TvPanel, TvStage, TvTitle } from './tv.tsx';
import { useQuizHost, type QuizHost as Host } from './useQuizHost.ts';
import { useEffect } from 'react';
import { preloadContent } from '../../../shared/lib/content.ts';

/** Salle fermée (par l'hôte, par l'expiration ou faute d'écran) : tout est effacé, rien n'est conservé. */
function Closed({ host }: { readonly host: Host }) {
  return (
    <div className="grid h-full place-items-center">
      <TvPanel label="Partie terminée" className="w-[1100px] p-12 text-center">
        <TvTitle>Partie terminée</TvTitle>
        <p className="mt-6 mb-8 text-[34px] leading-snug font-extrabold text-[var(--af-violet-100)]">
          La salle est fermée. Pseudos, scores et accès des téléphones ont été <b className="text-gold">effacés</b>.
          <br />
          Rien n’a été enregistré.
        </p>
        <TvButton tone="gold" onClick={host.send.reopen} className="mx-auto !h-[100px] !px-12 !text-[44px]">
          <GameIcon id="icons-navigation-play" size={48} />
          Nouvelle partie
        </TvButton>
      </TvPanel>
    </div>
  );
}

/**
 * Écran de jeu du Quiz TV (docs/adr/0067-quiz-tv.md) : l'appareil de la famille (télé, ordinateur, tablette)
 * affiche le salon puis la partie ; les invités jouent sur leur téléphone. L'écran ne joue pas et l'enchaînement
 * est automatique.
 */
export function QuizHost() {
  return <QuizScreen host={useQuizHost()} />;
}

/** Écran de partie (salon, annonces, questions, classement, podium), pour l'appareil de l'hôte ou pour une télé appairée. */
export function QuizScreen({ host }: { readonly host: Host }) {
  const { view, closed, message } = host;
  const subjects = view?.config.subjects.join();
  // Le contenu des matières choisies est préparé dès le salon : la première question s'affiche sans attente.
  useEffect(() => {
    if (subjects) preloadContent(subjects.split(','));
  }, [subjects]);

  return (
    <TvStage>
      <main aria-label="Quiz TV" className="relative h-full">
        {host.controls && closed && closed !== 'kicked' ? (
          <Closed host={host} />
        ) : !view ? (
          <div className="grid h-full place-items-center">
            <p role="status" className="font-display text-[44px]">
              {message ?? 'Ouverture de la salle…'}
            </p>
          </div>
        ) : view.phase === 'lobby' ? (
          <Lobby host={host} view={view} />
        ) : view.phase === 'announce' ? (
          <Announce view={view} />
        ) : view.phase === 'question' || view.phase === 'reveal' ? (
          <Suspense fallback={<p className="font-display grid h-full place-items-center text-[44px]">Question…</p>}>
            <Question host={host} view={view} />
          </Suspense>
        ) : view.phase === 'ranking' ? (
          <Ranking view={view} />
        ) : (
          <Podium host={host} view={view} />
        )}
        {view?.paused && (
          <div
            role="alertdialog"
            aria-label="Pause"
            className="absolute inset-0 z-10 grid place-items-center bg-black/70"
          >
            <div className="flex flex-col items-center gap-8">
              <TvTitle className="!text-[120px]">Pause</TvTitle>
              {host.controls && (
                <TvButton tone="gold" onClick={() => host.send.pause(false)} className="!h-[100px] !px-12 !text-[44px]">
                  Reprendre
                </TvButton>
              )}
            </div>
          </div>
        )}
      </main>
    </TvStage>
  );
}
