import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const GAP = 14;

/**
 * Carrousel de bâtiments : le doigt fait défiler la piste (page entière sur smartphone, plusieurs pages en tablette), les
 * flèches, les pastilles et les touches ← → aussi. `cur` est le bâtiment affiché ; la piste lit `--per` (pages visibles) dans la
 * feuille de style. `paused` : une feuille ou un chantier est ouvert, les touches ne changent rien.
 */
export function useCarousel(count: number, initial: number, paused: boolean) {
  const track = useRef<HTMLElement>(null);
  const [cur, setCur] = useState(initial);
  const settle = useRef<number | undefined>(undefined);

  const perView = useCallback(
    () =>
      Number(
        track.current ? getComputedStyle(track.current.parentElement ?? track.current).getPropertyValue('--per') : 1,
      ) || 1,
    [],
  );
  const scrollTo = useCallback((i: number, smooth: boolean) => {
    const t = track.current;
    const page = t?.children[i];
    if (!t || !(page instanceof HTMLElement)) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const left = page.offsetLeft - (parseFloat(getComputedStyle(t).paddingLeft) || 0);
    if (typeof t.scrollTo === 'function') t.scrollTo({ left, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    else t.scrollLeft = left;
  }, []);
  useLayoutEffect(() => scrollTo(initial, false), [initial, scrollTo]);

  const go = useCallback(
    (i: number) => {
      const next = ((i % count) + count) % count;
      setCur(next);
      const t = track.current;
      const page = t?.children[next];
      if (!t || !(page instanceof HTMLElement)) return;
      const visible =
        page.offsetLeft >= t.scrollLeft - 2 && page.offsetLeft + page.offsetWidth <= t.scrollLeft + t.clientWidth + 2;
      if (!visible || perView() === 1) scrollTo(next, true);
    },
    [count, perView, scrollTo],
  );

  // Le pouce fait défiler la piste : le bâtiment affiché suit.
  const onScroll = () => {
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const t = track.current;
      const page = t?.firstElementChild;
      if (!t || !(page instanceof HTMLElement)) return;
      const first = Math.round(t.scrollLeft / (page.offsetWidth + GAP));
      const n = perView();
      if (n === 1) setCur(Math.min(Math.max(first, 0), count - 1));
      else setCur((c) => Math.min(Math.max(c, first), first + n - 1));
    }, 90);
  };
  useEffect(() => () => window.clearTimeout(settle.current), []);

  useEffect(() => {
    if (paused) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === 'ArrowLeft') go(cur - 1);
      if (e.key === 'ArrowRight') go(cur + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused, cur, go]);

  return { track, cur, go, onScroll };
}
