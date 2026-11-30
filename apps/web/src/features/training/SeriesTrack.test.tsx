import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SeriesTrack } from './SeriesTrack.tsx';

describe('SeriesTrack', () => {
  it('question non trouvée : « pas encore trouvée », signe sur couleur neutre, sans rouge', () => {
    render(<SeriesTrack marks={['rate']} done={1} length={2} />);
    const bar = screen.getByRole('progressbar', { name: 'Progression de la série' });
    expect(bar).toHaveAttribute('aria-valuetext', '1 sur 2, question 1 pas encore trouvée');
    const cell = bar.querySelector('[data-mark="rate"]');
    expect(cell).toHaveTextContent('…');
    expect(cell).toHaveClass('bg-surface-2', 'text-ink');
    expect(cell).not.toHaveClass('bg-danger');
  });
});
