import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useNavigate } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ScrollToTop } from './ScrollToTop.tsx';

function Buttons() {
  const navigate = useNavigate();
  return (
    <>
      <button type="button" onClick={() => void navigate('/b')}>
        Aller
      </button>
      <button type="button" onClick={() => void navigate(-1)}>
        Retour
      </button>
    </>
  );
}

describe('ScrollToTop', () => {
  it('nouvel écran : retour en haut ; retour arrière : position gardée', async () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockReturnValue(undefined);
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/a']}>
        <ScrollToTop />
        <Buttons />
      </MemoryRouter>,
    );
    scroll.mockClear();
    await user.click(screen.getByRole('button', { name: 'Aller' }));
    expect(scroll).toHaveBeenCalledWith(0, 0);
    scroll.mockClear();
    await user.click(screen.getByRole('button', { name: 'Retour' }));
    expect(scroll).not.toHaveBeenCalled();
    scroll.mockRestore();
  });
});
