import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DifficultyGauge } from './DifficultyGauge.tsx';

describe('jauge de difficulté', () => {
  it('cinq crans, autant de remplis que le niveau, annoncée « Difficulté n sur 5 »', () => {
    const { container } = render(<DifficultyGauge level={3} />);
    expect(screen.getByRole('img', { name: 'Difficulté 3 sur 5' })).toBeInTheDocument();
    const steps = container.querySelectorAll('[aria-hidden]');
    expect(steps).toHaveLength(5);
    expect([...steps].filter((s) => s.className.includes('--gold'))).toHaveLength(3);
  });

  it('bornée entre 1 et 5', () => {
    render(<DifficultyGauge level={9} />);
    expect(screen.getByRole('img', { name: 'Difficulté 5 sur 5' })).toBeInTheDocument();
  });
});
