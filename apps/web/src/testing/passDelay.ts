import { act } from '@testing-library/react';
import { PASS_DELAY_MS } from '../shared/ui/game/PassZone.tsx';

/** Laisse passer le délai anti double-toucher (minuteurs réels). */
export const passDelay = () => act(() => new Promise<void>((r) => setTimeout(r, PASS_DELAY_MS + 50)));
