import { useState } from 'react';
import { chaptersOf, type Chapter } from '@epicademie/content';
import { medal, type SkillState } from '@epicademie/engine';
import { SUBJECTS, type Grade, type SubjectId } from '@epicademie/shared';

/**
 * Paramètres du Duel : les chapitres que le joueur accepte en duel. On ne peut cocher qu'un chapitre déjà
 * entraîné (au moins une notion médaillée), comme pour les Défis ; chaque joueur reçoit les questions de ses
 * propres chapitres, quelle que soit sa classe.
 */
export interface DuelSettings {
  /** Chapitres cochés ; `null` : tous les chapitres entraînés (réglage par défaut). */
  readonly chapters: readonly string[] | null;
  readonly mode: 'simultane';
}

export interface DuelSubject {
  readonly id: SubjectId;
  readonly name: string;
  /** Chapitres de la matière, entraînés ou non (dans l'ordre du programme). */
  readonly chapters: readonly { readonly chapter: Chapter; readonly trained: boolean }[];
}

const DEFAULT: DuelSettings = { chapters: null, mode: 'simultane' };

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

/** Chapitres effectivement en jeu : les cochés, parmi les entraînés. */
export function activeChapters(subjects: readonly DuelSubject[], settings: DuelSettings): string[] {
  const trained = subjects.flatMap((s) => s.chapters.filter((c) => c.trained).map((c) => c.chapter.id));
  return settings.chapters ? trained.filter((id) => settings.chapters?.includes(id)) : trained;
}

// Démo : réglages gardés sur l'appareil. Version finale : enregistrés sur le serveur avec le profil.
const key = (profileId: string) => `epicademie.duel.${profileId}`;

function read(profileId: string): DuelSettings {
  try {
    const raw = localStorage.getItem(key(profileId));
    return raw ? { ...DEFAULT, ...(JSON.parse(raw) as Partial<DuelSettings>) } : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

export function useDuelSettings(profileId: string) {
  const [settings, setState] = useState(() => read(profileId));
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
