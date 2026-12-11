import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LOCK_DISC, LOCK_GRAY, LockBadge, LockIcon } from './LockBadge.tsx';

describe('LockBadge', () => {
  it('affiche un cadenas gris sur rond noir, en bas à droite, sans dépendre d’un filtre', () => {
    render(
      <div className="relative">
        <LockBadge />
      </div>,
    );
    const badge = screen.getByTestId('lock-badge');
    expect(badge).toHaveAttribute('aria-hidden', 'true');
    expect(badge.className).toContain('w-[28%]');
    expect(badge.className).toContain('right-');
    expect(badge.className).toContain('bottom-');
    expect(badge.style.background).not.toBe('');
    expect(badge.querySelector('path')).toHaveAttribute('fill', LOCK_GRAY);
    expect(LOCK_DISC).toBe('#080808');
  });

  it('propose la même icône en ligne', () => {
    const { container } = render(<LockIcon size={20} />);
    expect(container.querySelector('path')).toHaveAttribute('fill', LOCK_GRAY);
  });
});
