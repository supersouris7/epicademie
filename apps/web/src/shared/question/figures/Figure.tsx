import type { CSSProperties, ReactNode } from 'react';
import { SHRINKABLE_FIGURES } from '../tools.ts';
import type { FigureProps } from './common.ts';
import { Bars } from './Bars.tsx';
import { Blocks } from './Blocks.tsx';
import { Chart } from './Chart.tsx';
import { Document } from './Document.tsx';
import { Disk } from './Disk.tsx';
import { Grid } from './Grid.tsx';
import { MapFigure } from './MapFigure.tsx';
import { NumberLine } from './NumberLine.tsx';
import { Parallels } from './Parallels.tsx';
import { Pattern } from './Pattern.tsx';
import { Polygon } from './Polygon.tsx';
import { Solid } from './Solid.tsx';
import { Table } from './Table.tsx';
import { useFigureZoom } from './FigureZoom.tsx';

/**
 * Téléphone tenu droit : un grand dessin se réduit (jusqu'à 110 px, il s'agrandit au toucher) quand l'énoncé est long, plutôt
 * que d'être rogné. Les tableaux, textes et programmes en blocs gardent leur taille (lisibilité).
 */
const SHRINKS = 'phone:flex phone:min-h-[110px] phone:shrink! phone:flex-col phone:[&>svg]:min-h-0';

/**
 * Figure d'une question (droite graduée, quadrillage, polygone, solide, diagramme, programme
 * par blocs…) : choisit le dessin selon le type et l'encadre. Un fichier par type de figure.
 */
export function Figure(props: FigureProps) {
  const f = props.figure;
  // Un dessin qu'on ne touche pas pour répondre peut s'agrandir (tableaux et textes gardent leur taille).
  const zoomable = !props.onPick && (SHRINKABLE_FIGURES.has(f.kind) || f.kind === 'map');
  const { open, dialog } = useFigureZoom(<Drawing {...props} />);
  const box = (child: ReactNode, wide = false) => (
    <>
      <div
        data-figure={f.kind}
        className={`bg-surface-2 phone:p-2 relative mx-auto w-full overflow-auto rounded-2xl p-3 [&_svg]:max-h-[var(--fig-h)] ${wide ? 'max-w-3xl' : 'max-w-xl'} ${SHRINKABLE_FIGURES.has(f.kind) ? SHRINKS : ''}`}
        style={{ '--fig-h': props.maxHeight ?? '9999px' } as CSSProperties}
      >
        {child}
        {zoomable && (
          // Téléphone : tout le dessin est le bouton.
          <button
            type="button"
            aria-label="Agrandir la figure"
            onClick={(e) => open(e.currentTarget)}
            className="phone:flex absolute inset-0 hidden items-start justify-end"
          >
            <span aria-hidden className="bg-bg/70 flex h-11 w-11 items-center justify-center rounded-bl-2xl text-xl">
              ⤢
            </span>
          </button>
        )}
      </div>
      {dialog}
    </>
  );
  return box(<Drawing {...props} />, WIDE.has(f.kind));
}

/** Dessins qui prennent plus de largeur sur grand écran. */
const WIDE: ReadonlySet<string> = new Set(['numberLine', 'table', 'document', 'map', 'pattern']);

/** Le dessin seul, selon le type de figure. */
function Drawing(props: FigureProps) {
  const f = props.figure;
  switch (f.kind) {
    case 'numberLine':
      return <NumberLine f={f} />;
    case 'grid':
      return <Grid f={f} {...props} />;
    case 'polygon':
      return <Polygon f={f} />;
    case 'disk':
      return <Disk f={f} />;
    case 'solid':
      return <Solid f={f} />;
    case 'parallels':
      return <Parallels f={f} />;
    case 'bars':
      return <Bars f={f} />;
    case 'table':
      return <Table f={f} />;
    case 'chart':
      return <Chart f={f} />;
    case 'blocks':
      return <Blocks program={f.program} />;
    case 'document':
      return <Document f={f} />;
    case 'map':
      return <MapFigure f={f} />;
    case 'pattern':
      return <Pattern f={f} />;
  }
}
