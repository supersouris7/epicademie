import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { makeDaily } from '../../testing/fakeApi.ts';
import { renderApp } from '../../testing/renderApp.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const options = {
  daily: makeDaily('2026-12-12'),
  playedMonths: { '2026-12': ['2026-12-02', '2026-12-12'], '2026-11': ['2026-11-30'] },
};
const days = () => screen.findByRole('list', { name: 'Jours du mois' });

describe('onglet Missions : calendrier des activités', () => {
  it('le mois en cours, jours joués marqués, aujourd’hui mis en évidence', async () => {
    renderApp('/jour', options);
    const calendar = await screen.findByRole('region', { name: /décembre 2026/ });
    await waitFor(() => expect(calendar).toHaveTextContent('2 jours joués'));
    const list = within(await days());
    expect(list.getAllByRole('listitem').filter((li) => li.getAttribute('aria-label'))).toHaveLength(31);
    expect(list.getByRole('listitem', { name: 'mercredi 2 : joué' })).toBeInTheDocument();
    const today = list.getByRole('listitem', { name: 'samedi 12 : joué (aujourd’hui)' });
    expect(today).toHaveAttribute('aria-current', 'date');
    expect(list.getByRole('listitem', { name: /^jeudi 3\b/ })).not.toHaveAttribute('aria-current');
    // Jour passé non joué : pas joué (couleur seule, sans signe) ; futur : neutre, sans mention.
    const missed = list.getByRole('listitem', { name: 'jeudi 3 : pas joué' });
    expect(missed).not.toHaveTextContent(/[✓✗]/);
    expect(missed).toHaveClass('bg-danger');
    expect(list.getByRole('listitem', { name: 'mercredi 2 : joué' })).toHaveClass('bg-success');
    expect(list.getByRole('listitem', { name: 'mercredi 2 : joué' })).not.toHaveTextContent(/[✓✗]/);
    expect(today).toHaveClass('bg-success');
    const future = list.getByRole('listitem', { name: 'dimanche 13' });
    expect(future).not.toHaveClass('bg-danger');
    expect(future).not.toHaveTextContent(/[✓✗]/);
    // 1er décembre 2026 : un mardi, donc un seul blanc avant lui (lundi en premier).
    expect(list.getAllByRole('listitem', { hidden: true })[0]).toHaveAttribute('aria-hidden', 'true');
  });

  it('mois précédent et suivant ; pas de mois à venir', async () => {
    const { user } = renderApp('/jour', options);
    await screen.findByRole('region', { name: /décembre 2026/ });
    expect(screen.getByRole('button', { name: 'Mois suivant' })).toHaveAttribute('aria-disabled', 'true');
    await user.click(screen.getByRole('button', { name: 'Mois précédent' }));
    const november = await screen.findByRole('region', { name: /novembre 2026/ });
    await waitFor(() => expect(november).toHaveTextContent('1 jour joué'));
    expect(within(await days()).getByRole('listitem', { name: 'lundi 30 : joué' })).toBeInTheDocument();
    expect(within(await days()).queryByRole('listitem', { name: /aujourd’hui/ })).not.toBeInTheDocument();
    // Profil créé le 1er novembre : ce jour compte, pas ceux d'avant.
    expect(within(await days()).getByRole('listitem', { name: 'dimanche 1 : pas joué' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Mois précédent' }));
    await screen.findByRole('region', { name: /octobre 2026/ });
    const october = within(await days())
      .getAllByRole('listitem')
      .filter((li) => li.getAttribute('aria-label'));
    expect(october.some((li) => /pas joué|: joué/.test(li.getAttribute('aria-label') ?? ''))).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Mois suivant' }));
    await user.click(screen.getByRole('button', { name: 'Mois suivant' }));
    expect(await screen.findByRole('region', { name: /décembre 2026/ })).toBeInTheDocument();
  });
});
