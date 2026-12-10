import { useEffect } from 'react';
import { NavigationType, useLocation, useNavigationType } from 'react-router';

/**
 * Nouvel écran : on arrive en haut de la page (sinon le navigateur garde la position de la page
 * précédente, souvent au milieu sur téléphone). Le retour arrière (POP) garde la position mémorisée.
 */
export function ScrollToTop() {
  const { pathname } = useLocation();
  const type = useNavigationType();
  useEffect(() => {
    if (type !== NavigationType.Pop) window.scrollTo(0, 0);
  }, [pathname, type]);
  return null;
}
