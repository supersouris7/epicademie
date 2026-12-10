import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { check, getChapter, getSkill, maxLevelOf, type Response } from '@epicademie/content';
import { isFinished, nextQuestion, seriesLength, startTraining, type TrainingState } from '@epicademie/engine';
import type { Profile, SkillProgress } from '@epicademie/shared';
import { ApiError } from '../../shared/api/client.ts';
import {
  finishSession,
  journeyKey,
  markConfused,
  masteryKey,
  skillsKey,
  startSession,
  submitAnswer,
  takeHint,
} from './api.ts';
import { localToday, randomSeed } from '../../shared/lib/dates.ts';
import { heroSays } from '../../shared/lib/dialogue.ts';
import { freshQuestion, recentPrompts, rememberPrompt } from '../../shared/lib/recent.ts';
import { playSound, preloadSounds, setSoundEnabled } from '../../shared/lib/sound.ts';
import {
  answerSound,
  createTrainingReducer,
  initialTrainingScreen,
  isFirstAttempt,
  type TrainingScreen,
} from './state.ts';

/**
 * Déroulé d'une partie d'entraînement : démarrage côté serveur, tirage des questions (sans
 * doublon), envoi des réponses, fin de partie. Les règles de l'écran sont dans `state.ts`.
 */

/** Graines des générateurs : entiers positifs bornés (contrat de l'API). */
const nextSeed = () => randomSeed() % 2_000_000_000;

export interface TrainingSetup {
  readonly profile: Profile;
  readonly chapterId: string;
  /** Notions de la série. */
  readonly skills: readonly string[];
  /** Progression du joueur par notion (niveau de départ, échéances, dernière pratique). */
  readonly states: ReadonlyMap<string, SkillProgress>;
  /** Page où revenir en quittant la série (liste des notions). */
  readonly exitTo: string;
}

