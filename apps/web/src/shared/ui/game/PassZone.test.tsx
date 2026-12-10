import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PassZone } from './PassZone.tsx';

afterEach(() => vi.useRealTimers());

describe('PassZone', () => {
  it('a le focus, ignore le toucher trop rapide, puis passe au toucher', async () => {
    vi.useFakeTimers();
    const onPass = vi.fn();
    render(<PassZone onPass={onPass} />);
    const zone = screen.getByRole('button', { name: 'Passer' });
    expect(zone).toHaveFocus();
    fireEvent.click(zone);
    expect(onPass).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(700));
    fireEvent.click(zone);
    expect(onPass).toHaveBeenCalledTimes(1);
  });

  it('après le délai du début, chaque toucher compte, même si la suite change', async () => {
    vi.useFakeTimers();
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = render(<PassZone onPass={first} />);
    await act(() => vi.advanceTimersByTimeAsync(700));
    fireEvent.click(screen.getByRole('button', { name: 'Passer' }));
    rerender(<PassZone onPass={second} />);
    fireEvent.click(screen.getByRole('button', { name: 'Passer' }));
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  });
});
