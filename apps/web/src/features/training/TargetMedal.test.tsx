import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TargetMedal } from './TargetMedal.tsx';

describe('médaille visée pendant la série', () => {
  it('forme + nom (pas seulement la couleur), annoncée aux lecteurs d’écran quand elle change', () => {
    const { rerender } = render(<TargetMedal marks={[]} current="aucune" />);
    const live = screen.getByTestId('target-medal');
    expect(live).toHaveAttribute('aria-live', 'polite');
    expect(live).toHaveTextContent('Médaille visée :');
    expect(live).toHaveTextContent('Diamant');
    expect(screen.getByRole('img', { name: 'Médaille Diamant' })).toBeInTheDocument();
    // Au premier rattrapage, elle passe à Or : le changement est annoncé (contenu de la zone live).
    rerender(<TargetMedal marks={['rattrape']} current="aucune" />);
    expect(live).toHaveTextContent('Or');
    expect(screen.getByRole('img', { name: 'Médaille Or' })).toBeInTheDocument();
    // Idem au premier Indice.
    rerender(<TargetMedal marks={['indice']} current="aucune" />);
    expect(live).toHaveTextContent('Or');
  });

  it('Or visée dès le départ si le Diamant est déjà acquis', () => {
    render(<TargetMedal marks={[]} current="diamant" />);
    const live = screen.getByTestId('target-medal');
    expect(live).toHaveTextContent('Or');
    expect(screen.getByRole('img', { name: 'Médaille Or' })).toBeInTheDocument();
  });
});
