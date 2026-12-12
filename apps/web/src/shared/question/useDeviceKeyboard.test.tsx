import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TextField } from './TextField.tsx';

/** Écran de partie ramené à la hauteur visible quand le clavier de l'appareil est ouvert. */

function fakeViewport(height: number) {
  const listeners = new Set<() => void>();
  const viewport = {
    height,
    offsetTop: 0,
    scale: 1,
    addEventListener: (_: string, l: () => void) => listeners.add(l),
    removeEventListener: (_: string, l: () => void) => listeners.delete(l),
  };
  vi.stubGlobal('visualViewport', viewport);
  const resize = (next: Partial<typeof viewport>) =>
    act(() => {
      Object.assign(viewport, next);
      for (const l of listeners) l();
    });
  return { resize };
}

const root = document.documentElement;
const field = () => <TextField label="Ta réponse" value="" onChange={vi.fn()} onSubmit={vi.fn()} canSubmit={false} />;

describe('clavier de l’appareil', () => {
  it('ouvert sur le champ : hauteur visible publiée ; fermé, quitté ou zoom : retirée', () => {
    vi.spyOn(root, 'clientHeight', 'get').mockReturnValue(800);
    const { resize } = fakeViewport(800);
    const { unmount } = render(field());
    const input = screen.getByRole('textbox');
    act(() => input.focus());
    expect(root.dataset.typing).toBeUndefined();
    resize({ height: 460, offsetTop: 20 });
    expect(root.dataset.typing).toBe('');
    expect(root.style.getPropertyValue('--visible-height')).toBe('460px');
    expect(root.style.getPropertyValue('--visible-top')).toBe('20px');
    resize({ scale: 1.8 });
    expect(root.dataset.typing).toBeUndefined();
    resize({ scale: 1 });
    act(() => input.blur());
    expect(root.dataset.typing).toBeUndefined();
    act(() => input.focus());
    expect(root.dataset.typing).toBe('');
    unmount();
    expect(root.dataset.typing).toBeUndefined();
    expect(root.style.getPropertyValue('--visible-height')).toBe('');
  });

  it('ordinateur (souris) : le champ est prêt à la frappe', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(pointer: fine)' }));
    render(field());
    expect(screen.getByRole('textbox')).toHaveFocus();
  });
});
