import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { generate } from '@epicademie/content';
import { showInView } from '../../shared/question/showInView.ts';
import { choiceColumns } from '../../shared/question/answers.ts';
import { dockSize, PHONE_PORTRAIT, statementSize } from '../../shared/question/tools.ts';
import { renderApp } from '../../testing/renderApp.tsx';
import { GameRecap } from './GameRecap.tsx';
import { Figure } from '../../shared/question/figures/Figure.tsx';
import { StatementPanel } from '../../shared/question/StatementPanel.tsx';

vi.mock('socket.io-client', async () => (await import('../../testing/fakeSocket.ts')).socketModule);

const PRAISE = /Rien à retravailler/;

const recap = (correct: number, missed: readonly { prompt: string; answer: string }[]) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { enabled: false } } })}>
      <MemoryRouter>
        <GameRecap profileId="p1" rows={[{ skillId: 'm5-tables', answered: 2, correct }]} missed={missed} />
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe('récap de fin de partie', () => {
  it('sans aucune erreur : bravo', () => {
    recap(2, []);
    expect(screen.getByText(PRAISE)).toBeInTheDocument();
  });
  it('avec des erreurs listées : jamais « Rien à retravailler »', () => {
    recap(2, [{ prompt: 'Calcule 2 × 3.', answer: '6' }]);
    expect(screen.queryByText(PRAISE)).not.toBeInTheDocument();
    expect(screen.getByText(/Chaque erreur t’apprend quelque chose/)).toBeInTheDocument();
  });
  it('notion pas toute réussie, sans liste : pas de « Rien à retravailler » non plus', () => {
    recap(1, []);
    expect(screen.queryByText(PRAISE)).not.toBeInTheDocument();
  });
});

describe('boutons de réponse', () => {
  it('la colonne est au moins aussi large que le plus long mot', () => {
    expect(choiceColumns(['alternes-internes', 'correspondants'])).toContain('calc(17ch + 2.5rem)');
    expect(choiceColumns(['opposés par le sommet'])).toContain('calc(7ch + 2.5rem)');
  });
});

describe('téléphone : hauteur de la figure et de la zone de réponse', () => {
  it('avec une figure, l’énoncé prend sa hauteur et le pavé le reste', () => {
    const q = generate('mcm1-symetrie', 1, 1);
    expect(statementSize(q)).toContain('phone:flex-[0_1_auto]');
    expect(dockSize(q)).toContain('phone:flex-1!');
  });
  it('sans figure, rien ne change', () => {
    const q = generate('m5-tables', 1, 1);
    expect(statementSize(q)).toBe('flex-1');
    expect(dockSize(q)).not.toContain('phone:');
  });
});

describe('téléphone : indice amené à l’écran', () => {
  it('défile jusqu’à lui, sans erreur quand le navigateur ne sait pas défiler', () => {
    const scrollIntoView = vi.fn();
    showInView({ scrollIntoView } as unknown as HTMLElement);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' });
    expect(() => showInView({} as HTMLElement)).not.toThrow();
    expect(() => showInView(null)).not.toThrow();
  });
});

describe('téléphone : coût de l’indice', () => {
  it('le bouton « Un indice » annonce le coût dans une fenêtre avant de le prendre', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === PHONE_PORTRAIT,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    const { user, server } = renderApp('/partie/entrainement/m5-calcul/m5-tables');
    await user.click(await screen.findByRole('button', { name: 'Un indice' }));
    const dialog = screen.getByRole('alertdialog', { name: 'Besoin d’aide ?' });
    expect(dialog).toHaveTextContent('moitié moins d’XP');
    expect(server.calls.some((c) => c.path.endsWith('/hints'))).toBe(false);
    await user.click(within(dialog).getByRole('button', { name: 'Oui, aide-moi' }));
    expect(await screen.findByText('Indice :')).toBeInTheDocument();
    sessionStorage.clear();
  });
});

describe('énoncé et figure sur téléphone', () => {
  const question = generate('mcm1-symetrie', 1, 1);
  const phone = (matches: boolean) => vi.spyOn(window, 'matchMedia').mockReturnValue({ matches } as MediaQueryList);
  const polygon = { kind: 'disk', radiusLabel: '4 cm' } as const;

  it('l’énoncé reste hors de la partie qui défile', () => {
    render(
      <StatementPanel question={question} className="">
        <p>aide</p>
      </StatementPanel>,
    );
    const title = screen.getByRole('heading', { level: 1 });
    expect(title.closest('.overflow-y-auto')).toBeNull();
    expect(screen.getByText('aide').closest('.overflow-y-auto')).not.toBeNull();
  });

  it('toucher la figure l’agrandit sous l’énoncé, puis la réduit', async () => {
    const spy = phone(true);
    const user = userEvent.setup();
    render(<Figure figure={polygon} />);
    await user.click(screen.getByRole('button', { name: 'Agrandir la figure' }));
    expect(screen.getByRole('dialog', { name: 'Figure agrandie' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Réduire la figure' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    spy.mockRestore();
  });

  it('tablette et ordinateur : pas d’agrandissement ; une figure à toucher ne s’agrandit pas', async () => {
    const spy = phone(false);
    const user = userEvent.setup();
    const view = render(<Figure figure={polygon} />);
    await user.click(screen.getByRole('button', { name: 'Agrandir la figure' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    view.rerender(<Figure figure={question.figure!} onPick={() => undefined} />);
    expect(screen.queryByRole('button', { name: 'Agrandir la figure' })).not.toBeInTheDocument();
    spy.mockRestore();
  });
});
