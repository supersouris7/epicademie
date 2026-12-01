import { render } from '@testing-library/react';
import { MotionConfig } from 'motion/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FIRE, fireProfile, noise, TRAIL } from '../../shared/ui/game/fire/fire.ts';
import { FireTrail } from './FireTrail.tsx';

describe('forme du feu', () => {
  const centers = [40, 115, 190];

  it('épouse la barre : l’épaisseur du trait entre les pastilles, le rayon d’une pastille sur chacune', () => {
    expect(fireProfile(77, centers)).toBeCloseTo(TRAIL.bar);
    expect(fireProfile(40, centers)).toBeCloseTo(TRAIL.pill);
    expect(fireProfile(190, centers)).toBeCloseTo(TRAIL.pill);
    expect(fireProfile(600, centers)).toBeCloseTo(TRAIL.bar);
    // Débord mesuré : jamais plus que la langue la plus haute.
    expect(TRAIL.lick + TRAIL.spike).toBeLessThan(TRAIL.pill);
  });

  it('bruit continu, entre 0 et 1', () => {
    for (let x = -5; x < 520; x += 0.37) {
      expect(noise(x)).toBeGreaterThanOrEqual(0);
      expect(noise(x)).toBeLessThanOrEqual(1);
      expect(Math.abs(noise(x + 0.001) - noise(x))).toBeLessThan(0.01);
    }
  });
});

describe('feu sur le canvas', () => {
  /** Contexte factice : compte les couches remplies et retient le repère. */
  const context = {
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    clearRect: vi.fn(),
    setTransform: vi.fn(),
  };
  let frames = new Map<number, FrameRequestCallback>();
  let show: (visible: boolean) => void = () => undefined;
  let disconnected = 0;

  /** Fait battre l'écran à l'instant `now` (ms). */
  const tick = (now: number) => {
    const due = [...frames.values()];
    frames = new Map();
    due.forEach((frame) => frame(now));
  };
  const images = () => context.clearRect.mock.calls.length;

  beforeEach(() => {
    vi.clearAllMocks();
    frames = new Map();
    disconnected = 0;
    let id = 0;
    vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) => {
      frames.set(++id, frame);
      return id;
    });
    vi.stubGlobal('cancelAnimationFrame', (request: number) => frames.delete(request));
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(notify: (entries: { isIntersecting: boolean }[]) => void) {
          show = (isIntersecting) => notify([{ isIntersecting }]);
        }
        observe = () => undefined;
        disconnect = () => disconnected++;
      },
    );
    vi.stubGlobal('devicePixelRatio', 3);
    vi.spyOn(performance, 'now').mockReturnValue(0);
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(300);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(90);
  });
  afterEach(() => vi.restoreAllMocks());

  const mount = (reduced = false, days = 3) =>
    render(
      <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
        <FireTrail days={days} />
      </MotionConfig>,
    );

  it('net selon la densité de l’écran, plafonnée à 2', () => {
    const view = mount();
    const canvas = view.getByTestId('fire-trail') as HTMLCanvasElement;
    expect([canvas.width, canvas.height]).toEqual([600, 180]);
  });

  it('trois couches et dix étincelles, 30 images par seconde au plus', () => {
    mount();
    show(true);
    context.clearRect.mockClear();
    context.fill.mockClear();
    // Une seconde d'un écran à 60 Hz.
    for (let i = 1; i <= 60; i++) tick((i * 1000) / 60);
    expect(images()).toBe(30);
    expect(context.fill.mock.calls.length).toBeLessThanOrEqual(30 * (3 + FIRE.embers));
    expect(context.arc).toHaveBeenCalled();
  });

  it('arrêté hors de l’écran, relancé au retour, une seule boucle', () => {
    const view = mount();
    expect(frames.size).toBe(0);
    show(true);
    show(true);
    expect(frames.size).toBe(1);
    show(false);
    expect(frames.size).toBe(0);
    show(true);
    expect(frames.size).toBe(1);
    view.unmount();
    expect(frames.size).toBe(0);
    expect(disconnected).toBe(1);
  });

  it('figé avec les animations réduites : une image, sans étincelle', () => {
    const view = mount(true);
    expect(view.getByTestId('fire-trail')).toHaveAttribute('data-still', 'true');
    expect(images()).toBe(1);
    expect(context.fill).toHaveBeenCalledTimes(3);
    expect(context.arc).not.toHaveBeenCalled();
    expect(frames.size).toBe(0);
  });
});
