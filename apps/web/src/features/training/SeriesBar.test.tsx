import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SeriesBar } from './SeriesBar.tsx';

const states = () => Array.from(document.querySelectorAll('[data-state]'), (c) => c.getAttribute('data-state'));

describe('barre de la série en cases', () => {
  it('une case par question : verte si juste, rouge si fausse, la suivante en cours', () => {
    render(<SeriesBar marks={['seul', 'rate', 'rattrape']} total={5} streak={0} />);
    expect(states()).toEqual(['right', 'wrong', 'retry', 'current', 'todo']);
    const bar = screen.getByRole('progressbar', { name: 'Progression de la série' });
    expect(bar).toHaveAttribute('aria-valuenow', '3');
    expect(bar).toHaveAttribute('aria-valuemax', '5');
    expect(bar).toHaveAttribute('aria-valuetext', '3 sur 5, dont 2 justes');
  });

  it('un signe en plus de la couleur : ✓ pour juste, ✗ pour faux', () => {
    render(<SeriesBar marks={['indice', 'rate']} total={4} streak={0} />);
    expect(screen.getAllByText('✓')).toHaveLength(1);
    expect(screen.getAllByText('✗')).toHaveLength(1);
  });

  it('une erreur ne fait pas avancer comme une réussite : aucune case verte', () => {
    render(<SeriesBar marks={['rate']} total={4} streak={0} />);
    expect(states()).toEqual(['wrong', 'current', 'todo', 'todo']);
  });

  it('série longue : les cases restent, sans signe (trop étroites)', () => {
    render(<SeriesBar marks={['seul', 'rate']} total={20} streak={0} />);
    expect(states()).toHaveLength(20);
    expect(screen.queryByText('✓')).not.toBeInTheDocument();
  });
});
