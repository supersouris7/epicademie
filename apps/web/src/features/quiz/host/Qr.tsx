import { useMemo } from 'react';
import { encode } from 'uqr';

/**
 * QR code généré ici, dans le navigateur (bibliothèque `uqr`, sans service extérieur ni dépendance) : un seul
 * tracé SVG, modules sombres sur fond blanc, marge de 2 modules.
 */
export function Qr({ text, label }: { readonly text: string; readonly label: string }) {
  const { size, path } = useMemo(() => {
    const { data, size: n } = encode(text, { ecc: 'M', border: 0 });
    const cells = data.flatMap((row, y) => row.flatMap((dark, x) => (dark ? [`M${x} ${y}h1v1h-1z`] : [])));
    return { size: n, path: cells.join('') };
  }, [text]);
  const margin = 2;
  return (
    <svg
      viewBox={`${-margin} ${-margin} ${size + margin * 2} ${size + margin * 2}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className="block h-full w-full"
    >
      <rect x={-margin} y={-margin} width={size + margin * 2} height={size + margin * 2} fill="#fff" />
      <path d={path} fill="#1d1238" />
    </svg>
  );
}
