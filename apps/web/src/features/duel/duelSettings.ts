import { useState } from 'react';
import { chaptersOf, type Chapter } from '@epicademie/content';
import { medal, type SkillState } from '@epicademie/engine';
import { api, SUBJECTS, type Grade, type Profile, type SubjectId } from '@epicademie/shared';
import { useQueryClient } from '@tanstack/react-query';
import { request } from '../../shared/api/client.ts';

/**
 * Paramètres du Duel : les matières que le joueur accepte en duel (décision client du 03/12). Tous les chapitres
 * qu'il a entraînés (au moins une notion médaillée) dans ces matières entrent dans ses questions, quelle que
 * soit sa classe ; une matière jamais entraînée ne se coche pas.
 */
export interface DuelSettings {
  /** Matières cochées ; `null` : toutes les matières entraînées (réglage par défaut). */
  readonly subjects: readonly SubjectId[] | null;
  readonly mode: 'simultane';
}

export interface DuelSubject {
  readonly id: SubjectId;
  readonly name: string;
  /** Chapitres de la matière, entraînés ou non (dans l'ordre du programme). */
  readonly chapters: readonly { readonly chapter: Chapter; readonly trained: boolean }[];
}

const DEFAULT: DuelSettings = { subjects: null, mode: 'simultane' };

/**
 * Matières ouvertes et leurs chapitres : ceux de la classe du joueur, plus ceux d'autres classes qu'il a
 * déjà entraînés.
 */
export function duelSubjects(
  states: readonly Pick<SkillState, 'skillId' | 'best'>[],
  grade: Grade | null,
): DuelSubject[] {
  const medalled = new Set(states.filter((s) => medal(s) !== 'aucune').map((s) => s.skillId));
  return SUBJECTS.filter((s) => s.available)
    .map((s) => ({
      id: s.id,
      name: s.name,
      chapters: chaptersOf(s.id)
        .filter((chapter) => !chapter.retired)
        .map((chapter) => ({ chapter, trained: chapter.skills.some((k) => medalled.has(k.id)) }))
        .filter((c) => c.trained || c.chapter.grade === grade),
    }))
    .filter((s) => s.chapters.length > 0);
}

/** Matières entraînées (au moins un chapitre). */
export const trainedSubjects = (subjects: readonly DuelSubject[]): SubjectId[] =>
  subjects.filter((s) => s.chapters.some((c) => c.trained)).map((s) => s.id);

/** Matières en jeu : les cochées, parmi les entraînées. */
export function activeSubjects(subjects: readonly DuelSubject[], settings: DuelSettings): SubjectId[] {
  const trained = trainedSubjects(subjects);
  return settings.subjects ? trained.filter((id) => settings.subjects?.includes(id)) : trained;
}

/** Nombre de chapitres entraînés d'une matière. */
export const trainedCount = (subject: DuelSubject) => subject.chapters.filter((c) => c.trained).length;

/** Réglages du joueur, enregistrés avec son profil (ils le suivent sur tous ses appareils). */
export const settingsOf = (profile: Pick<Profile, 'duelSubjects'>): DuelSettings => ({
  ...DEFAULT,
  subjects: profile.duelSubjects ?? null,
});

/** Réglages du Duel : affichés tout de suite, enregistrés sur le serveur avec le profil. */
export function useDuelSettings(profile: Profile) {
  // Requête directe (sans la fonctionnalité « profils ») : l'invitation au duel, présente sur tous les écrans,
  // reste hors du chargement initial des écrans de profil.
  const qc = useQueryClient();
  const [settings, setState] = useState(() => settingsOf(profile));
  const save = (next: DuelSettings) => {
    setState(next);
    const body = { duelSubjects: next.subjects ? [...next.subjects] : null };
    void request(api.updateProfile, { params: { id: profile.id }, body }).then(
      () => qc.invalidateQueries({ queryKey: ['profiles'] }),
      () => undefined,
    );
  };
  return [settings, save] as const;
}