export function useTraining({ profile, chapterId, skills, states }: TrainingSetup, notify: (message: string) => void) {
  const qc = useQueryClient();
  const today = localToday();
  const subject = getChapter(chapterId)?.subject ?? 'maths';
  // Dernier jour de pratique de chaque notion : le moteur espace les répétitions.
  const lastPracticed = useMemo(() => new Map([...states.values()].map((s) => [s.skillId, s.lastPracticed])), [states]);
  const reducer = useMemo(() => createTrainingReducer((moment) => heroSays(profile.hero, moment)), [profile.hero]);
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    initialTrainingScreen(
      startTraining([...skills], states, seriesLength(skills.every((id) => getSkill(id)?.mental === true)), maxLevelOf),
      heroSays(profile.hero, 'start'),
    ),
  );
  // Dernier état affiché, lu par les actions (qui suivent un rendu).
  const latest = useRef<TrainingScreen>(state);
  useLayoutEffect(() => {
    latest.current = state;
  }, [state]);
  /** Réponses en cours d'envoi : la fin de partie les attend. */
  const pending = useRef<Promise<unknown>[]>([]);
  const started = useRef(false);
  /** Garde contre le double appui sur « Suivant » pendant la transition. */
  const advancing = useRef(false);
  /** Moment où la question en cours est apparue (temps de réponse, bonus de vitesse). */
  const shownAt = useRef(0);
  /** Énoncés déjà posés dans la partie : jamais deux fois le même. */
  const seen = useRef(new Set<string>());
  /** Notions déjà conseillées (outil de Questy) et déjà signalées « pas compris ». */
  const advised = useRef(new Set<string>());
  const confusedSent = useRef(new Set<string>());

  useEffect(() => {
    setSoundEnabled(profile.soundOn);
    preloadSounds();
  }, [profile.soundOn]);

  /** Tire la question suivante de la série (énoncé jamais vu dans la partie). */
  const draw = useCallback(
    (t: TrainingState) => {
      const planned = nextQuestion(t, states, today, { random: Math.random(), seed: nextSeed() }, lastPracticed);
      const { question, seed } = freshQuestion(
        planned,
        { seen: seen.current, recent: recentPrompts(profile.id, planned.skillId) },
        nextSeed,
      );
      const plan = { ...planned, seed };
      seen.current.add(question.prompt);
      rememberPrompt(profile.id, plan.skillId, question.prompt);
      const advise = !advised.current.has(plan.skillId);
      advised.current.add(plan.skillId);
      shownAt.current = performance.now();
      dispatch({
        type: 'drawn',
        current: { plan, question, advise },
        // Dernière question de la série (5 au total, variantes comprises).
        lastOne: t.answers.length === t.length - 1,
      });
    },
    [states, today, profile.id, lastPracticed],
  );

  // Démarrage (une seule fois, même en StrictMode).
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    startSession({
      profileId: profile.id,
      mode: 'entrainement',
      subject,
      chapterId,
      skillId: skills.length === 1 ? (skills[0] ?? null) : null,
    })
      .then(({ id, hints }) => {
        dispatch({ type: 'started', sessionId: id, hints });
        draw(latest.current.training);
      })
      .catch((err: unknown) =>
        dispatch({
          type: 'failed',
          // Refus métier (chapitre de l'abonnement, notion en maintenance) : message du serveur.
          error:
            err instanceof ApiError && err.status !== 0
              ? err.message
              : 'Impossible de démarrer la partie. Le serveur est-il joignable ?',
        }),
      );
  }, [subject, chapterId, draw, profile.id, skills]);

  /** Dernière réponse envoyée : un « OK » sans réponse tapé juste après (double toucher) est ignoré. */
  const lastSent = useRef(-Infinity);

  const submit = (response: Response) => {
    const s = latest.current;
    const { current, sessionId } = s;
    if (!current || s.answered || !sessionId) return;
    const result = check(current.question, response);
    if (result.invalid) {
      notify('Écris un nombre valide (ex. 3,5 ou −2).');
      return;
    }
    const durationMs = Math.round(performance.now() - shownAt.current);
    lastSent.current = performance.now();
    // « OK » sans réponse : pas de son d'erreur, c'est un coup de pouce.
    if (response.kind !== 'unknown') playSound(answerSound(s, result.correct));
    dispatch({ type: 'answered', result, response, durationMs });
    // Le second essai (après l'indice) est aussi enregistré : « réussite avec aide » au suivi.
    const attempt = isFirstAttempt(s) ? 1 : 2;
    const { plan } = current;
    pending.current.push(
      submitAnswer(sessionId, {
        skillId: plan.skillId,
        level: plan.level,
        seed: plan.seed,
        variant: plan.variant,
        response,
        durationMs,
        attempt,
      }).catch(() => notify('Réponse non enregistrée (problème de connexion).')),
    );
  };

  /**
   * « OK » sans réponse : tentative ratée (« je ne sais pas », sans récompense), présentée comme un coup de pouce.
   * Ignoré juste après une réponse (double toucher) : il ne doit pas brûler le 2e essai.
   */
  const blank = () => {
    if (performance.now() - lastSent.current < 1000) return;
    submit({ kind: 'unknown' });
  };

  /**
   * Question suivante, ou fin de partie (après l'enregistrement de toutes les réponses).
   * `skipSimilar` : l'enfant ne veut pas de la question du même type proposée.
   */
  const next = async (skipSimilar = false) => {
    const { answered, sessionId, training: current } = latest.current;
    if (!answered || advancing.current) return;
    advancing.current = true;
    const training = skipSimilar ? { ...current, pendingVariant: null } : current;
    if (skipSimilar) dispatch({ type: 'variantDeclined' });
    playSound('click', 0.3);
    if (!isFinished(training)) {
      draw(training);
      advancing.current = false;
      return;
    }
    if (!sessionId) return;
    dispatch({ type: 'finishing' });
    await Promise.allSettled(pending.current);
    try {
      const summary = await finishSession(sessionId);
      dispatch({ type: 'finished', summary });
      playSound(summary.levelAfter > summary.levelBefore ? 'levelup' : 'finish');
      void qc.invalidateQueries({ queryKey: skillsKey(profile.id) });
      void qc.invalidateQueries({ queryKey: journeyKey(profile.id) });
      void qc.invalidateQueries({ queryKey: ['profiles'] });
      void qc.invalidateQueries({ queryKey: masteryKey(profile.id) });
    } catch {
      dispatch({ type: 'failed', error: 'Impossible d’enregistrer la fin de partie.' });
    }
  };

  /**
   * Indice demandé avant de répondre (1 par question, 3 par série) : le serveur compte et répond
   * le quota restant ; un refus (4e indice, question déjà répondue…) est annoncé sans bloquer.
   */
  const useHint = () => {
    const s = latest.current;
    const { current, sessionId, answered, hints, hintLevel } = s;
    if (!current || answered || !sessionId || hints <= 0 || hintLevel > 0) return;
    const { plan } = current;
    void takeHint(sessionId, { skillId: plan.skillId, level: plan.level, seed: plan.seed, rank: 1 })
      .then((res) => dispatch({ type: 'hinted', level: res.level, remaining: res.remaining }))
      .catch((err: unknown) =>
        notify(
          err instanceof ApiError && err.status !== 0 ? err.message : 'Indice non enregistré (problème de connexion).',
        ),
      );
  };

  /** « Je n'ai pas compris » : signalé une fois par notion (la notion sera reprise plus tôt). */
  const reportConfused = () => {
    const { current, sessionId } = latest.current;
    if (!current || !sessionId) return;
    const id = current.plan.skillId;
    if (confusedSent.current.has(id)) return;
    confusedSent.current.add(id);
    void markConfused(sessionId, id).catch(() => undefined);
  };

  return {
    state,
    submit,
    next: (skipSimilar?: boolean) => void next(skipSimilar),
    blank,
    useHint,
    reportConfused,
    pick: (point: { readonly x: number; readonly y: number } | null) => dispatch({ type: 'picked', point }),
  };
}
