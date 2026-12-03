import { useState } from 'react';
import { chaptersOf, type Chapter } from '@epicademie/content';
import { medal, type SkillState } from '@epicademie/engine';
import { SUBJECTS, type Grade, type SubjectId } from '@epicademie/shared';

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

// Démo : réglages gardés sur l'appareil. Version finale : enregistrés sur le serveur avec le profil.
const key = (profileId: string) => `epicademie.duel-matieres.${profileId}`;

/** Réglages enregistrés sur cet appareil (lus à la demande, hors composant). */
export function readDuelSettings(profileId: string): DuelSettings {
  try {
    const raw = localStorage.getItem(key(profileId));
    return raw ? { ...DEFAULT, ...(JSON.parse(raw) as Partial<DuelSettings>) } : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

export function useDuelSettings(profileId: string) {
  const [settings, setState] = useState(() => readDuelSettings(profileId));
  const save = (next: DuelSettings) => {
    setState(next);
    try {
      localStorage.setItem(key(profileId), JSON.stringify(next));
    } catch {
      // Stockage indisponible : le réglage vaut pour cette visite.
    }
  };
  return [settings, save] as const;
}
