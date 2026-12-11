import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { GradeStepper } from './GradeStepper.tsx';

const grades = ['6e', '5e', '4e'] as const;
const button = (name: string) => screen.getByRole('button', { name });

describe('sélecteur de classe', () => {
  it('annonce la classe choisie et passe à la précédente ou à la suivante', async () => {
    const onChange = vi.fn();
    render(<GradeStepper grades={grades} value="5e" own="5e" onChange={onChange} />);
    const announce = screen.getByText('Classe :').parentElement;
    expect(announce).toHaveAttribute('aria-live', 'polite');
    expect(announce).toHaveTextContent('Classe : 5e, ta classe');
    await userEvent.click(button('Classe précédente'));
    expect(onChange).toHaveBeenLastCalledWith('6e');
    await userEvent.click(button('Classe suivante'));
    expect(onChange).toHaveBeenLastCalledWith('4e');
  });

  it('en bout de liste, la flèche est désactivée ; la marque ne suit que la classe du joueur', async () => {
    const onChange = vi.fn();
    render(<GradeStepper grades={grades} value="6e" own="5e" onChange={onChange} />);
    expect(button('Classe précédente')).toHaveAttribute('aria-disabled', 'true');
    expect(button('Classe suivante')).toHaveAttribute('aria-disabled', 'false');
    expect(screen.queryByText(/ta classe/)).toBeNull();
    await userEvent.click(button('Classe précédente'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('une seule classe : rien à choisir', () => {
    const { container } = render(<GradeStepper grades={['5e']} value="5e" own="5e" onChange={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });
});
