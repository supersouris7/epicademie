import {
  CAMPUS_PH_DIAMONDS,
  type CampusCard,
  type CampusElement,
  type CampusLevelId,
  type CampusPlace,
} from '@epicademie/shared';
import { MARE_PROJECT } from './mare.ts';
import type { BranchDef, CardDef, LevelDef, ProjectDef, Site } from './model.ts';

/** Branche Écologie : le plan du campus (4 emplacements, 2 verrouillés) et le projet de la mare. */
export const ECOLOGIE: BranchDef = {
  id: 'ecologie',
  name: 'Écologie',
  subjects: ['sciences', 'maths'],
  icon: 'icons-navigation-home',
  places: [
    { id: 'mare', name: 'Mare', locked: false },
    { id: 'ruisseau', name: 'Ruisseau', locked: false },
    { id: 'labo', name: 'Labo', locked: true },
    { id: 'serre', name: 'Serre', locked: true },
  ],
  projects: [MARE_PROJECT],
  modules: [
    {
      id: 'ph',
      title: 'Capteur de pH',
      stage: 'Analyse de l’eau',
      price: { kind: 'diamonds', amount: CAMPUS_PH_DIAMONDS },
      unlocks: 'La branche « Analyse de l’eau ».',
      available: false,
    },
  ],
};

/** Branches du Campus (une seule pour l'instant). */
export const CAMPUS_BRANCHES: readonly BranchDef[] = [ECOLOGIE];

export interface LevelRef {
  readonly branch: BranchDef;
  readonly project: ProjectDef;
  readonly level: LevelDef;
  /** Niveau qui doit être terminé avant de financer celui-ci (`null` : le premier). */
  readonly previous: CampusLevelId | null;
}

/** Niveau désigné par son identifiant, avec sa branche, son projet et son prérequis. */
export function campusLevel(id: CampusLevelId): LevelRef {
  for (const branch of CAMPUS_BRANCHES)
    for (const project of branch.projects) {
      const index = project.levels.findIndex((l) => l.id === id);
      const level = project.levels[index];
      if (level) return { branch, project, level, previous: project.levels[index - 1]?.id ?? null };
    }
  throw new Error(`niveau du Campus inconnu : ${id}`);
}

/** Ce que le profil a financé et terminé (lu en base par le serveur). */
export interface CampusProgress {
  readonly funded: ReadonlySet<CampusLevelId>;
  readonly done: ReadonlySet<CampusLevelId>;
  /** Emplacement du panneau, posé à la première réussite de la campagne « Vérifier ». */
  readonly placed: Site | null;
}

/** Plan du campus : chaque emplacement avec ses éléments construits et son état écrit en toutes lettres. */
export function campusPlaces(branch: BranchDef, progress: CampusProgress): CampusPlace[] {
  return branch.places.map((place) => {
    const elements: CampusElement[] = [];
    for (const project of branch.projects)
      for (const level of project.levels) {
        const where = level.change.place === 'recommande' ? progress.placed : level.change.place;
        const built = level.change.element === 'panneau' ? progress.done.has(level.id) : progress.funded.has(level.id);
        if (built && where === place.id) elements.push(level.change.element);
      }
    const status = place.locked
      ? 'Verrouillé'
      : elements.includes('panneau')
        ? 'Panneau installé'
        : elements.includes('poste')
          ? 'Poste construit'
          : elements.includes('cabane')
            ? 'Station construite'
            : 'Libre';
    return { id: place.id, name: place.name, locked: place.locked, status, elements };
  });
}

/** Vue d'une carte pour le client : rien de la bonne réponse ni des conséquences. */
export function campusCardView(
  card: CardDef,
  context: { readonly node: CampusLevelId; readonly stage: string; readonly position: number; readonly total: number },
  tried: readonly string[],
): CampusCard {
  return {
    id: card.id,
    node: context.node,
    stage: context.stage,
    kind: card.kind,
    position: context.position,
    total: context.total,
    intro: card.intro,
    table: card.table,
    prompt: card.prompt,
    terms: [...card.terms],
    choices: [...card.choices],
    tried: [...tried],
  };
}
