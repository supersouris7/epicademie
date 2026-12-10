import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useToast } from './Toast.tsx';

function Demo() {
  const [toast, show] = useToast(2000);
  return (
    <>
      {toast}
      <button type="button" onClick={() => show('Bravo !')}>
        montrer
      </button>
    </>
  );
}

describe('useToast', () => {
  it('affiche le message puis le fait disparaître après la durée', () => {
    vi.useFakeTimers();
    render(<Demo />);
    act(() => {
      screen.getByRole('button', { name: 'montrer' }).click();
    });
    expect(screen.getByRole('status')).toHaveTextContent('Bravo !');
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('annule le minuteur au démontage : plus de mise à jour d’état après la fin du composant', () => {
    vi.useFakeTimers();
    const clearTimeoutSpy = vi.spyOn(window, 'clearTimeout');
    const { unmount } = render(<Demo />);
    act(() => {
      screen.getByRole('button', { name: 'montrer' }).click();
    });
    unmount();
    expect(clearTimeoutSpy).toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
