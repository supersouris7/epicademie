import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../testing/renderApp.tsx';
import { ago } from '../../shared/lib/dates.ts';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

describe('Missions : les efforts de la semaine', () => {
  it('comparaison à soi : efforts de la semaine, reprise après une pause', async () => {
    renderApp('/jour', {
      journey: {
        today: '2026-11-20',
        gains: [
          {
            skillId: 'm6-rang',
            before: { day: '2026-11-06', correct: 4, answered: 10 },
            now: { day: '2026-11-20', correct: 8, answered: 10 },
          },
        ],
        effort: { series: 3, days: 2, reworked: ['m6-rang'], pauseDays: 12 },
      },
    });
    const effort = await screen.findByRole('region', { name: 'Tes efforts de la semaine' });
    expect(effort).toHaveTextContent('Te revoilà après 12 jours : content de te revoir !');
    expect(effort).toHaveTextContent('3 séries terminées · 2 jours d’entraînement');
    expect(effort).toHaveTextContent('1 notion retravaillée après un « pas encore »');
    // Jamais de comparaison à d'autres enfants.
    expect(document.body).not.toHaveTextContent(/classement|meilleurs? joueurs?|rang parmi/i);
  });

  it('au début : une invitation, sans reproche', async () => {
    renderApp('/jour');
    expect(await screen.findByText('Une première série et ton compteur démarre.')).toBeInTheDocument();
  });

  it('ancienneté en mots', () => {
    expect(
      ['2026-11-20', '2026-11-19', '2026-11-12', '2026-11-06', '2026-09-01'].map((d) => ago(d, '2026-11-20')),
    ).toEqual(['Aujourd’hui', 'Hier', 'Il y a 8 jours', 'Il y a 2 semaines', 'Il y a 2 mois']);
  });
});

describe('ouverture d’un chapitre', () => {
  it('plus de « Pourquoi apprendre ça ? » (retiré, client 06/12)', async () => {
    renderApp('/jouer/entrainement/maths/m6-numeration');
    expect(await screen.findByRole('list', { name: 'Chemin des notions' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Pourquoi apprendre ça ?' })).not.toBeInTheDocument();
  });

  it('rien pour un chapitre sans sens', async () => {
    renderApp('/jouer/entrainement/maths/m5-calcul');
    expect(await screen.findByRole('list', { name: 'Chemin des notions' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Pourquoi apprendre ça ?' })).not.toBeInTheDocument();
  });
});
