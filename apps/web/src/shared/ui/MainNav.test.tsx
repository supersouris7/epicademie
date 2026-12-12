import { render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { Profile } from '@epicademie/shared';
import { makeProfile } from '../../testing/fakeApi.ts';
import { MainNav } from './MainNav.tsx';

/**
 * Barre « Mon joueur » : textes entiers et libellés accessibles, disposition selon la place prise (la géométrie
 * réelle est vérifiée de bout en bout, jsdom ne met rien en page). Pas de pièces dans la barre (décision client
 * du 11/12).
 */
function renderBar(over: Partial<Profile>) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { enabled: false } } })}>
      <MemoryRouter>
        <MainNav profile={makeProfile(over)} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  const player = screen.getByRole('group', { name: 'Mon joueur' });
  const xpRow = within(player).getByText(/^Niv\./).parentElement!;
  return { player, xpRow };
}

describe('barre du joueur', () => {
  it('prénom court : barre d’XP au milieu dès la tablette, aucun montant affiché', () => {
    const { player, xpRow } = renderBar({ name: 'Léa', coins: 120, diamonds: 3 });
    expect(within(player).getByRole('button', { name: 'Changer de joueur' })).toBeInTheDocument();
    expect(within(player).getByRole('progressbar', { name: /^Niveau \d+, \d+ XP sur \d+$/ })).toBeInTheDocument();
    expect(within(player).queryByRole('status')).toBeNull();
    expect(within(player).queryByText(/pièce|diamant/i)).toBeNull();
    expect(xpRow).toHaveClass('order-last', 'basis-full', 'sm:order-none', 'sm:flex-1');
  });

  it('prénom de 20 caractères : rien de tronqué, XP sur sa ligne', () => {
    const name = 'Maximilien-Alexandre';
    const { player, xpRow } = renderBar({ name, coins: 99_999, diamonds: 99_999 });
    const pseudo = within(player).getByText(name);
    expect(pseudo).toHaveClass('break-words');
    expect(pseudo.className).not.toMatch(/truncate|line-clamp/);
    expect(within(player).queryByRole('status')).toBeNull();
    expect(xpRow).toHaveClass('order-last', 'basis-full');
    expect(xpRow).not.toHaveClass('sm:order-none');
  });
});
