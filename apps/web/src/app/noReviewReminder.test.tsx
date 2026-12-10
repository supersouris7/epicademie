import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { SkillProgress } from '@epicademie/shared';
import { renderApp } from '../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../testing/fakeSocket.ts')).socketModule);

/** Aucun rappel de révision pour l'enfant (« prévision » reste permis). */
const REMINDER = /à revoir|(?<!\p{L})révisions?(?!\p{L})/iu;
/**
 * Exceptions : la correction des erreurs en fin de Défi, et le raccourci « Révisions du jour »
 * (décision client du 09/12, ticket 254 : un bouton, pas un mode ni une pastille).
 */
const ALLOWED: Readonly<Record<string, RegExp>> = {
  '../features/defis/DefiPlay.tsx': /Questions à revoir/g,
  '../features/training/TrainingShortcuts.tsx': /Révisions du jour|Rien à réviser aujourd’hui !/g,
};

const sources = import.meta.glob<string>(
  ['../**/*.{ts,tsx}', '!../**/*.test.{ts,tsx}', '!../design/**', '!../dev/**'],
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
);
const withoutComments = (code: string) => code.replace(/\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/.*$/gm, '');

/** Notion étudiée dont l'échéance est largement dépassée. */
const overdue: SkillProgress = {
  skillId: 'm5-tables',
  stage: 2,
  due: '2026-01-01',
  attempts: 10,
  correct: 10,
  recent: Array.from({ length: 10 }, () => true),
  maintained: 0,
  best: 5,
  lastPracticed: '2025-12-25',
};

/** Texte affiché et libellés lus par les lecteurs d'écran. */
const labels = () =>
  [
    document.body.textContent,
    ...Array.from(document.querySelectorAll('[aria-label], [title], [alt]'), (el) =>
      ['aria-label', 'title', 'alt'].map((a) => el.getAttribute(a) ?? '').join(' '),
    ),
  ].join(' ');

describe('aucun rappel de révision', () => {
  it('aucun libellé du code de l’interface, hors fin de Défi', () => {
    expect(Object.keys(sources).length).toBeGreaterThan(100);
    const found = Object.entries(sources)
      .filter(([file, code]) => {
        const allowed = ALLOWED[file];
        const shown = withoutComments(code);
        return REMINDER.test(allowed ? shown.replace(allowed, '') : shown);
      })
      .map(([file]) => file);
    expect(found).toEqual([]);
  });

  // Chaque écran est contrôlé une fois la progression affichée.
  it.each([
    ['/hub', /^Histoire$/],
    ['/jouer/entrainement', /Entraîne-toi/],
    ['/jouer/entrainement/maths', /^1 \/ \d+ notions? acquises?$/],
    ['/jouer/entrainement/maths/m5-calcul', /^Acquise$/],
    ['/progres/maths', /^1 \/ \d+ notions médaillées$/],
  ])('%s : rien à signaler, même avec une notion échue', async (path, loaded) => {
    const { user } = renderApp(path, { skills: [overdue] });
    expect((await screen.findAllByText(loaded)).length).toBeGreaterThan(0);
    if (path.startsWith('/progres')) await user.click(screen.getByRole('button', { name: /^Nombres et calculs/ }));
    // Le raccourci « Révisions du jour » du choix de matière est le seul libellé de révision permis.
    expect(labels().replace(/Révisions du jour( \(\d+\))?/g, '')).not.toMatch(REMINDER);
  });

  it.each(['/partie/entrainement/revisions/toutes', '/partie/entrainement/revisions/maths'])(
    'ancienne adresse %s : renvoyée à l’Entraînement, sans lancer de série',
    async (path) => {
      const { server } = renderApp(path, { skills: [overdue] });
      expect(await screen.findByRole('heading', { name: 'Entraînement : choisis ta matière' })).toBeInTheDocument();
      expect(server.calls.some((c) => c.path === '/sessions')).toBe(false);
    },
  );
});
