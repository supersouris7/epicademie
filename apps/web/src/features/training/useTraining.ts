import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { check, getChapter, getChapterOfSkill, getSkill, maxLevelOf, type Response } from '@epicademie/content';
import {
  EPREUVE_LENGTH,
  isFinished,
  MAX_HINTS_PER_QUESTION,
  nextQuestion,
  regularCount,
  seriesLength,
  startTraining,
  type TrainingState,
} from '@epicademie/engine';
import type { Profile, SkillProgress } from '@epicademie/shared';
import { ApiError } from '../../shared/api/client.ts';
import {
  bossesKey,
  chapterTrophiesKey,
  finishSession,
  journeyKey,
  markConfused,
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
  /** Notions de la série (une seule, ou tout le chapitre). */
  readonly skills: readonly string[];
  /** Progression du joueur par notion (niveau de départ, notions à revoir, dernière pratique). */
  readonly states: ReadonlyMap<string, SkillProgress>;
  /** Page où revenir en quittant la série (liste des notions, ou matière pour les révisions). */
  readonly exitTo: string;
  /** Épreuve du chapitre : série mélangée plus longue, validée côté serveur à 80 %. */
  readonly epreuve?: boolean;
}

export function useTraining(
  { profile, chapterId, skills, states, epreuve = false }: TrainingSetup,
  notify: (message: string) => void,
) {
  const qc = useQueryClient();
  const chapter = getChapter(chapterId);
  const today = localToday();
  // Révisions : plusieurs chapitres ; la matière est celle de la 1re notion.
  const subject = (chapter ?? getChapterOfSkill(skills[0] ?? ''))?.subject ?? 'maths';
  // Dernier jour de pratique de chaque notion : le moteur espace les répétitions.
  const lastPracticed = useMemo(() => new Map([...states.values()].map((s) => [s.skillId, s.lastPracticed])), [states]);
  const reducer = useMemo(() => createTrainingReducer((moment) => heroSays(profile.hero, moment)), [profile.hero]);
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    initialTrainingScreen(
      startTraining(
        [...skills],
        states,
        epreuve ? EPREUVE_LENGTH : seriesLength(skills.every((id) => getSkill(id)?.mental === true)),
        maxLevelOf,
      ),
      heroSays(profile.hero, 'start'),
      epreuve,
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
        lastOne: !plan.variant && regularCount(t) === t.length - 1,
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
      // Révisions : plusieurs chapitres ; la matière est celle de la 1re notion.
      subject,
      chapterId,
      skillId: !epreuve && skills.length === 1 ? (skills[0] ?? null) : null,
      ...(epreuve && { epreuve: true }),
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
  }, [subject, chapterId, draw, profile.id, skills, epreuve]);

  /** Indice demandé au serveur, pas encore accordé : la réponse attend. */
  const hinting = useRef(false);

  const submit = (response: Response) => {
    const s = latest.current;
    const { current, sessionId } = s;
    if (!current || s.answered || !sessionId || hinting.current) return;
    const result = check(current.question, response);
    if (result.invalid) {
      notify('Écris un nombre valide (ex. 3,5 ou −2).');
      return;
    }
    const durationMs = Math.round(performance.now() - shownAt.current);
    // À l'Épreuve, le son ne dit pas si c'est juste.
    playSound(epreuve ? 'click' : answerSound(s, result.correct));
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

  /** Objet Indice : consommé par le serveur, affiché seulement une fois accordé. */
  const askHint = async () => {
    const { current, sessionId, answered, retry, hintLevel, hints } = latest.current;
    const full = hintLevel >= MAX_HINTS_PER_QUESTION || hints <= 0;
    if (!current || !sessionId || answered || retry || full || hinting.current) return;
    hinting.current = true;
    const { skillId, level, seed } = current.plan;
    try {
      const rank = hintLevel === 0 ? 1 : 2;
      const taken = await takeHint(sessionId, { skillId, level, seed, rank });
      dispatch({ type: 'hinted', level: taken.level, remaining: taken.remaining });
      // Le stock a baissé : équipement et boutique le relisent.
      void qc.invalidateQueries({ queryKey: bossesKey(profile.id) });
    } catch (err) {
      notify(
        err instanceof ApiError && err.status !== 0 ? err.message : 'Indice indisponible (problème de connexion).',
      );
    } finally {
      hinting.current = false;
    }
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
      if (summary.epreuve) void qc.invalidateQueries({ queryKey: chapterTrophiesKey(profile.id) });
    } catch {
      dispatch({ type: 'failed', error: 'Impossible d’enregistrer la fin de partie.' });
    }
  };

  // Épreuve : pas de correction entre les questions, on enchaîne (sans question similaire).
  const advance = useRef(next);
  useLayoutEffect(() => {
    advance.current = next;
  });
  useEffect(() => {
    if (epreuve && state.answered) void advance.current(true);
  }, [epreuve, state.answered]);

  /** « Je n'ai pas compris » : signalé une fois par notion (la notion repassera à revoir). */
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
    askHint: () => void askHint(),
    reportConfused,
    pick: (point: { readonly x: number; readonly y: number } | null) => dispatch({ type: 'picked', point }),
  };
}
