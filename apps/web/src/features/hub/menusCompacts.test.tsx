// Menus de modes : flèche de retour seule, titre réservé aux lecteurs d'écran.
import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const title = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name });

describe('menus de modes', () => {
  it.each([
    ['/jouer/entrainement/maths', 'Entraînement · Maths'],
    ['/jouer/entrainement/maths/m5-calcul', /Calcul/],
    ['/jouer/boss', 'Histoire'],
    ['/jouer/boss/maths', 'Histoire'],
    ['/jouer/chrono', 'Contre-la-montre'],
    ['/jouer/survie', 'Survie'],
  ])('%s : titre masqué visuellement, bouton « Retour » conservé', async (path, name) => {
    localStorage.clear();
    renderApp(path);
    expect(await title(name)).toHaveClass('sr-only');
    expect(screen.getByRole('button', { name: 'Retour' })).toBeInTheDocument();
  });

  it('/jouer/entrainement : titre explicite visible en h1, bouton « Retour » conservé', async () => {
    localStorage.clear();
    renderApp('/jouer/entrainement');
    expect(await title('Entraînement : choisis ta matière')).not.toHaveClass('sr-only');
    expect(screen.getByRole('button', { name: 'Retour' })).toBeInTheDocument();
  });

  it.each(['/jouer/entrainement/maths', '/jouer/boss/maths'])(
    '%s : sélecteur de classe dans l’en-tête, la liste suit la classe choisie',
    async (path) => {
      const { user } = renderApp(path);
      const grades = await screen.findByRole('group', { name: 'Classe' });
      expect(grades.closest('header')).not.toBeNull();
      expect(screen.queryByRole('radiogroup', { name: 'Classe' })).toBeNull();
      await user.click(within(grades).getByRole('button', { name: 'Classe précédente' }));
      expect(grades).toHaveTextContent('6e');
    },
  );

  it('les autres pages gardent leur titre visible', async () => {
    renderApp('/parametres');
    expect(await title('Paramètres')).not.toHaveClass('sr-only');
  });
});
