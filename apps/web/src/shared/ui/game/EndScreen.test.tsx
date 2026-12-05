import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EndFact, EndScreen } from './EndScreen.tsx';

const screenWith = (effects: Parameters<typeof EndScreen>[0]['effects'], withSecondary = true) =>
  render(
    <EndScreen
      effects={effects}
      title="Bravo !"
      hero={<span>héros</span>}
      value="5/5"
      unit="bonnes réponses"
      facts={<EndFact big="+30" text="XP" />}
      details={{ label: 'Voir mon récap', content: <p>Détail</p> }}
      primary={{ label: 'Suite du chemin', onClick: vi.fn() }}
      secondary={withSecondary ? { label: 'Rejouer', onClick: vi.fn() } : undefined}
    />,
  );

describe('écran de fin de partie', () => {
  it('un chiffre fort, deux actions au plus, le détail à la demande', async () => {
    const user = userEvent.setup();
    screenWith([]);
    expect(screen.getByRole('heading', { level: 1, name: 'Bravo !' })).toBeInTheDocument();
    expect(screen.getByTestId('end-value')).toHaveTextContent('5/5');
    expect(screen.getByRole('button', { name: 'Suite du chemin' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Rejouer' })).toBeInTheDocument();
    expect(screen.queryByText('Détail')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Voir mon récap' }));
    expect(screen.getByRole('dialog', { name: 'Voir mon récap' })).toHaveTextContent('Détail');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('la fête dépend de la réussite : rien pour un encouragement', () => {
    const { unmount } = screenWith([]);
    expect(screen.queryByTestId('fireworks')).not.toBeInTheDocument();
    expect(screen.queryByTestId('lightning')).not.toBeInTheDocument();
    unmount();
    screenWith(['fireworks', 'lightning']);
    expect(screen.getByTestId('fireworks')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('lightning')).toHaveAttribute('aria-hidden', 'true');
  });

  it('confettis : décor masqué aux lecteurs d’écran', () => {
    screenWith(['confetti']);
    expect(document.querySelector('.pointer-events-none.fixed[aria-hidden]')).not.toBeNull();
  });
});
