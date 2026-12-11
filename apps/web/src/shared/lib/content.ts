import { use, useEffect } from 'react';
import { isContentLoaded, loadContent } from '@epicademie/content';
import { noop } from '@tanstack/react-query';
import { SUBJECT_IDS, type SubjectId } from '@epicademie/shared';

/**
 * Contenu des matières à la demande (ADR 0062). Les menus et la progression se contentent de l'index
 * du catalogue (titres, identifiants, niveaux, boss), toujours là. Les leçons et les questions d'une
 * matière sont téléchargées quand un écran de jeu en a besoin, ou d'avance (`preloadContent`).
 */

/** Matière(s) dont un écran a besoin : une, plusieurs ou `'all'` (toutes) ; une valeur inconnue est ignorée. */
export type ContentScope = string | readonly string[] | undefined;

const known = (id: string): id is SubjectId => (SUBJECT_IDS as readonly string[]).includes(id);

function subjectsOf(scope: ContentScope): SubjectId[] {
  if (scope === 'all') return [...SUBJECT_IDS];
  const list = typeof scope === 'string' ? [scope] : (scope ?? []);
  return [...new Set(list)].filter(known);
}

/** Demandes en cours (une par ensemble de matières) : la même promesse tant que le contenu n'est pas là. */
const pending = new Map<string, Promise<void>>();

function request(missing: readonly SubjectId[]): Promise<void> {
  const key = missing.join();
  let promise = pending.get(key);
  if (!promise) {
    promise = loadContent(missing).finally(() => pending.delete(key));
    pending.set(key, promise);
  }
  return promise;
}

/**
 * À appeler en tête d'un écran qui lit des leçons ou génère des questions : l'écran attend (sa silhouette
 * reste affichée) que le contenu des matières soit téléchargé. Déjà là, rien ne se passe.
 */
export function useContent(scope: ContentScope): void {
  const wanted = subjectsOf(scope);
  const missing = wanted.filter((s) => !isContentLoaded(s));
  if (missing.length > 0) use(request(missing));
  const only = wanted.length === 1 ? wanted[0] : undefined;
  useEffect(() => {
    if (only) rememberSubject(only);
  }, [only]);
}

/** Télécharge d'avance le contenu de matières (sans rien attendre ; un échec est silencieux). */
export function preloadContent(scope: ContentScope): void {
  const missing = subjectsOf(scope).filter((s) => !isContentLoaded(s));
  if (missing.length > 0) request(missing).catch(noop);
}

/** Prépare le contenu d'une matière dès que l'écran s'affiche : le prochain écran en aura besoin. */
export function usePreloadContent(scope: ContentScope): void {
  const key = subjectsOf(scope).join();
  useEffect(() => preloadContent(key.split(',')), [key]);
}

const LAST_KEY = 'epicademie.lastSubject';

/** Matière du dernier écran de jeu ouvert : celle qu'on prépare d'avance à l'ouverture suivante. */
function rememberSubject(subject: string): void {
  if (!known(subject)) return;
  try {
    localStorage.setItem(LAST_KEY, subject);
  } catch {
    // Stockage indisponible (navigation privée) : on préparera les maths.
  }
}

export function lastSubject(): SubjectId {
  try {
    const stored = localStorage.getItem(LAST_KEY);
    if (stored && known(stored)) return stored;
  } catch {
    // Voir ci-dessus.
  }
  return 'maths';
}
