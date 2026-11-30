import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { generate } from '@epicademie/content';
import { showInView } from '../../shared/question/showInView.ts';
import { choiceColumns } from '../../shared/question/answers.ts';
import { dockSize, statementSize } from '../../shared/question/tools.ts';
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

describe('énoncé et figure sur téléphone', () => {
  const question = generate('mcm1-symetrie', 1, 1);
  const phone = (matches: boolean) => vi.spyOn(window, 'matchMedia').mockReturnValue({ matches } as MediaQueryList);
  const polygon = { kind: 'disk', radiusLabel: '4 cm' } as const;

  it('la figure et les aides défilent à part de l’énoncé', () => {
    render(
      <StatementPanel question={question} className="">
        <p>aide</p>
      </StatementPanel>,
    );
    const title = screen.getByRole('heading', { level: 1 });
    const aside = screen.getByText('aide').closest('.overflow-y-auto')!;
    expect(aside).not.toContainElement(title);
    expect(aside).toHaveClass('min-h-0');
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
